"use client";

import { AppShell } from "@/components/app-shell";
import { ModeBadge, WorkspaceAlert } from "@/components/workspace-status";
import { createUuid, getDemoJobs, type DemoJob, type DemoJobStatus } from "@/lib/demo-state";
import { isLiveDataEnabled, readJobsForCurrentUser, saveJobsForCurrentUser } from "@/lib/supabase-data";
import { useEffect, useMemo, useState } from "react";

const STATUS_OPTIONS: DemoJobStatus[] = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
];

const createEmptyJobForm = () => ({
  company: "",
  role: "",
  status: "Applied" as DemoJobStatus,
  location: "",
  salary: "",
  url: "",
  notes: "",
  follow_up_date: "",
  application_date: "",
});

function isSafeHttpUrl(url: string) {
  return url.startsWith("https://") || url.startsWith("http://");
}

function normalizeJobUrl(rawUrl: string) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (isSafeHttpUrl(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function escapeCsvCell(value: string) {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export default function JobsPage() {
  const isLive = isLiveDataEnabled();

  const [jobs, setJobs] = useState<DemoJob[]>(() => (isLive ? [] : getDemoJobs()));
  const [draft, setDraft] = useState(createEmptyJobForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | DemoJobStatus>("All");
  const [loading, setLoading] = useState(isLive);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    isLive ? "" : "Demo mode: saved locally in your browser.",
  );

  useEffect(() => {
    if (!isLive) return;
    let active = true;

    readJobsForCurrentUser()
      .then((loadedJobs) => {
        if (!active) return;
        setJobs(loadedJobs);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load applications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLive]);

  const totalApplications = jobs.length;
  const interviewCount = jobs.filter((job) => job.status === "Interview").length;

  const summary = useMemo(
    () => [
      { label: "Applications", value: totalApplications },
      { label: "Interviews", value: interviewCount },
      { label: "Offers", value: jobs.filter((job) => job.status === "Offer").length },
    ],
    [jobs, interviewCount, totalApplications],
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === "All" || job.status === statusFilter;
      const matchesSearch =
        !q ||
        job.company.toLowerCase().includes(q) ||
        job.role.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [jobs, searchQuery, statusFilter]);

  const persistJobs = async (updatedJobs: DemoJob[], successMessage: string) => {
    setSaving(true);
    setError("");
    try {
      await saveJobsForCurrentUser(updatedJobs);
      setJobs(updatedJobs);
      setMessage(successMessage);
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save application.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!draft.company.trim() || !draft.role.trim()) {
      setError("Company and role are required before saving.");
      return;
    }

    if (editingId) {
      const updatedJobs = jobs.map((job) =>
        job.id === editingId
          ? {
              ...job,
              company: draft.company.trim(),
              role: draft.role.trim(),
              status: draft.status,
              location: draft.location.trim() || "Remote",
              salary: draft.salary.trim() || "Salary not set",
              url: normalizeJobUrl(draft.url),
              notes: draft.notes.trim(),
              follow_up_date: draft.follow_up_date || "",
              application_date: draft.application_date || new Date().toISOString().slice(0, 10),
            }
          : job,
      );

      const ok = await persistJobs(
        updatedJobs,
        isLive ? "Application updated in Supabase." : "Application updated locally.",
      );
      if (ok) {
        setEditingId(null);
        setDraft(createEmptyJobForm());
      }
      return;
    }

    const nextJob: DemoJob = {
      id: createUuid(),
      company: draft.company.trim(),
      role: draft.role.trim(),
      status: draft.status,
      location: draft.location.trim() || "Remote",
      salary: draft.salary.trim() || "Salary not set",
      url: normalizeJobUrl(draft.url),
      notes: draft.notes.trim(),
      follow_up_date: draft.follow_up_date || "",
      application_date: draft.application_date || new Date().toISOString().slice(0, 10),
      created_at: new Date().toISOString(),
    };

    const ok = await persistJobs(
      [nextJob, ...jobs],
      isLive ? "New job application saved to Supabase." : "New job application saved locally in demo mode.",
    );
    if (ok) {
      setDraft(createEmptyJobForm());
    }
  };

  const handleEdit = (job: DemoJob) => {
    setEditingId(job.id);
    setDraft({
      company: job.company,
      role: job.role,
      status: job.status,
      location: job.location,
      salary: job.salary,
      url: job.url,
      notes: job.notes,
      follow_up_date: job.follow_up_date,
      application_date: job.application_date,
    });
    setMessage("");
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setDraft(createEmptyJobForm());
  };

  const handleDelete = async (id: string) => {
    const updatedJobs = jobs.filter((job) => job.id !== id);
    await persistJobs(
      updatedJobs,
      isLive ? "Application removed from Supabase." : "Application removed locally.",
    );
    if (editingId === id) {
      handleCancelEdit();
    }
  };

  const handleStatusChange = async (id: string, status: DemoJobStatus) => {
    const updatedJobs = jobs.map((job) => (job.id === id ? { ...job, status } : job));
    await persistJobs(
      updatedJobs,
      isLive ? "Status updated in Supabase." : "Status updated locally.",
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Company",
      "Role",
      "Status",
      "Location",
      "Salary",
      "Applied Date",
      "Follow-up Date",
      "URL",
      "Notes",
    ];
    const rows = jobs.map((job) =>
      [
        job.company,
        job.role,
        job.status,
        job.location,
        job.salary,
        job.application_date,
        job.follow_up_date,
        job.url,
        job.notes,
      ]
        .map((cell) => escapeCsvCell(cell ?? ""))
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `career-curator-jobs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="p-6 md:p-10">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-300">Applications</p>
            <h1 className="text-3xl font-semibold text-white">Job tracker</h1>
          </div>
          <ModeBadge isLive={isLive} />
        </div>

        <WorkspaceAlert loading={loading} error={error} />

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {summary.map((item) => (
            <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <form onSubmit={handleSave} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-5 text-xl font-semibold text-white">
              {editingId ? "Edit application" : "Add new application"}
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm text-slate-300 md:col-span-1">
                Company
                <input value={draft.company} onChange={(event) => setDraft({ ...draft, company: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" placeholder="Northstar Labs" />
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Role
                <input value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" placeholder="Frontend Engineer" />
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Status
                <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as DemoJobStatus })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50">
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Location
                <input value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" placeholder="Remote" />
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Salary
                <input value={draft.salary} onChange={(event) => setDraft({ ...draft, salary: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" placeholder="$120k / Stipend" />
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Apply date
                <input type="date" value={draft.application_date} onChange={(event) => setDraft({ ...draft, application_date: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="text-sm text-slate-300 md:col-span-2">
                Job URL
                <input value={draft.url} onChange={(event) => setDraft({ ...draft, url: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" placeholder="https://..." />
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Follow-up date
                <input type="date" value={draft.follow_up_date} onChange={(event) => setDraft({ ...draft, follow_up_date: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="text-sm text-slate-300 md:col-span-1">
                Notes
                <textarea value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" rows={3} placeholder="Recruiter responded, portfolio reviewed..." />
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60">
                {saving ? "Saving..." : editingId ? "Update application" : "Save application"}
              </button>
              {editingId ? (
                <button type="button" onClick={handleCancelEdit} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800">
                  Cancel
                </button>
              ) : null}
            </div>

            {message ? <p className="mt-4 text-sm text-sky-200">{message}</p> : null}
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-white">Pipeline</h2>
              <div className="flex flex-wrap gap-2">
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search company or role..."
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                />
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as "All" | DemoJobStatus)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  <option value="All">All statuses</option>
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={jobs.length === 0}
                  onClick={handleExportCsv}
                  className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                >
                  Export CSV
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {filteredJobs.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-sm text-slate-400">
                  {jobs.length === 0 ? "No applications yet. Save one to start tracking." : "No applications match your filter."}
                </p>
              ) : (
                filteredJobs.map((job) => (
                  <div key={job.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-white">{job.company}</p>
                        <p className="text-sm text-slate-300">{job.role}</p>
                      </div>
                      <select
                        value={job.status}
                        disabled={saving}
                        onChange={(event) => handleStatusChange(job.id, event.target.value as DemoJobStatus)}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                      <span>{job.location}</span>
                      <span>•</span>
                      <span>{job.salary}</span>
                      <span>•</span>
                      <span>{job.application_date}</span>
                    </div>
                    {job.notes ? <p className="mt-3 text-sm text-slate-300">{job.notes}</p> : null}
                    {job.follow_up_date ? <p className="mt-2 text-xs text-sky-300">Follow-up: {job.follow_up_date}</p> : null}
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                      {isSafeHttpUrl(job.url) ? (
                        <a href={job.url} target="_blank" rel="noreferrer" className="font-medium text-sky-300 hover:text-sky-200">
                          Open posting ↗
                        </a>
                      ) : null}
                      <button type="button" onClick={() => handleEdit(job)} className="text-xs text-slate-300 hover:text-white">
                        Edit
                      </button>
                      <button type="button" disabled={saving} onClick={() => handleDelete(job.id)} className="text-xs text-red-300 hover:text-red-200 disabled:opacity-50">
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

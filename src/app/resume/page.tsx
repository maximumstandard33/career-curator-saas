"use client";

import { AppShell } from "@/components/app-shell";
import { ModeBadge, WorkspaceAlert } from "@/components/workspace-status";
import { analyzeResumeReadiness } from "@/lib/career-coach";
import { getDemoProfile, getDemoResume, type DemoProfile, type DemoResume } from "@/lib/demo-state";
import {
  getCurrentUserProfile,
  isLiveDataEnabled,
  readResumeForCurrentUser,
  saveResumeForCurrentUser,
} from "@/lib/supabase-data";
import { useEffect, useMemo, useState } from "react";

const emptyResume: DemoResume = {
  role: "",
  summary: "",
  skills: "",
  experience: "",
  updatedAt: "",
};

export default function ResumePage() {
  const isLive = isLiveDataEnabled();

  const [resume, setResume] = useState<DemoResume>(() =>
    isLive ? emptyResume : getDemoResume(),
  );
  const [profile, setProfile] = useState<DemoProfile>(() =>
    isLive ? { name: "", email: "", title: "", preferredFocus: "" } : getDemoProfile(),
  );
  const [loading, setLoading] = useState(isLive);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    isLive ? "" : "Demo mode: resume data is saved locally in your browser.",
  );

  useEffect(() => {
    if (!isLive) return;
    let active = true;

    Promise.all([readResumeForCurrentUser(), getCurrentUserProfile()])
      .then(([loadedResume, loadedProfile]) => {
        if (!active) return;
        setResume(loadedResume);
        if (loadedProfile) {
          setProfile(loadedProfile);
        }
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load resume draft.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLive]);

  const handleChange = (field: keyof DemoResume, value: string) => {
    setResume({
      ...resume,
      [field]: value,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = {
      ...resume,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    setSaving(true);
    setError("");
    try {
      await saveResumeForCurrentUser(normalized);
      setResume(normalized);
      setMessage(
        isLive ? "Resume draft saved to Supabase." : "Resume content saved locally in demo mode.",
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save resume draft.");
    } finally {
      setSaving(false);
    }
  };

  const analysis = useMemo(() => analyzeResumeReadiness(resume), [resume]);

  return (
    <AppShell userEmail={profile.email || undefined}>
      <div className="p-6 md:p-10 print:p-0">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between print:hidden">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-300">Career docs</p>
            <h1 className="text-3xl font-semibold text-white">Resume center</h1>
          </div>
          <ModeBadge isLive={isLive} />
        </div>

        <div className="print:hidden">
          <WorkspaceAlert loading={loading} error={error} />
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-3 print:hidden">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Completion</p>
            <p className="mt-3 text-3xl font-semibold text-white">{analysis.score}%</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Target role</p>
            <p className="mt-3 text-lg font-semibold text-white">{resume.role || "Not set"}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Updated</p>
            <p className="mt-3 text-lg font-semibold text-white">{resume.updatedAt || "Not saved yet"}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr] print:block">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 print:hidden">
            <div className="space-y-5">
              <label className="block text-sm text-slate-300">
                Target role
                <input value={resume.role} onChange={(event) => handleChange("role", event.target.value)} placeholder="Frontend Developer" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="block text-sm text-slate-300">
                Summary
                <textarea value={resume.summary} onChange={(event) => handleChange("summary", event.target.value)} rows={5} placeholder="Summarize your strengths, shipped projects, and impact..." className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="block text-sm text-slate-300">
                Skills
                <textarea value={resume.skills} onChange={(event) => handleChange("skills", event.target.value)} rows={3} placeholder="React, TypeScript, Next.js, Tailwind CSS, Git, Testing..." className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="block text-sm text-slate-300">
                Experience &amp; project highlights
                <textarea value={resume.experience} onChange={(event) => handleChange("experience", event.target.value)} rows={5} placeholder="Key projects, metrics, and deliverables..." className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60">
                {saving ? "Saving..." : "Save resume draft"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                Print / Save PDF
              </button>
            </div>
            {message ? <p className="mt-4 text-sm text-sky-200">{message}</p> : null}

            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300">
                Frontend Keyword Check ({analysis.matchedKeywords.length}/{analysis.matchedKeywords.length + analysis.missingKeywords.length})
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.matchedKeywords.map((kw) => (
                  <span key={kw} className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-200">
                    ✓ {kw}
                  </span>
                ))}
                {analysis.missingKeywords.map((kw) => (
                  <span key={kw} className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-xs text-slate-400">
                    {kw}
                  </span>
                ))}
              </div>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-300">
                {analysis.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 print:border-0 print:bg-white print:p-6">
            <h2 className="mb-4 text-xl font-semibold text-white print:hidden">Resume preview</h2>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 text-slate-200 print:border-0 print:bg-white print:p-0 print:text-slate-900">
              {profile.name || profile.email ? (
                <div className="mb-4 border-b border-slate-800 pb-3 print:border-slate-300">
                  {profile.name ? <p className="text-lg font-bold text-white print:text-slate-950">{profile.name}</p> : null}
                  {profile.email ? <p className="text-xs text-slate-400 print:text-slate-600">{profile.email}</p> : null}
                </div>
              ) : null}
              <h3 className="text-2xl font-semibold text-white print:text-slate-950">{resume.role || "Target role"}</h3>
              <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-300 print:text-slate-800">{resume.summary || "Add a summary to explain your value clearly."}</p>
              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-sky-300 print:text-slate-900">Skills</p>
                <p className="whitespace-pre-line text-sm text-slate-300 print:text-slate-800">{resume.skills || "Add your core skills and tools."}</p>
              </div>
              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-violet-300 print:text-slate-900">Experience</p>
                <p className="whitespace-pre-line text-sm text-slate-300 print:text-slate-800">{resume.experience || "Describe impact using measurable outcomes."}</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

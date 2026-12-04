"use client";

import { AppShell } from "@/components/app-shell";
import { ModeBadge, WorkspaceAlert } from "@/components/workspace-status";
import { createUuid, getDemoStudySessions, type DemoStudySession } from "@/lib/demo-state";
import {
  isLiveDataEnabled,
  readStudySessionsForCurrentUser,
  saveStudySessionsForCurrentUser,
} from "@/lib/supabase-data";
import { useEffect, useMemo, useState } from "react";

const createInitialSession = () => ({
  title: "",
  subject: "Frontend",
  minutes: 45,
  session_date: "",
});

export default function StudyPage() {
  const isLive = isLiveDataEnabled();

  const [sessions, setSessions] = useState<DemoStudySession[]>(() =>
    isLive ? [] : getDemoStudySessions(),
  );
  const [draft, setDraft] = useState(createInitialSession);
  const [loading, setLoading] = useState(isLive);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    isLive ? "" : "Demo mode: your study log is saved in browser localStorage.",
  );

  useEffect(() => {
    if (!isLive) return;
    let active = true;

    readStudySessionsForCurrentUser()
      .then((loaded) => {
        if (!active) return;
        setSessions(loaded);
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load study sessions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLive]);

  const totalMinutes = useMemo(
    () => sessions.reduce((sum, session) => sum + Number(session.minutes || 0), 0),
    [sessions],
  );
  const averageMinutes = sessions.length ? Math.round(totalMinutes / sessions.length) : 0;
  const subjectTotals = useMemo(() => {
    const counts = new Map<string, number>();
    for (const session of sessions) {
      const key = session.subject || "Frontend";
      counts.set(key, (counts.get(key) ?? 0) + Number(session.minutes || 0));
    }
    return Array.from(counts.entries());
  }, [sessions]);

  const persistSessions = async (updatedSessions: DemoStudySession[], successMessage: string) => {
    setSaving(true);
    setError("");
    try {
      await saveStudySessionsForCurrentUser(updatedSessions);
      setSessions(updatedSessions);
      setMessage(successMessage);
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save study sessions.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!draft.title.trim()) {
      setError("Please enter a study topic title before saving.");
      return;
    }

    if (Number(draft.minutes) <= 0) {
      setError("Minutes must be greater than 0.");
      return;
    }

    const nextSession: DemoStudySession = {
      id: createUuid(),
      title: draft.title.trim(),
      subject: draft.subject,
      minutes: Number(draft.minutes),
      session_date: draft.session_date || new Date().toISOString().slice(0, 10),
      created_at: new Date().toISOString(),
    };

    const ok = await persistSessions(
      [nextSession, ...sessions],
      isLive ? "Study session saved to Supabase." : "Study session saved locally.",
    );
    if (ok) {
      setDraft(createInitialSession());
    }
  };

  const handleDelete = async (id: string) => {
    const updated = sessions.filter((session) => session.id !== id);
    await persistSessions(
      updated,
      isLive ? "Study session removed from Supabase." : "Study session removed from your demo log.",
    );
  };

  return (
    <AppShell>
      <div className="p-6 md:p-10">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-violet-300">Learning</p>
            <h1 className="text-3xl font-semibold text-white">Study tracker</h1>
          </div>
          <ModeBadge isLive={isLive} />
        </div>

        <WorkspaceAlert loading={loading} error={error} />

        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total study</p>
            <p className="mt-3 text-3xl font-semibold text-white">{Number((totalMinutes / 60).toFixed(1))}h</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Sessions</p>
            <p className="mt-3 text-3xl font-semibold text-white">{sessions.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Average</p>
            <p className="mt-3 text-3xl font-semibold text-white">{averageMinutes}m</p>
          </div>
        </div>

        {subjectTotals.length > 0 ? (
          <div className="mb-8 flex flex-wrap gap-2">
            {subjectTotals.map(([subject, mins]) => (
              <span key={subject} className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
                {subject}: {mins}m
              </span>
            ))}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={handleSave} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-5 text-xl font-semibold text-white">Add study session</h2>

            <div className="space-y-4">
              <label className="block text-sm text-slate-300">
                Topic
                <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" placeholder="React state & TypeScript prep" />
              </label>

              <label className="block text-sm text-slate-300">
                Subject
                <select value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50">
                  <option>Frontend</option>
                  <option>DSA</option>
                  <option>Interview</option>
                  <option>Career Docs</option>
                  <option>Product</option>
                </select>
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm text-slate-300">
                  Minutes
                  <input type="number" min={15} step={15} value={draft.minutes} onChange={(event) => setDraft({ ...draft, minutes: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
                </label>

                <label className="block text-sm text-slate-300">
                  Date
                  <input type="date" value={draft.session_date} onChange={(event) => setDraft({ ...draft, session_date: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
                </label>
              </div>
            </div>

            <button type="submit" disabled={saving} className="mt-5 rounded-xl bg-violet-500 px-4 py-2.5 font-semibold text-white hover:bg-violet-400 disabled:opacity-60">
              {saving ? "Saving..." : "Save session"}
            </button>
            {message ? <p className="mt-4 text-sm text-sky-200">{message}</p> : null}
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-5 text-xl font-semibold text-white">Recent log</h2>
            <div className="space-y-3">
              {sessions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-sm text-slate-400">No study sessions yet. Capture your next focused session.</p>
              ) : (
                sessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <div>
                      <p className="font-medium text-white">{session.title}</p>
                      <p className="text-xs text-slate-400">{session.subject} • {session.session_date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200">{session.minutes} min</span>
                      <button type="button" disabled={saving} onClick={() => handleDelete(session.id)} className="text-xs text-red-300 hover:text-red-200 disabled:opacity-50">Delete</button>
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

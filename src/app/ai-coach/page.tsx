"use client";

import { AppShell } from "@/components/app-shell";
import { ModeBadge, WorkspaceAlert } from "@/components/workspace-status";
import { buildCoachInsights } from "@/lib/career-coach";
import {
  createUuid,
  getDemoCoachNotes,
  getDemoInterviewPlan,
  getDemoJobs,
  getDemoResume,
  getDemoStudySessions,
  getDemoTasks,
  type DemoInterviewQuestion,
  type DemoJob,
  type DemoResume,
  type DemoStudySession,
  type DemoTask,
} from "@/lib/demo-state";
import {
  isLiveDataEnabled,
  readCoachNotesForCurrentUser,
  readInterviewPlanForCurrentUser,
  readJobsForCurrentUser,
  readResumeForCurrentUser,
  readStudySessionsForCurrentUser,
  readTasksForCurrentUser,
  saveCoachNotesForCurrentUser,
  saveInterviewPlanForCurrentUser,
} from "@/lib/supabase-data";
import { useEffect, useMemo, useState } from "react";

const createStarterQuestions = (): DemoInterviewQuestion[] => [
  {
    id: createUuid(),
    category: "Behavioral",
    question: "Tell me about a project where you built or improved a user-facing web app.",
    answer: "Use Situation → Action → Result: state what the user needed, how you built it in React/TypeScript, and one concrete improvement (speed, clarity, or test coverage).",
    difficulty: "Core",
  },
  {
    id: createUuid(),
    category: "Technical",
    question: "How do you keep a React / Next.js UI fast, accessible, and bug-free?",
    answer: "Mention semantic HTML, keyboard navigation, keeping state minimal, server rendering/caching where appropriate, and automated unit tests.",
    difficulty: "Advanced",
  },
  {
    id: createUuid(),
    category: "Async / Team",
    question: "How do you communicate clearly in a remote or async engineering team?",
    answer: "Highlight concise written updates, linking PRs/screenshots, flagging blockers early, and writing clear README/issue notes.",
    difficulty: "Starter",
  },
];

export default function AICoachPage() {
  const isLive = isLiveDataEnabled();

  const [questions, setQuestions] = useState<DemoInterviewQuestion[]>(() =>
    isLive ? [] : getDemoInterviewPlan(),
  );
  const [notes, setNotes] = useState(() => (isLive ? "" : getDemoCoachNotes()));
  const [jobs, setJobs] = useState<DemoJob[]>(() => (isLive ? [] : getDemoJobs()));
  const [sessions, setSessions] = useState<DemoStudySession[]>(() =>
    isLive ? [] : getDemoStudySessions(),
  );
  const [tasks, setTasks] = useState<DemoTask[]>(() => (isLive ? [] : getDemoTasks()));
  const [resume, setResume] = useState<DemoResume>(() =>
    isLive ? { role: "", summary: "", skills: "", experience: "", updatedAt: "" } : getDemoResume(),
  );

  const [loading, setLoading] = useState(isLive);
  const [savingQuestions, setSavingQuestions] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [error, setError] = useState("");
  const [todayIso, setTodayIso] = useState("");
  const [message, setMessage] = useState(
    isLive ? "" : "Demo mode: interview prep is saved locally in your browser.",
  );

  useEffect(() => {
    let active = true;

    if (!isLive) {
      Promise.resolve().then(() => {
        if (active) setTodayIso(new Date().toISOString().slice(0, 10));
      });
      return () => {
        active = false;
      };
    }

    Promise.all([
      readInterviewPlanForCurrentUser(),
      readCoachNotesForCurrentUser(),
      readJobsForCurrentUser(),
      readStudySessionsForCurrentUser(),
      readTasksForCurrentUser(),
      readResumeForCurrentUser(),
    ])
      .then(
        ([
          loadedQuestions,
          loadedNotes,
          loadedJobs,
          loadedSessions,
          loadedTasks,
          loadedResume,
        ]) => {
          if (!active) return;
          setQuestions(loadedQuestions);
          setNotes(loadedNotes);
          setJobs(loadedJobs);
          setSessions(loadedSessions);
          setTasks(loadedTasks);
          setResume(loadedResume);
          setTodayIso(new Date().toISOString().slice(0, 10));
          setError("");
        },
      )
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load interview prep.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLive]);

  const insights = useMemo(
    () => buildCoachInsights({ jobs, resume, sessions, tasks, todayIso }),
    [jobs, resume, sessions, tasks, todayIso],
  );

  const handleQuestionChange = (id: string, field: keyof DemoInterviewQuestion, value: string) => {
    setQuestions((current) =>
      current.map((question) => (question.id === id ? { ...question, [field]: value } : question)),
    );
  };

  const handleSaveQuestions = async (nextQuestions = questions, successText?: string) => {
    setSavingQuestions(true);
    setError("");
    try {
      await saveInterviewPlanForCurrentUser(nextQuestions);
      setQuestions(nextQuestions);
      setMessage(
        successText ??
          (isLive ? "Practice questions saved to Supabase." : "Practice questions saved locally."),
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save practice questions.");
    } finally {
      setSavingQuestions(false);
    }
  };

  const handleAddQuestion = () => {
    const newQuestion: DemoInterviewQuestion = {
      id: createUuid(),
      category: "Frontend",
      question: "New practice question",
      answer: "",
      difficulty: "Core",
    };
    setQuestions((current) => [newQuestion, ...current]);
  };

  const handleDeleteQuestion = async (id: string) => {
    const updated = questions.filter((question) => question.id !== id);
    await handleSaveQuestions(
      updated,
      isLive ? "Question removed from Supabase." : "Question removed locally.",
    );
  };

  const handleLoadStarters = async () => {
    const starters = createStarterQuestions();
    await handleSaveQuestions(
      starters,
      isLive ? "Starter questions added to Supabase." : "Starter questions loaded.",
    );
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    setError("");
    try {
      await saveCoachNotesForCurrentUser(notes);
      setMessage(isLive ? "Coach notes saved to Supabase." : "Coach notes saved locally.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save coach notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <AppShell>
      <div className="p-6 md:p-10">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-300">Interview prep</p>
            <h1 className="text-3xl font-semibold text-white">Career coach</h1>
          </div>
          <ModeBadge isLive={isLive} />
        </div>

        <WorkspaceAlert loading={loading} error={error} />

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-white">Practice questions</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  + Add question
                </button>
                <button
                  type="button"
                  disabled={savingQuestions}
                  onClick={() => handleSaveQuestions()}
                  className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
                >
                  {savingQuestions ? "Saving..." : "Save questions"}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {questions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-5 text-sm text-slate-400">
                  <p>No practice questions saved yet.</p>
                  <button
                    type="button"
                    disabled={savingQuestions}
                    onClick={handleLoadStarters}
                    className="mt-3 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25"
                  >
                    Load starter frontend questions
                  </button>
                </div>
              ) : (
                questions.map((question) => (
                  <div key={question.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <input
                        value={question.category}
                        onChange={(event) => handleQuestionChange(question.id, "category", event.target.value)}
                        className="w-36 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-sky-200"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={question.difficulty}
                          onChange={(event) => handleQuestionChange(question.id, "difficulty", event.target.value)}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                        >
                          <option>Starter</option>
                          <option>Core</option>
                          <option>Advanced</option>
                        </select>
                        <button
                          type="button"
                          disabled={savingQuestions}
                          onClick={() => handleDeleteQuestion(question.id)}
                          className="text-xs text-red-300 hover:text-red-200 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <input
                      value={question.question}
                      onChange={(event) => handleQuestionChange(question.id, "question", event.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50"
                    />
                    <textarea
                      value={question.answer}
                      onChange={(event) => handleQuestionChange(question.id, "answer", event.target.value)}
                      placeholder="Write your STAR / technical talking points..."
                      rows={4}
                      className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50"
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-4 text-xl font-semibold text-white">Coach notes</h2>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Keep your weekly interview prep focus and key reminders here..."
                rows={6}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50"
              />
              <button
                type="button"
                disabled={savingNotes}
                onClick={handleSaveNotes}
                className="mt-4 rounded-xl bg-violet-500 px-4 py-2.5 font-semibold text-white hover:bg-violet-400 disabled:opacity-60"
              >
                {savingNotes ? "Saving..." : "Save notes"}
              </button>
              {message ? <p className="mt-3 text-sm text-sky-200">{message}</p> : null}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="mb-4 text-xl font-semibold text-white">Personalized insights</h2>
              <div className="space-y-3">
                {insights.map((insight) => (
                  <div key={insight.title} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
                    <p className="mb-1 font-semibold text-sky-200">{insight.title}</p>
                    <p>{insight.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

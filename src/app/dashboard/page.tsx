"use client";

import Link from "next/link";
import { Activity, BriefcaseBusiness, CalendarClock, ChartNoAxesCombined, CircleCheckBig, Clock3, GraduationCap } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ModeBadge, WorkspaceAlert } from "@/components/workspace-status";
import { buildCoachInsights } from "@/lib/career-coach";
import {
  createUuid,
  getDemoJobs,
  getDemoProfile,
  getDemoResume,
  getDemoStudySessions,
  getDemoTasks,
  type DemoJob,
  type DemoProfile,
  type DemoResume,
  type DemoStudySession,
  type DemoTask,
} from "@/lib/demo-state";
import {
  getCurrentUserProfile,
  isLiveDataEnabled,
  readJobsForCurrentUser,
  readResumeForCurrentUser,
  readStudySessionsForCurrentUser,
  readTasksForCurrentUser,
  saveTasksForCurrentUser,
} from "@/lib/supabase-data";
import { useEffect, useMemo, useState } from "react";

export default function DashboardPage() {
  const isLive = isLiveDataEnabled();

  const [jobs, setJobs] = useState<DemoJob[]>(() => (isLive ? [] : getDemoJobs()));
  const [sessions, setSessions] = useState<DemoStudySession[]>(() => (isLive ? [] : getDemoStudySessions()));
  const [tasks, setTasks] = useState<DemoTask[]>(() => (isLive ? [] : getDemoTasks()));
  const [resume, setResume] = useState<DemoResume>(() =>
    isLive
      ? { role: "", summary: "", skills: "", experience: "", updatedAt: "" }
      : getDemoResume(),
  );
  const [profile, setProfile] = useState<DemoProfile>(() =>
    isLive
      ? { name: "", email: "", title: "", preferredFocus: "" }
      : getDemoProfile(),
  );
  const [loading, setLoading] = useState(isLive);
  const [error, setError] = useState("");
  const [todayIso, setTodayIso] = useState("");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<DemoTask["priority"]>("Medium");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [savingTasks, setSavingTasks] = useState(false);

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
      readJobsForCurrentUser(),
      readStudySessionsForCurrentUser(),
      readTasksForCurrentUser(),
      readResumeForCurrentUser(),
      getCurrentUserProfile(),
    ])
      .then(([loadedJobs, loadedSessions, loadedTasks, loadedResume, loadedProfile]) => {
        if (!active) return;
        setJobs(loadedJobs);
        setSessions(loadedSessions);
        setTasks(loadedTasks);
        setResume(loadedResume);
        if (loadedProfile) {
          setProfile(loadedProfile);
        }
        setTodayIso(new Date().toISOString().slice(0, 10));
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLive]);

  const persistTasks = async (nextTasks: DemoTask[]) => {
    setSavingTasks(true);
    setError("");
    try {
      await saveTasksForCurrentUser(nextTasks);
      setTasks(nextTasks);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update tasks.");
    } finally {
      setSavingTasks(false);
    }
  };

  const handleAddTask = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!taskTitle.trim()) return;

    const nextTask: DemoTask = {
      id: createUuid(),
      title: taskTitle.trim(),
      priority: taskPriority,
      due_date: taskDueDate,
      completed: false,
      created_at: new Date().toISOString(),
    };

    await persistTasks([nextTask, ...tasks]);
    setTaskTitle("");
    setTaskDueDate("");
  };

  const handleToggleTask = async (id: string) => {
    const updated = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task,
    );
    await persistTasks(updated);
  };

  const handleDeleteTask = async (id: string) => {
    const updated = tasks.filter((task) => task.id !== id);
    await persistTasks(updated);
  };

  const totalMinutes = useMemo(
    () => sessions.reduce((sum, session) => sum + Number(session.minutes || 0), 0),
    [sessions],
  );
  const interviewCount = jobs.filter((job) => job.status === "Interview").length;
  const offerCount = jobs.filter((job) => job.status === "Offer").length;
  const totalJobs = jobs.length;

  const stats = [
    { label: "Applications", value: totalJobs, icon: BriefcaseBusiness, tone: "blue" },
    { label: "Interview rate", value: `${totalJobs ? Math.min(100, Math.round((interviewCount / totalJobs) * 100)) : 0}%`, icon: ChartNoAxesCombined, tone: "purple" },
    { label: "Offer rate", value: `${totalJobs ? Math.min(100, Math.round((offerCount / totalJobs) * 100)) : 0}%`, icon: CircleCheckBig, tone: "green" },
    { label: "Study hours", value: `${Number((totalMinutes / 60).toFixed(1))}h`, icon: GraduationCap, tone: "amber" },
  ];

  const coachInsights = useMemo(
    () => buildCoachInsights({ jobs, resume, sessions, tasks, todayIso }),
    [jobs, resume, sessions, tasks, todayIso],
  );

  const jobsList = jobs.length === 0 ? (
    <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-sm text-slate-400">
      <p>No jobs yet. Your saved applications will appear here.</p>
      <Link href="/jobs" className="mt-2 inline-block font-medium text-sky-300 hover:text-sky-200">
        Add your first application →
      </Link>
    </div>
  ) : (
    jobs.slice(0, 5).map((job) => (
      <div key={job.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
        <div className="mb-2 flex items-start justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-white">{job.company}</p>
            <p className="text-sm text-slate-300">{job.role}</p>
          </div>
          <span className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-1 text-xs font-medium text-sky-200">
            {job.status}
          </span>
        </div>
        <div className="flex flex-wrap gap-3 text-sm text-slate-400">
          <span>{job.location || "Remote"}</span>
          <span>•</span>
          <span>{job.salary || "Salary not set"}</span>
          <span>•</span>
          <span>{job.application_date || job.created_at.slice(0, 10)}</span>
        </div>
      </div>
    ))
  );

  const tasksList = tasks.length === 0 ? (
    <p className="text-sm text-slate-400">No tasks saved yet.</p>
  ) : (
    tasks.map((task) => (
      <div key={task.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/80 p-3 text-sm text-slate-300">
        <button
          type="button"
          disabled={savingTasks}
          onClick={() => handleToggleTask(task.id)}
          className="flex flex-1 items-center gap-3 text-left"
        >
          <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${task.completed ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-slate-600"}`}>
            {task.completed ? "✓" : ""}
          </span>
          <div>
            <p className={`font-medium ${task.completed ? "text-slate-400 line-through" : "text-white"}`}>{task.title}</p>
            <p className="text-xs text-slate-400">Due {task.due_date || "No date"}</p>
          </div>
        </button>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${task.completed ? "bg-emerald-500/20 text-emerald-200" : task.priority === "High" ? "bg-red-500/20 text-red-200" : task.priority === "Medium" ? "bg-amber-500/20 text-amber-200" : "bg-slate-700 text-slate-200"}`}>
            {task.completed ? "Done" : task.priority}
          </span>
          <button
            type="button"
            disabled={savingTasks}
            onClick={() => handleDeleteTask(task.id)}
            className="text-xs text-red-300 hover:text-red-200 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    ))
  );

  return (
    <AppShell userEmail={profile.email || undefined}>
      <div className="p-6 md:p-10">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-sky-300">Overview</p>
            <h1 className="text-3xl font-semibold text-white">Career dashboard</h1>
          </div>
          <ModeBadge isLive={isLive} />
        </div>

        <WorkspaceAlert loading={loading} error={error} />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-slate-950/20">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-sm text-slate-400">{label}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone === "blue" ? "bg-sky-500/10 text-sky-300" : tone === "purple" ? "bg-violet-500/10 text-violet-300" : tone === "green" ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-300"}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="text-3xl font-semibold text-white">{value}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Applications pipeline</h2>
              <span className="rounded-full bg-slate-800 px-2 py-1 text-xs uppercase tracking-wide text-slate-300">
                {isLive ? "Synced" : "Demo"}
              </span>
            </div>

            <div className="space-y-4">
              {jobsList}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 flex items-center gap-2 text-slate-200">
                <CalendarClock className="h-4 w-4 text-sky-300" />
                <h2 className="text-xl font-semibold">Upcoming deadlines</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-300">
                {jobs.filter((job) => job.follow_up_date).slice(0, 3).map((job) => (
                  <li key={job.id} className="rounded-lg bg-slate-950/80 p-3">{job.company} follow-up — {job.follow_up_date}</li>
                ))}
                {jobs.filter((job) => job.follow_up_date).length === 0 ? <li className="rounded-lg bg-slate-950/80 p-3">No follow-up dates yet.</li> : null}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="mb-4 flex items-center gap-2 text-slate-200">
                <Clock3 className="h-4 w-4 text-violet-300" />
                <h2 className="text-xl font-semibold">This week</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="mb-2 flex justify-between text-sm text-slate-300">
                    <span>Study progress</span>
                    <span>{Number((totalMinutes / 60).toFixed(1))}/3h</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-500" style={{ width: `${Math.min(100, (totalMinutes / 180) * 100)}%` }} />
                  </div>
                </div>
                <p className="text-sm text-slate-400">
                  {profile.email ? `Signed in as ${profile.email}` : "Loading account..."}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center gap-2 text-slate-200">
              <Activity className="h-4 w-4 text-emerald-300" />
              <h2 className="text-xl font-semibold">Tasks</h2>
            </div>

            <form onSubmit={handleAddTask} className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
              <input
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="Add next task (e.g. Apply to 3 frontend internships)"
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50"
              />
              <select
                value={taskPriority}
                onChange={(event) => setTaskPriority(event.target.value as DemoTask["priority"])}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <input
                type="date"
                value={taskDueDate}
                onChange={(event) => setTaskDueDate(event.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-50"
              />
              <button
                type="submit"
                disabled={savingTasks}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                Add
              </button>
            </form>

            <div className="space-y-3">
              {tasksList}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Coach summary</h2>
              <Link href="/ai-coach" className="text-xs font-medium text-sky-300 hover:text-sky-200">
                Open coach →
              </Link>
            </div>
            <div className="space-y-3">
              {coachInsights.slice(0, 2).map((insight) => (
                <div key={insight.title} className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-sm text-slate-300">
                  <p className="mb-1.5 font-semibold text-sky-200">{insight.title}</p>
                  <p>{insight.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

import { createClient } from "@/lib/supabase";
import {
  getDemoAuth,
  getDemoCoachNotes,
  getDemoInterviewPlan,
  getDemoJobs,
  getDemoProfile,
  getDemoResume,
  getDemoStudySessions,
  getDemoTasks,
  isUuid,
  saveDemoCoachNotes,
  saveDemoInterviewPlan,
  saveDemoJobs,
  saveDemoProfile,
  saveDemoResume,
  saveDemoStudySessions,
  saveDemoTasks,
  type DemoInterviewQuestion,
  type DemoJob,
  type DemoProfile,
  type DemoResume,
  type DemoStudySession,
  type DemoTask,
} from "@/lib/demo-state";

export type SupabaseMode = "demo" | "live";

type SyncableTable = "jobs" | "study_sessions" | "tasks" | "interview_questions";

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string" &&
    (error as { message: string }).message.trim().length > 0
  ) {
    return (error as { message: string }).message;
  }

  return fallback;
}

function toError(error: unknown, fallback: string): Error {
  if (error instanceof Error) return error;
  return new Error(getErrorMessage(error, fallback));
}

export function isLiveDataEnabled() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function isMissingSessionError(error: { name?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.name === "AuthSessionMissingError" ||
    error.message?.toLowerCase().includes("auth session missing") === true
  );
}

async function getLiveClientAndOptionalUser() {
  const supabase = createClient();
  if (!supabase) {
    throw new Error("Supabase client could not be initialized.");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    if (isMissingSessionError(error)) {
      return { supabase, user: null };
    }
    throw toError(error, "Supabase authentication failed.");
  }

  return { supabase, user };
}

async function getLiveContext() {
  const { supabase, user } = await getLiveClientAndOptionalUser();

  if (!user) {
    throw new Error("Authentication required. Please sign in to continue.");
  }

  return { supabase, user };
}

async function syncUserRows<T extends { id: string; user_id: string }>(
  table: SyncableTable,
  userId: string,
  rows: T[],
) {
  const { supabase } = await getLiveContext();

  for (const row of rows) {
    if (!isUuid(row.id)) {
      throw new Error(`Invalid UUID "${row.id}" for ${table}.`);
    }
  }

  if (rows.length > 0) {
    const { error: upsertError } = await supabase
      .from(table)
      .upsert(rows, { onConflict: "id" });

    if (upsertError) {
      throw toError(upsertError, `Failed to save ${table}.`);
    }
  }

  const { data: existingRows, error: fetchIdsError } = await supabase
    .from(table)
    .select("id")
    .eq("user_id", userId);

  if (fetchIdsError) {
    throw toError(fetchIdsError, `Failed to read ${table}.`);
  }

  const keepIds = new Set(rows.map((row) => row.id));
  const idsToDelete = (existingRows ?? [])
    .map((row) => row.id as string)
    .filter((id) => !keepIds.has(id));

  if (idsToDelete.length > 0) {
    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .eq("user_id", userId)
      .in("id", idsToDelete);

    if (deleteError) {
      throw toError(deleteError, `Failed to delete removed ${table}.`);
    }
  }
}

export async function getCurrentUserProfile(): Promise<DemoProfile | null> {
  if (!isLiveDataEnabled()) {
    return getDemoAuth() ?? getDemoProfile();
  }

  const { supabase, user } = await getLiveClientAndOptionalUser();
  if (!user) {
    return null;
  }

  const { data, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, email, title, preferred_focus")
    .or(`id.eq.${user.id},user_id.eq.${user.id}`)
    .limit(1)
    .maybeSingle();

  if (profileError) {
    throw toError(profileError, "Failed to load profile.");
  }

  return {
    name: data?.full_name || user.user_metadata?.full_name || "",
    email: data?.email || user.email || "",
    title: data?.title || user.user_metadata?.title || "",
    preferredFocus: data?.preferred_focus || user.user_metadata?.preferred_focus || "",
  };
}

export async function saveProfileForCurrentUser(profile: DemoProfile) {
  if (!isLiveDataEnabled()) {
    saveDemoProfile(profile);
    return;
  }

  const { supabase, user } = await getLiveContext();
  const payload = {
    full_name: profile.name,
    email: profile.email || user.email || "",
    title: profile.title,
    preferred_focus: profile.preferredFocus,
    updated_at: new Date().toISOString(),
  };

  const { data: existing, error: lookupError } = await supabase
    .from("profiles")
    .select("id")
    .or(`id.eq.${user.id},user_id.eq.${user.id}`)
    .limit(1)
    .maybeSingle();

  if (lookupError) {
    throw toError(lookupError, "Failed to check profile.");
  }

  if (existing?.id) {
    const { error: updateError } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", existing.id);

    if (updateError) {
      throw toError(updateError, "Failed to update profile.");
    }
    return;
  }

  const { error: insertError } = await supabase.from("profiles").insert({
    id: user.id,
    user_id: user.id,
    ...payload,
  });

  if (insertError) {
    throw toError(insertError, "Failed to create profile.");
  }
}

export async function readJobsForCurrentUser(): Promise<DemoJob[]> {
  if (!isLiveDataEnabled()) {
    return getDemoJobs();
  }

  const { supabase, user } = await getLiveContext();

  const { data, error: jobsError } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (jobsError) {
    throw toError(jobsError, "Failed to load jobs.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    company: row.company,
    role: row.role,
    status: (row.status as DemoJob["status"]) || "Applied",
    location: row.location ?? "",
    salary: row.salary ?? "",
    url: row.url ?? "",
    application_date: row.application_date ?? "",
    follow_up_date: row.follow_up_date ?? "",
    notes: row.notes ?? "",
    created_at: row.created_at ?? new Date().toISOString(),
  }));
}

export async function saveJobsForCurrentUser(jobs: DemoJob[]) {
  if (!isLiveDataEnabled()) {
    saveDemoJobs(jobs);
    return;
  }

  const { user } = await getLiveContext();
  const rowPayload = jobs.map((job) => ({
    id: job.id,
    user_id: user.id,
    company: job.company,
    role: job.role,
    status: job.status,
    location: job.location,
    salary: job.salary,
    url: job.url,
    application_date: job.application_date || null,
    follow_up_date: job.follow_up_date || null,
    notes: job.notes,
    recruiter: "",
    updated_at: new Date().toISOString(),
  }));

  await syncUserRows("jobs", user.id, rowPayload);
}

export async function readStudySessionsForCurrentUser(): Promise<DemoStudySession[]> {
  if (!isLiveDataEnabled()) {
    return getDemoStudySessions();
  }

  const { supabase, user } = await getLiveContext();

  const { data, error: studyError } = await supabase
    .from("study_sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("session_date", { ascending: false });

  if (studyError) {
    throw toError(studyError, "Failed to load study sessions.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title ?? row.topic ?? "",
    minutes: row.minutes,
    session_date: row.session_date ?? (row.created_at ? String(row.created_at).slice(0, 10) : ""),
    subject: row.subject ?? "Frontend",
    created_at: row.created_at,
  }));
}

export async function saveStudySessionsForCurrentUser(sessions: DemoStudySession[]) {
  if (!isLiveDataEnabled()) {
    saveDemoStudySessions(sessions);
    return;
  }

  const { user } = await getLiveContext();
  const rows = sessions.map((session) => ({
    id: session.id,
    user_id: user.id,
    title: session.title,
    subject: session.subject,
    minutes: session.minutes,
    session_date: session.session_date,
  }));

  await syncUserRows("study_sessions", user.id, rows);
}

export async function readResumeForCurrentUser(): Promise<DemoResume> {
  if (!isLiveDataEnabled()) {
    return getDemoResume();
  }

  const { supabase, user } = await getLiveContext();

  const { data, error: resumeError } = await supabase
    .from("resume_drafts")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (resumeError) {
    throw toError(resumeError, "Failed to load resume draft.");
  }

  if (!data) {
    return {
      role: "",
      summary: "",
      skills: "",
      experience: "",
      updatedAt: "",
    };
  }

  return {
    role: data.role ?? "",
    summary: data.summary ?? "",
    skills: data.skills ?? "",
    experience: data.experience ?? "",
    updatedAt: data.updated_at ? new Date(data.updated_at).toISOString().slice(0, 10) : "",
  };
}

export async function saveResumeForCurrentUser(resume: DemoResume) {
  if (!isLiveDataEnabled()) {
    saveDemoResume(resume);
    return;
  }

  const { supabase, user } = await getLiveContext();

  const { error: upsertError } = await supabase.from("resume_drafts").upsert(
    {
      user_id: user.id,
      role: resume.role,
      summary: resume.summary,
      skills: resume.skills,
      experience: resume.experience,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (upsertError) {
    throw toError(upsertError, "Failed to save resume draft.");
  }
}

export async function readTasksForCurrentUser(): Promise<DemoTask[]> {
  if (!isLiveDataEnabled()) {
    return getDemoTasks();
  }

  const { supabase, user } = await getLiveContext();

  const { data, error: tasksError } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("due_date", { ascending: true });

  if (tasksError) {
    throw toError(tasksError, "Failed to load tasks.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    priority: (row.priority as DemoTask["priority"]) || "Medium",
    due_date: row.due_date ?? "",
    completed: Boolean(row.completed),
    created_at: row.created_at,
  }));
}

export async function saveTasksForCurrentUser(tasks: DemoTask[]) {
  if (!isLiveDataEnabled()) {
    saveDemoTasks(tasks);
    return;
  }

  const { user } = await getLiveContext();
  const rows = tasks.map((task) => ({
    id: task.id,
    user_id: user.id,
    title: task.title,
    priority: task.priority,
    due_date: task.due_date || null,
    completed: task.completed,
    updated_at: new Date().toISOString(),
  }));

  await syncUserRows("tasks", user.id, rows);
}

export async function readInterviewPlanForCurrentUser(): Promise<DemoInterviewQuestion[]> {
  if (!isLiveDataEnabled()) {
    return getDemoInterviewPlan();
  }

  const { supabase, user } = await getLiveContext();

  const { data, error: questionsError } = await supabase
    .from("interview_questions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (questionsError) {
    throw toError(questionsError, "Failed to load interview questions.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    category: row.category,
    question: row.question,
    answer: row.answer,
    difficulty: row.difficulty,
  }));
}

export async function saveInterviewPlanForCurrentUser(plan: DemoInterviewQuestion[]) {
  if (!isLiveDataEnabled()) {
    saveDemoInterviewPlan(plan);
    return;
  }

  const { user } = await getLiveContext();
  const rows = plan.map((question) => ({
    id: question.id,
    user_id: user.id,
    category: question.category,
    question: question.question,
    answer: question.answer,
    difficulty: question.difficulty,
    updated_at: new Date().toISOString(),
  }));

  await syncUserRows("interview_questions", user.id, rows);
}

export async function saveCoachNotesForCurrentUser(notes: string) {
  if (!isLiveDataEnabled()) {
    saveDemoCoachNotes(notes);
    return;
  }

  const { supabase, user } = await getLiveContext();

  const { error } = await supabase.from("coach_notes").upsert(
    {
      user_id: user.id,
      notes,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) {
    throw toError(error, "Failed to save coach notes.");
  }
}

export async function readCoachNotesForCurrentUser(): Promise<string> {
  if (!isLiveDataEnabled()) {
    return getDemoCoachNotes();
  }

  const { supabase, user } = await getLiveContext();

  const { data, error: notesError } = await supabase
    .from("coach_notes")
    .select("notes")
    .eq("user_id", user.id)
    .maybeSingle();

  if (notesError) {
    throw toError(notesError, "Failed to load coach notes.");
  }

  return data?.notes ?? "";
}

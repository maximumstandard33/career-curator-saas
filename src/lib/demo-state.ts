export type DemoJobStatus =
  | "Saved"
  | "Applied"
  | "Assessment"
  | "Interview"
  | "Offer"
  | "Rejected";

export type DemoJob = {
  id: string;
  company: string;
  role: string;
  status: DemoJobStatus;
  location: string;
  salary: string;
  url: string;
  application_date: string;
  follow_up_date: string;
  notes: string;
  created_at: string;
};

export type DemoStudySession = {
  id: string;
  title: string;
  minutes: number;
  session_date: string;
  subject: string;
  created_at: string;
};

export type DemoTask = {
  id: string;
  title: string;
  priority: "Low" | "Medium" | "High";
  due_date: string;
  completed: boolean;
  created_at: string;
};

export type DemoProfile = {
  name: string;
  email: string;
  title: string;
  preferredFocus: string;
};

export type DemoResume = {
  role: string;
  summary: string;
  skills: string;
  experience: string;
  updatedAt: string;
};

export type DemoInterviewQuestion = {
  id: string;
  category: string;
  question: string;
  answer: string;
  difficulty: "Starter" | "Core" | "Advanced";
};

export const STORAGE_KEYS = {
  auth: "career-curator-demo-auth",
  jobs: "career-curator-demo-jobs",
  study: "career-curator-demo-study",
  tasks: "career-curator-demo-tasks",
  profile: "career-curator-demo-profile",
  resume: "career-curator-demo-resume",
  interview: "career-curator-demo-interview",
  coachNotes: "career-curator-demo-coach-notes",
};

export const DEMO_SESSION_COOKIE = "career-curator-demo-session";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function createUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16);
    const value = char === "x" ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function isSupabaseConfigured() {
  return Boolean(
    typeof process !== "undefined" &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function withDemoCookie(profile: DemoProfile | null) {
  if (typeof document === "undefined") return;

  if (!profile) {
    document.cookie = `${DEMO_SESSION_COOKIE}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    return;
  }

  const encoded = encodeURIComponent(JSON.stringify(profile));
  document.cookie = `${DEMO_SESSION_COOKIE}=${encoded}; Path=/; Max-Age=604800; SameSite=Lax`;
}

export function getDemoAuth(): DemoProfile | null {
  const existing = readStorage<DemoProfile | null>(STORAGE_KEYS.auth, null);
  if (existing) {
    return existing;
  }

  if (typeof document === "undefined") {
    return null;
  }

  const cookieValue = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${DEMO_SESSION_COOKIE}=`));

  if (!cookieValue) {
    return null;
  }

  try {
    const raw = decodeURIComponent(cookieValue.split("=").slice(1).join("="));
    return JSON.parse(raw) as DemoProfile;
  } catch {
    return null;
  }
}

export function saveDemoAuth(profile: DemoProfile | null) {
  if (profile) {
    writeStorage(STORAGE_KEYS.auth, profile);
    writeStorage(STORAGE_KEYS.profile, profile);
    withDemoCookie(profile);
    return;
  }

  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEYS.auth);
    window.localStorage.removeItem(STORAGE_KEYS.profile);
  }

  withDemoCookie(null);
}

export function clearDemoAuth() {
  saveDemoAuth(null);
}

export function getDemoProfile(): DemoProfile {
  return readStorage<DemoProfile>(STORAGE_KEYS.profile, {
    name: "Demo User",
    email: "demo@careercurator.app",
    title: "Career switcher",
    preferredFocus: "Frontend role search",
  });
}

export function saveDemoProfile(profile: DemoProfile) {
  writeStorage(STORAGE_KEYS.profile, profile);
  writeStorage(STORAGE_KEYS.auth, profile);
  withDemoCookie(profile);
}

export function getDemoJobs(): DemoJob[] {
  return readStorage<DemoJob[]>(STORAGE_KEYS.jobs, [
    {
      id: "job-1",
      company: "Northstar Labs",
      role: "Frontend Engineer",
      status: "Interview",
      location: "Remote",
      salary: "$130k",
      url: "https://example.com/northstar",
      application_date: "2026-10-15",
      follow_up_date: "2026-10-29",
      notes: "Portfolio reviewed; scheduling final round.",
      created_at: "2026-10-15T09:00:00.000Z",
    },
    {
      id: "job-2",
      company: "Bloom & Co",
      role: "Product Analyst",
      status: "Applied",
      location: "New York, NY",
      salary: "$115k",
      url: "https://example.com/bloom",
      application_date: "2026-10-18",
      follow_up_date: "2026-10-30",
      notes: "Follow-up due in 2 days.",
      created_at: "2026-10-18T12:00:00.000Z",
    },
    {
      id: "job-3",
      company: "Harbor Studio",
      role: "UX Engineer",
      status: "Offer",
      location: "San Francisco, CA",
      salary: "$145k",
      url: "https://example.com/harbor",
      application_date: "2026-10-07",
      follow_up_date: "2026-10-26",
      notes: "Strong offer discussion, final negotiation started.",
      created_at: "2026-10-07T10:30:00.000Z",
    },
  ]);
}

export function saveDemoJobs(jobs: DemoJob[]) {
  writeStorage(STORAGE_KEYS.jobs, jobs);
}

export function getDemoStudySessions(): DemoStudySession[] {
  return readStorage<DemoStudySession[]>(STORAGE_KEYS.study, [
    { id: "s-1", title: "System Design review", minutes: 90, session_date: "2026-10-27", subject: "DSA", created_at: "2026-10-27T09:00:00.000Z" },
    { id: "s-2", title: "Tailwind UI lab", minutes: 60, session_date: "2026-10-26", subject: "Frontend", created_at: "2026-10-26T10:00:00.000Z" },
    { id: "s-3", title: "Behavioral interview practice", minutes: 45, session_date: "2026-10-25", subject: "Interview", created_at: "2026-10-25T18:00:00.000Z" },
    { id: "s-4", title: "Resume bullet rewrite", minutes: 35, session_date: "2026-10-24", subject: "Career Docs", created_at: "2026-10-24T16:20:00.000Z" },
  ]);
}

export function saveDemoStudySessions(sessions: DemoStudySession[]) {
  writeStorage(STORAGE_KEYS.study, sessions);
}

export function getDemoTasks(): DemoTask[] {
  return readStorage<DemoTask[]>(STORAGE_KEYS.tasks, [
    { id: "t-1", title: "Send follow-up to Northstar recruiter", priority: "High", due_date: "2026-10-29", completed: false, created_at: "2026-10-27T12:00:00.000Z" },
    { id: "t-2", title: "Update resume keyword alignment", priority: "Medium", due_date: "2026-10-31", completed: false, created_at: "2026-10-27T13:00:00.000Z" },
    { id: "t-3", title: "Practice storytelling answer", priority: "High", due_date: "2026-11-01", completed: true, created_at: "2026-10-27T09:00:00.000Z" },
  ]);
}

export function saveDemoTasks(tasks: DemoTask[]) {
  writeStorage(STORAGE_KEYS.tasks, tasks);
}

export function getDemoResume(): DemoResume {
  return readStorage<DemoResume>(STORAGE_KEYS.resume, {
    role: "Frontend Engineer",
    summary: "Product-focused frontend engineer building polished user experiences and shipping accessible, measurable interfaces.",
    skills: "React, TypeScript, Tailwind, testing, accessibility, product thinking",
    experience: "Built dashboard interfaces, improved onboarding conversion, and simplified internal tools with measurable UX wins.",
    updatedAt: "2026-10-28",
  });
}

export function saveDemoResume(resume: DemoResume) {
  writeStorage(STORAGE_KEYS.resume, resume);
}

export function getDemoInterviewPlan(): DemoInterviewQuestion[] {
  return readStorage<DemoInterviewQuestion[]>(STORAGE_KEYS.interview, [
    {
      id: "iq-1",
      category: "Behavioral",
      question: "Tell me about a project where you improved a user-facing workflow.",
      answer: "Describe the problem, the user impact, and the measurable result. Focus on tradeoffs and how you validated the change.",
      difficulty: "Core",
    },
    {
      id: "iq-2",
      category: "Technical",
      question: "How do you make a UI feel fast and responsive for users?",
      answer: "Mention lazy loading, code splitting, measurable performance checks, and accessibility while keeping the experience smooth.",
      difficulty: "Advanced",
    },
    {
      id: "iq-3",
      category: "Product",
      question: "How do you prioritize work when stakeholders disagree?",
      answer: "Frame the decision around user outcomes, business value, and data. Keep tradeoffs transparent and aligned to the bigger goal.",
      difficulty: "Core",
    },
    {
      id: "iq-4",
      category: "Career",
      question: "Why are you looking for a new role, and why this company?",
      answer: "Tie your motivation to growth, impact, and fit. Keep it personal, concise, and specific to the role and product area.",
      difficulty: "Starter",
    },
  ]);
}

export function saveDemoInterviewPlan(plan: DemoInterviewQuestion[]) {
  writeStorage(STORAGE_KEYS.interview, plan);
}

export function getDemoCoachNotes(): string {
  return readStorage<string>(STORAGE_KEYS.coachNotes, "Prioritize one behavioral answer and one technical answer this week. Keep examples measurable and concise.");
}

export function saveDemoCoachNotes(note: string) {
  writeStorage(STORAGE_KEYS.coachNotes, note);
}

export function resetDemoData() {
  if (typeof window === "undefined") return;

  Object.values(STORAGE_KEYS).forEach((key) => {
    window.localStorage.removeItem(key);
  });

  withDemoCookie(null);
}

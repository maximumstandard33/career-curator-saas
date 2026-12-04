import type { CoachInsight, Job, ResumeVersion, StudySession, TaskItem } from "@/lib/types";

export const demoJobs: Job[] = [
  {
    id: "job-1",
    company: "Northstar Labs",
    role: "Frontend Engineer",
    status: "Interview",
    location: "Remote",
    salary: "$130k",
    url: "https://example.com/jobs/northstar",
    date: "2026-10-15",
    lastUpdated: "2026-10-26",
    notes: "Portfolio reviewed; scheduling final round with design lead.",
    recruiter: "Alicia Morgan",
  },
  {
    id: "job-2",
    company: "Bloom & Co",
    role: "Product Analyst",
    status: "Applied",
    location: "New York, NY",
    salary: "$115k",
    url: "https://example.com/jobs/bloom",
    date: "2026-10-18",
    lastUpdated: "2026-10-24",
    notes: "Follow-up due in 2 days. Worked on case study summary.",
    recruiter: "Priya Nair",
  },
  {
    id: "job-3",
    company: "Aster Cloud",
    role: "Full-Stack Developer",
    status: "Assessment",
    location: "Austin, TX",
    salary: "$145k",
    url: "https://example.com/jobs/aster",
    date: "2026-10-20",
    lastUpdated: "2026-10-27",
    notes: "Technical take-home assignment due Friday.",
    recruiter: "Daniel Moore",
  },
];

export const demoStudySessions: StudySession[] = [
  { id: "s-1", title: "System Design review", minutes: 90, date: "2026-10-27", subject: "DSA" },
  { id: "s-2", title: "Tailwind UI lab", minutes: 60, date: "2026-10-26", subject: "Frontend" },
  { id: "s-3", title: "Behavioral interview practice", minutes: 45, date: "2026-10-25", subject: "Interview" },
  { id: "s-4", title: "Resume metrics rewrite", minutes: 35, date: "2026-10-24", subject: "Career" },
];

export const demoResumes: ResumeVersion[] = [
  { id: "r-1", name: "Product Engineer Resume", role: "Frontend Engineer", completion: 86, updatedAt: "2026-10-27", keywords: ["React", "TypeScript", "Testing", "Analytics"] },
  { id: "r-2", name: "Career Pivot Resume", role: "Product Analyst", completion: 78, updatedAt: "2026-10-18", keywords: ["SQL", "Roadmapping", "A/B Testing", "Stakeholder Mgmt"] },
];

export const demoTasks: TaskItem[] = [
  { id: "t-1", title: "Send follow-up to Northstar recruiter", priority: "High", due: "2026-10-29", done: false },
  { id: "t-2", title: "Polish system design case study", priority: "High", due: "2026-10-30", done: false },
  { id: "t-3", title: "Update resume keyword alignment", priority: "Medium", due: "2026-11-01", done: true },
];

export const demoCoachInsights: CoachInsight[] = [
  { title: "Interview momentum", detail: "You are strongest in product thinking and structured communication. Prepare for systems conversations using a 3-part framing: problem, trade-offs, metrics." },
  { title: "Study focus", detail: "Your strongest opportunity is a consistent weekly system design block. Aim for two 60-90 minute sessions before your next round." },
  { title: "Application strategy", detail: "Keep a weekly ratio of 2 outbound applications to 1 follow-up message to maintain momentum without burnout." },
];

export const demoSummary = {
  totalApplications: 42,
  interviewRate: 12,
  offerRate: 3,
  studyHoursThisWeek: 18,
  currentGoal: 3,
  streak: 9,
};

import type { DemoJob, DemoResume, DemoStudySession, DemoTask } from "@/lib/demo-state";

export const FRONTEND_KEYWORDS = [
  "React",
  "TypeScript",
  "Next.js",
  "JavaScript",
  "Tailwind",
  "HTML",
  "CSS",
  "Git",
  "REST",
  "Testing",
  "Accessibility",
] as const;

export type ResumeAnalysis = {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  tips: string[];
};

export type CoachInsightCard = {
  title: string;
  detail: string;
  tone: "sky" | "violet" | "emerald" | "amber";
};

export function analyzeResumeReadiness(resume: DemoResume): ResumeAnalysis {
  const score = Math.min(
    100,
    Math.round(
      (resume.role.trim() ? 20 : 0) +
        (resume.summary.trim() ? 30 : 0) +
        (resume.skills.trim() ? 25 : 0) +
        (resume.experience.trim() ? 25 : 0),
    ),
  );

  const combined = `${resume.role} ${resume.summary} ${resume.skills} ${resume.experience}`.toLowerCase();

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const keyword of FRONTEND_KEYWORDS) {
    const normalized = keyword.toLowerCase();
    if (combined.includes(normalized)) {
      matchedKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  }

  const tips: string[] = [];
  if (!resume.role.trim()) {
    tips.push("Set a clear target role (for example: Frontend Developer or React Developer Intern).");
  }
  if (resume.summary.trim().length < 60) {
    tips.push("Write a 2–3 sentence summary highlighting your core stack and shipped projects.");
  }
  if (missingKeywords.length > 0) {
    tips.push(`Consider adding projects or experience demonstrating: ${missingKeywords.slice(0, 4).join(", ")}.`);
  }
  if (!/\d/.test(resume.experience)) {
    tips.push("Add at least one concrete metric in Experience (load time, test count, Lighthouse score, or users).");
  }
  if (tips.length === 0) {
    tips.push("Your resume draft covers the core sections and frontend keywords cleanly. Export PDF before applying.");
  }

  return {
    score,
    matchedKeywords,
    missingKeywords,
    tips,
  };
}

export function buildCoachInsights({
  jobs,
  resume,
  sessions,
  tasks,
  todayIso,
}: {
  jobs: DemoJob[];
  resume: DemoResume;
  sessions: DemoStudySession[];
  tasks: DemoTask[];
  todayIso?: string;
}): CoachInsightCard[] {
  const dueFollowUps = todayIso
    ? jobs.filter(
        (job) =>
          job.follow_up_date &&
          job.follow_up_date <= todayIso &&
          job.status !== "Rejected" &&
          job.status !== "Offer",
      )
    : [];
  const totalMinutes = sessions.reduce((sum, s) => sum + Number(s.minutes || 0), 0);
  const openTasks = tasks.filter((t) => !t.completed);
  const resumeAnalysis = analyzeResumeReadiness(resume);

  const pipelineDetail =
    jobs.length === 0
      ? "Start small: save 3–5 remote or async-friendly frontend roles/internships on Jobs and apply to 1–2 per day."
      : dueFollowUps.length > 0
        ? `You have ${dueFollowUps.length} follow-up(s) due (${dueFollowUps.map((j) => j.company).slice(0, 2).join(", ")}). Send a short, polite written check-in today.`
        : `You are tracking ${jobs.length} application(s). Keep steady momentum with 1–2 tailored applications and follow-ups each week.`;

  const studyDetail =
    totalMinutes < 180
      ? `You have logged ${Number((totalMinutes / 60).toFixed(1))}h so far. Aim for focused 45-minute quiet blocks (React/TypeScript builds + 1 DSA problem).`
      : `Solid consistency: ${Number((totalMinutes / 60).toFixed(1))}h logged across ${sessions.length} session(s). Turn one study build into a deployed GitHub project.`;

  const resumeDetail =
    resumeAnalysis.score < 100
      ? `Resume completeness is ${resumeAnalysis.score}%. ${resumeAnalysis.tips[0]}`
      : `Resume completeness is 100% with ${resumeAnalysis.matchedKeywords.length}/${FRONTEND_KEYWORDS.length} core frontend keywords covered.`;

  const focusDetail =
    openTasks.length > 0
      ? `You have ${openTasks.length} open task(s). Pick just the top 1 task ("${openTasks[0].title}") and finish it before checking job boards.`
      : "Let your written work speak for you: attach a live demo link, crisp README, and prepared STAR answers so interviews feel predictable and calm.";

  return [
    { title: "Pipeline & follow-ups", detail: pipelineDetail, tone: "sky" },
    { title: "Study rhythm", detail: studyDetail, tone: "violet" },
    { title: "Resume readiness", detail: resumeDetail, tone: "emerald" },
    { title: "Calm execution", detail: focusDetail, tone: "amber" },
  ];
}

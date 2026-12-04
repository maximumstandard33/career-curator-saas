import { describe, expect, it } from "vitest";
import { analyzeResumeReadiness, buildCoachInsights } from "@/lib/career-coach";

describe("career-coach helpers", () => {
  it("scores resume completeness and detects frontend keywords", () => {
    const result = analyzeResumeReadiness({
      role: "Frontend Developer",
      summary: "Frontend developer building accessible React and TypeScript web applications with Next.js.",
      skills: "React, TypeScript, Next.js, Tailwind, Git",
      experience: "Built 3 portfolio web apps and improved load performance by 35%.",
      updatedAt: "2026-12-02",
    });

    expect(result.score).toBe(100);
    expect(result.matchedKeywords).toContain("React");
    expect(result.matchedKeywords).toContain("TypeScript");
    expect(result.missingKeywords).toContain("Testing");
  });

  it("flags overdue follow-ups and open tasks in coach insights", () => {
    const insights = buildCoachInsights({
      jobs: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          company: "Northstar Labs",
          role: "Frontend Intern",
          status: "Applied",
          location: "Remote",
          salary: "Unpaid / Stipend",
          url: "https://example.com",
          application_date: "2026-11-25",
          follow_up_date: "2026-12-01",
          notes: "",
          created_at: "2026-11-25T00:00:00.000Z",
        },
      ],
      resume: {
        role: "Frontend Intern",
        summary: "",
        skills: "React",
        experience: "",
        updatedAt: "",
      },
      sessions: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          title: "React hooks practice",
          minutes: 45,
          session_date: "2026-12-02",
          subject: "Frontend",
          created_at: "2026-12-02T00:00:00.000Z",
        },
      ],
      tasks: [
        {
          id: "33333333-3333-4333-8333-333333333333",
          title: "Polish GitHub README",
          priority: "High",
          due_date: "2026-12-03",
          completed: false,
          created_at: "2026-12-02T00:00:00.000Z",
        },
      ],
      todayIso: "2026-12-02",
    });

    expect(insights).toHaveLength(4);
    expect(insights[0].detail).toContain("Northstar Labs");
    expect(insights[2].detail).toContain("45%");
    expect(insights[3].detail).toContain("Polish GitHub README");
  });
});

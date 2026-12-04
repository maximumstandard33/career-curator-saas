import Link from "next/link";
import { ArrowRight, BrainCircuit, BriefcaseBusiness, CheckCircle2, FileText, ShieldCheck, Sparkles, Target } from "lucide-react";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Job pipeline",
    description:
      "Track saved roles, applications, assessments, interviews, follow-up dates, and CSV backups in one place.",
  },
  {
    icon: Target,
    title: "Focused study log",
    description:
      "Log quiet 30–60 minute deep-work blocks across Frontend, DSA, and Interview prep to build daily consistency.",
  },
  {
    icon: FileText,
    title: "Resume & keyword check",
    description:
      "Draft your targeted resume with live preview, built-in frontend keyword checks, and clean PDF export.",
  },
  {
    icon: BrainCircuit,
    title: "Structured prep coach",
    description:
      "Get personalized insights from your own pipeline and practice STAR + technical answers at your own pace.",
  },
];

const workflowSteps = [
  {
    label: "1. Pipeline clarity",
    detail: "Saved → Applied → Assessment → Interview → Offer",
  },
  {
    label: "2. Daily momentum",
    detail: "Tasks, follow-up reminders, and calm weekly study targets",
  },
  {
    label: "3. Private by design",
    detail: "Authenticated accounts backed by PostgreSQL Row-Level Security",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Career Curator
            </p>
            <p className="text-lg font-semibold">Career OS</p>
          </div>
        </div>

        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          <Link href="#features" className="transition hover:text-white">
            Features
          </Link>
          <Link href="#workflow" className="transition hover:text-white">
            Workflow
          </Link>
          <Link href="#faq" className="transition hover:text-white">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            Start free
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:py-24">
        <div>
          <p className="mb-4 inline-flex rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-sky-200">
            Structured job search &amp; prep OS
          </p>
          <h1 className="max-w-xl text-5xl font-bold tracking-tight text-white md:text-6xl">
            Turn your career search into a calm, daily system.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            Manage study hours, applications, follow-ups, resume drafts, and
            interview answers from one private workspace built for steady momentum.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Create free account{" "}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full border border-slate-700 px-5 py-3 font-semibold text-white transition hover:border-slate-500 hover:bg-slate-900"
            >
              Open workspace
            </Link>
          </div>
        </div>

        <div id="workflow" className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-slate-950/40">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Workspace overview</p>
              <p className="text-2xl font-semibold text-white">Built for consistency</p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Private RLS
            </div>
          </div>

          <div className="space-y-4">
            {workflowSteps.map((step) => (
              <div key={step.label} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                  <span>{step.label}</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-300">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 pb-16">
        <div className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-sky-300">
            Everything in one place
          </p>
          <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">
            Career systems that reduce overwhelm.
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-sky-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mb-3 text-xl font-semibold text-white">
                {title}
              </h3>
              <p className="text-slate-300">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-5xl px-6 pb-24">
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-semibold text-white">FAQ</h2>
          <div className="mt-6 space-y-5 text-slate-300">
            <div>
              <p className="font-medium text-white">
                Is my job search data private?
              </p>
              <p className="mt-1 text-sm">
                Yes. Each account is protected with Supabase authentication and PostgreSQL Row-Level Security so only you can view or edit your records.
              </p>
            </div>
            <div>
              <p className="font-medium text-white">
                Can I export my applications and resume?
              </p>
              <p className="mt-1 text-sm">
                Yes. You can export your job pipeline as a CSV file anytime and print or save your resume draft directly as a clean PDF.
              </p>
            </div>
            <div>
              <p className="font-medium text-white">
                Does Career Curator require paid AI API keys to work?
              </p>
              <p className="mt-1 text-sm">
                No. Coaching insights, resume keyword checks, and interview question prep run directly inside the app with zero external API fees.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

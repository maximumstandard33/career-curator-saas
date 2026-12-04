"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { clearDemoAuth, isSupabaseConfigured, saveDemoAuth } from "@/lib/demo-state";

const demoProfile = {
  name: "Demo User",
  email: "demo@careercurator.app",
  title: "Career switcher",
  preferredFocus: "Frontend role search",
};

function getSafeRedirectTarget() {
  if (typeof window === "undefined") return "/dashboard";
  const raw = new URLSearchParams(window.location.search).get("redirectTo");
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const demoMode = !isSupabaseConfigured();

  const handleDemoAccess = () => {
    if (!demoMode) return;

    setLoading(true);
    setError("");
    setStatus("");

    saveDemoAuth({
      ...demoProfile,
      email: email.trim() || demoProfile.email,
    });

    setStatus("Demo mode enabled. Opening dashboard...");
    router.push("/dashboard");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setStatus("");

    if (demoMode) {
      if (!email.trim() && !password.trim()) {
        handleDemoAccess();
        return;
      }

      const demoEmail = email.trim() || demoProfile.email;
      saveDemoAuth({
        ...demoProfile,
        email: demoEmail,
      });
      setStatus("Demo mode: you are signed in locally without Supabase.");
      router.push("/dashboard");
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Supabase credentials are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.");
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    clearDemoAuth();
    setStatus("Signed in successfully.");
    router.push(getSafeRedirectTarget());
    router.refresh();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/40">
        <p className="mb-2 text-xs uppercase tracking-[0.22em] text-sky-300">Career Curator</p>
        <h1 className="text-3xl font-semibold text-white">Sign in</h1>
        <p className="mt-2 text-sm text-slate-400">Access your personalized career workspace.</p>

        {demoMode ? (
          <>
            <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
              DEMO MODE ACTIVE: no real authentication, API key, or Supabase setup is required.
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleDemoAccess}
                disabled={loading}
                className="w-full rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-4 py-3 font-semibold text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Opening dashboard..." : "Continue as Demo User"}
              </button>
            </div>

            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-slate-500">
              <span className="h-px flex-1 bg-slate-700" />
              OR
              <span className="h-px flex-1 bg-slate-700" />
            </div>
          </>
        ) : (
          <div className="mt-4 mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            Live account mode: sign in with your Career Curator credentials.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm text-slate-300">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={demoMode ? "demo@careercurator.app" : "you@example.com"}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50 outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm text-slate-300">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={demoMode ? "demo access does not require a real password" : "your password"}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50 outline-none focus:border-sky-500"
            />
          </div>

          {error ? <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p> : null}
          {status ? <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{status}</p> : null}

          <button type="submit" disabled={loading} className="w-full rounded-xl bg-sky-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Signing in..." : "Sign in with email"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          Need an account? <Link href="/signup" className="font-medium text-sky-300">Create one</Link>
        </div>
      </div>
    </main>
  );
}

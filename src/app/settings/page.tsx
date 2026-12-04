"use client";

import { AppShell } from "@/components/app-shell";
import { ModeBadge, WorkspaceAlert } from "@/components/workspace-status";
import { getDemoProfile, type DemoProfile } from "@/lib/demo-state";
import {
  getCurrentUserProfile,
  isLiveDataEnabled,
  saveProfileForCurrentUser,
} from "@/lib/supabase-data";
import { useEffect, useState } from "react";

const emptyProfile: DemoProfile = {
  name: "",
  email: "",
  title: "",
  preferredFocus: "",
};

export default function SettingsPage() {
  const isLive = isLiveDataEnabled();

  const [profile, setProfile] = useState<DemoProfile>(() =>
    isLive ? emptyProfile : getDemoProfile(),
  );
  const [loading, setLoading] = useState(isLive);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    isLive ? "" : "Demo mode: profile settings are saved in your browser.",
  );

  useEffect(() => {
    if (!isLive) return;
    let active = true;

    getCurrentUserProfile()
      .then((loaded) => {
        if (!active) return;
        if (loaded) {
          setProfile(loaded);
        }
        setError("");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load profile settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLive]);

  const handleChange = (field: keyof DemoProfile, value: string) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await saveProfileForCurrentUser(profile);
      setMessage(
        isLive ? "Profile preferences saved to Supabase." : "Profile settings saved locally.",
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save profile settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell userEmail={profile.email || undefined}>
      <div className="p-6 md:p-10">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-sky-300">Account</p>
            <h1 className="text-3xl font-semibold text-white">Settings</h1>
          </div>
          <ModeBadge isLive={isLive} />
        </div>

        <WorkspaceAlert loading={loading} error={error} />

        <form onSubmit={handleSave} className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="space-y-5">
              <label className="block text-sm text-slate-300">
                Name
                <input value={profile.name} onChange={(event) => handleChange("name", event.target.value)} placeholder="Kartik" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="block text-sm text-slate-300">
                Email
                <input
                  type="email"
                  value={profile.email}
                  readOnly={isLive}
                  onChange={(event) => handleChange("email", event.target.value)}
                  className={`mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50 ${isLive ? "cursor-not-allowed opacity-75" : ""}`}
                />
                {isLive ? (
                  <span className="mt-1 block text-xs text-slate-400">Account email is managed by Supabase Auth.</span>
                ) : null}
              </label>

              <label className="block text-sm text-slate-300">
                Current title
                <input value={profile.title} onChange={(event) => handleChange("title", event.target.value)} placeholder="Frontend Developer" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>

              <label className="block text-sm text-slate-300">
                Preferred focus
                <input value={profile.preferredFocus} onChange={(event) => handleChange("preferredFocus", event.target.value)} placeholder="Frontend developer jobs & internships" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-50" />
              </label>
            </div>

            <button type="submit" disabled={saving} className="mt-5 rounded-xl bg-sky-500 px-4 py-2.5 font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60">
              {saving ? "Saving..." : "Save preferences"}
            </button>
            {message ? <p className="mt-4 text-sm text-sky-200">{message}</p> : null}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 text-xl font-semibold text-white">
              {isLive ? "Account status" : "Demo account status"}
            </h2>
            {isLive ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                Your account is connected to Supabase Auth and PostgreSQL with row-level security enabled.
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                This app is running in local demo mode. Authentication, AI, payments, and cloud storage are not connected.
              </div>
            )}
            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
              <p className="font-medium text-white">Profile summary</p>
              <p className="mt-2">{profile.name || "Not set yet"}</p>
              <p>{profile.title || "Role not set"}</p>
              <p className="mt-3 text-sky-300">{profile.preferredFocus || "Focus not set"}</p>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

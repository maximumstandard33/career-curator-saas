"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BriefcaseBusiness, BrainCircuit, BookOpenText, Home, LayoutDashboard, LogOut, Menu, Settings, Sparkles, UserRound, X } from "lucide-react";
import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { clearDemoAuth, isSupabaseConfigured } from "@/lib/demo-state";
import { getCurrentUserProfile } from "@/lib/supabase-data";

const navItems = [
	{ label: "Overview", href: "/dashboard", icon: LayoutDashboard },
	{ label: "Jobs", href: "/jobs", icon: BriefcaseBusiness },
	{ label: "Study", href: "/study", icon: BookOpenText },
	{ label: "Resume", href: "/resume", icon: Sparkles },
	{ label: "AI Coach", href: "/ai-coach", icon: BrainCircuit },
	{ label: "Settings", href: "/settings", icon: Settings },
];

function useSafeRouter() {
	try {
		return useRouter();
	} catch {
		return {
			push: (href: string) => {
				if (typeof window !== "undefined") {
					window.location.href = href;
				}
			},
			refresh: () => {
				if (typeof window !== "undefined") {
					window.location.reload();
				}
			},
			replace: (href: string) => {
				if (typeof window !== "undefined") {
					window.location.replace(href);
				}
			},
			prefetch: () => undefined,
		};
	}
}

function useSafePathname() {
	try {
		return usePathname();
	} catch {
		return typeof window !== "undefined" ? window.location.pathname : "/";
	}
}

export function AppShell({ children, userEmail }: { children: React.ReactNode; userEmail?: string }) {
	const [mobileOpen, setMobileOpen] = useState(false);
	const [resolvedEmail, setResolvedEmail] = useState(userEmail ?? "");
	const [logoutError, setLogoutError] = useState("");
	const router = useSafeRouter();
	const pathname = useSafePathname();
	const isLive = isSupabaseConfigured();
	const mode = isLive ? "live" : "demo";

	useEffect(() => {
		if (userEmail) {
			return;
		}

		let active = true;

		getCurrentUserProfile()
			.then((profile) => {
				if (active && profile?.email) {
					setResolvedEmail(profile.email);
				}
			})
			.catch(() => {
				// Ignore sidebar email lookup failure; page-level views display data errors.
			});

		return () => {
			active = false;
		};
	}, [userEmail]);

	const displayEmail = userEmail || resolvedEmail || (isLive ? "Signed-in user" : "Demo user");

	const handleLogout = async () => {
		setLogoutError("");
		clearDemoAuth();

		if (!isLive) {
			router.push("/login");
			return;
		}

		const response = await fetch("/logout", { method: "POST" });

		if (response.ok) {
			router.push("/login");
			router.refresh();
			return;
		}

		setLogoutError("Unable to sign out. Please try again.");
	};

	return (
		<div className="min-h-screen bg-slate-950 text-slate-100 print:min-h-0 print:bg-white print:text-slate-950">
			<div className="border-b border-slate-800 bg-slate-950/90 md:hidden print:hidden">
				<div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
					<div className="flex items-center gap-3">
						<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
							<Home className="h-4 w-4" />
						</div>
						<div>
							<p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Career Curator</p>
							<p className="text-sm font-semibold text-white">Career OS</p>
						</div>
					</div>
					<button
						type="button"
						onClick={() => setMobileOpen((value) => !value)}
						className="rounded-lg border border-slate-700 p-2 text-slate-200"
						aria-label="Toggle navigation"
					>
						{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
					</button>
				</div>

				{mobileOpen ? (
					<nav className="mx-auto max-w-7xl space-y-1 px-4 pb-4">
						{navItems.map(({ label, href, icon: Icon }) => (
							<Link
								key={href}
								href={href}
								onClick={() => setMobileOpen(false)}
								className={clsx(
									"flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white",
									pathname === href && "bg-blue-500/10 text-blue-200",
								)}
							>
								<Icon className="h-4 w-4" />
								{label}
							</Link>
						))}
						<button
							type="button"
							onClick={handleLogout}
							className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
						>
							<LogOut className="h-4 w-4" />
							{mode === "demo" ? "Logout demo" : "Sign out"}
						</button>
					</nav>
				) : null}
			</div>

			<div className="mx-auto flex min-h-screen max-w-7xl print:block print:min-h-0">
				<aside className="hidden w-72 border-r border-slate-800 bg-slate-900/70 p-6 md:block print:hidden">
					<div className="mb-8 flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
							<Home className="h-5 w-5" />
						</div>
						<div>
							<p className="text-xs uppercase tracking-[0.22em] text-slate-400">Career SaaS</p>
							<h1 className="text-xl font-semibold text-white">Career Curator</h1>
						</div>
					</div>

					<nav className="space-y-2">
						{navItems.map(({ label, href, icon: Icon }) => (
							<Link
								key={href}
								href={href}
								className={clsx(
									"flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white",
									pathname === href && "bg-blue-500/10 text-blue-200",
								)}
							>
								<Icon className="h-4 w-4" />
								{label}
							</Link>
						))}
					</nav>

					<div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
						<div className="mb-3 flex items-center gap-3">
							<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-violet-200">
								<UserRound className="h-5 w-5" />
							</div>
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold text-white">{displayEmail}</p>
								<p className="text-xs text-slate-400">{mode === "demo" ? "Demo access" : "Protected account"}</p>
							</div>
						</div>
						<button
							type="button"
							onClick={handleLogout}
							className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
						>
							<LogOut className="h-4 w-4" />
							{mode === "demo" ? "Logout demo" : "Sign out"}
						</button>
						{logoutError ? <p className="mt-2 text-xs text-red-300">{logoutError}</p> : null}
					</div>
				</aside>

				<main className="flex-1 bg-slate-950 print:bg-white">{children}</main>
			</div>
		</div>
	);
}

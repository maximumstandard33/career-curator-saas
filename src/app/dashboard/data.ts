import { createServerSupabaseClient } from "@/lib/supabase-server";
import { getDemoJobs, getDemoProfile, getDemoStudySessions, getDemoTasks, isSupabaseConfigured } from "@/lib/demo-state";

export async function getDashboardData() {
  if (!isSupabaseConfigured()) {
    const jobs = getDemoJobs();
    const sessions = getDemoStudySessions();
    const tasks = getDemoTasks();
    const totalMinutes = sessions.reduce((sum, item) => sum + Number(item.minutes || 0), 0);

    return {
      jobs,
      study: {
        totalMinutes,
        goalMinutes: 180,
        demoMode: true,
      },
      tasks,
      user: { email: getDemoProfile().email },
    };
  }

  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    throw new Error("Supabase server client could not be initialized.");
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError && userError.name !== "AuthSessionMissingError") {
    throw userError;
  }

  if (!user) {
    return {
      jobs: [],
      study: { totalMinutes: 0, goalMinutes: 180, demoMode: false },
      tasks: [],
      user: null,
    };
  }

  const [
    { data: jobs, error: jobsError },
    { data: study, error: studyError },
    { data: tasks, error: tasksError },
  ] = await Promise.all([
    supabase.from("jobs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("study_sessions").select("minutes").eq("user_id", user.id),
    supabase.from("tasks").select("*").eq("user_id", user.id).order("due_date", { ascending: true }),
  ]);

  if (jobsError) throw jobsError;
  if (studyError) throw studyError;
  if (tasksError) throw tasksError;

  const totalMinutes = (study ?? []).reduce((sum, item) => sum + Number(item.minutes || 0), 0);

  return {
    jobs: jobs ?? [],
    study: {
      totalMinutes,
      goalMinutes: 180,
      demoMode: false,
    },
    tasks: tasks ?? [],
    user,
  };
}

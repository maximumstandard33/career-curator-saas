-- Grant schema and table privileges to authenticated users so RLS policies govern row access.
-- Without explicit GRANTs on manually/legacy-created tables, Postgres raises:
-- "permission denied for table <table_name>".

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.jobs,
  public.study_sessions,
  public.tasks,
  public.resume_drafts,
  public.interview_questions,
  public.coach_notes
to authenticated;

grant usage, select on all sequences in schema public to authenticated;

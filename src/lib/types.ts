export type JobStatus =
  | "Saved"
  | "Preparing"
  | "Applied"
  | "Assessment"
  | "Interview"
  | "Offer"
  | "Accepted"
  | "Rejected"
  | "Withdrawn";

export type Job = {
  id: string;
  company: string;
  role: string;
  status: JobStatus;
  location: string;
  salary: string;
  url: string;
  date: string;
  lastUpdated: string;
  notes: string;
  recruiter: string;
};

export type StudySession = {
  id: string;
  title: string;
  minutes: number;
  date: string;
  subject: string;
};

export type ResumeVersion = {
  id: string;
  name: string;
  role: string;
  completion: number;
  updatedAt: string;
  keywords: string[];
};

export type TaskItem = {
  id: string;
  title: string;
  priority: "Low" | "Medium" | "High";
  due: string;
  done: boolean;
};

export type CoachInsight = {
  title: string;
  detail: string;
};

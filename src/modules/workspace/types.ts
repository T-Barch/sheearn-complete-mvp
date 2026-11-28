export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type WorkType = "Full-time" | "Part-time" | "Internship" | "Freelance" | "Remote project";
export type OpportunityStatus = "pending" | "published" | "rejected" | "closed";
export type ApplicationStatus = "submitted" | "under_review" | "shortlisted" | "interview" | "selected" | "rejected" | "withdrawn";
export type PortfolioVisibility = "public" | "employers" | "private";

export interface SkillCourse {
  id: string;
  title: string;
  category: string;
  level: CourseLevel;
  duration: string;
  description: string;
  outcomes: string[];
  createdAt: string;
}

export interface SkillEnrollment {
  id: string;
  courseId: string;
  accountId: string;
  status: "in_progress" | "completed";
  progress: number;
  enrolledAt: string;
  completedAt?: string;
}

export interface PortfolioProject {
  id: string;
  accountId: string;
  title: string;
  description: string;
  skills: string[];
  projectUrl: string;
  visibility: PortfolioVisibility;
  createdAt: string;
  updatedAt?: string;
}

export interface Opportunity {
  id: string;
  employerAccountId: string;
  employerName: string;
  title: string;
  type: WorkType;
  description: string;
  requiredSkills: string[];
  location: string;
  workArrangement: "On-site" | "Hybrid" | "Remote";
  compensation: string;
  deadline: string;
  status: OpportunityStatus;
  createdAt: string;
}

export interface JobApplication {
  id: string;
  opportunityId: string;
  applicantAccountId: string;
  applicantName: string;
  employerAccountId: string;
  coverNote: string;
  portfolioUrl: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  id: string;
  payerAccountId?: string;
  recipientAccountId: string;
  opportunityId?: string;
  applicationId?: string;
  amount: number;
  currency: "ETB";
  description: string;
  status: "reported" | "recorded" | "paid";
  paymentDate: string;
  createdAt: string;
  source: "self_reported" | "employer_recorded";
}

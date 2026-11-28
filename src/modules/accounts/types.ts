export type PublicRole = "woman" | "employer";
export type AccountRole = PublicRole | "admin";

export interface SheEarnAccount {
  id: string;
  role: AccountRole;
  displayName: string;
  email: string;
  phone: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  status: "active" | "pending_verification" | "suspended";
}

export interface WomanProfile {
  id: string;
  accountId: string;
  role: "woman";
  fullName: string;
  city: string;
  education: string;
  skills: string[];
  skillsToLearn: string[];
  workPreferences: string[];
  portfolioUrl: string;
  headline?: string;
  bio?: string;
  experienceLevel?: string;
  languages?: string[];
  linkedinUrl?: string;
  profileVisibility?: "private" | "employers";
  updatedAt?: string;
  createdAt: string;
}

export interface EmployerProfile {
  id: string;
  accountId: string;
  role: "employer";
  organizationName: string;
  contactPerson: string;
  organizationType: string;
  city: string;
  website: string;
  hiringNeeds: string[];
  verificationStatus: "pending" | "verified" | "rejected";
  description?: string;
  industry?: string;
  companySize?: string;
  address?: string;
  linkedinUrl?: string;
  updatedAt?: string;
  createdAt: string;
}

export type SheEarnProfile = WomanProfile | EmployerProfile;

export interface SheEarnSession {
  accountId: string;
  role: AccountRole;
  signedInAt: string;
}

export interface RegisterWomanInput {
  role: "woman";
  fullName: string;
  email: string;
  phone: string;
  city: string;
  education: string;
  skills: string[];
  skillsToLearn: string[];
  workPreferences: string[];
  portfolioUrl: string;
  password: string;
}

export interface RegisterEmployerInput {
  role: "employer";
  organizationName: string;
  contactPerson: string;
  email: string;
  phone: string;
  organizationType: string;
  city: string;
  website: string;
  hiringNeeds: string[];
  password: string;
}

export type RegisterInput = RegisterWomanInput | RegisterEmployerInput;

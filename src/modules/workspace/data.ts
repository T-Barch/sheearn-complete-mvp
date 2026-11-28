import type { Opportunity, PortfolioProject, SkillCourse, SkillEnrollment, JobApplication, PaymentRecord } from "./types";

export const STORAGE_KEYS = {
  skills: "sheearn_skills",
  enrollments: "sheearn_enrollments",
  portfolio: "sheearn_portfolio",
  opportunities: "sheearn_opportunities",
  applications: "sheearn_applications",
  payments: "sheearn_payments",
} as const;

function browserStorage() {
  if (typeof window === "undefined") throw new Error("SheEarn demo storage is available in the browser only.");
  return window.localStorage;
}

export function readCollection<T>(key: string): T[] {
  try {
    const raw = browserStorage().getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function writeCollection<T>(key: string, items: T[]): void {
  try {
    browserStorage().setItem(key, JSON.stringify(items));
  } catch {
    throw new Error("Could not save this information in your browser. Check browser storage permissions and available space.");
  }
}

export function makeId(prefix: string): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}

const now = new Date().toISOString();

const demoCourses: SkillCourse[] = [
  {
    id: "COURSE-DESIGN-01", title: "Graphic Design Foundations", category: "Graphic Design", level: "Beginner", duration: "3 weeks",
    description: "Learn visual hierarchy, typography, color, and basic design workflows by creating useful materials for small businesses.",
    outcomes: ["Create a promotional poster", "Use a consistent color and type system", "Prepare a portfolio-ready design"], createdAt: now,
  },
  {
    id: "COURSE-MARKETING-01", title: "Digital Marketing Essentials", category: "Digital Marketing", level: "Beginner", duration: "4 weeks",
    description: "Understand audience research, content planning, social media publishing, and basic campaign measurement.",
    outcomes: ["Build a one-week content calendar", "Write a campaign brief", "Measure basic engagement"], createdAt: now,
  },
  {
    id: "COURSE-DATA-01", title: "Data Entry and Spreadsheet Skills", category: "Data Entry & Administration", level: "Beginner", duration: "2 weeks",
    description: "Practice accurate data entry, spreadsheet organization, formatting, sorting, and simple formulas.",
    outcomes: ["Create a structured spreadsheet", "Use sorting and filters", "Apply basic formulas and data checks"], createdAt: now,
  },
  {
    id: "COURSE-ASSIST-01", title: "Virtual Assistance and Client Support", category: "Virtual Assistance", level: "Intermediate", duration: "3 weeks",
    description: "Develop professional email, scheduling, task tracking, and customer communication skills.",
    outcomes: ["Prepare a client communication sample", "Organize a weekly task board", "Create a service checklist"], createdAt: now,
  },
];

const demoOpportunities: Opportunity[] = [
  {
    id: "DEMO-OPP-001", employerAccountId: "demo-employer-hawassa", employerName: "Hawassa Creative Studio", title: "Junior Graphic Design Assistant", type: "Part-time",
    description: "Support the creation of promotional posters and social media graphics for local small businesses. This is a sample listing for the prototype demonstration.",
    requiredSkills: ["Graphic Design", "Content Creation"], location: "Hawassa", workArrangement: "Hybrid", compensation: "ETB 4,000–6,000 / month", deadline: "2027-01-15", status: "published", createdAt: now,
  },
  {
    id: "DEMO-OPP-002", employerAccountId: "demo-employer-tourism", employerName: "Sidama Tourism Services", title: "Social Media Content Assistant", type: "Freelance",
    description: "Prepare a simple weekly content plan and draft posts highlighting local visitor experiences. This is a sample listing for the prototype demonstration.",
    requiredSkills: ["Digital Marketing", "Social Media Management", "Content Writing"], location: "Hawassa", workArrangement: "Remote", compensation: "ETB 2,500 per project", deadline: "2027-01-20", status: "published", createdAt: now,
  },
  {
    id: "DEMO-OPP-003", employerAccountId: "demo-employer-office", employerName: "Lakeview Business Services", title: "Data Entry Intern", type: "Internship",
    description: "Assist with organizing and checking spreadsheet records under staff supervision. This is a sample listing for the prototype demonstration.",
    requiredSkills: ["Data Entry & Administration", "Microsoft Excel"], location: "Hawassa", workArrangement: "On-site", compensation: "Stipend discussed with employer", deadline: "2027-01-25", status: "published", createdAt: now,
  },
  {
    id: "DEMO-OPP-004", employerAccountId: "demo-employer-digital", employerName: "Digital Bridge Ethiopia", title: "Virtual Assistant — Short Project", type: "Remote project",
    description: "Organize a shared task list, draft meeting notes, and support routine email coordination. This is a sample listing for the prototype demonstration.",
    requiredSkills: ["Virtual Assistance", "Customer Service"], location: "Ethiopia", workArrangement: "Remote", compensation: "ETB 3,000 per project", deadline: "2027-02-01", status: "published", createdAt: now,
  },
];

export function seedDemoData(): void {
  const storage = browserStorage();
  if (storage.getItem(STORAGE_KEYS.skills) === null) writeCollection(STORAGE_KEYS.skills, demoCourses);
  if (storage.getItem(STORAGE_KEYS.enrollments) === null) writeCollection(STORAGE_KEYS.enrollments, [] as SkillEnrollment[]);
  if (storage.getItem(STORAGE_KEYS.portfolio) === null) writeCollection(STORAGE_KEYS.portfolio, [] as PortfolioProject[]);
  if (storage.getItem(STORAGE_KEYS.opportunities) === null) writeCollection(STORAGE_KEYS.opportunities, demoOpportunities);
  if (storage.getItem(STORAGE_KEYS.applications) === null) writeCollection(STORAGE_KEYS.applications, [] as JobApplication[]);
  if (storage.getItem(STORAGE_KEYS.payments) === null) writeCollection(STORAGE_KEYS.payments, [] as PaymentRecord[]);
}

export function resetWorkspaceDemoData(): void {
  const storage = browserStorage();
  Object.values(STORAGE_KEYS).forEach((key) => storage.removeItem(key));
  seedDemoData();
}

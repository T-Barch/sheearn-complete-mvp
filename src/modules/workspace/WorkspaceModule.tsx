"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { getAccounts, getCurrentAccount, getProfiles, logout } from "@/modules/accounts/storage";
import type { SheEarnAccount, SheEarnProfile } from "@/modules/accounts/types";
import { makeId, readCollection, seedDemoData, STORAGE_KEYS, writeCollection } from "./data";
import type { ApplicationStatus, JobApplication, Opportunity, OpportunityStatus, PaymentRecord, PortfolioProject, PortfolioVisibility, SkillCourse, SkillEnrollment, WorkType } from "./types";

type ModuleKey = "skills" | "portfolio" | "opportunities" | "applications" | "payments";

const NAV = [
  { id: "accounts", label: "Accounts", href: "/accounts", icon: "◉" },
  { id: "profiles", label: "Profiles", href: "/profiles", icon: "◌" },
  { id: "skills", label: "Skills", href: "/skills", icon: "▤" },
  { id: "portfolio", label: "Portfolio", href: "/portfolio", icon: "▧" },
  { id: "opportunities", label: "Opportunities", href: "/opportunities", icon: "▣" },
  { id: "applications", label: "Applications", href: "/applications", icon: "☷" },
  { id: "payments", label: "Payments", href: "/payments", icon: "◫" },
];

const PAGE_META: Record<ModuleKey, { title: string; eyebrow: string; description: string }> = {
  skills: { title: "Skills & Training", eyebrow: "LEARNING & DEVELOPMENT", description: "Build practical abilities through structured learning paths and hands-on assignments." },
  portfolio: { title: "Portfolio", eyebrow: "SHOWCASE YOUR WORK", description: "Showcase completed projects and make your skills visible to potential clients and employers." },
  opportunities: { title: "Opportunities", eyebrow: "FIND YOUR NEXT OPPORTUNITY", description: "Discover jobs and freelance projects, or publish opportunities for skilled women." },
  applications: { title: "Applications", eyebrow: "APPLICATION TRACKER", description: "Track applications and manage candidates through a clear recruitment workflow." },
  payments: { title: "Payments & Income", eyebrow: "INCOME RECORDS", description: "Keep a record of income and project payments. This demo does not transfer money." },
};

function Icon({ children }: { children: ReactNode }) {
  return <span aria-hidden="true" className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-sm font-bold">{children}</span>;
}

function Button({ children, onClick, type = "button", variant = "primary", disabled = false }: {
  children: ReactNode; onClick?: () => void; type?: "button" | "submit"; variant?: "primary" | "secondary" | "danger"; disabled?: boolean;
}) {
  const styles = variant === "primary"
    ? "bg-violet-700 text-white shadow-sm shadow-violet-200 hover:-translate-y-0.5 hover:bg-violet-800 hover:shadow-md"
    : variant === "danger"
      ? "border border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100"
      : "border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-violet-200 hover:bg-violet-50 hover:text-violet-800";
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-50 ${styles}`}>{children}</button>;
}

function Field({ label, value, onChange, placeholder, type = "text", required = false }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; required?: boolean;
}) {
  return <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</span><input required={required} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100" /></label>;
}

function SelectField({ label, value, onChange, options, required = false }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; required?: boolean;
}) {
  return <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</span><select required={required} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"><option value="">Choose {label.toLowerCase()}</option>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select></label>;
}

function TextArea({ label, value, onChange, placeholder, rows = 3, required = false }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; required?: boolean }) {
  return <label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</span><textarea required={required} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100" /></label>;
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)] sm:p-6 ${className}`}>{children}</section>;
}

function Tag({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "blue" | "rose" }) {
  const palette = { slate: "bg-slate-100 text-slate-700", green: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-800", blue: "bg-blue-50 text-blue-700", rose: "bg-rose-50 text-rose-700" };
  return <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-extrabold tracking-wide ${palette[tone]}`}>{children}</span>;
}

function Stat({ label, value, helper }: { label: string; value: string | number; helper?: string }) {
  return <Panel className="relative overflow-hidden"><span className="absolute right-5 top-5 h-2 w-2 rounded-full bg-teal-400" /><p className="text-xs font-bold text-slate-500">{label}</p><p className="mt-3 text-[1.7rem] font-black tracking-tight text-[#211535]">{value}</p>{helper && <p className="mt-1 text-[10px] text-slate-400">{helper}</p>}</Panel>;
}

function statusTone(status: string): "slate" | "green" | "amber" | "blue" | "rose" {
  if (["published", "selected", "paid", "completed", "verified"].includes(status)) return "green";
  if (["pending", "submitted", "under_review", "recorded", "in_progress", "shortlisted", "interview"].includes(status)) return "amber";
  if (["rejected", "closed", "withdrawn", "suspended"].includes(status)) return "rose";
  return "slate";
}

function humanStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function money(value: number) {
  return new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(value);
}

export default function WorkspaceModule({ module }: { module: ModuleKey }) {
  const [account, setAccount] = useState<SheEarnAccount | null>(null);
  const [profile, setProfile] = useState<SheEarnProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [courses, setCourses] = useState<SkillCourse[]>([]);
  const [enrollments, setEnrollments] = useState<SkillEnrollment[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [projectForm, setProjectForm] = useState({ title: "", description: "", skills: "", projectUrl: "", visibility: "employers" as PortfolioVisibility });
  const [opportunityForm, setOpportunityForm] = useState({ title: "", type: "Freelance" as WorkType, description: "", requiredSkills: "", location: "Hawassa", workArrangement: "Remote" as Opportunity["workArrangement"], compensation: "", deadline: "" });

  const refresh = () => {
    setCourses(readCollection<SkillCourse>(STORAGE_KEYS.skills));
    setEnrollments(readCollection<SkillEnrollment>(STORAGE_KEYS.enrollments));
    setProjects(readCollection<PortfolioProject>(STORAGE_KEYS.portfolio));
    setOpportunities(readCollection<Opportunity>(STORAGE_KEYS.opportunities));
    setApplications(readCollection<JobApplication>(STORAGE_KEYS.applications));
    setPayments(readCollection<PaymentRecord>(STORAGE_KEYS.payments));
  };

  useEffect(() => {
    try {
      const current = getCurrentAccount();
      if (!current) {
        window.location.replace("/accounts");
        return;
      }
      seedDemoData();
      setAccount(current);
      setProfile(getProfiles().find((item) => item.accountId === current.id) ?? null);
      refresh();
      setReady(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load this page.");
      setReady(true);
    }
    // This module intentionally reads the browser-only prototype store after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isWoman = account?.role === "woman";
  const isEmployer = account?.role === "employer";
  const isAdmin = account?.role === "admin";
  const meta = PAGE_META[module];

  const ownApplications = useMemo(() => {
    if (!account) return [];
    if (isWoman) return applications.filter((app) => app.applicantAccountId === account.id);
    if (isEmployer) return applications.filter((app) => app.employerAccountId === account.id);
    return applications;
  }, [account, applications, isWoman, isEmployer]);

  const visibleProjects = useMemo(() => {
    if (!account) return [];
    if (isWoman) return projects.filter((item) => item.accountId === account.id);
    if (isEmployer) return projects.filter((item) => item.visibility !== "private");
    return projects;
  }, [account, isWoman, isEmployer, projects]);

  const visibleOpportunities = useMemo(() => {
    if (!account) return [];
    if (isWoman) return opportunities.filter((item) => item.status === "published");
    if (isEmployer) return opportunities.filter((item) => item.employerAccountId === account.id || item.status === "published");
    return opportunities;
  }, [account, opportunities, isWoman, isEmployer]);

  function saveCourses(items: SkillCourse[]) { writeCollection(STORAGE_KEYS.skills, items); setCourses(items); }
  function saveEnrollments(items: SkillEnrollment[]) { writeCollection(STORAGE_KEYS.enrollments, items); setEnrollments(items); }
  function saveProjects(items: PortfolioProject[]) { writeCollection(STORAGE_KEYS.portfolio, items); setProjects(items); }
  function saveOpportunities(items: Opportunity[]) { writeCollection(STORAGE_KEYS.opportunities, items); setOpportunities(items); }
  function saveApplications(items: JobApplication[]) { writeCollection(STORAGE_KEYS.applications, items); setApplications(items); }
  function savePayments(items: PaymentRecord[]) { writeCollection(STORAGE_KEYS.payments, items); setPayments(items); }

  function enroll(course: SkillCourse) {
    if (!account) return;
    if (enrollments.some((item) => item.accountId === account.id && item.courseId === course.id)) {
      setMessage("You are already enrolled in this learning path."); return;
    }
    saveEnrollments([...enrollments, { id: makeId("ENR"), courseId: course.id, accountId: account.id, status: "in_progress", progress: 0, enrolledAt: new Date().toISOString() }]);
    setMessage(`You joined ${course.title}. Your learning progress is saved in this browser.`);
  }

  function markCourseComplete(enrollment: SkillEnrollment) {
    saveEnrollments(enrollments.map((item) => item.id === enrollment.id ? { ...item, status: "completed", progress: 100, completedAt: new Date().toISOString() } : item));
    setMessage("Learning path marked as completed. This is a demo completion record.");
  }

  function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account || !projectForm.title.trim() || !projectForm.description.trim()) return;
    const project: PortfolioProject = {
      id: makeId("PORT"), accountId: account.id, title: projectForm.title.trim(), description: projectForm.description.trim(),
      skills: projectForm.skills.split(",").map((x) => x.trim()).filter(Boolean), projectUrl: projectForm.projectUrl.trim(),
      visibility: projectForm.visibility, createdAt: new Date().toISOString(),
    };
    saveProjects([project, ...projects]);
    setProjectForm({ title: "", description: "", skills: "", projectUrl: "", visibility: "employers" });
    setShowForm(false);
    setMessage("Portfolio project saved.");
  }

  function deleteProject(projectId: string) {
    if (!account) return;
    saveProjects(projects.filter((item) => item.id !== projectId || item.accountId !== account.id));
    setMessage("Portfolio project removed.");
  }

  function addOpportunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account || !isEmployer || !opportunityForm.title.trim() || !opportunityForm.description.trim()) return;
    const record: Opportunity = {
      id: makeId("OPP"), employerAccountId: account.id, employerName: account.displayName, title: opportunityForm.title.trim(),
      type: opportunityForm.type, description: opportunityForm.description.trim(), requiredSkills: opportunityForm.requiredSkills.split(",").map((x) => x.trim()).filter(Boolean),
      location: opportunityForm.location.trim() || "Hawassa", workArrangement: opportunityForm.workArrangement,
      compensation: opportunityForm.compensation.trim() || "To be discussed", deadline: opportunityForm.deadline, status: "pending", createdAt: new Date().toISOString(),
    };
    saveOpportunities([record, ...opportunities]);
    setOpportunityForm({ title: "", type: "Freelance", description: "", requiredSkills: "", location: "Hawassa", workArrangement: "Remote", compensation: "", deadline: "" });
    setShowForm(false);
    setMessage("Opportunity submitted. It is marked pending and is not visible to job seekers until approved.");
  }

  function approveOpportunity(id: string, status: OpportunityStatus) {
    saveOpportunities(opportunities.map((item) => item.id === id ? { ...item, status } : item));
    setMessage(`Opportunity ${status === "published" ? "approved and published" : "updated"}.`);
  }

  function applyToOpportunity(opportunity: Opportunity) {
    if (!account || !isWoman) return;
    if (applications.some((item) => item.opportunityId === opportunity.id && item.applicantAccountId === account.id)) {
      setMessage("You have already applied for this opportunity."); return;
    }
    const note = window.prompt(`Application note for: ${opportunity.title}\n\nBriefly explain why you are interested (optional):`);
    if (note === null) return;
    const portfolioUrl = profile?.role === "woman" ? profile.portfolioUrl : "";
    const record: JobApplication = {
      id: makeId("APP"), opportunityId: opportunity.id, applicantAccountId: account.id, applicantName: account.displayName,
      employerAccountId: opportunity.employerAccountId, coverNote: note.trim(), portfolioUrl, status: "submitted", createdAt: new Date().toISOString(),
    };
    saveApplications([record, ...applications]);
    setMessage("Your application was saved in this browser. No employer has been contacted by this demo.");
  }

  function updateApplicationStatus(applicationId: string, status: ApplicationStatus) {
    if (!account) return;
    const selected = applications.find((item) => item.id === applicationId);
    if (!selected || (!isAdmin && selected.employerAccountId !== account.id)) return;
    saveApplications(applications.map((item) => item.id === applicationId ? { ...item, status, updatedAt: new Date().toISOString() } : item));
    setMessage(`Application status updated to ${humanStatus(status)}.`);
  }

  function recordIncome(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account || !isWoman) return;
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount"));
    const description = String(form.get("description") || "").trim();
    const date = String(form.get("paymentDate") || new Date().toISOString().slice(0, 10));
    if (!Number.isFinite(amount) || amount <= 0 || !description) { setMessage("Enter a valid amount and description."); return; }
    const record: PaymentRecord = { id: makeId("PAY"), recipientAccountId: account.id, amount, currency: "ETB", description, status: "reported", paymentDate: date, createdAt: new Date().toISOString(), source: "self_reported" };
    savePayments([record, ...payments]);
    event.currentTarget.reset();
    setMessage("Income record added as self-reported. It has not been independently verified.");
  }

  function recordEmployerPayment(application: JobApplication) {
    if (!account || !isEmployer) return;
    const raw = window.prompt(`Record an off-platform payment for ${application.applicantName}. Enter amount in ETB:`);
    if (raw === null) return;
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount <= 0) { setMessage("Enter a valid positive amount."); return; }
    const record: PaymentRecord = {
      id: makeId("PAY"), payerAccountId: account.id, recipientAccountId: application.applicantAccountId,
      opportunityId: application.opportunityId, applicationId: application.id, amount, currency: "ETB",
      description: "Employer-recorded payment. Payment occurred outside SheEarn and was not processed by this app.",
      status: "recorded", paymentDate: new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString(), source: "employer_recorded",
    };
    savePayments([record, ...payments]);
    setMessage("Payment record saved. No money was transferred by SheEarn.");
  }

  function signOut() { logout(); window.location.assign("/accounts"); }

  if (!ready) return <div className="grid min-h-screen place-items-center bg-[#f7f6fb] text-sm font-semibold text-slate-500"><div className="flex flex-col items-center gap-3"><span className="h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-700" />Loading your SheEarn workspace…</div></div>;
  if (!account) return <div className="grid min-h-screen place-items-center bg-[#f7f6fb] p-6"><Panel className="max-w-md text-center"><p className="font-semibold">Your session could not be loaded.</p><Link className="mt-3 inline-block text-sm font-semibold text-violet-700 underline" href="/accounts">Return to Accounts</Link></Panel></div>;

  return <div className="min-h-screen bg-[#f7f6fb] text-slate-900 lg:flex">
    <aside className="flex w-full shrink-0 flex-col border-r border-white/5 bg-[#211535] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[264px]">
      <Link href="/" className="group flex items-center gap-3 border-b border-white/10 px-5 py-5 lg:px-6">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-teal-500 text-lg font-black shadow-lg shadow-violet-950/30 transition group-hover:-rotate-3">S</div>
        <div><p className="text-lg font-extrabold tracking-tight">SheEarn</p><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-violet-200">Learn · Prove · Earn · Grow</p></div>
      </Link>
      <div className="px-5 pb-3 pt-6 text-[9px] font-extrabold uppercase tracking-[0.22em] text-violet-200/55">Workspace</div>
      <Link href="/dashboard" className="mx-3 mb-3 flex min-w-max items-center gap-3 rounded-xl bg-white/[.06] px-3 py-2.5 text-sm font-bold text-white shadow-sm shadow-black/10 transition hover:bg-white/10"><Icon>⌂</Icon><span>Overview</span></Link>
      <div className="px-5 pb-3 pt-2 text-[9px] font-extrabold uppercase tracking-[0.22em] text-violet-200/55">Modules</div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
        {NAV.map((item, index) => <Link key={item.id} href={item.href} aria-current={item.id === module ? "page" : undefined} className={`group flex min-w-max items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition duration-200 ${item.id === module ? "bg-violet-600 text-white shadow-md shadow-violet-950/30" : "text-violet-100/70 hover:bg-white/[.08] hover:text-white"}`}>
          <Icon>{item.icon}</Icon><span className="font-medium">{item.label}</span>
        </Link>)}
      </nav>
      <div className="mt-auto hidden p-4 lg:block"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs font-semibold text-violet-200">Prototype storage</p><p className="mt-2 text-xs leading-5 text-slate-400">This demo stores data in this browser only. It is not a shared production database.</p></div></div>
    </aside>

    <main className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 py-4 shadow-[0_8px_24px_-24px_rgba(31,20,49,.35)] backdrop-blur-xl sm:px-8 lg:px-10">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-700">{meta.eyebrow} / SheEarn workspace</p><h1 className="mt-1 text-xl font-bold tracking-tight">{meta.title}</h1></div>
        <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold">{account.displayName}</p><p className="text-xs capitalize text-slate-500">{account.role} account</p></div><div className="grid h-10 w-10 place-items-center rounded-full bg-violet-100 text-sm font-bold text-violet-800">{account.displayName.split(/\s+/).map((s) => s[0]).slice(0, 2).join("").toUpperCase()}</div><Link href="/profiles" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">My profile</Link><button onClick={signOut} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Sign out</button></div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
        <div className="relative overflow-hidden rounded-[1.6rem] border border-violet-100 bg-gradient-to-br from-white via-white to-violet-50 p-6 shadow-[0_16px_42px_-34px_rgba(76,29,149,.45)] sm:p-7"><div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full bg-teal-100/70 blur-2xl" /><div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-violet-700">Welcome back, {account.displayName}</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#211535]">{meta.title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{meta.description}</p></div><Tag tone="blue">Local prototype</Tag></div></div>
        {message && <div role="status" className="flex items-start justify-between gap-4 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3.5 text-sm text-violet-900 shadow-sm"><span>{message}</span><button aria-label="Dismiss message" onClick={() => setMessage("")} className="font-bold">×</button></div>}

        {module === "skills" && <>
          <div className="grid gap-4 sm:grid-cols-3"><Stat label="Learning paths" value={courses.length} helper="Practical skill pathways"/><Stat label="My enrollments" value={enrollments.filter((e) => e.accountId === account.id).length} helper="Saved in this browser"/><Stat label="Completed" value={enrollments.filter((e) => e.accountId === account.id && e.status === "completed").length} helper="Demo completion records"/></div>
          <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div className="space-y-4">{courses.map((course) => {
              const enrollment = enrollments.find((e) => e.courseId === course.id && e.accountId === account.id);
              return <Panel key={course.id}>
                <div className="flex flex-wrap items-start justify-between gap-3"><div><Tag tone="blue">{course.category}</Tag><h3 className="mt-3 text-lg font-bold">{course.title}</h3><p className="mt-1 text-sm text-slate-500">{course.description}</p></div><Tag>{course.level}</Tag></div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500"><span>{course.duration}</span><span>·</span><span>{course.outcomes.length} practical outcomes</span></div>
                <div className="mt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">What you will practice</p><ul className="grid gap-2 sm:grid-cols-2">{course.outcomes.map((outcome) => <li key={outcome} className="flex gap-2 text-sm text-slate-700"><span className="text-emerald-600">✓</span>{outcome}</li>)}</ul></div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">{enrollment ? <div><Tag tone={enrollment.status === "completed" ? "green" : "amber"}>{humanStatus(enrollment.status)}</Tag><p className="mt-1 text-xs text-slate-500">Progress: {enrollment.progress}%</p></div> : <span className="text-xs text-slate-500">Not enrolled yet</span>}
                  {!enrollment ? <Button onClick={() => enroll(course)}>Start learning</Button> : enrollment.status !== "completed" ? <Button onClick={() => markCourseComplete(enrollment)} variant="secondary">Mark demo path complete</Button> : <Tag tone="green">Completed</Tag>}
                </div>
              </Panel>;
            })}</div>
            <Panel><h3 className="text-lg font-bold">Learning guidance</h3><p className="mt-2 text-sm leading-6 text-slate-500">Each learning path includes practical outcomes that can become portfolio evidence. Complete a real exercise before presenting a skill as verified.</p><div className="mt-5 rounded-xl bg-violet-50 p-4"><p className="text-sm font-bold text-violet-900">Suggested learning sequence</p><ol className="mt-3 space-y-2 text-sm text-violet-900/80"><li>1. Choose a learning path.</li><li>2. Study the listed topics.</li><li>3. Complete the practical exercise.</li><li>4. Add the result to your portfolio.</li></ol></div><p className="mt-4 text-xs leading-5 text-slate-400">Course records and completion actions are demonstration features. This prototype does not deliver accredited training or issue formal certificates.</p></Panel>
          </div>
        </>}

        {module === "portfolio" && <>
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-500">{isWoman ? "Your project evidence" : "Projects shared with employers"}</p><p className="mt-1 text-2xl font-bold">{visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}</p></div>{isWoman && <Button onClick={() => setShowForm(!showForm)}>{showForm ? "Close form" : "+ Add project"}</Button>}</div>
          {showForm && isWoman && <Panel><h3 className="mb-4 text-lg font-bold">Add a portfolio project</h3><form onSubmit={addProject} className="grid gap-4 md:grid-cols-2"><Field label="Project title" value={projectForm.title} onChange={(v) => setProjectForm({ ...projectForm, title: v })} required placeholder="e.g. Promotional poster for a café"/><Field label="Skills used (comma separated)" value={projectForm.skills} onChange={(v) => setProjectForm({ ...projectForm, skills: v })} placeholder="Graphic Design, Canva"/><div className="md:col-span-2"><TextArea label="Project description" value={projectForm.description} onChange={(v) => setProjectForm({ ...projectForm, description: v })} required placeholder="Explain the goal, your contribution, and the result."/></div><Field label="Project link (optional)" value={projectForm.projectUrl} onChange={(v) => setProjectForm({ ...projectForm, projectUrl: v })} placeholder="https://..."/><SelectField label="Visibility" value={projectForm.visibility} onChange={(v) => setProjectForm({ ...projectForm, visibility: v as PortfolioVisibility })} options={["employers", "public", "private"]}/><div className="md:col-span-2 flex justify-end"><Button type="submit">Save project</Button></div></form></Panel>}
          {visibleProjects.length === 0 ? <Panel><div className="py-10 text-center"><p className="text-lg font-bold">No portfolio projects yet</p><p className="mt-2 text-sm text-slate-500">Add a completed project to demonstrate your skills.</p>{isWoman && <Button onClick={() => setShowForm(true)}>Add your first project</Button>}</div></Panel> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleProjects.map((project) => <Panel key={project.id} className="flex flex-col"><div className="flex items-start justify-between gap-2"><Tag tone="blue">Project</Tag><Tag>{humanStatus(project.visibility)}</Tag></div><h3 className="mt-4 text-lg font-bold">{project.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{project.description}</p><div className="mt-4 flex flex-wrap gap-2">{project.skills.map((skill) => <Tag key={skill}>{skill}</Tag>)}</div>{project.projectUrl && <a href={project.projectUrl} target="_blank" rel="noreferrer" className="mt-4 text-sm font-semibold text-violet-700 underline">View project</a>}{isWoman && project.accountId === account.id && <Button variant="danger" onClick={() => deleteProject(project.id)}>Remove project</Button>}</Panel>)}</div>}
          <p className="text-xs text-slate-400">Only portfolio projects stored in this browser are shown. Employers see projects marked Public or Employers.</p>
        </>}

        {module === "opportunities" && <>
          <div className="grid gap-4 sm:grid-cols-3"><Stat label="Published opportunities" value={opportunities.filter((o) => o.status === "published").length} helper="Visible to women"/><Stat label="My applications" value={applications.filter((a) => a.applicantAccountId === account.id).length} helper="Submitted by this account"/><Stat label={isEmployer ? "My submissions" : "Open to apply"} value={isEmployer ? opportunities.filter((o) => o.employerAccountId === account.id).length : opportunities.filter((o) => o.status === "published").length} helper="Sample and local records"/></div>
          {isEmployer && <div className="flex justify-end"><Button onClick={() => setShowForm(!showForm)}>{showForm ? "Close form" : "+ Post opportunity"}</Button></div>}
          {showForm && isEmployer && <Panel><h3 className="mb-4 text-lg font-bold">Create an opportunity</h3><form onSubmit={addOpportunity} className="grid gap-4 md:grid-cols-2"><Field label="Opportunity title" value={opportunityForm.title} onChange={(v) => setOpportunityForm({ ...opportunityForm, title: v })} required placeholder="e.g. Junior Graphic Designer"/><SelectField label="Opportunity type" value={opportunityForm.type} onChange={(v) => setOpportunityForm({ ...opportunityForm, type: v as WorkType })} options={["Full-time", "Part-time", "Internship", "Freelance", "Remote project"]}/><div className="md:col-span-2"><TextArea label="Description" value={opportunityForm.description} onChange={(v) => setOpportunityForm({ ...opportunityForm, description: v })} required placeholder="Describe the work and expected deliverables."/></div><Field label="Required skills (comma separated)" value={opportunityForm.requiredSkills} onChange={(v) => setOpportunityForm({ ...opportunityForm, requiredSkills: v })} placeholder="Graphic Design, Canva"/><Field label="Location" value={opportunityForm.location} onChange={(v) => setOpportunityForm({ ...opportunityForm, location: v })}/><SelectField label="Work arrangement" value={opportunityForm.workArrangement} onChange={(v) => setOpportunityForm({ ...opportunityForm, workArrangement: v as Opportunity["workArrangement"] })} options={["On-site", "Hybrid", "Remote"]}/><Field label="Compensation" value={opportunityForm.compensation} onChange={(v) => setOpportunityForm({ ...opportunityForm, compensation: v })} placeholder="e.g. ETB 5,000 per month"/><Field label="Application deadline" type="date" value={opportunityForm.deadline} onChange={(v) => setOpportunityForm({ ...opportunityForm, deadline: v })}/><div className="md:col-span-2 flex justify-end"><Button type="submit">Submit for review</Button></div></form><p className="mt-3 text-xs text-amber-700">New opportunities are saved as Pending. This prototype does not include a separate secured admin approval account.</p></Panel>}
          <div className="flex flex-col gap-3 sm:flex-row"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, skill, or employer..." className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"/><Tag tone="blue">{visibleOpportunities.filter((o) => `${o.title} ${o.employerName} ${o.requiredSkills.join(" ")}`.toLowerCase().includes(search.toLowerCase())).length} results</Tag></div>
          <div className="grid gap-4 xl:grid-cols-2">{visibleOpportunities.filter((o) => `${o.title} ${o.employerName} ${o.requiredSkills.join(" ")}`.toLowerCase().includes(search.toLowerCase())).map((opportunity) => <Panel key={opportunity.id}><div className="flex flex-wrap items-start justify-between gap-2"><Tag tone="blue">{opportunity.type}</Tag><Tag tone={statusTone(opportunity.status)}>{humanStatus(opportunity.status)}</Tag></div><h3 className="mt-3 text-lg font-bold">{opportunity.title}</h3><p className="mt-1 text-sm font-medium text-slate-500">{opportunity.employerName}</p><p className="mt-3 text-sm leading-6 text-slate-600">{opportunity.description}</p><div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2"><p><strong>Location:</strong> {opportunity.location}</p><p><strong>Arrangement:</strong> {opportunity.workArrangement}</p><p><strong>Compensation:</strong> {opportunity.compensation}</p><p><strong>Deadline:</strong> {opportunity.deadline || "Not specified"}</p></div><div className="mt-4 flex flex-wrap gap-2">{opportunity.requiredSkills.map((s) => <Tag key={s}>{s}</Tag>)}</div>{isWoman && <div className="mt-5 flex justify-end border-t border-slate-100 pt-4"><Button onClick={() => applyToOpportunity(opportunity)}>Apply now</Button></div>}{isAdmin && opportunity.status === "pending" && <div className="mt-4 flex justify-end gap-2"><Button variant="secondary" onClick={() => approveOpportunity(opportunity.id, "rejected")}>Reject</Button><Button onClick={() => approveOpportunity(opportunity.id, "published")}>Approve & publish</Button></div>}</Panel>)}</div>
          {isEmployer && <Panel><h3 className="font-bold">Your submitted opportunities</h3><div className="mt-3 space-y-2">{opportunities.filter((o) => o.employerAccountId === account.id).length === 0 ? <p className="text-sm text-slate-500">You have not submitted any opportunities yet.</p> : opportunities.filter((o) => o.employerAccountId === account.id).map((o) => <div key={o.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><span className="text-sm font-semibold">{o.title}</span><Tag tone={statusTone(o.status)}>{humanStatus(o.status)}</Tag></div>)}</div></Panel>}
          <p className="text-xs text-slate-400">Listings marked as demonstration data are fictional examples, not confirmed vacancies.</p>
        </>}

        {module === "applications" && <>
          <div className="grid gap-4 sm:grid-cols-3"><Stat label={isWoman ? "Applications submitted" : "Applications received"} value={ownApplications.length}/><Stat label="Under review" value={ownApplications.filter((a) => ["submitted", "under_review"].includes(a.status)).length}/><Stat label="Shortlisted / selected" value={ownApplications.filter((a) => ["shortlisted", "interview", "selected"].includes(a.status)).length}/></div>
          {ownApplications.length === 0 ? <Panel><div className="py-12 text-center"><p className="text-lg font-bold">No applications to display</p><p className="mt-2 text-sm text-slate-500">{isWoman ? "Explore opportunities and apply to begin tracking applications here." : "Applications submitted to your opportunities will appear here."}</p><Link href={isWoman ? "/opportunities" : "/profiles"} className="mt-4 inline-flex rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white">{isWoman ? "Browse opportunities" : "View organization profile"}</Link></div></Panel> : <Panel><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{isWoman ? "My applications" : "Candidate applications"}</h3><Tag>{ownApplications.length} records</Tag></div><div className="space-y-3">{ownApplications.map((application) => {
            const opportunity = opportunities.find((o) => o.id === application.opportunityId);
            const applicant = getAccounts().find((a) => a.id === application.applicantAccountId);
            return <div key={application.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">{opportunity?.title ?? "Opportunity no longer available"}</p><p className="mt-1 text-sm text-slate-500">{isWoman ? opportunity?.employerName : application.applicantName}</p><p className="mt-1 text-xs text-slate-400">Submitted {new Date(application.createdAt).toLocaleDateString()}</p></div><Tag tone={statusTone(application.status)}>{humanStatus(application.status)}</Tag></div>{application.coverNote && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{application.coverNote}</p>}{application.portfolioUrl && <a href={application.portfolioUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-violet-700 underline">View applicant portfolio</a>}{isEmployer && <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4"><div><p className="text-xs text-slate-500">Applicant account: {applicant?.email ?? "Local account"}</p><p className="text-xs text-slate-400">Update candidate status</p></div><div className="flex flex-wrap gap-2">{(["under_review", "shortlisted", "interview", "selected", "rejected"] as ApplicationStatus[]).map((status) => <button key={status} onClick={() => updateApplicationStatus(application.id, status)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">{humanStatus(status)}</button>)}</div></div>}{isEmployer && application.status === "selected" && <div className="mt-3 flex justify-end"><Button onClick={() => recordEmployerPayment(application)}>Record off-platform payment</Button></div>}</div>;
          })}</div></Panel>}
          <p className="text-xs text-slate-400">Employer access is filtered to applications for opportunities owned by the signed-in employer account.</p>
        </>}

        {module === "payments" && <>
          <Panel className="border-amber-200 bg-amber-50"><p className="text-sm font-bold text-amber-900">Payment record notice</p><p className="mt-1 text-sm leading-6 text-amber-800">This area only records income information in the current browser. It does not process, transfer, hold, or verify money. Do not enter sensitive banking details.</p></Panel>
          {isWoman && <div className="grid gap-4 xl:grid-cols-[1fr_1.2fr]"><Panel><h3 className="text-lg font-bold">Record other income</h3><p className="mt-1 text-sm text-slate-500">Add income you received outside SheEarn. It will be marked self-reported.</p><form onSubmit={recordIncome} className="mt-4 space-y-4"><label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-700">Amount (ETB)</span><input name="amount" type="number" min="1" step="0.01" required className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" placeholder="Enter amount"/></label><label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-700">Description</span><input name="description" required className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm" placeholder="Describe the work or income source"/></label><label className="block space-y-1.5"><span className="text-sm font-semibold text-slate-700">Date received</span><input name="paymentDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm"/></label><Button type="submit">Save income record</Button></form></Panel><Panel><h3 className="text-lg font-bold">My income records</h3><p className="mt-1 text-sm text-slate-500">Only records associated with your account are shown.</p><div className="mt-4 space-y-3">{payments.filter((p) => p.recipientAccountId === account.id).length === 0 ? <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">No income records yet.</p> : payments.filter((p) => p.recipientAccountId === account.id).map((payment) => <div key={payment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><div><p className="font-semibold">{payment.description}</p><p className="mt-1 text-xs text-slate-500">{payment.paymentDate} · {payment.source === "self_reported" ? "Self-reported" : "Employer recorded"}</p></div><div className="text-right"><p className="font-bold">{money(payment.amount)}</p><Tag tone={statusTone(payment.status)}>{humanStatus(payment.status)}</Tag></div></div>)}</div></Panel></div>}
          {isEmployer && <Panel><h3 className="text-lg font-bold">Recorded project payments</h3><p className="mt-1 text-sm text-slate-500">Record payments made outside SheEarn for selected applicants.</p><div className="mt-4 space-y-3">{applications.filter((a) => a.employerAccountId === account.id && a.status === "selected").map((application) => <div key={application.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><div><p className="font-semibold">{application.applicantName}</p><p className="text-xs text-slate-500">{opportunities.find((o) => o.id === application.opportunityId)?.title ?? "Selected candidate"}</p></div><Button onClick={() => recordEmployerPayment(application)}>Record payment</Button></div>)}{applications.filter((a) => a.employerAccountId === account.id && a.status === "selected").length === 0 && <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Selected candidates will appear here when an application is marked Selected.</p>}</div><div className="mt-5 border-t border-slate-100 pt-4"><h4 className="font-semibold">Payments recorded by your organization</h4>{payments.filter((p) => p.payerAccountId === account.id).map((p) => <div key={p.id} className="mt-2 flex justify-between rounded-lg bg-slate-50 p-3 text-sm"><span>{p.description}</span><strong>{money(p.amount)}</strong></div>)}</div></Panel>}
          {isAdmin && <Panel><h3 className="text-lg font-bold">All payment records</h3>{payments.map((p) => <div key={p.id} className="mt-2 flex justify-between rounded-lg bg-slate-50 p-3 text-sm"><span>{p.description}</span><strong>{money(p.amount)}</strong></div>)}</Panel>}
        </>}

        <footer className="border-t border-slate-200/80 pt-5 text-[10px] leading-5 text-slate-400">© {new Date().getFullYear()} SheEarn · {meta.title} · Browser-local demonstration. Records do not sync across devices.</footer>
      </div>
    </main>
  </div>;
}

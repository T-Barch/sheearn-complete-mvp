"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import {
  getCurrentAccount,
  getProfiles,
  logout,
  updateProfile,
} from "@/modules/accounts/storage";
import type {
  EmployerProfile,
  SheEarnAccount,
  SheEarnProfile,
  WomanProfile,
} from "@/modules/accounts/types";

type Mode = "overview" | "edit";
type WomanForm = {
  fullName: string;
  city: string;
  education: string;
  headline: string;
  bio: string;
  experienceLevel: string;
  skills: string[];
  skillsToLearn: string[];
  workPreferences: string[];
  portfolioUrl: string;
  linkedinUrl: string;
  languages: string[];
  profileVisibility: "private" | "employers";
};
type EmployerForm = {
  organizationName: string;
  contactPerson: string;
  organizationType: string;
  city: string;
  website: string;
  hiringNeeds: string[];
  description: string;
  industry: string;
  companySize: string;
  address: string;
  linkedinUrl: string;
};

const SKILL_OPTIONS = [
  "Graphic Design", "Digital Marketing", "Data Entry & Administration", "Web Development",
  "Content Creation", "Customer Service", "Accounting & Bookkeeping", "Virtual Assistance",
  "Photography & Video", "Microsoft Excel", "Content Writing", "Translation", "Social Media Management",
];
const WORK_OPTIONS = ["Full-time", "Part-time", "Remote", "Freelance", "Internship", "Project-based"];
const LANGUAGES = ["Amharic", "Sidaamu Afoo", "Afaan Oromo", "English", "Other"];
const EDUCATION = ["Secondary school", "TVET / Certificate", "Diploma", "Bachelor's degree", "Master's degree", "Other"];
const CITIES = ["Hawassa", "Addis Ababa", "Shashemene", "Dilla", "Arba Minch", "Other"];
const ORG_TYPES = ["Private company / SME", "NGO / Nonprofit", "Startup", "Hotel / Tourism business", "Educational institution", "Government institution", "Other"];
const COMPANY_SIZES = ["Just me", "2–10 employees", "11–50 employees", "51–200 employees", "201+ employees"];

function initials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "S";
}
function percent(value: number, total: number) {
  return Math.round((value / total) * 100);
}
function isValidOptionalUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
function completionFor(profile: SheEarnProfile) {
  if (profile.role === "woman") {
    const checks = [
      Boolean(profile.fullName.trim()), Boolean(profile.city), Boolean(profile.education),
      Boolean(profile.headline?.trim()), Boolean(profile.bio?.trim()), profile.skills.length > 0,
      profile.skillsToLearn.length > 0, profile.workPreferences.length > 0,
      Boolean(profile.portfolioUrl.trim()), Boolean(profile.languages?.length),
    ];
    return { value: percent(checks.filter(Boolean).length, checks.length), completed: checks.filter(Boolean).length, total: checks.length };
  }
  const checks = [
    Boolean(profile.organizationName.trim()), Boolean(profile.contactPerson.trim()),
    Boolean(profile.organizationType), Boolean(profile.city), Boolean(profile.description?.trim()),
    Boolean(profile.industry?.trim()), Boolean(profile.hiringNeeds.length),
    Boolean(profile.companySize), Boolean(profile.website.trim()),
  ];
  return { value: percent(checks.filter(Boolean).length, checks.length), completed: checks.filter(Boolean).length, total: checks.length };
}

function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    user: <><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-3.5 2.8-5.5 7-5.5s6.5 2 7 5.5"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></>,
    folder: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"/></>,
    clipboard: <><rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M8 10h8M8 14h8M8 18h5"/></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    edit: <><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z"/></>,
    building: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M14 7h2M9 11h2M14 11h2M9 15h2M14 15h2M10 21v-3h4v3"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    phone: <path d="M7 3h3l1.5 4-2 1.5a15 15 0 0 0 6 6L17 13l4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5 2 2 0 0 1 7 3z"/>,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{paths[name] ?? paths.grid}</svg>;
}

function Field({ label, value, onChange, placeholder, required, error, type = "text" }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string;
  required?: boolean; error?: string; type?: string;
}) {
  return <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}{required && <span className="ml-1 text-rose-500">*</span>}</span>
    <input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder}
      className={`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 ${error ? "border-rose-300" : "border-slate-200"}`} />
    {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
  </label>;
}
function SelectField({ label, value, onChange, options, required }: {
  label: string; value: string; onChange: (value: string) => void; options: string[]; required?: boolean;
}) {
  return <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}{required && <span className="ml-1 text-rose-500">*</span>}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100">
      <option value="">Select {label.toLowerCase()}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  </label>;
}
function TextArea({ label, value, onChange, placeholder, rows = 4 }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; rows?: number;
}) {
  return <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
    <textarea rows={rows} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" />
  </label>;
}
function ChipPicker({ label, options, selected, onChange }: {
  label: string; options: string[]; selected: string[]; onChange: (value: string[]) => void;
}) {
  function toggle(option: string) { onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]); }
  return <fieldset>
    <legend className="mb-2 text-sm font-semibold text-slate-700">{label}</legend>
    <div className="flex flex-wrap gap-2">{options.map((option) => {
      const active = selected.includes(option);
      return <button key={option} type="button" onClick={() => toggle(option)} aria-pressed={active} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${active ? "border-violet-300 bg-violet-50 text-violet-800" : "border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:bg-slate-50"}`}>{option}</button>;
    })}</div>
  </fieldset>;
}
function ProgressBar({ value }: { value: number }) {
  return <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all" style={{ width: `${value}%` }} /></div>;
}

export default function ProfilePage() {
  const [account, setAccount] = useState<SheEarnAccount | null>(null);
  const [profile, setProfile] = useState<SheEarnProfile | null>(null);
  const [mode, setMode] = useState<Mode>("overview");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [womanForm, setWomanForm] = useState<WomanForm | null>(null);
  const [employerForm, setEmployerForm] = useState<EmployerForm | null>(null);

  useEffect(() => {
    try {
      const current = getCurrentAccount();
      if (!current) { setLoading(false); return; }
      const linked = getProfiles().find((item) => item.accountId === current.id) ?? null;
      setAccount(current);
      setProfile(linked);
      if (linked?.role === "woman") {
        setWomanForm({
          fullName: linked.fullName, city: linked.city, education: linked.education,
          headline: linked.headline ?? "", bio: linked.bio ?? "", experienceLevel: linked.experienceLevel ?? "",
          skills: [...linked.skills], skillsToLearn: [...linked.skillsToLearn],
          workPreferences: [...linked.workPreferences], portfolioUrl: linked.portfolioUrl ?? "",
          linkedinUrl: linked.linkedinUrl ?? "", languages: [...(linked.languages ?? [])],
          profileVisibility: linked.profileVisibility ?? "employers",
        });
      } else if (linked?.role === "employer") {
        setEmployerForm({
          organizationName: linked.organizationName, contactPerson: linked.contactPerson,
          organizationType: linked.organizationType, city: linked.city, website: linked.website ?? "",
          hiringNeeds: [...linked.hiringNeeds], description: linked.description ?? "",
          industry: linked.industry ?? "", companySize: linked.companySize ?? "",
          address: linked.address ?? "", linkedinUrl: linked.linkedinUrl ?? "",
        });
      }
    } catch (error) {
      setFeedback({ type: "error", text: error instanceof Error ? error.message : "Could not load your profile." });
    } finally {
      setLoading(false);
    }
  }, []);

  const completion = useMemo(() => profile ? completionFor(profile) : { value: 0, completed: 0, total: 0 }, [profile]);
  const isWoman = profile?.role === "woman";

  function beginEditing() {
    setFeedback(null);
    setMode("edit");
  }
  function saveWoman(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account || !womanForm) return;
    if (womanForm.fullName.trim().length < 2 || !womanForm.city || !womanForm.education) {
      setFeedback({ type: "error", text: "Please provide your name, city, and education level." }); return;
    }
    if (!isValidOptionalUrl(womanForm.portfolioUrl) || !isValidOptionalUrl(womanForm.linkedinUrl)) {
      setFeedback({ type: "error", text: "Portfolio and LinkedIn links must be valid http:// or https:// URLs." }); return;
    }
    try {
      const updated = updateProfile(account.id, {
        ...womanForm,
        fullName: womanForm.fullName.trim(),
        headline: womanForm.headline.trim(), bio: womanForm.bio.trim(),
        portfolioUrl: womanForm.portfolioUrl.trim(), linkedinUrl: womanForm.linkedinUrl.trim(),
      });
      setProfile(updated);
      setAccount(getCurrentAccount());
      setMode("overview");
      setFeedback({ type: "success", text: "Your professional profile has been updated." });
    } catch (error) {
      setFeedback({ type: "error", text: error instanceof Error ? error.message : "Unable to save your profile." });
    }
  }
  function saveEmployer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account || !employerForm) return;
    if (employerForm.organizationName.trim().length < 2 || employerForm.contactPerson.trim().length < 2 || !employerForm.organizationType || !employerForm.city) {
      setFeedback({ type: "error", text: "Please provide the organization name, contact person, organization type, and city." }); return;
    }
    if (!isValidOptionalUrl(employerForm.website) || !isValidOptionalUrl(employerForm.linkedinUrl)) {
      setFeedback({ type: "error", text: "Website and LinkedIn links must be valid http:// or https:// URLs." }); return;
    }
    try {
      const updated = updateProfile(account.id, {
        ...employerForm,
        organizationName: employerForm.organizationName.trim(),
        contactPerson: employerForm.contactPerson.trim(),
        description: employerForm.description.trim(), industry: employerForm.industry.trim(),
        website: employerForm.website.trim(), address: employerForm.address.trim(),
        linkedinUrl: employerForm.linkedinUrl.trim(),
      });
      setProfile(updated);
      setAccount(getCurrentAccount());
      setMode("overview");
      setFeedback({ type: "success", text: "Your organization profile has been updated." });
    } catch (error) {
      setFeedback({ type: "error", text: error instanceof Error ? error.message : "Unable to save your organization profile." });
    }
  }
  function signOut() {
    logout();
    window.location.assign("/accounts");
  }

  if (loading) return <main className="grid min-h-screen place-items-center bg-slate-50"><div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-sm text-slate-600 shadow-sm">Loading your SheEarn profile…</div></main>;
  if (!account) return <main className="grid min-h-screen place-items-center bg-[#f7f6fb] px-5"><section className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-violet-800"><Icon name="user" className="h-7 w-7" /></div><h1 className="mt-5 text-2xl font-bold text-slate-900">Sign in to view your profile</h1><p className="mt-2 text-sm leading-6 text-slate-500">Your profile is connected to your SheEarn account. Please sign in using the same browser where you registered.</p><Link href="/accounts" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">Go to Accounts <Icon name="arrow" className="h-4 w-4" /></Link></section></main>;
  if (!profile) return <main className="grid min-h-screen place-items-center bg-[#f7f6fb] px-5"><section className="max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-bold text-slate-900">Profile not found</h1><p className="mt-2 text-sm leading-6 text-slate-500">This account does not have a linked profile record. The registration data may have been removed or modified.</p><Link href="/accounts" className="mt-6 inline-flex rounded-xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white">Return to Accounts</Link></section></main>;

  const displayName = profile.role === "woman" ? profile.fullName : profile.organizationName;
  const roleLabel = profile.role === "woman" ? "Woman / Job Seeker" : "Employer / Organization";
  const missing = profile.role === "woman"
    ? [!profile.headline && "Add a professional headline", !profile.bio && "Write a short professional bio", !profile.portfolioUrl && "Add a portfolio link", !profile.languages?.length && "Add your languages"].filter(Boolean)
    : [!profile.description && "Add an organization description", !profile.industry && "Specify your industry", !profile.companySize && "Add organization size", !profile.website && "Add your website"].filter(Boolean);

  const navItems = [
    { label: "Accounts", icon: "grid", href: "/accounts", active: false },
    { label: "Profiles", icon: "user", href: "/profiles", active: true },
    { label: "Skills", icon: "book", href: "/skills", active: false },
    { label: "Portfolio", icon: "folder", href: "/portfolio", active: false },
    { label: "Opportunities", icon: "briefcase", href: "/opportunities", active: false },
    { label: "Applications", icon: "clipboard", href: "/applications", active: false },
    { label: "Payments", icon: "wallet", href: "/payments", active: false },
  ];

  return <div className="min-h-screen bg-[#f7f6fb] text-slate-900 lg:flex">
    <aside className="flex w-full shrink-0 flex-col border-r border-white/5 bg-[#211535] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[264px]">
      <div className="group flex items-center gap-3 border-b border-white/10 px-5 py-5 lg:px-6">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-teal-500 text-lg font-black shadow-lg shadow-violet-950/30 transition group-hover:-rotate-3">S</div>
        <div><p className="text-lg font-extrabold tracking-tight">SheEarn</p><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-violet-200">Learn · Prove · Earn · Grow</p></div>
      </div>
      <div className="px-5 pb-3 pt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
        <Link href="/dashboard" className="flex min-w-max items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-violet-100/70 transition hover:bg-white/[.08] hover:text-white"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/5"><Icon name="grid" className="h-4 w-4" /></span><span className="font-medium">Overview</span></Link>
        {navItems.map((item) => <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined}  className={`group flex min-w-max items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition duration-200 ${item.active ? "bg-violet-600 text-white shadow-md shadow-violet-950/30" : item.href === "#" ? "cursor-not-allowed text-slate-500" : "text-violet-100/70 hover:bg-white/[.08] hover:text-white"}`}>
          <span className={`grid h-8 w-8 place-items-center rounded-lg ${item.active ? "bg-white/15" : "bg-white/5"}`}><Icon name={item.icon} className="h-4 w-4" /></span><span className="font-medium">{item.label}</span>
        </Link>)}
      </nav>
      <div className="mt-auto hidden p-4 lg:block"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="flex items-center gap-2 text-xs font-semibold text-violet-200"><Icon name="shield" className="h-4 w-4" /> Privacy reminder</div><p className="mt-2 text-xs leading-5 text-slate-400">This demo stores profile information in this browser only. Do not enter sensitive personal data.</p></div></div>
    </aside>

    <main className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 py-4 shadow-[0_8px_24px_-24px_rgba(31,20,49,.35)] backdrop-blur-xl sm:px-8 lg:px-10">
        <div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-violet-700">YOUR PROFILE</p><h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">Profile workspace</h1></div>
        <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold text-slate-800">{displayName}</p><p className="text-xs text-slate-500">{roleLabel}</p></div><div className="grid h-10 w-10 place-items-center rounded-full bg-violet-100 text-sm font-bold text-violet-800">{initials(displayName)}</div><button onClick={signOut} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"><Icon name="logout" className="h-4 w-4"/><span className="hidden sm:inline">Sign out</span></button></div>
      </header>

      <div className="mx-auto max-w-6xl space-y-7 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
        <div className="relative overflow-hidden rounded-[1.6rem] border border-violet-100 bg-gradient-to-br from-white via-white to-violet-50 p-6 shadow-[0_16px_42px_-34px_rgba(76,29,149,.45)] sm:p-7"><div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full bg-teal-100/70 blur-2xl" /><div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-violet-700">Your professional presence</p><h2 className="mt-2 text-3xl font-black tracking-tight text-[#211535]">{displayName}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Manage your information and present a clear, professional profile to the SheEarn community.</p></div>{mode === "overview" ? <button onClick={beginEditing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800"><Icon name="edit" className="h-4 w-4"/> Edit profile</button> : <button onClick={() => { setMode("overview"); setFeedback(null); }} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-800">Cancel editing</button>}</div></div>

        {feedback && <div role="status" className={`rounded-xl border px-4 py-3 text-sm ${feedback.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>{feedback.text}</div>}

        <section className="grid gap-5 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)] sm:p-6">
            <div className="flex items-start gap-4"><div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-teal-500 text-xl font-bold text-white">{initials(displayName)}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-bold text-slate-900">{displayName}</h3><span className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">{roleLabel}</span></div><p className="mt-1 text-sm text-slate-500">{profile.role === "woman" ? (profile.headline || "Add a headline to introduce your professional strengths.") : (profile.industry || profile.organizationType)}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><Icon name="mail" className="h-3.5 w-3.5"/>{account.email}</span><span className="inline-flex items-center gap-1.5"><Icon name="phone" className="h-3.5 w-3.5"/>{account.phone}</span><span className="inline-flex items-center gap-1.5"><Icon name="location" className="h-3.5 w-3.5"/>{profile.city}</span></div></div></div>
            <div className="mt-6 border-t border-slate-100 pt-5"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-bold text-slate-800">Profile completeness</p><p className="mt-1 text-xs text-slate-500">A complete profile helps others understand your experience.</p></div><span className="text-2xl font-extrabold text-violet-700">{completion.value}%</span></div><div className="mt-3"><ProgressBar value={completion.value}/></div><p className="mt-2 text-xs text-slate-500">{completion.completed} of {completion.total} profile details completed</p></div>
          </div>
          <div className="rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)] sm:p-6"><div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">Account information</h3><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">{account.status.replaceAll("_", " ")}</span></div><div className="mt-4 space-y-4"><div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Account ID</p><p className="mt-1 break-all font-mono text-xs text-slate-700">{account.id}</p></div><div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Registered</p><p className="mt-1 text-sm text-slate-700">{new Date(account.createdAt).toLocaleDateString()}</p></div>{profile.role === "employer" && <div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Verification</p><p className="mt-1 text-sm font-semibold capitalize text-amber-700">{profile.verificationStatus}</p></div>}<div><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Visibility preference</p><p className="mt-1 text-sm text-slate-700">{profile.role === "woman" ? (profile.profileVisibility === "private" ? "Private" : "Employer-visible preference (not published in this local demo)") : "Organization profile"}</p></div></div></div>
        </section>

        {mode === "overview" ? <section className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)] sm:p-6">
            <h3 className="text-base font-bold text-slate-900">{isWoman ? "Professional information" : "Organization information"}</h3>
            {profile.role === "woman" ? <div className="mt-5 space-y-5">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Professional headline</p><p className="mt-1 text-sm text-slate-800">{profile.headline || "Not added yet"}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">About</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">{profile.bio || "Add a short biography to explain your professional interests and strengths."}</p></div>
              <div className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Education</p><p className="mt-1 text-sm text-slate-800">{profile.education}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Experience</p><p className="mt-1 text-sm text-slate-800">{profile.experienceLevel || "Not specified"}</p></div></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Skills</p><div className="mt-2 flex flex-wrap gap-2">{profile.skills.length ? profile.skills.map((skill) => <span key={skill} className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800">{skill}</span>) : <span className="text-sm text-slate-400">No skills added</span>}</div></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Skills to develop</p><div className="mt-2 flex flex-wrap gap-2">{profile.skillsToLearn.length ? profile.skillsToLearn.map((skill) => <span key={skill} className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800">{skill}</span>) : <span className="text-sm text-slate-400">No learning interests added</span>}</div></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Work preferences</p><p className="mt-1 text-sm text-slate-700">{profile.workPreferences.join(" · ") || "Not specified"}</p></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Portfolio</p>{profile.portfolioUrl ? <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex text-sm font-semibold text-violet-700 hover:underline">View portfolio <Icon name="arrow" className="ml-1 h-3.5 w-3.5"/></a> : <p className="mt-1 text-sm text-slate-400">Not added</p>}</div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Languages</p><p className="mt-1 text-sm text-slate-700">{profile.languages?.join(", ") || "Not specified"}</p></div></div>
              {profile.linkedinUrl && <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">LinkedIn</p><a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="mt-1 text-sm font-semibold text-violet-700 hover:underline">Open LinkedIn profile</a></div>}
            </div> : <div className="mt-5 space-y-5">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">About the organization</p><p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">{profile.description || "Add a description to introduce your organization."}</p></div>
              <div className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Organization type</p><p className="mt-1 text-sm text-slate-800">{profile.organizationType}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Industry</p><p className="mt-1 text-sm text-slate-800">{profile.industry || "Not specified"}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Organization size</p><p className="mt-1 text-sm text-slate-800">{profile.companySize || "Not specified"}</p></div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Address</p><p className="mt-1 text-sm text-slate-800">{profile.address || profile.city}</p></div></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Hiring needs</p><div className="mt-2 flex flex-wrap gap-2">{profile.hiringNeeds.map((skill) => <span key={skill} className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800">{skill}</span>)}</div></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Website</p>{profile.website ? <a href={profile.website} target="_blank" rel="noreferrer" className="mt-1 text-sm font-semibold text-violet-700 hover:underline">Visit website</a> : <p className="mt-1 text-sm text-slate-400">Not added</p>}</div><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contact person</p><p className="mt-1 text-sm text-slate-800">{profile.contactPerson}</p></div></div>
              {profile.linkedinUrl && <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">LinkedIn</p><a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="mt-1 text-sm font-semibold text-violet-700 hover:underline">Open organization profile</a></div>}
            </div>}
          </div>
          <aside className="space-y-5">
            <div className="rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)]"><h3 className="font-bold text-slate-900">Profile improvement</h3><p className="mt-1 text-xs leading-5 text-slate-500">A few details can make this profile more useful.</p><ul className="mt-4 space-y-3">{missing.length ? missing.map((item) => <li key={String(item)} className="flex items-start gap-2 text-sm text-slate-600"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500"/>{item}</li>) : <li className="flex items-center gap-2 text-sm font-medium text-emerald-700"><Icon name="check" className="h-4 w-4"/>All recommended details are complete.</li>}</ul><button onClick={beginEditing} className="mt-5 w-full rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-800 hover:bg-violet-100">Improve my profile</button></div>
            <div className="rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)]"><h3 className="font-bold text-slate-900">Your account</h3><div className="mt-4 space-y-3 text-sm"><div className="flex items-center justify-between"><span className="text-slate-500">Role</span><span className="font-semibold text-slate-800">{roleLabel}</span></div><div className="flex items-center justify-between"><span className="text-slate-500">City</span><span className="font-semibold text-slate-800">{profile.city}</span></div><div className="flex items-center justify-between"><span className="text-slate-500">Profile type</span><span className="font-semibold text-slate-800">{profile.role === "woman" ? "Individual" : "Organization"}</span></div></div></div>
          </aside>
        </section> : <section className="rounded-[1.35rem] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_-28px_rgba(31,20,49,.38)] sm:p-7">
          <div className="mb-6 border-b border-slate-100 pb-5"><h3 className="text-lg font-bold text-slate-900">Edit {profile.role === "woman" ? "professional" : "organization"} profile</h3><p className="mt-1 text-sm text-slate-500">Update the information shown in your SheEarn profile. Your account email and login credentials are unchanged.</p></div>
          {profile.role === "woman" && womanForm ? <form onSubmit={saveWoman} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" value={womanForm.fullName} onChange={(v) => setWomanForm({ ...womanForm, fullName: v })} required/><Field label="Professional headline" value={womanForm.headline} onChange={(v) => setWomanForm({ ...womanForm, headline: v })} placeholder="e.g. Aspiring graphic designer"/><SelectField label="City" value={womanForm.city} onChange={(v) => setWomanForm({ ...womanForm, city: v })} options={CITIES} required/><SelectField label="Education level" value={womanForm.education} onChange={(v) => setWomanForm({ ...womanForm, education: v })} options={EDUCATION} required/><SelectField label="Experience level" value={womanForm.experienceLevel} onChange={(v) => setWomanForm({ ...womanForm, experienceLevel: v })} options={["Student / Beginner", "Entry level", "1–3 years", "3–5 years", "5+ years"]}/></div>
            <TextArea label="Professional biography" value={womanForm.bio} onChange={(v) => setWomanForm({ ...womanForm, bio: v })} placeholder="Tell employers about your interests, strengths, and the kind of work you want to do."/>
            <ChipPicker label="Skills you already have" options={SKILL_OPTIONS} selected={womanForm.skills} onChange={(v) => setWomanForm({ ...womanForm, skills: v })}/>
            <ChipPicker label="Skills you want to develop" options={SKILL_OPTIONS} selected={womanForm.skillsToLearn} onChange={(v) => setWomanForm({ ...womanForm, skillsToLearn: v })}/>
            <ChipPicker label="Preferred work arrangements" options={WORK_OPTIONS} selected={womanForm.workPreferences} onChange={(v) => setWomanForm({ ...womanForm, workPreferences: v })}/>
            <ChipPicker label="Languages" options={LANGUAGES} selected={womanForm.languages} onChange={(v) => setWomanForm({ ...womanForm, languages: v })}/>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Portfolio URL" value={womanForm.portfolioUrl} onChange={(v) => setWomanForm({ ...womanForm, portfolioUrl: v })} placeholder="https://…"/><Field label="LinkedIn URL" value={womanForm.linkedinUrl} onChange={(v) => setWomanForm({ ...womanForm, linkedinUrl: v })} placeholder="https://linkedin.com/in/…"/></div>
            <SelectField label="Visibility preference" value={womanForm.profileVisibility} onChange={(v) => setWomanForm({ ...womanForm, profileVisibility: v as "private" | "employers" })} options={["employers", "private"]}/>
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setMode("overview")} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">Save profile</button></div>
          </form> : profile.role === "employer" && employerForm ? <form onSubmit={saveEmployer} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Organization name" value={employerForm.organizationName} onChange={(v) => setEmployerForm({ ...employerForm, organizationName: v })} required/><Field label="Contact person" value={employerForm.contactPerson} onChange={(v) => setEmployerForm({ ...employerForm, contactPerson: v })} required/><SelectField label="Organization type" value={employerForm.organizationType} onChange={(v) => setEmployerForm({ ...employerForm, organizationType: v })} options={ORG_TYPES} required/><SelectField label="City" value={employerForm.city} onChange={(v) => setEmployerForm({ ...employerForm, city: v })} options={CITIES} required/><Field label="Industry" value={employerForm.industry} onChange={(v) => setEmployerForm({ ...employerForm, industry: v })} placeholder="e.g. Hospitality, technology"/><SelectField label="Organization size" value={employerForm.companySize} onChange={(v) => setEmployerForm({ ...employerForm, companySize: v })} options={COMPANY_SIZES}/><Field label="Website" value={employerForm.website} onChange={(v) => setEmployerForm({ ...employerForm, website: v })} placeholder="https://organization.com"/><Field label="Organization LinkedIn" value={employerForm.linkedinUrl} onChange={(v) => setEmployerForm({ ...employerForm, linkedinUrl: v })} placeholder="https://linkedin.com/company/…"/><div className="sm:col-span-2"><Field label="Address" value={employerForm.address} onChange={(v) => setEmployerForm({ ...employerForm, address: v })} placeholder="Street, neighborhood, city"/></div></div>
            <TextArea label="About the organization" value={employerForm.description} onChange={(v) => setEmployerForm({ ...employerForm, description: v })} placeholder="Describe your organization, its work, and the people you serve."/>
            <ChipPicker label="Skills you commonly hire for" options={SKILL_OPTIONS} selected={employerForm.hiringNeeds} onChange={(v) => setEmployerForm({ ...employerForm, hiringNeeds: v })}/>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Employer verification status: <strong className="capitalize">{profile.verificationStatus}</strong>. Editing your profile does not automatically verify the organization.</div>
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setMode("overview")} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">Save organization profile</button></div>
          </form> : null}
        </section>}

        <footer className="flex flex-col gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} SheEarn · Your professional presence</span><span>Local prototype · Profile data remains in this browser</span></footer>
      </div>
    </main>
  </div>;
}

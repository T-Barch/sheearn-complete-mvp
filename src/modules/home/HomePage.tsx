"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getAccounts, getCurrentAccount, getProfiles, logout } from "@/modules/accounts/storage";
import type { SheEarnAccount, SheEarnProfile } from "@/modules/accounts/types";
import { readCollection, seedDemoData, STORAGE_KEYS } from "@/modules/workspace/data";
import type {
  JobApplication,
  Opportunity,
  PaymentRecord,
  PortfolioProject,
  SkillCourse,
  SkillEnrollment,
} from "@/modules/workspace/types";

const WORKSPACE_LINKS = [
  { label: "Accounts", href: "/accounts", icon: "◎", note: "Access and roles" },
  { label: "Profiles", href: "/profiles", icon: "◉", note: "Professional identity" },
  { label: "Skills & Training", href: "/skills", icon: "⌁", note: "Learning pathways" },
  { label: "Portfolio", href: "/portfolio", icon: "▤", note: "Work samples" },
  { label: "Opportunities", href: "/opportunities", icon: "↗", note: "Jobs and projects" },
  { label: "Applications", href: "/applications", icon: "☷", note: "Application progress" },
  { label: "Payments & Income", href: "/payments", icon: "◫", note: "Income records" },
];

type Tone = "violet" | "teal" | "blue" | "amber" | "rose";

const toneStyles: Record<Tone, string> = {
  violet: "bg-violet-50 text-violet-700 ring-violet-100",
  teal: "bg-teal-50 text-teal-700 ring-teal-100",
  blue: "bg-sky-50 text-sky-700 ring-sky-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
};

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-3">
      <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-violet-600 to-teal-500 text-xl font-black text-white shadow-lg shadow-violet-950/20 transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
        S
        <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white/80 bg-teal-300" />
      </span>
      <span className="min-w-0">
        <span className={`block text-[19px] font-extrabold leading-5 tracking-tight ${inverse ? "text-white" : "text-slate-950"}`}>SheEarn</span>
        <span className={`mt-1 block text-[9px] font-bold uppercase tracking-[.19em] ${inverse ? "text-violet-200" : "text-slate-400"}`}>Learn · Prove · Earn · Grow</span>
      </span>
    </Link>
  );
}

function Mark({ children, tone = "violet", size = "md" }: { children: ReactNode; tone?: Tone; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "h-9 w-9 rounded-xl text-base", md: "h-11 w-11 rounded-2xl text-lg", lg: "h-14 w-14 rounded-2xl text-2xl" };
  return (
    <span className={`grid shrink-0 place-items-center font-bold ring-1 ring-inset ${sizes[size]} ${toneStyles[tone]}`}>
      {children}
    </span>
  );
}

function Eyebrow({ children, inverse = false }: { children: ReactNode; inverse?: boolean }) {
  return (
    <p className={`text-[10px] font-extrabold uppercase tracking-[.2em] ${inverse ? "text-teal-200" : "text-violet-700"}`}>
      {children}
    </p>
  );
}

function LandingPage() {
  const steps = [
    { n: "01", title: "Learn", body: "Explore practical learning pathways and build skills you can put to work.", icon: "⌁", tone: "violet" as Tone },
    { n: "02", title: "Prove", body: "Show your strengths through a professional profile and portfolio projects.", icon: "▤", tone: "teal" as Tone },
    { n: "03", title: "Connect", body: "Discover job, internship, and freelance opportunities that fit your skills.", icon: "↗", tone: "blue" as Tone },
    { n: "04", title: "Grow", body: "Apply, follow your progress, and keep a record of your work and income.", icon: "◫", tone: "amber" as Tone },
  ];

  const capabilities = [
    { title: "Professional profiles", description: "Present experience, skills, education, and professional interests.", icon: "◉", tone: "violet" as Tone },
    { title: "Skills & learning", description: "Explore practical learning paths and keep track of your progress.", icon: "⌁", tone: "teal" as Tone },
    { title: "Portfolio projects", description: "Give employers a clearer view of the work you can do.", icon: "▤", tone: "blue" as Tone },
    { title: "Opportunities", description: "Explore jobs, internships, and freelance project listings.", icon: "↗", tone: "amber" as Tone },
    { title: "Applications", description: "Submit applications and follow their recorded status.", icon: "☷", tone: "rose" as Tone },
    { title: "Income records", description: "Keep a record of reported income and off-platform work.", icon: "◫", tone: "teal" as Tone },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfaff] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-violet-100/80 bg-white/90 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">
          <Brand />
          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            <a href="#how" className="text-sm font-semibold text-slate-600 transition hover:text-violet-700">How it works</a>
            <a href="#platform" className="text-sm font-semibold text-slate-600 transition hover:text-violet-700">Platform</a>
            <a href="#employers" className="text-sm font-semibold text-slate-600 transition hover:text-violet-700">For employers</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/accounts" className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 sm:inline-flex">Log in</Link>
            <Link href="/accounts" className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-200/80 transition hover:-translate-y-0.5 hover:bg-violet-800">
              Get started <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -left-48 top-12 -z-10 h-[28rem] w-[28rem] rounded-full bg-fuchsia-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 top-0 -z-10 h-[38rem] w-[38rem] rounded-full bg-violet-200/50 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 md:pt-20 lg:grid-cols-[.94fr_1.06fr] lg:px-8 lg:pb-28">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/85 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[.13em] text-violet-800 shadow-sm shadow-violet-100">
              <span className="h-2 w-2 rounded-full bg-teal-500 shadow-[0_0_0_4px_rgba(20,184,166,.12)]" />
              A skills-to-opportunity platform
            </div>
            <h1 className="mt-7 max-w-2xl text-[2.85rem] font-black leading-[1.04] tracking-[-.055em] text-[#211535] sm:text-6xl xl:text-[4.45rem]">
              Your talent deserves <span className="bg-gradient-to-r from-violet-700 via-fuchsia-600 to-teal-600 bg-clip-text text-transparent">to be seen.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Build practical skills, show the work you are proud of, and discover opportunities that can move your career forward.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/accounts" className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">
                Create your free account <span aria-hidden="true">→</span>
              </Link>
              <a href="#how" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700">
                See how it works <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2"><span className="text-teal-600">✓</span> Skills and learning</span>
              <span className="inline-flex items-center gap-2"><span className="text-teal-600">✓</span> Portfolio-led profiles</span>
              <span className="inline-flex items-center gap-2"><span className="text-teal-600">✓</span> Work opportunities</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px]">
            <div className="absolute -inset-5 rounded-[2.7rem] bg-gradient-to-br from-violet-200/70 via-fuchsia-100/60 to-teal-100/70 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.9rem] border border-white/90 bg-white p-3 shadow-[0_35px_100px_-38px_rgba(76,29,149,.45)] sm:p-4">
              <div className="flex items-center justify-between border-b border-slate-100 px-3 pb-3">
                <div className="flex gap-1.5" aria-hidden="true"><i className="h-2.5 w-2.5 rounded-full bg-rose-300" /><i className="h-2.5 w-2.5 rounded-full bg-amber-300" /><i className="h-2.5 w-2.5 rounded-full bg-teal-400" /></div>
                <span className="rounded-full bg-violet-50 px-3 py-1 text-[9px] font-extrabold tracking-[.15em] text-violet-700">A LOOK INSIDE SHEEARN</span>
              </div>
              <div className="grid gap-3 p-2 sm:grid-cols-[148px_1fr] sm:p-3">
                <aside className="hidden rounded-2xl bg-[#211535] p-3 text-white sm:block">
                  <div className="flex items-center gap-2 text-xs font-extrabold"><span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-teal-500">S</span>SheEarn</div>
                  <p className="mb-2 mt-7 px-2 text-[8px] font-bold uppercase tracking-[.18em] text-violet-200/60">Workspace</p>
                  <div className="space-y-1.5">
                    {["Overview", "My profile", "Skills & training", "Portfolio", "Opportunities", "Applications"].map((item, index) => (
                      <div key={item} className={`rounded-lg px-2.5 py-2 text-[9px] font-semibold ${index === 0 ? "bg-violet-600 text-white" : "text-violet-100/65"}`}>{item}</div>
                    ))}
                  </div>
                  <div className="mt-7 rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[8px] font-bold uppercase tracking-widest text-teal-200">Your journey</p>
                    <p className="mt-1 text-[10px] leading-4 text-violet-100">Learn, build proof, and take your next step.</p>
                  </div>
                </aside>
                <div className="min-w-0 space-y-3">
                  <div className="rounded-2xl bg-gradient-to-br from-[#39205f] via-violet-800 to-[#266c70] p-4 text-white sm:p-5">
                    <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-teal-100">Your career workspace</p>
                    <p className="mt-2 text-xl font-black tracking-tight sm:text-2xl">Build skills. Create options.</p>
                    <p className="mt-1 text-[10px] leading-5 text-violet-100/90">A connected place to learn, prove, and apply.</p>
                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-white/10 bg-white/10 p-3"><p className="text-[8px] font-semibold text-violet-100">Connected modules</p><p className="mt-1 text-2xl font-black">07</p></div>
                      <div className="rounded-xl border border-white/10 bg-white/10 p-3"><p className="text-[8px] font-semibold text-violet-100">Core user groups</p><p className="mt-1 text-2xl font-black">02</p></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-slate-100 bg-white p-3">
                      <div className="flex items-center gap-2"><Mark size="sm" tone="teal">⌁</Mark><p className="text-[10px] font-bold text-slate-500">Learning path</p></div>
                      <p className="mt-3 text-xs font-extrabold text-slate-900">Build a new skill</p>
                      <p className="mt-1 text-[9px] leading-4 text-slate-500">Follow a practical learning pathway.</p>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-white p-3">
                      <div className="flex items-center gap-2"><Mark size="sm" tone="blue">↗</Mark><p className="text-[10px] font-bold text-slate-500">Opportunities</p></div>
                      <p className="mt-3 text-xs font-extrabold text-slate-900">Find your next step</p>
                      <p className="mt-1 text-[9px] leading-4 text-slate-500">Explore jobs and project listings.</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-extrabold text-slate-800">Skills-to-opportunity journey</p><span className="text-[8px] font-extrabold tracking-wider text-violet-700">YOUR NEXT STEP</span></div>
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {["Learn", "Practice", "Prove", "Apply"].map((item, index) => <div key={item} className="text-center"><div className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-[9px] font-extrabold ${index < 2 ? "bg-violet-100 text-violet-700" : "bg-white text-slate-400 ring-1 ring-slate-200"}`}>{index + 1}</div><p className="mt-1.5 text-[8px] font-bold text-slate-500">{item}</p></div>)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-xl shadow-violet-200/50 sm:flex">
              <Mark tone="teal">↗</Mark>
              <span><span className="block text-xs font-extrabold text-slate-900">Skills to opportunity</span><span className="block text-[10px] text-slate-500">One connected journey</span></span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-violet-100/80 bg-white/85">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-7 sm:grid-cols-4 lg:px-8">
          {[{ value: "07", label: "Connected modules" }, { value: "02", label: "Core user groups" }, { value: "01", label: "Connected journey" }, { value: "ETB", label: "Local income context" }].map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-2xl font-black tracking-tight text-violet-800">{item.value}</p>
              <p className="mt-1 text-[11px] font-semibold text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>How SheEarn works</Eyebrow>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[#211535] sm:text-4xl">A clear path from skill to opportunity.</h2>
          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">Each step helps women build confidence, show what they can do, and move toward meaningful work.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <article key={step.n} className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_24px_-20px_rgba(34,21,53,.35)] transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/60">
              <div className="flex items-center justify-between"><Mark tone={step.tone}>{step.icon}</Mark><span className="text-sm font-black text-slate-300">{step.n}</span></div>
              <h3 className="mt-5 text-lg font-extrabold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="platform" className="scroll-mt-24 bg-[#211535] py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-[1fr_.72fr]">
            <div><Eyebrow inverse>One connected platform</Eyebrow><h2 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">More than a profile. A place to move forward.</h2></div>
            <p className="max-w-xl text-sm leading-7 text-violet-100/75">SheEarn brings identity, skills, portfolios, opportunities, applications, and income records into one connected experience.</p>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => (
              <article key={item.title} className="rounded-2xl border border-white/10 bg-white/[.06] p-5 transition hover:border-teal-200/30 hover:bg-white/[.09]">
                <div className="flex items-center gap-3"><Mark tone={item.tone}>{item.icon}</Mark><h3 className="text-sm font-extrabold text-white">{item.title}</h3></div>
                <p className="mt-4 text-xs leading-6 text-violet-100/70">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="employers" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 lg:px-8">
        <div className="grid gap-8 overflow-hidden rounded-[2rem] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-teal-50 p-7 sm:p-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div>
            <Eyebrow>For employers and partners</Eyebrow>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#211535]">Find skills. Create opportunities. Grow together.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">Publish genuine opportunities, review applications, and discover women who are building practical skills and professional portfolios.</p>
            <Link href="/accounts" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">Register as an employer <span aria-hidden="true">→</span></Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { title: "Opportunity posts", body: "Submit jobs, internships, and projects.", icon: "↗", tone: "violet" as Tone },
              { title: "Candidate review", body: "Review applications and work evidence.", icon: "◎", tone: "teal" as Tone },
              { title: "Project talent", body: "Connect with women for project work.", icon: "▤", tone: "blue" as Tone },
              { title: "Learning partners", body: "Support relevant skills pathways.", icon: "⌁", tone: "amber" as Tone },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white bg-white/90 p-4 shadow-sm">
                <Mark tone={item.tone}>{item.icon}</Mark>
                <h3 className="mt-3 text-xs font-extrabold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-[11px] leading-5 text-slate-500">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <Brand />
          <p className="max-w-lg text-xs leading-5 text-slate-400">© {new Date().getFullYear()} SheEarn · Hawassa-first prototype. Demo records are stored in this browser.</p>
          <Link href="/accounts" className="text-sm font-extrabold text-violet-700 transition hover:text-violet-900">Create account <span aria-hidden="true">→</span></Link>
        </div>
      </footer>
    </main>
  );
}

function Sidebar() {
  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#211535] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[264px]">
      <div className="border-b border-white/10 px-5 py-5"><Brand inverse /></div>
      <div className="px-5 pb-2 pt-6 text-[9px] font-extrabold uppercase tracking-[.22em] text-violet-200/55">Workspace navigation</div>
      <nav aria-label="Workspace navigation" className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
        <Link href="/dashboard" aria-current="page" className="flex min-w-max items-center gap-3 rounded-xl bg-violet-600 px-3 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/30">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15">⌂</span>Overview
        </Link>
        {WORKSPACE_LINKS.map((item) => (
          <Link key={item.href} href={item.href} className="group flex min-w-max items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-violet-100/75 transition hover:bg-white/10 hover:text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[.06] text-base transition group-hover:bg-white/15">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden p-4 lg:block">
        <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
          <p className="text-xs font-bold text-teal-200">A good next step</p>
          <p className="mt-2 text-xs leading-5 text-violet-100/65">Build your profile, add a project, and explore opportunities that fit your skills.</p>
          <Link href="/profiles" className="mt-3 inline-flex text-xs font-extrabold text-white transition hover:text-teal-200">Complete your profile →</Link>
        </div>
      </div>
    </aside>
  );
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "S";
}

function money(value: number) {
  return new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB", maximumFractionDigits: 0 }).format(value);
}

function Dashboard({ account, onLogout }: { account: SheEarnAccount; onLogout: () => void }) {
  const [profile, setProfile] = useState<SheEarnProfile | null>(null);
  const [courses, setCourses] = useState<SkillCourse[]>([]);
  const [enrollments, setEnrollments] = useState<SkillEnrollment[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    seedDemoData();
    setProfile(getProfiles().find((item) => item.accountId === account.id) ?? null);
    setCourses(readCollection<SkillCourse>(STORAGE_KEYS.skills));
    setEnrollments(readCollection<SkillEnrollment>(STORAGE_KEYS.enrollments));
    setOpportunities(readCollection<Opportunity>(STORAGE_KEYS.opportunities));
    setApplications(readCollection<JobApplication>(STORAGE_KEYS.applications));
    setProjects(readCollection<PortfolioProject>(STORAGE_KEYS.portfolio));
    setPayments(readCollection<PaymentRecord>(STORAGE_KEYS.payments));
  }, [account.id]);

  const woman = account.role === "woman";
  const employer = account.role === "employer";
  const displayName = profile?.role === "woman"
    ? profile.fullName
    : profile?.role === "employer"
      ? profile.organizationName
      : account.displayName;

  const ownApps = applications.filter((item) =>
    woman ? item.applicantAccountId === account.id : employer ? item.employerAccountId === account.id : true
  );
  const ownPayments = payments.filter((item) =>
    woman ? item.recipientAccountId === account.id : employer ? item.payerAccountId === account.id : true
  );
  const ownOpps = opportunities.filter((item) => employer ? item.employerAccountId === account.id : item.status === "published");

  const completion = useMemo(() => {
    if (!profile) return 0;
    const fields = profile.role === "woman"
      ? [profile.fullName, profile.city, profile.education, profile.headline, profile.bio, profile.portfolioUrl, profile.languages?.length ? "yes" : "", profile.skills?.length ? "yes" : ""]
      : [profile.organizationName, profile.city, profile.organizationType, profile.description, profile.industry, profile.website];
    return Math.round(fields.filter(Boolean).length / fields.length * 100);
  }, [profile]);

  const stats = woman
    ? [
        { label: "Learning paths", value: enrollments.filter((item) => item.accountId === account.id).length, note: "Your learning activity", icon: "⌁", tone: "violet" as Tone },
        { label: "Portfolio projects", value: projects.filter((item) => item.accountId === account.id).length, note: "Work you have showcased", icon: "▤", tone: "teal" as Tone },
        { label: "Applications", value: ownApps.length, note: "Opportunities you applied to", icon: "☷", tone: "blue" as Tone },
        { label: "Income recorded", value: money(ownPayments.reduce((sum, item) => sum + item.amount, 0)), note: "Browser-local records", icon: "◫", tone: "amber" as Tone },
      ]
    : employer
      ? [
          { label: "Your opportunities", value: ownOpps.length, note: "Published and pending", icon: "↗", tone: "violet" as Tone },
          { label: "Applications received", value: ownApps.length, note: "Candidates for your listings", icon: "☷", tone: "blue" as Tone },
          { label: "Selected candidates", value: ownApps.filter((item) => item.status === "selected").length, note: "Marked as selected", icon: "✓", tone: "teal" as Tone },
          { label: "Payments recorded", value: money(ownPayments.reduce((sum, item) => sum + item.amount, 0)), note: "Off-platform records", icon: "◫", tone: "amber" as Tone },
        ]
      : [
          { label: "Registered accounts", value: getAccounts().length, note: "This browser only", icon: "◎", tone: "violet" as Tone },
          { label: "Pending opportunities", value: opportunities.filter((item) => item.status === "pending").length, note: "Awaiting review", icon: "↗", tone: "amber" as Tone },
          { label: "Applications", value: applications.length, note: "All demo applications", icon: "☷", tone: "blue" as Tone },
          { label: "Income records", value: payments.length, note: "Recorded, not processed", icon: "◫", tone: "teal" as Tone },
        ];

  const featured = opportunities.filter((item) => item.status === "published").slice(0, 3);
  const greeting = woman
    ? "Keep building your skills and make your work visible."
    : employer
      ? "Manage your opportunities and connect with promising talent."
      : "Review platform activity and keep opportunities moving.";

  const primaryAction = woman
    ? { label: "Continue learning", href: "/skills" }
    : employer
      ? { label: "Post an opportunity", href: "/opportunities" }
      : { label: "Review opportunities", href: "/opportunities" };

  const secondaryAction = woman
    ? { label: "Explore opportunities", href: "/opportunities" }
    : employer
      ? { label: "Review applicants", href: "/applications" }
      : { label: "Review applications", href: "/applications" };

  if (!account) return null;

  return (
    <div className="min-h-screen bg-[#f7f6fb] text-slate-900 lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-violet-700">SheEarn workspace</p>
            <h1 className="mt-1 text-lg font-extrabold tracking-tight text-[#211535]">Overview</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-[220px] truncate text-sm font-bold text-slate-800">{displayName}</p>
              <p className="text-[10px] capitalize text-slate-500">{woman ? "Woman / job seeker" : employer ? "Employer account" : account.role}</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-100 to-teal-100 text-xs font-black text-violet-800 ring-2 ring-white">{initials(displayName)}</span>
            <button onClick={onLogout} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-800">Sign out</button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          <section className="relative overflow-hidden rounded-[1.8rem] bg-gradient-to-br from-[#302044] via-[#5a3287] to-[#23786f] p-7 text-white shadow-xl shadow-violet-200/70 sm:p-9">
            <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[42px] border-white/[.07]" />
            <div className="pointer-events-none absolute bottom-[-110px] right-[26%] h-56 w-56 rounded-full bg-teal-300/10 blur-2xl" />
            <div className="relative max-w-2xl">
              <p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-teal-200">{woman ? "Your career workspace" : employer ? "Your hiring workspace" : "Platform overview"}</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Welcome back, {displayName.split(/\s+/)[0]}.</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-violet-100/90">{greeting}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={primaryAction.href} className="rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-violet-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-50">{primaryAction.label} <span aria-hidden="true">→</span></Link>
                <Link href={secondaryAction.href} className="rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/15">{secondaryAction.label}</Link>
              </div>
            </div>
            <div className="relative mt-8 grid max-w-2xl grid-cols-3 gap-2 sm:absolute sm:bottom-8 sm:right-8 sm:mt-0 sm:w-[300px]">
              {[{ label: "Profile", value: `${completion}%` }, { label: "Applications", value: String(ownApps.length) }, { label: "Modules", value: "07" }].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
                  <p className="text-[9px] font-semibold text-violet-100">{item.label}</p>
                  <p className="mt-1 text-xl font-black">{item.value}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_-20px_rgba(34,21,53,.3)] transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs font-semibold text-slate-500">{stat.label}</p><p className="mt-3 text-2xl font-black tracking-tight text-[#211535]">{stat.value}</p><p className="mt-1 text-[10px] text-slate-400">{stat.note}</p></div>
                  <Mark tone={stat.tone}>{stat.icon}</Mark>
                </div>
              </article>
            ))}
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.3fr_.7fr]">
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><Eyebrow>Explore the platform</Eyebrow><h3 className="mt-1 text-xl font-extrabold tracking-tight text-[#211535]">Your workspace</h3></div>
                <span className="rounded-full bg-violet-50 px-3 py-1.5 text-[10px] font-bold text-violet-800 ring-1 ring-violet-100">Seven connected modules</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {WORKSPACE_LINKS.map((item, index) => (
                  <Link key={item.href} href={item.href} className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md">
                    <Mark tone={(["violet", "teal", "blue", "amber", "rose"] as Tone[])[index % 5]}>{item.icon}</Mark>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-slate-900">{item.label}</span><span className="mt-1 block text-[10px] text-slate-500">{item.note}</span></span>
                    <span className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-violet-700">→</span>
                  </Link>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-extrabold text-[#211535]">Opportunities to explore</h3><p className="mt-1 text-[11px] text-slate-500">Published sample listings in this prototype</p></div>
                  <Link href="/opportunities" className="text-xs font-extrabold text-violet-700 transition hover:text-violet-900">View all →</Link>
                </div>
                <div className="mt-4 space-y-3">
                  {featured.length ? featured.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5">
                      <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{item.title}</p><p className="mt-1 text-[10px] text-slate-500">{item.employerName} · {item.location} · {item.type}</p></div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-extrabold text-emerald-700">Demo listing</span>
                    </div>
                  )) : <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No published opportunities are available in this browser yet.</p>}
                </div>
              </div>
            </div>

            <aside className="space-y-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2"><h3 className="font-extrabold text-[#211535]">Profile strength</h3><Link href="/profiles" className="text-[10px] font-extrabold text-violet-700">Edit profile</Link></div>
                <div className="mt-5 flex items-center gap-4">
                  <div className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full p-[7px]" style={{ background: `conic-gradient(#6d36aa ${completion * 3.6}deg, #eeeaf4 0deg)` }}>
                    <span className="grid h-full w-full place-items-center rounded-full bg-white text-base font-black text-[#211535]">{completion}%</span>
                  </div>
                  <div><p className="text-sm font-bold text-slate-800">{completion >= 75 ? "Looking strong" : completion >= 40 ? "Good progress" : "Add more detail"}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">A clearer profile helps employers understand your skills and experience.</p></div>
                </div>
                <Link href="/profiles" className="mt-5 flex w-full items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-extrabold text-violet-800 transition hover:bg-violet-100">Improve your profile</Link>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <h3 className="font-extrabold text-[#211535]">{woman ? "Learning pathways" : employer ? "Hiring activity" : "Administration"}</h3>
                <p className="mt-1 text-[10px] text-slate-500">{woman ? "Explore practical learning" : employer ? "Keep your opportunities moving" : "Review demo platform activity"}</p>
                <div className="mt-4 space-y-3">
                  {woman ? courses.slice(0, 3).map((course) => (
                    <div key={course.id} className="flex items-start gap-3"><Mark size="sm" tone="teal">⌁</Mark><div><p className="text-xs font-bold text-slate-800">{course.title}</p><p className="mt-1 text-[10px] text-slate-500">{course.level} · {course.duration}</p></div></div>
                  )) : (
                    <>
                      <div className="flex justify-between text-xs"><span className="text-slate-600">{employer ? "Your opportunities" : "Pending opportunities"}</span><strong>{employer ? ownOpps.length : opportunities.filter((item) => item.status === "pending").length}</strong></div>
                      <div className="flex justify-between text-xs"><span className="text-slate-600">Applications</span><strong>{ownApps.length}</strong></div>
                      <div className="flex justify-between text-xs"><span className="text-slate-600">Selected candidates</span><strong>{ownApps.filter((item) => item.status === "selected").length}</strong></div>
                    </>
                  )}
                </div>
                <Link href={woman ? "/skills" : employer ? "/applications" : "/opportunities"} className="mt-5 inline-flex text-xs font-extrabold text-violet-700">{woman ? "Go to Skills & Training" : employer ? "Review applications" : "Moderate opportunities"} →</Link>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900">Prototype notice</p>
                <p className="mt-1 text-[10px] leading-5 text-amber-800">Your records are stored in this browser and do not sync across devices. Income entries are records only; SheEarn does not transfer money.</p>
              </div>
            </aside>
          </section>
          <footer className="border-t border-slate-200 py-5 text-[10px] text-slate-400">© {new Date().getFullYear()} SheEarn · Skills-to-opportunity prototype · Hawassa, Ethiopia</footer>
        </div>
      </main>
    </div>
  );
}

export default function HomePage() {
  const [checked, setChecked] = useState(false);
  const [account, setAccount] = useState<SheEarnAccount | null>(null);

  useEffect(() => {
    try {
      const current = getCurrentAccount();
      setAccount(current);
      if (current) seedDemoData();
    } catch {
      setAccount(null);
    }
    setChecked(true);
  }, []);

  function handleLogout() {
    logout();
    setAccount(null);
  }

  if (!checked) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#fbfaff]">
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-700" />
          <p className="text-xs font-semibold text-slate-500">Preparing your SheEarn workspace…</p>
        </div>
      </div>
    );
  }

  return account ? <Dashboard account={account} onLogout={handleLogout} /> : <LandingPage />;
}

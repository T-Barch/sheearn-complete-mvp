"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD, ensureDemoAdminAccount, getCurrentAccount, getCurrentSession, login, logout, registerEmployer, registerWoman } from "./storage";
import type { SheEarnAccount, SheEarnSession } from "./types";

type Mode = "register" | "login";
type Role = "woman" | "employer";
type Errors = Record<string, string>;

const SKILLS = [
  "Graphic Design",
  "Digital Marketing",
  "Data Entry & Administration",
  "Web Development",
  "Content Creation",
  "Customer Service",
  "Accounting & Bookkeeping",
  "Virtual Assistance",
  "Photography & Video",
];
const WORK_OPTIONS = ["Full-time", "Part-time", "Freelance", "Remote", "Internship"];
const CITIES = ["Hawassa", "Addis Ababa", "Shashemene", "Dilla", "Arba Minch", "Other"];
const EDUCATION = ["Secondary school", "TVET / Certificate", "Diploma", "Bachelor's degree", "Master's degree", "Other"];
const ORGANIZATION_TYPES = ["Private company / SME", "NGO / Nonprofit", "Startup", "Hotel / Tourism business", "Educational institution", "Government institution", "Other"];

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isEthiopianPhone(value: string) {
  const compact = value.replace(/[\s()-]/g, "");
  return /^(?:(?:\+251)|0)?[79]\d{8}$/.test(compact);
}

function isValidUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  error,
  autoComplete,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  error?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700">{label}{required && <span className="text-rose-600"> *</span>}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"}`}
      />
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  error?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700">{label} <span className="text-rose-600">*</span></label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} className={`w-full rounded-xl border bg-slate-50/70 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-4 ${error ? "border-rose-400 focus:ring-rose-100" : "border-slate-200 focus:border-violet-500 focus:ring-violet-100"}`}>
        <option value="">Choose {label.toLowerCase()}</option>
        {options.map((option) => <option value={option} key={option}>{option}</option>)}
      </select>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

function MultiSelect({
  label,
  options,
  selected,
  onChange,
  error,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  error?: string;
}) {
  function toggle(option: string) {
    onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
  }
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-slate-700">{label} <span className="text-rose-600">*</span></legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition duration-200 ${selected.includes(option) ? "border-violet-400 bg-violet-50 text-violet-900" : "border-slate-200 hover:border-violet-300"}`}>
            <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} className="h-4 w-4 accent-violet-700" />
            {option}
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </fieldset>
  );
}

function Notice({ type, children }: { type: "success" | "error" | "info"; children: ReactNode }) {
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-rose-200 bg-rose-50 text-rose-800",
    info: "border-violet-200 bg-violet-50 text-violet-900",
  };
  return <div role="status" aria-live="polite" className={`rounded-2xl border p-4 text-sm leading-6 ${styles[type]}`}>{children}</div>;
}

export default function AccountsPage({ onAuthenticated }: { onAuthenticated?: (account: SheEarnAccount) => void }) {
  const [mode, setMode] = useState<Mode>("register");
  const [role, setRole] = useState<Role>("woman");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [currentAccount, setCurrentAccount] = useState<SheEarnAccount | null>(null);
  const [session, setSession] = useState<SheEarnSession | null>(null);
  const [acceptedStorageNotice, setAcceptedStorageNotice] = useState(false);
  const [woman, setWoman] = useState({
    fullName: "", email: "", phone: "", city: "Hawassa", education: "",
    skills: [] as string[], skillsToLearn: [] as string[], workPreferences: [] as string[], portfolioUrl: "",
    password: "", confirmPassword: "",
  });
  const [employer, setEmployer] = useState({
    organizationName: "", contactPerson: "", email: "", phone: "", organizationType: "",
    city: "Hawassa", website: "", hiringNeeds: [] as string[], password: "", confirmPassword: "",
  });
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  useEffect(() => {
    let active = true;
    async function initializeAccounts() {
      try {
        await ensureDemoAdminAccount();
        if (!active) return;
        setCurrentAccount(getCurrentAccount());
        setSession(getCurrentSession());
      } catch {
        if (active) setMessage({ type: "error", text: "Browser storage or secure browser cryptography is unavailable. Use localhost or HTTPS and enable browser storage." });
      }
    }
    void initializeAccounts();
    return () => { active = false; };
  }, []);

  function switchMode(next: Mode) {
    setMode(next);
    setErrors({});
    setMessage(null);
  }

  function validateRegistration(): Errors {
    const next: Errors = {};
    const data = role === "woman" ? woman : employer;
    if (role === "woman") {
      if (woman.fullName.trim().length < 2) next.fullName = "Enter your full name.";
      if (!isEmail(woman.email)) next.email = "Enter a valid email address.";
      if (!isEthiopianPhone(woman.phone)) next.phone = "Enter a valid Ethiopian mobile number, e.g. +251912345678.";
      if (!woman.city) next.city = "Select your city.";
      if (!woman.education) next.education = "Select your education level.";
      if (!woman.skills.length) next.skills = "Select at least one existing skill.";
      if (!woman.skillsToLearn.length) next.skillsToLearn = "Select at least one skill to learn.";
      if (!woman.workPreferences.length) next.workPreferences = "Select at least one work preference.";
      if (!isValidUrl(woman.portfolioUrl)) next.portfolioUrl = "Enter a valid URL beginning with https:// or http://.";
    } else {
      if (employer.organizationName.trim().length < 2) next.organizationName = "Enter the organization name.";
      if (employer.contactPerson.trim().length < 2) next.contactPerson = "Enter the contact person's name.";
      if (!isEmail(employer.email)) next.email = "Enter a valid organization email address.";
      if (!isEthiopianPhone(employer.phone)) next.phone = "Enter a valid Ethiopian mobile number, e.g. +251912345678.";
      if (!employer.organizationType) next.organizationType = "Select the organization type.";
      if (!employer.city) next.city = "Select the organization's city.";
      if (!employer.hiringNeeds.length) next.hiringNeeds = "Select at least one hiring skill.";
      if (!isValidUrl(employer.website)) next.website = "Enter a valid URL beginning with https:// or http://.";
    }
    if (data.password.length < 8) next.password = "Use at least 8 characters for the demo password.";
    if (data.password !== data.confirmPassword) next.confirmPassword = "The passwords do not match.";
    if (!acceptedStorageNotice) next.storageNotice = "Please acknowledge the local-demo data storage notice.";
    return next;
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const nextErrors = validateRegistration();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setBusy(true);
    try {
      const account = role === "woman"
        ? await registerWoman({
            fullName: woman.fullName,
            email: woman.email,
            phone: woman.phone,
            city: woman.city,
            education: woman.education,
            skills: woman.skills,
            skillsToLearn: woman.skillsToLearn,
            workPreferences: woman.workPreferences,
            portfolioUrl: woman.portfolioUrl,
            password: woman.password,
          })
        : await registerEmployer({
            organizationName: employer.organizationName,
            contactPerson: employer.contactPerson,
            email: employer.email,
            phone: employer.phone,
            organizationType: employer.organizationType,
            city: employer.city,
            website: employer.website,
            hiringNeeds: employer.hiringNeeds,
            password: employer.password,
          });
      setCredentials({ email: account.email, password: "" });
      setMessage({ type: "success", text: `${account.displayName} has been registered. Your account ID is ${account.id}. Please log in to continue. ${account.role === "employer" ? "Your employer profile is pending verification." : "Your woman profile is ready."}` });
      setMode("login");
      setErrors({});
      setAcceptedStorageNotice(false);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Registration failed. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const next: Errors = {};
    if (!isEmail(credentials.email)) next.email = "Enter the email used during registration.";
    if (!credentials.password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const account = await login(credentials.email, credentials.password);
      setCurrentAccount(account);
      setSession(getCurrentSession());
      setMessage({ type: "success", text: `Welcome back, ${account.displayName}. You are signed in as ${account.role}.` });
      onAuthenticated?.(account);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Login failed. Please check your details." });
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    try {
      logout();
      setCurrentAccount(null);
      setSession(null);
      setCredentials({ email: "", password: "" });
      setMode("login");
      setMessage({ type: "success", text: "You have been signed out of this demo session." });
    } catch {
      setMessage({ type: "error", text: "Unable to end the session. Refresh the page and try again." });
    }
  }

  const activeRoleName = currentAccount?.role === "woman" ? "Woman / Job Seeker" : currentAccount?.role === "employer" ? "Employer" : "Administrator";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f6fb] px-4 py-8 text-slate-900 sm:px-6 lg:py-12">
      <div className="relative mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-3" aria-label="SheEarn home">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-teal-500 text-lg font-black text-white shadow-lg shadow-violet-200">S</span>
            <span><span className="block text-xl font-extrabold tracking-tight text-[#211535]">SheEarn</span><span className="block text-[9px] font-bold uppercase tracking-[.18em] text-slate-400">Learn · Prove · Earn · Grow</span></span>
          </a>
          <span className="rounded-full border border-violet-100 bg-white px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-violet-800 shadow-sm">Account access</span>
        </header>

        <div className="grid items-stretch gap-6 lg:grid-cols-[.78fr_1.22fr]">
          <aside className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2b1b40] via-violet-900 to-[#176e69] p-7 text-white shadow-[0_28px_70px_-34px_rgba(55,25,92,.6)] sm:p-9">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-violet-100">GET STARTED</span>
            <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">Your skills deserve an opportunity.</h1>
            <p className="mt-4 text-sm leading-6 text-violet-100">Create a SheEarn account to connect skills development with jobs, freelance projects, and career growth.</p>
            <div className="mt-8 space-y-5">
              {[{ n: "01", title: "Create an account", body: "Choose whether you are joining as a woman or an employer." }, { n: "02", title: "Build your profile", body: "Share the basic information needed to get started." }, { n: "03", title: "Access your workspace", body: "Sign in and continue to your role-specific experience." }].map((item) => (
                <div key={item.n} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-sm font-bold">{item.n}</span><span><strong className="block">{item.title}</strong><span className="mt-0.5 block text-sm text-violet-100">{item.body}</span></span></div>
              ))}
            </div>
            <div className="mt-9 rounded-2xl border border-white/20 bg-white/10 p-4 text-sm leading-6 text-violet-50">Starting in Hawassa, Ethiopia. Built to help women turn practical skills into sustainable income.</div>
          </aside>

          <section className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-42px_rgba(31,20,49,.42)] sm:p-8">
            {currentAccount && session ? (
              <div className="space-y-5">
                <div><p className="text-sm font-semibold uppercase tracking-wider text-violet-700">Active demo session</p><h2 className="mt-1 text-2xl font-extrabold">You are signed in</h2><p className="mt-2 text-sm text-slate-500">The current browser session is associated with this SheEarn account.</p></div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white"><svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 12 4 4L19 6" /></svg></div>
                  <h3 className="mt-3 text-lg font-bold text-emerald-950">Welcome, {currentAccount.displayName}</h3>
                  <dl className="mt-3 grid gap-2 text-sm text-emerald-900 sm:grid-cols-2"><div><dt className="text-emerald-700">Account role</dt><dd className="font-semibold">{activeRoleName}</dd></div><div><dt className="text-emerald-700">Email</dt><dd className="font-semibold">{currentAccount.email}</dd></div><div><dt className="text-emerald-700">Account ID</dt><dd className="break-all font-semibold">{currentAccount.id}</dd></div><div><dt className="text-emerald-700">Account status</dt><dd className="font-semibold">{currentAccount.status.replaceAll("_", " ")}</dd></div></dl>
                </div>
                {currentAccount.role === "employer" && <Notice type="info">Your employer profile is awaiting verification. You can continue exploring the demo, but real opportunity publishing should be enabled only after verification.</Notice>}
                <div className="flex flex-wrap gap-3"><button type="button" onClick={() => { if (onAuthenticated) onAuthenticated(currentAccount); else window.location.assign("/dashboard"); }} className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-extrabold text-white shadow-sm shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800">Continue to workspace</button><button type="button" onClick={handleLogout} className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50">Log out</button></div>
              </div>
            ) : (
              <>
                <div className="mb-6"><p className="text-sm font-semibold uppercase tracking-wider text-violet-700">Account access</p><h2 className="mt-1 text-2xl font-extrabold tracking-tight">{mode === "register" ? "Join SheEarn" : "Welcome back"}</h2><p className="mt-2 text-sm text-slate-500">{mode === "register" ? "Create an account as a woman or employer." : "Log in with the email and password used during registration on this browser."}</p></div>
                <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5" role="tablist" aria-label="Account action">
                  <button type="button" role="tab" aria-selected={mode === "register"} onClick={() => switchMode("register")} className={`rounded-xl px-3 py-2.5 text-sm font-bold transition ${mode === "register" ? "bg-white text-violet-800 shadow-sm ring-1 ring-slate-200/70" : "text-slate-600 hover:text-slate-900"}`}>Create account</button>
                  <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => switchMode("login")} className={`rounded-xl px-3 py-2.5 text-sm font-bold transition ${mode === "login" ? "bg-white text-violet-800 shadow-sm ring-1 ring-slate-200/70" : "text-slate-600 hover:text-slate-900"}`}>Log in</button>
                </div>

                {message && <div className="mb-5"><Notice type={message.type}>{message.text}</Notice></div>}

                {mode === "register" ? (
                  <>
                    <div className="mb-5 grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => { setRole("woman"); setErrors({}); setMessage(null); }} aria-pressed={role === "woman"} className={`rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 ${role === "woman" ? "border-violet-500 bg-violet-50 ring-2 ring-violet-100" : "border-slate-200 hover:border-violet-300"}`}><span className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl ${role === "woman" ? "bg-violet-700 text-white" : "bg-slate-100 text-slate-600"}`}><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.6-3.6 3.1-5.5 7-5.5s6.4 1.9 7 5.5"/></svg></span><span className="block text-sm font-bold">Join as a woman</span><span className="mt-1 block text-xs text-slate-500">Learn and find opportunities</span></button>
                      <button type="button" onClick={() => { setRole("employer"); setErrors({}); setMessage(null); }} aria-pressed={role === "employer"} className={`rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 ${role === "employer" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200 hover:border-emerald-300"}`}><span className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl ${role === "employer" ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600"}`}><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 12h18M10 12v2h4v-2"/></svg></span><span className="block text-sm font-bold">Join as an employer</span><span className="mt-1 block text-xs text-slate-500">Find and hire talent</span></button>
                    </div>
                    <form onSubmit={submitRegistration} noValidate className="space-y-5">
                      {role === "woman" ? (
                        <>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <TextField label="Full name" value={woman.fullName} onChange={(v) => setWoman({ ...woman, fullName: v })} error={errors.fullName} placeholder="Your full name" autoComplete="name" required />
                            <TextField label="Email address" value={woman.email} onChange={(v) => setWoman({ ...woman, email: v })} error={errors.email} type="email" placeholder="you@example.com" autoComplete="email" required />
                            <TextField label="Phone number" value={woman.phone} onChange={(v) => setWoman({ ...woman, phone: v })} error={errors.phone} placeholder="+251 9XX XXX XXX" autoComplete="tel" required />
                            <SelectField label="City" value={woman.city} onChange={(v) => setWoman({ ...woman, city: v })} options={CITIES} error={errors.city} />
                            <div className="sm:col-span-2"><SelectField label="Education level" value={woman.education} onChange={(v) => setWoman({ ...woman, education: v })} options={EDUCATION} error={errors.education} /></div>
                          </div>
                          <MultiSelect label="Skills you already have" options={SKILLS} selected={woman.skills} onChange={(v) => setWoman({ ...woman, skills: v })} error={errors.skills} />
                          <MultiSelect label="Skills you want to learn" options={SKILLS} selected={woman.skillsToLearn} onChange={(v) => setWoman({ ...woman, skillsToLearn: v })} error={errors.skillsToLearn} />
                          <MultiSelect label="Preferred work arrangements" options={WORK_OPTIONS} selected={woman.workPreferences} onChange={(v) => setWoman({ ...woman, workPreferences: v })} error={errors.workPreferences} />
                          <TextField label="Portfolio link (optional)" value={woman.portfolioUrl} onChange={(v) => setWoman({ ...woman, portfolioUrl: v })} error={errors.portfolioUrl} placeholder="https://yourportfolio.com" />
                          <div className="grid gap-4 sm:grid-cols-2"><TextField label="Create password" type="password" value={woman.password} onChange={(v) => setWoman({ ...woman, password: v })} error={errors.password} autoComplete="new-password" placeholder="At least 8 characters" required /><TextField label="Confirm password" type="password" value={woman.confirmPassword} onChange={(v) => setWoman({ ...woman, confirmPassword: v })} error={errors.confirmPassword} autoComplete="new-password" placeholder="Re-enter password" required /></div>
                        </>
                      ) : (
                        <>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <TextField label="Organization name" value={employer.organizationName} onChange={(v) => setEmployer({ ...employer, organizationName: v })} error={errors.organizationName} placeholder="Company or organization" required />
                            <TextField label="Contact person" value={employer.contactPerson} onChange={(v) => setEmployer({ ...employer, contactPerson: v })} error={errors.contactPerson} placeholder="Full name" required />
                            <TextField label="Work email" value={employer.email} onChange={(v) => setEmployer({ ...employer, email: v })} error={errors.email} type="email" placeholder="name@organization.com" autoComplete="email" required />
                            <TextField label="Phone number" value={employer.phone} onChange={(v) => setEmployer({ ...employer, phone: v })} error={errors.phone} placeholder="+251 9XX XXX XXX" autoComplete="tel" required />
                            <SelectField label="Organization type" value={employer.organizationType} onChange={(v) => setEmployer({ ...employer, organizationType: v })} options={ORGANIZATION_TYPES} error={errors.organizationType} />
                            <SelectField label="City" value={employer.city} onChange={(v) => setEmployer({ ...employer, city: v })} options={CITIES} error={errors.city} />
                            <div className="sm:col-span-2"><TextField label="Website or business page (optional)" value={employer.website} onChange={(v) => setEmployer({ ...employer, website: v })} error={errors.website} placeholder="https://organization.com" /></div>
                          </div>
                          <MultiSelect label="Skills you are looking to hire" options={SKILLS} selected={employer.hiringNeeds} onChange={(v) => setEmployer({ ...employer, hiringNeeds: v })} error={errors.hiringNeeds} />
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm leading-5 text-emerald-900">Employer registrations are marked <strong>pending verification</strong>. Opportunities should be published only after review.</div>
                          <div className="grid gap-4 sm:grid-cols-2"><TextField label="Create password" type="password" value={employer.password} onChange={(v) => setEmployer({ ...employer, password: v })} error={errors.password} autoComplete="new-password" placeholder="At least 8 characters" required /><TextField label="Confirm password" type="password" value={employer.confirmPassword} onChange={(v) => setEmployer({ ...employer, confirmPassword: v })} error={errors.confirmPassword} autoComplete="new-password" placeholder="Re-enter password" required /></div>
                        </>
                      )}
                      <div className="space-y-2 border-t border-slate-100 pt-4">
                        <label className="flex items-start gap-3 text-xs leading-5 text-slate-600"><input type="checkbox" checked={acceptedStorageNotice} onChange={(event) => setAcceptedStorageNotice(event.target.checked)} className="mt-0.5 h-4 w-4 accent-violet-700" /><span>I understand this is a local demonstration. My account and profile data are saved in this browser only and are not synchronized across devices. <span className="text-rose-600">*</span></span></label>
                        {errors.storageNotice && <p className="text-xs text-rose-600">{errors.storageNotice}</p>}
                      </div>
                      <button disabled={busy} type="submit" className={`w-full rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${role === "woman" ? "bg-violet-700 hover:bg-violet-800" : "bg-emerald-700 hover:bg-emerald-800"}`}>{busy ? "Creating account..." : role === "woman" ? "Create my SheEarn account" : "Register my organization"}</button>
                      <p className="text-center text-xs text-slate-500">Already registered? <button type="button" onClick={() => switchMode("login")} className="font-semibold text-violet-700 hover:underline">Log in</button>. Administrator accounts are provisioned separately.</p>
                    </form>
                  </>
                ) : (
                  <form onSubmit={submitLogin} noValidate className="space-y-5">
                    <div className="rounded-xl border border-violet-100 bg-violet-50 p-3 text-sm text-violet-900">Log in using the email and password you registered with in this same browser.</div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                      <p className="font-bold">Demo administrator access</p>
                      <p className="mt-1 text-xs">Email: <strong>{DEMO_ADMIN_EMAIL}</strong></p>
                      <p className="text-xs">Password: <strong>{DEMO_ADMIN_PASSWORD}</strong></p>
                      <button type="button" onClick={() => setCredentials({ email: DEMO_ADMIN_EMAIL, password: DEMO_ADMIN_PASSWORD })} className="mt-2 text-xs font-bold text-violet-800 underline">Use demo administrator account</button>
                      <p className="mt-2 text-[11px] leading-4 text-amber-800">Prototype-only credentials. Remove this seeded account and use secure server-side authentication before production.</p>
                    </div>
                    <TextField label="Email address" value={credentials.email} onChange={(v) => setCredentials({ ...credentials, email: v })} error={errors.email} type="email" placeholder="you@example.com" autoComplete="email" required />
                    <TextField label="Password" value={credentials.password} onChange={(v) => setCredentials({ ...credentials, password: v })} error={errors.password} type="password" placeholder="Your password" autoComplete="current-password" required />
                    <button type="submit" disabled={busy} className="w-full rounded-xl bg-violet-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-violet-800 disabled:opacity-60">{busy ? "Signing in..." : "Log in to SheEarn"}</button>
                    <p className="text-center text-xs text-slate-500">New to SheEarn? <button type="button" onClick={() => switchMode("register")} className="font-semibold text-violet-700 hover:underline">Create an account</button></p>
                  </form>
                )}
              </>
            )}

            <div className="mt-7 border-t border-slate-100 pt-4"><p className="text-xs leading-5 text-slate-500"><strong>Prototype notice:</strong> Account information is stored in this browser's localStorage and keeps the current login session in sessionStorage. It is for a single-device demonstration, not production-grade authentication or shared multi-device accounts. Do not use real or sensitive personal information.</p></div>
          </section>
        </div>
        <footer className="mt-7 flex flex-col items-center justify-between gap-2 text-center text-xs text-slate-400 sm:flex-row"><span>© {new Date().getFullYear()} SheEarn</span><span>Registration and login · Hawassa, Ethiopia</span></footer>
      </div>
    </main>
  );
}

import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, ShieldCheck, FileText, ClipboardList, Users, CheckCircle2, Heart, CalendarClock, ArrowRight } from "lucide-react";
import useAuth from "../Hooks/useAuth";
import useAxios from "../Hooks/useAxios";
import NextExams from "../Components/Dashboard/NextExams";

const features = [
  { icon: BriefcaseBusiness, title: "Keep every opportunity organized", text: "Save circulars, organizations, application details, priorities, and progress in one place." },
  { icon: CalendarDays, title: "Never lose sight of a date", text: "Track application deadlines, preliminary, written and viva dates independently." },
  { icon: ChartNoAxesCombined, title: "Understand your progress", text: "Review recent applications and upcoming tasks from a clear dashboard." },
  { icon: ShieldCheck, title: "Your personal workspace", text: "A focused workspace built around your own job-search workflow." },
];
const dateLabel = (value) => {
  if (!value) return "Date not set";
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not set" : new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short" }).format(date);
};
const previewSections = [
  ["Upcoming Preliminary", "preliminary", "preliminaryDate", FileText],
  ["Upcoming Written", "written", "writtenDate", ClipboardList],
  ["Upcoming Viva", "viva", "vivaDate", Users],
  ["Recent Applied", "recentApplied", "appliedAt", CheckCircle2],
  ["Recent Saved / Posted", "recentSaved", "createdAt", Heart],
  ["Upcoming Deadlines", "deadlines", "deadline", CalendarClock],
];

function PreviewSection({ title, jobs, dateField, type }) {
  const Icon = type;
  return <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="mb-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-sky-50 text-sky-700"><Icon size={16}/></span><h3 className="text-sm font-bold text-slate-900">{title}</h3></div>{jobs?.length ? <div className="space-y-2">{jobs.slice(0, 2).map((job) => <Link key={job._id} to={`/dashboard/jobs/${job._id}`} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5 hover:bg-sky-50"><span className="min-w-0"><span className="block truncate text-xs font-semibold text-slate-800">{job.basicInfo?.title || "Untitled position"}</span><span className="mt-0.5 block truncate text-[10px] text-slate-400">{job.basicInfo?.organization || "Organization not set"}</span></span><span className="shrink-0 text-[10px] font-semibold text-slate-500">{dateField === "deadline" ? dateLabel(job.application?.deadline) : dateField === "createdAt" ? dateLabel(job.createdAt) : dateField === "appliedAt" ? dateLabel(job.application?.appliedAt || job.updatedAt || job.createdAt) : dateLabel(job.examination?.[dateField])}</span></Link>)}</div> : <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-xs text-slate-400">Nothing to show yet.</p>}</section>;
}

export default function Home() {
  const { user } = useAuth();
  const api = useAxios();
  const overviewQ = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: async () => (await api.get("/api/dashboard/overview")).data.sections,
    enabled: Boolean(user),
  });

  return (
    <div>
      {user ? (
        <>
          <section className="bg-white"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-4 py-12 sm:flex-row sm:items-end sm:px-6 lg:px-8"><div><p className="text-sm font-bold text-sky-700">WELCOME BACK</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Your JobTrack homepage</h1><p className="mt-2 text-sm text-slate-500">A quick look at the six areas that need your attention.</p></div><Link to="/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700">Open full dashboard <ArrowRight size={16}/></Link></div></section>
          <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8"><div className="grid gap-3 sm:grid-cols-3"><Link to="/dashboard/jobs/new" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/40"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><BriefcaseBusiness size={18}/></span><span><span className="block text-sm font-bold text-slate-900">Add a job</span><span className="mt-0.5 block text-xs text-slate-500">Save a new circular</span></span><ArrowRight className="ml-auto text-slate-400" size={16}/></Link><Link to="/dashboard/jobs" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/40"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><ClipboardList size={18}/></span><span><span className="block text-sm font-bold text-slate-900">Manage jobs</span><span className="mt-0.5 block text-xs text-slate-500">Search and update records</span></span><ArrowRight className="ml-auto text-slate-400" size={16}/></Link><Link to="/dashboard/calendar" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/40"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><CalendarDays size={18}/></span><span><span className="block text-sm font-bold text-slate-900">Open calendar</span><span className="mt-0.5 block text-xs text-slate-500">See dates in one place</span></span><ArrowRight className="ml-auto text-slate-400" size={16}/></Link></div></section>
          <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            {!overviewQ.isLoading && !overviewQ.isError && <NextExams exams={overviewQ.data?.nextExams || []} compact />}
            {overviewQ.isLoading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading your overview…</div> : overviewQ.isError ? <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Could not load your overview. Please check the backend connection.</div> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{previewSections.map(([title, key, field, Icon]) => <PreviewSection key={key} title={title} jobs={overviewQ.data?.[key] || []} dateField={field} type={Icon}/>)}</div>}</section>
        </>
      ) : (
        <>
          <section className="relative overflow-hidden bg-white"><div className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full bg-sky-100 blur-3xl"/><div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-[1.05fr_.95fr] lg:px-8"><div><span className="inline-flex items-center rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">Your personal job application workspace</span><h1 className="mt-6 max-w-2xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">Every opportunity.<span className="block text-sky-700">One clear plan.</span></h1><p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">Track government job circulars, manage application progress, and keep important deadlines and exam stages within reach.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/register" className="rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-700">Create your workspace <span aria-hidden="true">→</span></Link><Link to="/login" className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">I already have an account</Link></div><p className="mt-4 text-xs text-slate-400">Simple, focused, and designed for personal use.</p></div><div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-2xl shadow-slate-900/5 sm:p-6"><div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace preview</p><h2 className="mt-1 text-xl font-bold text-slate-900">Your job overview</h2></div><span className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700">Dashboard</span></div><div className="mt-6 grid grid-cols-2 gap-3">{[["Tracked jobs","—"],["Applications","—"],["Upcoming dates","—"],["Favorites","—"]].map(([label,value]) => <div key={label} className="rounded-xl border border-slate-100 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-black text-slate-900">{value}</p></div>)}</div><div className="mt-5 rounded-xl border border-slate-100 p-4"><p className="text-sm font-bold text-slate-800">Separate exam-stage tracking</p><div className="mt-4 grid grid-cols-3 gap-2">{["Preliminary","Written","Viva"].map((stage) => <div key={stage} className="rounded-lg bg-sky-50 px-2 py-3 text-center text-xs font-semibold text-sky-800">{stage}</div>)}</div></div><p className="mt-3 text-center text-[10px] text-slate-400">Illustrative preview — not live account data</p></div></div></div></section>
          <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold text-sky-700">BUILT FOR CLARITY</p><h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">A calmer way to manage your job search</h2><p className="mt-4 leading-7 text-slate-500">Keep the important information together so you can focus on preparing and taking the next step.</p></div><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{features.map(({icon: Icon,title,text}) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-700"><Icon size={21}/></span><h3 className="mt-5 font-bold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></article>)}</div></section>
          <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8"><div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10"><div className="max-w-2xl"><p className="text-sm font-bold text-sky-700">SIMPLE WORKFLOW</p><h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">From circular to exam day</h2><p className="mt-2 text-sm leading-6 text-slate-500">A lightweight routine to keep your job applications organized.</p></div><div className="mt-7 grid gap-5 md:grid-cols-3">{[{n:"01",title:"Save a circular",text:"Add the organization, post, deadline and official circular link."},{n:"02",title:"Track your progress",text:"Update application status, priority and personal notes as you go."},{n:"03",title:"Prepare for each stage",text:"Keep Preliminary, Written and Viva dates separate and easy to find."}].map((step) => <article key={step.n} className="rounded-2xl bg-slate-50 p-5"><span className="text-xs font-black tracking-widest text-sky-700">{step.n}</span><h3 className="mt-3 font-bold text-slate-900">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{step.text}</p></article>)}</div></div></section>
          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"><div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-slate-900 px-7 py-10 text-white sm:flex-row sm:items-center sm:px-10"><div><h2 className="text-2xl font-black">Ready to bring your applications together?</h2><p className="mt-2 text-sm text-slate-300">Start organizing your opportunities in one place.</p></div><Link to="/register" className="shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 hover:bg-sky-50">Get started</Link></div></section>
        </>
      )}
    </div>
  );
}

import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarClock, CheckCircle2, ClipboardList, FileText, Heart, Plus, RefreshCw, Users } from "lucide-react";
import useAxios from "../Hooks/useAxios";
import NextExams from "../Components/Dashboard/NextExams";

const dateOnly = (value) => {
  if (!value) return null;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const formatDate = (value) => {
  const date = dateOnly(value);
  return date ? new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric" }).format(date) : "Date not set";
};
const remaining = (value) => {
  const date = dateOnly(value);
  if (!date) return "Date not set";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(date); target.setHours(0, 0, 0, 0);
  const days = Math.round((target - today) / 86400000);
  return days < 0 ? `${Math.abs(days)}d ago` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days}d left`;
};

const statCards = [
  { key: "totalJobs", label: "Tracked jobs", note: "All saved opportunities", icon: ClipboardList, tone: "bg-blue-50 text-blue-700" },
  { key: "appliedJobs", label: "Applied", note: "Applications submitted", icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
  { key: "upcomingDeadlines", label: "Deadlines", note: "Still upcoming", icon: CalendarClock, tone: "bg-amber-50 text-amber-700" },
  { key: "favorites", label: "Favorites", note: "Saved priority circulars", icon: Heart, tone: "bg-rose-50 text-rose-700" },
];

function StatCard({ item, value }) {
  const Icon = item.icon;
  return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-slate-500">{item.label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value ?? "—"}</p><p className="mt-1 text-xs text-slate-400">{item.note}</p></div><span className={`grid h-11 w-11 place-items-center rounded-xl ${item.tone}`}><Icon size={19}/></span></div></article>;
}

function JobRow({ job, date, label, accent = "sky" }) {
  const title = job.basicInfo?.title || "Untitled position";
  const organization = job.basicInfo?.organization || "Organization not set";
  return (
    <Link to={`/dashboard/jobs/${job._id}`} className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-3 transition hover:border-sky-200 hover:bg-sky-50/40">
      <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800 group-hover:text-sky-800">{title}</p><p className="mt-1 truncate text-xs text-slate-400">{organization}</p></div>
      <div className="shrink-0 text-right"><p className={`text-xs font-bold ${accent === "rose" ? "text-rose-700" : "text-slate-700"}`}>{formatDate(date)}</p><p className="mt-1 text-[11px] text-slate-400">{label || remaining(date)}</p></div>
    </Link>
  );
}

function JobSection({ title, description, jobs = [], dateKey, empty, accent, icon: Icon }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700"><Icon size={18}/></span><div className="min-w-0"><h3 className="font-bold text-slate-900">{title}</h3><p className="mt-1 text-xs text-slate-400">{description}</p></div></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">{jobs.length}</span></div>
      {jobs.length ? <div className="space-y-2">{jobs.map((job) => <JobRow key={job._id} job={job} date={dateKey ? (dateKey.field === "appliedAt" ? (job.application?.appliedAt || job.updatedAt || job.createdAt) : dateKey.field ? job[dateKey.section]?.[dateKey.field] : job[dateKey.section]) : job.application?.appliedAt || job.updatedAt || job.createdAt} label={dateKey?.label} accent={accent}/>)}</div> : <div className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-400">{empty}</div>}
    </section>
  );
}

export default function Dashboard() {
  const api = useAxios();
  const statsQ = useQuery({ queryKey: ["dashboard-stats"], queryFn: async () => (await api.get("/api/dashboard/stats")).data });
  const overviewQ = useQuery({ queryKey: ["dashboard-overview"], queryFn: async () => (await api.get("/api/dashboard/overview")).data });
  const stats = statsQ.data?.stats || {};
  const sections = overviewQ.data?.sections || {};
  const retry = () => { statsQ.refetch(); overviewQ.refetch(); };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-blue-600">YOUR PERSONAL WORKSPACE</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Dashboard overview</h2><p className="mt-1 text-sm text-slate-500">Your applications, exam stages and next important dates—separately.</p></div><Link to="/dashboard/jobs/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 hover:bg-blue-700"><Plus size={17}/> Add new job</Link></div>
      {(statsQ.isError || overviewQ.isError) && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><span>Some dashboard data could not be loaded. Check the backend connection.</span><button onClick={retry} className="inline-flex items-center gap-2 font-semibold underline"><RefreshCw size={14}/> Retry</button></div>}
      {!overviewQ.isLoading && !overviewQ.isError && <NextExams exams={sections.nextExams || []} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{statCards.map((item) => <StatCard key={item.key} item={item} value={stats[item.key]}/>)}</div>
      {overviewQ.isLoading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading your job overview…</div> : (
        <>
          <div className="flex items-center justify-between"><div><h3 className="text-lg font-bold text-slate-900">Upcoming examination stages</h3><p className="mt-1 text-xs text-slate-400">Each stage is tracked independently.</p></div><Link to="/dashboard/calendar" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900">Open calendar <ArrowUpRight size={14}/></Link></div>
          <div className="grid gap-4 xl:grid-cols-3">
            <JobSection title="Upcoming Preliminary" description="Preliminary / MCQ stage" jobs={sections.preliminary} dateKey={{ section: "examination", field: "preliminaryDate" }} empty="No preliminary exam dates added." icon={FileText}/>
            <JobSection title="Upcoming Written" description="Written examination stage" jobs={sections.written} dateKey={{ section: "examination", field: "writtenDate" }} empty="No written exam dates added." icon={ClipboardList}/>
            <JobSection title="Upcoming Viva" description="Oral examination stage" jobs={sections.viva} dateKey={{ section: "examination", field: "vivaDate" }} empty="No viva dates added." icon={Users}/>
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <JobSection title="Recent Applied" description="Latest submitted applications" jobs={sections.recentApplied} dateKey={{ section: "application", field: "appliedAt", label: "Applied" }} empty="No applied jobs yet." icon={CheckCircle2}/>
            <JobSection title="Recent Saved / Posted" description="Recently added circulars in your tracker" jobs={sections.recentSaved} dateKey={{ section: "createdAt", field: "", label: "Added" }} empty="No saved circulars yet." icon={Heart}/>
            <JobSection title="Upcoming Deadlines" description="Next application closing dates" jobs={sections.deadlines} dateKey={{ section: "application", field: "deadline" }} empty="No upcoming deadlines." accent="rose" icon={CalendarClock}/>
          </div>
        </>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-5 text-white"><div><p className="font-semibold">Keep your records current</p><p className="mt-1 text-xs text-slate-300">Add the separate exam dates when an authority publishes a new notice.</p></div><Link to="/dashboard/jobs" className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 hover:bg-slate-100">Manage all jobs</Link></div>
    </div>
  );
}

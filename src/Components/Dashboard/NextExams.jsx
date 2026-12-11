import { Link } from "react-router";
import { ArrowRight, CalendarClock, FileText, Users, ClipboardList } from "lucide-react";

const stageMeta = {
  preliminary: { label: "Preliminary", icon: FileText, tone: "bg-sky-100 text-sky-800", border: "border-sky-200" },
  written: { label: "Written", icon: ClipboardList, tone: "bg-violet-100 text-violet-800", border: "border-violet-200" },
  viva: { label: "Viva", icon: Users, tone: "bg-amber-100 text-amber-800", border: "border-amber-200" },
};

function parseDate(value) {
  if (!value) return null;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dateInfo(value) {
  const date = parseDate(value);
  if (!date) return { formatted: "Date not set", countdown: "" };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target - today) / 86400000);
  return {
    formatted: new Intl.DateTimeFormat("en-BD", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(date),
    countdown: days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days left`,
  };
}

export default function NextExams({ exams = [], compact = false }) {
  return (
    <section id="next-exams" className={`scroll-mt-28 overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-50 shadow-sm ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600 text-white shadow-sm"><CalendarClock size={21}/></span>
          <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">Stay one step ahead</p><h2 className="mt-1 text-xl font-black tracking-tight text-slate-950">Next exams</h2><p className="mt-1 text-xs text-slate-500">Your nearest upcoming examination stages, across all tracked jobs.</p></div>
        </div>
        <Link to="/dashboard/calendar" className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-bold text-blue-800 transition hover:bg-blue-100">View calendar <ArrowRight size={14}/></Link>
      </div>
      {exams.length ? (
        <div className={`mt-5 grid gap-3 ${exams.length > 1 ? "md:grid-cols-2" : "grid-cols-1"}`}>
          {exams.slice(0, 2).map((item, index) => {
            const stage = stageMeta[item.nextExam?.stage] || stageMeta.preliminary;
            const Icon = stage.icon;
            const info = dateInfo(item.nextExam?.date);
            return (
              <Link key={`${item._id}-${item.nextExam?.stage}-${index}`} to={`/dashboard/jobs/${item._id}`} className={`group rounded-xl border ${stage.border} bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${stage.tone}`}><Icon size={13}/>{stage.label} exam</span>
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">{info.countdown}</span>
                </div>
                <h3 className="mt-3 line-clamp-1 text-base font-bold text-slate-900 group-hover:text-blue-800">{item.basicInfo?.title || "Untitled position"}</h3>
                <p className="mt-1 truncate text-xs text-slate-500">{item.basicInfo?.organization || "Organization not set"}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-xs font-semibold text-slate-700">{info.formatted}</span><span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">Details <ArrowRight size={13}/></span></div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-blue-200 bg-white/80 px-4 py-6 text-center">
          <CalendarClock className="mx-auto text-blue-400" size={25}/><p className="mt-2 text-sm font-semibold text-slate-700">No upcoming exams yet</p><p className="mt-1 text-xs text-slate-500">Add Preliminary, Written or Viva dates to a job and they will appear here.</p>
          <Link to="/dashboard/jobs" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900">Review your jobs <ArrowRight size={13}/></Link>
        </div>
      )}
    </section>
  );
}

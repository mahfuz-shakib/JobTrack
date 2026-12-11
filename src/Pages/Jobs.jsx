import { useMemo, useState } from "react";
import { Link } from "react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Star } from "lucide-react";
import useAxios from "../Hooks/useAxios";
import AdvancedJobFilters from "../Components/Jobs/AdvancedJobFilters";

const initialFilters = { search: "", category: "All", status: "All", priority: "All", sort: "newest", favorite: false, upcomingOnly: false };
const formatDate = (value) => {
  if (!value) return "Not set";
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);
  return Number.isNaN(date.getTime()) ? "Not set" : new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric" }).format(date);
};
const deadlineState = (value) => {
  if (!value) return { label: "No deadline", className: "bg-slate-100 text-slate-500" };
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);
  if (Number.isNaN(date.getTime())) return { label: "Invalid date", className: "bg-slate-100 text-slate-500" };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(date); target.setHours(0, 0, 0, 0);
  const days = Math.round((target - today) / 86400000);
  if (days < 0) return { label: "Closed", className: "bg-slate-100 text-slate-500" };
  if (days === 0) return { label: "Today", className: "bg-rose-50 text-rose-700" };
  if (days <= 7) return { label: `${days} days left`, className: "bg-amber-50 text-amber-700" };
  return { label: `${days} days left`, className: "bg-emerald-50 text-emerald-700" };
};
const getStageDate = (job, stage) => {
  const exam = job.examination || {};
  if (exam[`${stage}Date`]) return exam[`${stage}Date`];
  const legacyType = String(exam.examType || "").toLowerCase();
  const matches = stage === "preliminary" ? legacyType.includes("prelim")
    : stage === "written" ? legacyType.includes("written")
      : stage === "viva" ? legacyType.includes("viva") : false;
  return matches ? exam.examDate : null;
};
const statusClasses = {
  "Not Applied": "bg-slate-100 text-slate-600",
  Applied: "bg-blue-50 text-blue-700",
  "Admit Card Available": "bg-violet-50 text-violet-700",
  "Exam Completed": "bg-amber-50 text-amber-700",
  "Result Published": "bg-emerald-50 text-emerald-700",
};

function StatusBadge({ status }) {
  const value = status || "Not Applied";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[value] || statusClasses["Not Applied"]}`}>{value}</span>;
}

export default function Jobs() {
  const api = useAxios();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const params = useMemo(() => ({
    search: filters.search.trim() || undefined,
    category: filters.category !== "All" ? filters.category : undefined,
    status: filters.status !== "All" ? filters.status : undefined,
    priority: filters.priority !== "All" ? filters.priority : undefined,
    favorite: filters.favorite ? "true" : undefined,
    upcomingOnly: filters.upcomingOnly ? "true" : undefined,
    sort: filters.sort,
    page,
    limit: 10,
  }), [filters, page]);

  const jobsQ = useQuery({
    queryKey: ["jobs", params],
    queryFn: async () => (await api.get("/api/jobs", { params })).data,
    placeholderData: keepPreviousData,
  });
  const favoriteMutation = useMutation({
    mutationFn: async (id) => (await api.patch(`/api/jobs/${id}/favorite`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
    },
  });
  const updateFilters = (next) => { setFilters(next); setPage(1); };
  const jobs = jobsQ.data?.jobs || [];
  const inputClass = "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-blue-600">YOUR OPPORTUNITIES</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Job applications</h2><p className="mt-1 text-sm text-slate-500">Manage circulars, application progress and important dates.</p></div><Link to="/dashboard/jobs/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-700"><Plus size={17}/> Add new job</Link></div>
      <AdvancedJobFilters filters={filters} onChange={updateFilters} onReset={() => updateFilters(initialFilters)}/>
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-400">{jobsQ.data?.totalJobs ?? 0} matching {jobsQ.data?.totalJobs === 1 ? "job" : "jobs"}</p><p className="text-xs text-slate-400">Sorted by {filters.sort}</p></div>

      {jobsQ.isLoading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Loading your jobs…</div>
        : jobsQ.isError ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">Could not load jobs. {jobsQ.error?.message || "Please check your backend connection."}<button onClick={() => jobsQ.refetch()} className="ml-2 font-semibold underline">Retry</button></div>
          : jobs.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Plus size={24}/></div><h3 className="mt-4 font-bold text-slate-900">{filters.search || filters.category !== "All" || filters.status !== "All" || filters.priority !== "All" || filters.favorite || filters.upcomingOnly ? "No matching jobs" : "No jobs added yet"}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Add a circular to start tracking its application and examination schedule.</p><Link to="/dashboard/jobs/new" className="mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Add your first job</Link></div>
            : <>
              <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-4">Position / Organization</th><th className="px-4 py-4">Application</th><th className="px-4 py-4">Deadline</th><th className="px-4 py-4">Preliminary</th><th className="px-4 py-4">Written</th><th className="px-4 py-4">Viva</th><th className="px-4 py-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{jobs.map((job) => { const deadline = deadlineState(job.application?.deadline); return <tr key={job._id} className="transition hover:bg-slate-50/70"><td className="px-5 py-4"><Link to={`/dashboard/jobs/${job._id}`} className="font-semibold text-slate-900 hover:text-blue-700">{job.basicInfo?.title || "Untitled job"}</Link><p className="mt-1 text-xs text-slate-500">{job.basicInfo?.organization}</p><p className="mt-1 text-[11px] text-slate-400">{job.basicInfo?.category}</p></td><td className="px-4 py-4"><StatusBadge status={job.application?.status}/></td><td className="px-4 py-4"><p className="text-sm font-medium text-slate-700">{formatDate(job.application?.deadline)}</p><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${deadline.className}`}>{deadline.label}</span></td><td className="px-4 py-4 text-sm text-slate-600">{formatDate(getStageDate(job, "preliminary"))}</td><td className="px-4 py-4 text-sm text-slate-600">{formatDate(getStageDate(job, "written"))}</td><td className="px-4 py-4 text-sm text-slate-600">{formatDate(getStageDate(job, "viva"))}</td><td className="px-4 py-4"><div className="flex justify-end gap-2"><button type="button" disabled={favoriteMutation.isPending} onClick={() => favoriteMutation.mutate(job._id)} title="Toggle favorite" aria-label="Toggle favorite" className={`rounded-lg p-2 ${job.basicInfo?.isFavorite ? "text-amber-500" : "text-slate-300 hover:text-amber-500"}`}><Star size={18} fill={job.basicInfo?.isFavorite ? "currentColor" : "none"}/></button><Link to={`/dashboard/jobs/${job._id}`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:text-blue-700">View</Link><Link to={`/dashboard/jobs/${job._id}/edit`} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:text-blue-700">Edit</Link></div></td></tr>; })}</tbody></table></div></div>
              <div className="grid gap-3 md:hidden">{jobs.map((job) => { const deadline = deadlineState(job.application?.deadline); return <article key={job._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link to={`/dashboard/jobs/${job._id}`} className="font-bold text-slate-900 hover:text-blue-700">{job.basicInfo?.title || "Untitled job"}</Link><p className="mt-1 text-sm text-slate-500">{job.basicInfo?.organization}</p></div><button type="button" onClick={() => favoriteMutation.mutate(job._id)} aria-label="Toggle favorite" className={job.basicInfo?.isFavorite ? "text-amber-500" : "text-slate-300"}><Star size={19} fill={job.basicInfo?.isFavorite ? "currentColor" : "none"}/></button></div><div className="mt-3 flex flex-wrap items-center gap-2"><StatusBadge status={job.application?.status}/><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${deadline.className}`}>{deadline.label}</span></div><div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs"><div><p className="text-slate-400">Deadline</p><p className="mt-1 font-semibold text-slate-700">{formatDate(job.application?.deadline)}</p></div><div><p className="text-slate-400">Preliminary</p><p className="mt-1 font-semibold text-slate-700">{formatDate(getStageDate(job, "preliminary"))}</p></div><div><p className="text-slate-400">Written</p><p className="mt-1 font-semibold text-slate-700">{formatDate(getStageDate(job, "written"))}</p></div><div><p className="text-slate-400">Viva</p><p className="mt-1 font-semibold text-slate-700">{formatDate(getStageDate(job, "viva"))}</p></div></div><div className="mt-4 flex gap-2"><Link to={`/dashboard/jobs/${job._id}`} className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-600">View details</Link><Link to={`/dashboard/jobs/${job._id}/edit`} className="flex-1 rounded-lg bg-blue-50 py-2 text-center text-xs font-semibold text-blue-700">Edit</Link></div></article>; })}</div>
              {jobsQ.data?.totalPages > 1 && <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"><p className="text-xs text-slate-500">Page {jobsQ.data.currentPage} of {jobsQ.data.totalPages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} className={`${inputClass} disabled:opacity-40`}>Previous</button><button type="button" disabled={page >= jobsQ.data.totalPages} onClick={() => setPage((current) => current + 1)} className={`${inputClass} disabled:opacity-40`}>Next</button></div></div>}
            </>}
    </div>
  );
}

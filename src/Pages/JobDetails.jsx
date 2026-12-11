import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxios from "../Hooks/useAxios";
import JobQuickActions from "../Components/Jobs/JobQuickActions";

function displayDate(value, withTime = false) {
  if (!value) return "Not provided";
  const dateOnly = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = dateOnly ? new Date(+dateOnly[1], +dateOnly[2] - 1, +dateOnly[3]) : new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric", month: "long", year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(date);
}

function Detail({ label, value, wide = false }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium leading-6 text-slate-700">{value || "Not provided"}</p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 className="mb-5 font-bold text-slate-900">{title}</h3>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function JobDetails() {
  const { id } = useParams();
  const api = useAxios();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["job", id],
    queryFn: async () => (await api.get(`/api/jobs/${id}`)).data.job,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => (await api.delete(`/api/jobs/${id}`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      navigate("/dashboard/jobs", { replace: true });
    },
  });

  if (isLoading) return <div className="p-12 text-center text-sm text-slate-500">Loading job details...</div>;
  if (isError || !data) return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
      <h2 className="font-bold text-slate-900">Job not found</h2>
      <p className="mt-2 text-sm text-slate-500">This record may have been removed or the link is invalid.</p>
      <Link to="/dashboard/jobs" className="mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Back to jobs</Link>
    </div>
  );

  const job = data;
  const basic = job.basicInfo || {};
  const application = job.application || {};
  const exam = job.examination || {};
  const extra = job.additionalInfo || {};

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/dashboard/jobs" className="text-sm font-semibold text-slate-500 hover:text-blue-700">← All jobs</Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{basic.category || "Other"}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{application.status || "Not Applied"}</span>
              {basic.isFavorite && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">★ Favorite</span>}
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{basic.title}</h2>
            <p className="mt-2 text-base text-slate-500">{basic.organization}</p>
            <p className="mt-3 text-xs text-slate-400">Added {displayDate(job.createdAt)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/dashboard/jobs/${id}/edit`} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Edit job</Link>
            <button onClick={() => setConfirmDelete(true)} className="rounded-xl border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button>
          </div>
        </div>
        {confirmDelete && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">Delete this job record?</p>
            <p className="mt-1 text-xs text-red-700">This action cannot be undone.</p>
            {deleteMutation.isError && <p className="mt-2 text-xs text-red-700">Delete failed. Please try again.</p>}
            <div className="mt-3 flex gap-2">
              <button onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60">{deleteMutation.isPending ? "Deleting..." : "Yes, delete"}</button>
              <button onClick={() => setConfirmDelete(false)} className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700">Cancel</button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-4 font-bold text-slate-900">Quick update</h3>
        <JobQuickActions job={job} onUpdated={() => {
          queryClient.invalidateQueries({ queryKey: ["job", id] });
          queryClient.invalidateQueries({ queryKey: ["jobs"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
        }} />
      </section>

      <Section title="Basic information">
        <Detail label="Job title" value={basic.title} />
        <Detail label="Organization" value={basic.organization} />
        <Detail label="Category" value={basic.category} />
        <Detail label="Job type" value={basic.jobType} />
        <Detail label="Priority" value={basic.priority} />
        <Detail label="Circular number" value={basic.circularNumber} />
        <Detail label="Published date" value={displayDate(basic.publishedDate)} />
      </Section>

      <Section title="Application information">
        <Detail label="Application status" value={application.status} />
        <Detail label="Payment status" value={application.paymentStatus} />
        <Detail label="Application start" value={displayDate(application.startDate, true)} />
        <Detail label="Application deadline" value={displayDate(application.deadline, true)} />
        <Detail label="Applied at" value={displayDate(application.appliedAt, true)} />
        <Detail label="Tracking / User ID" value={application.trackingId} />
        <Detail label="Application link" value={application.url} wide />
        {application.url && <div className="sm:col-span-2"><a href={application.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-600 hover:underline">Open application portal ↗</a></div>}
      </Section>

      <Section title="Examination information">
        <Detail label="Preliminary examination" value={displayDate(exam.preliminaryDate)} />
        <Detail label="Written examination" value={displayDate(exam.writtenDate)} />
        <Detail label="Viva examination" value={displayDate(exam.vivaDate)} />
        <Detail label="Admit card date" value={displayDate(exam.admitCardDate)} />
        <Detail label="Legacy / combined exam date" value={displayDate(exam.examDate, true)} />
        <Detail label="Exam type" value={exam.examType} />
        <Detail label="Exam center" value={exam.examCenter} />
        <Detail label="Admit card link" value={exam.admitCardUrl} wide />
        {exam.admitCardUrl && <div className="sm:col-span-2"><a href={exam.admitCardUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-600 hover:underline">Open admit card portal ↗</a></div>}
        <Detail label="Examination notes" value={exam.notes} wide />
      </Section>

      <Section title="Additional information">
        <Detail label="Description" value={extra.description} wide />
        <Detail label="Eligibility / requirements" value={extra.eligibility} wide />
        <Detail label="Official circular" value={extra.circularUrl} wide />
        {extra.circularUrl && <div className="sm:col-span-2"><a href={extra.circularUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-600 hover:underline">Open official circular ↗</a></div>}
        <Detail label="Personal notes" value={extra.personalNotes} wide />
        {Array.isArray(extra.customFields) && extra.customFields.map((field, index) => (
          <Detail key={field.id || index} label={field.label || `Custom field ${index + 1}`} value={field.value} wide />
        ))}
        {Array.isArray(extra.importantLinks) && extra.importantLinks.filter((item) => item.url).map((item, index) => (
          <div key={`${item.url}-${index}`} className="sm:col-span-2"><p className="text-xs font-medium text-slate-400">{item.label || "Additional link"}</p><a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block break-all text-sm font-semibold text-blue-600 hover:underline">Open link ↗</a></div>
        ))}
      </Section>
    </div>
  );
}

import { useState } from "react";
import useAxios from "../../Hooks/useAxios";

const STATUSES = [
  "Not Applied",
  "Applied",
  "Admit Card Available",
  "Exam Completed",
  "Result Published",
];

const PRIORITIES = ["Low", "Medium", "High"];

export default function JobQuickActions({ job, onUpdated }) {
  const api = useAxios();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  if (!job?._id) return null;

  const status = job.application?.status || "Not Applied";
  const priority = job.basicInfo?.priority || "Medium";
  const isFavorite = Boolean(job.basicInfo?.isFavorite);

  const updateJob = async (kind, value) => {
    setBusy(kind);
    setError("");
    try {
      let response;

      if (kind === "favorite") {
        response = await api.patch(`/api/jobs/${job._id}/favorite`);
      } else if (kind === "status") {
        response = await api.patch(`/api/jobs/${job._id}`, {
          application: {
            ...job.application,
            status: value,
            appliedAt: value === "Not Applied"
              ? null
              : (job.application?.appliedAt || new Date().toISOString()),
          },
        });
      } else {
        response = await api.patch(`/api/jobs/${job._id}`, {
          basicInfo: { ...job.basicInfo, priority: value },
        });
      }

      onUpdated?.(response?.data?.job || response?.data);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not update this job. Please try again."
      );
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`status-${job._id}`}>
        Application status
      </label>
      <select
        id={`status-${job._id}`}
        value={status}
        disabled={Boolean(busy)}
        onChange={(event) => updateJob("status", event.target.value)}
        className="min-w-36 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:opacity-60"
      >
        {STATUSES.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>

      <label className="sr-only" htmlFor={`priority-${job._id}`}>
        Job priority
      </label>
      <select
        id={`priority-${job._id}`}
        value={priority}
        disabled={Boolean(busy)}
        onChange={(event) => updateJob("priority", event.target.value)}
        className="min-w-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:opacity-60"
      >
        {PRIORITIES.map((item) => (
          <option key={item} value={item}>{item} priority</option>
        ))}
      </select>

      <button
        type="button"
        disabled={Boolean(busy)}
        onClick={() => updateJob("favorite")}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        className={`rounded-lg border px-3 py-2 text-sm transition disabled:cursor-wait disabled:opacity-60 ${
          isFavorite
            ? "border-amber-200 bg-amber-50 text-amber-700"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        {busy === "favorite" ? "Saving..." : isFavorite ? "★ Favorite" : "☆ Favorite"}
      </button>

      {error && (
        <p role="alert" className="w-full text-xs text-rose-600">{error}</p>
      )}
    </div>
  );
}

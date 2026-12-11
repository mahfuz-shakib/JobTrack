import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxios from "../Hooks/useAxios";

const categories = [
  "BCS", "Non-Cadre", "Government Bank", "Ministry", "Directorate",
  "Autonomous Institution", "Technical / IT", "Other",
];
const statuses = [
  "Not Applied", "Applied", "Admit Card Available", "Exam Completed", "Result Published",
];

const emptyForm = {
  basicInfo: {
    title: "", organization: "", category: "Technical / IT",
    jobType: "Government", circularNumber: "", publishedDate: "",
    priority: "Medium", isFavorite: false,
  },
  application: {
    startDate: "", deadline: "", url: "", status: "Not Applied",
    appliedAt: "", paymentStatus: "Not Required", trackingId: "",
  },
  examination: {
    admitCardDate: "", admitCardUrl: "", examDate: "",
    examType: "", examCenter: "", notes: "",
    preliminaryDate: "", writtenDate: "", vivaDate: "",
  },
  additionalInfo: {
    description: "", eligibility: "", circularUrl: "",
    personalNotes: "", importantLinks: [], customFields: [],
  },
};

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

function toDateOnlyInput(value) {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
const sectionClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

export default function JobForm() {
  const api = useAxios();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const { data, isLoading: loadingJob, isError } = useQuery({
    queryKey: ["job", id],
    queryFn: async () => (await api.get(`/api/jobs/${id}`)).data.job,
    enabled: isEdit,
  });

  useEffect(() => {
    if (!data) return;
    setForm({
      basicInfo: { ...emptyForm.basicInfo, ...data.basicInfo },
      application: {
        ...emptyForm.application,
        ...data.application,
        startDate: toDateInput(data.application?.startDate),
        deadline: toDateInput(data.application?.deadline),
        appliedAt: toDateInput(data.application?.appliedAt),
      },
      examination: {
        ...emptyForm.examination,
        ...data.examination,
        admitCardDate: toDateOnlyInput(data.examination?.admitCardDate),
        examDate: toDateInput(data.examination?.examDate),
        preliminaryDate: toDateOnlyInput(data.examination?.preliminaryDate),
        writtenDate: toDateOnlyInput(data.examination?.writtenDate),
        vivaDate: toDateOnlyInput(data.examination?.vivaDate),
      },
      additionalInfo: {
        ...emptyForm.additionalInfo,
        ...data.additionalInfo,
        customFields: Array.isArray(data.additionalInfo?.customFields) ? data.additionalInfo.customFields : [],
        importantLinks: Array.isArray(data.additionalInfo?.importantLinks) ? data.additionalInfo.importantLinks : [],
      },
    });
  }, [data]);

  const mutation = useMutation({
    mutationFn: async (payload) => {
      if (isEdit) return (await api.patch(`/api/jobs/${id}`, payload)).data;
      return (await api.post("/api/jobs", payload)).data;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      if (isEdit) queryClient.invalidateQueries({ queryKey: ["job", id] });
      navigate(isEdit ? `/dashboard/jobs/${id}` : `/dashboard/jobs/${result.insertedId}`);
    },
    onError: (error) => {
      const apiErrors = error.response?.data?.errors;
      setFormError(apiErrors?.join(", ") || error.response?.data?.message || "Something went wrong. Please try again.");
    },
  });

  const updateSection = (section, field, value) => {
    setForm((current) => ({
      ...current,
      [section]: { ...current[section], [field]: value },
    }));
  };

  const updateArrayItem = (section, field, index, key, value) => {
    setForm((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: current[section][field].map((item, itemIndex) =>
          itemIndex === index ? { ...item, [key]: value } : item,
        ),
      },
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.basicInfo.title.trim() || !form.basicInfo.organization.trim()) {
      setFormError("Job title and organization are required.");
      return;
    }

    const payload = {
      ...form,
      basicInfo: {
        ...form.basicInfo,
        title: form.basicInfo.title.trim(),
        organization: form.basicInfo.organization.trim(),
      },
      application: {
        ...form.application,
        startDate: form.application.startDate || null,
        deadline: form.application.deadline || null,
        appliedAt: form.application.appliedAt || null,
      },
      examination: {
        ...form.examination,
        admitCardDate: form.examination.admitCardDate || null,
        examDate: form.examination.examDate || null,
        preliminaryDate: form.examination.preliminaryDate || null,
        writtenDate: form.examination.writtenDate || null,
        vivaDate: form.examination.vivaDate || null,
      },
      additionalInfo: {
        ...form.additionalInfo,
        customFields: form.additionalInfo.customFields.filter((field) => field.label.trim() || field.value.trim()),
        importantLinks: form.additionalInfo.importantLinks.filter((link) => link.label.trim() || link.url.trim()),
      },
    };

    mutation.mutate(payload);
  };

  if (isEdit && loadingJob) return <div className="p-12 text-center text-sm text-slate-500">Loading job details...</div>;
  if (isEdit && isError) return <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">Could not load this job. It may have been deleted.</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link to={isEdit ? `/dashboard/jobs/${id}` : "/dashboard/jobs"} className="text-sm font-semibold text-slate-500 hover:text-blue-700">← Back</Link>
        <p className="mt-5 text-sm font-semibold text-blue-600">{isEdit ? "UPDATE RECORD" : "NEW OPPORTUNITY"}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{isEdit ? "Edit job information" : "Add a new job"}</h2>
        <p className="mt-2 text-sm text-slate-500">Enter the circular details and track its important dates.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className={sectionClass}>
          <div className="mb-5">
            <h3 className="font-bold text-slate-900">Basic information</h3>
            <p className="mt-1 text-xs text-slate-400">Identify the position and recruiting organization.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title *" className="sm:col-span-2">
              <input required className={inputClass} placeholder="e.g. Assistant Programmer" value={form.basicInfo.title} onChange={(e) => updateSection("basicInfo", "title", e.target.value)} />
            </Field>
            <Field label="Organization *">
              <input required className={inputClass} placeholder="Recruiting organization" value={form.basicInfo.organization} onChange={(e) => updateSection("basicInfo", "organization", e.target.value)} />
            </Field>
            <Field label="Category">
              <select className={inputClass} value={form.basicInfo.category} onChange={(e) => updateSection("basicInfo", "category", e.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Job type">
              <select className={inputClass} value={form.basicInfo.jobType} onChange={(e) => updateSection("basicInfo", "jobType", e.target.value)}>
                {["Government", "Private", "Autonomous", "Contractual", "Other"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select className={inputClass} value={form.basicInfo.priority} onChange={(e) => updateSection("basicInfo", "priority", e.target.value)}>
                {["High", "Medium", "Low"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Circular / reference number">
              <input className={inputClass} placeholder="Optional" value={form.basicInfo.circularNumber} onChange={(e) => updateSection("basicInfo", "circularNumber", e.target.value)} />
            </Field>
            <Field label="Published date">
              <input type="date" className={inputClass} value={form.basicInfo.publishedDate || ""} onChange={(e) => updateSection("basicInfo", "publishedDate", e.target.value || null)} />
            </Field>
            <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 sm:col-span-2">
              <input type="checkbox" checked={Boolean(form.basicInfo.isFavorite)} onChange={(e) => updateSection("basicInfo", "isFavorite", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              Mark this job as a favorite
            </label>
          </div>
        </section>

        <section className={sectionClass}>
          <div className="mb-5">
            <h3 className="font-bold text-slate-900">Application information</h3>
            <p className="mt-1 text-xs text-slate-400">Track submission, payment and deadline information.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Application start">
              <input type="datetime-local" className={inputClass} value={form.application.startDate} onChange={(e) => updateSection("application", "startDate", e.target.value)} />
            </Field>
            <Field label="Application deadline">
              <input type="datetime-local" className={inputClass} value={form.application.deadline} onChange={(e) => updateSection("application", "deadline", e.target.value)} />
            </Field>
            <Field label="Application status">
              <select className={inputClass} value={form.application.status} onChange={(e) => updateSection("application", "status", e.target.value)}>
                {statuses.map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Payment status">
              <select className={inputClass} value={form.application.paymentStatus} onChange={(e) => updateSection("application", "paymentStatus", e.target.value)}>
                {["Not Required", "Pending", "Paid", "Failed"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Applied date">
              <input type="datetime-local" className={inputClass} value={form.application.appliedAt} onChange={(e) => updateSection("application", "appliedAt", e.target.value)} />
            </Field>
            <Field label="Tracking / User ID">
              <input className={inputClass} value={form.application.trackingId} onChange={(e) => updateSection("application", "trackingId", e.target.value)} placeholder="Optional" />
            </Field>
            <Field label="Application link" className="sm:col-span-2">
              <input type="url" className={inputClass} value={form.application.url} onChange={(e) => updateSection("application", "url", e.target.value)} placeholder="https://..." />
            </Field>
          </div>
        </section>

        <section className={sectionClass}>
          <div className="mb-5">
            <h3 className="font-bold text-slate-900">Examination information</h3>
            <p className="mt-1 text-xs text-slate-400">Track preliminary, written and viva dates independently. You can leave any stage blank.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Preliminary examination date">
              <input type="date" className={inputClass} value={form.examination.preliminaryDate} onChange={(e) => updateSection("examination", "preliminaryDate", e.target.value || null)} />
            </Field>
            <Field label="Written examination date">
              <input type="date" className={inputClass} value={form.examination.writtenDate} onChange={(e) => updateSection("examination", "writtenDate", e.target.value || null)} />
            </Field>
            <Field label="Viva examination date">
              <input type="date" className={inputClass} value={form.examination.vivaDate} onChange={(e) => updateSection("examination", "vivaDate", e.target.value || null)} />
            </Field>
            <Field label="Admit card available date">
              <input type="date" className={inputClass} value={form.examination.admitCardDate} onChange={(e) => updateSection("examination", "admitCardDate", e.target.value || null)} />
            </Field>
            <Field label="Legacy / combined exam date and time" hint="Optional. Use the separate stage dates above when the circular has multiple stages.">
              <input type="datetime-local" className={inputClass} value={form.examination.examDate} onChange={(e) => updateSection("examination", "examDate", e.target.value)} />
            </Field>
            <Field label="Exam type">
              <select className={inputClass} value={form.examination.examType} onChange={(e) => updateSection("examination", "examType", e.target.value)}>
                <option value="">Not announced</option>
                {["Preliminary", "Written", "MCQ", "Practical", "Viva", "Combined", "Other"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Exam center">
              <input className={inputClass} value={form.examination.examCenter} onChange={(e) => updateSection("examination", "examCenter", e.target.value)} placeholder="e.g. Dhaka" />
            </Field>
            <Field label="Admit card link" className="sm:col-span-2">
              <input type="url" className={inputClass} value={form.examination.admitCardUrl} onChange={(e) => updateSection("examination", "admitCardUrl", e.target.value)} placeholder="https://..." />
            </Field>
            <Field label="Examination notes" className="sm:col-span-2">
              <textarea rows="3" className={inputClass} value={form.examination.notes} onChange={(e) => updateSection("examination", "notes", e.target.value)} placeholder="Exam instructions, seat plan information, etc." />
            </Field>
          </div>
        </section>

        <section className={sectionClass}>
          <div className="mb-5">
            <h3 className="font-bold text-slate-900">Additional information</h3>
            <p className="mt-1 text-xs text-slate-400">Keep the circular summary and your personal notes.</p>
          </div>
          <div className="space-y-4">
            <Field label="Circular description">
              <textarea rows="4" className={inputClass} value={form.additionalInfo.description} onChange={(e) => updateSection("additionalInfo", "description", e.target.value)} placeholder="Brief description of the job circular..." />
            </Field>
            <Field label="Eligibility / requirements">
              <textarea rows="3" className={inputClass} value={form.additionalInfo.eligibility} onChange={(e) => updateSection("additionalInfo", "eligibility", e.target.value)} placeholder="Educational qualification, experience, age limit..." />
            </Field>
            <Field label="Official circular PDF / link">
              <input type="url" className={inputClass} value={form.additionalInfo.circularUrl} onChange={(e) => updateSection("additionalInfo", "circularUrl", e.target.value)} placeholder="https://..." />
            </Field>
            <Field label="Personal notes">
              <textarea rows="3" className={inputClass} value={form.additionalInfo.personalNotes} onChange={(e) => updateSection("additionalInfo", "personalNotes", e.target.value)} placeholder="Your reminders and preparation notes..." />
            </Field>
            <div className="border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h4 className="text-sm font-bold text-slate-800">Custom circular fields</h4><p className="mt-1 text-xs text-slate-400">Add any information that does not fit the standard fields, such as age limit, quota, fee, experience or document requirements.</p></div>
                <button type="button" onClick={() => updateSection("additionalInfo", "customFields", [...form.additionalInfo.customFields, { id: `custom-${Date.now()}`, label: "", value: "" }])} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">+ Add custom field</button>
              </div>
              {form.additionalInfo.customFields.length > 0 && <div className="mt-4 space-y-3">{form.additionalInfo.customFields.map((field, index) => <div key={field.id || index} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[0.8fr_1.2fr_auto] sm:items-end"><Field label="Field name"><input className={inputClass} value={field.label} onChange={(e) => updateArrayItem("additionalInfo", "customFields", index, "label", e.target.value)} placeholder="e.g. Age limit" /></Field><Field label="Value / details"><textarea rows="2" className={inputClass} value={field.value} onChange={(e) => updateArrayItem("additionalInfo", "customFields", index, "value", e.target.value)} placeholder="Enter the circular-specific information" /></Field><button type="button" onClick={() => updateSection("additionalInfo", "customFields", form.additionalInfo.customFields.filter((_, i) => i !== index))} className="rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">Remove</button></div>)}</div>}
            </div>
            <div className="border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><h4 className="text-sm font-bold text-slate-800">Important links</h4><p className="mt-1 text-xs text-slate-400">Save circular PDF, application portal, result or notice links.</p></div><button type="button" onClick={() => updateSection("additionalInfo", "importantLinks", [...form.additionalInfo.importantLinks, { label: "", url: "" }])} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">+ Add link</button></div>
              {form.additionalInfo.importantLinks.length > 0 && <div className="mt-4 space-y-3">{form.additionalInfo.importantLinks.map((link, index) => <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[0.7fr_1.3fr_auto] sm:items-end"><Field label="Link title"><input className={inputClass} value={link.label} onChange={(e) => updateArrayItem("additionalInfo", "importantLinks", index, "label", e.target.value)} placeholder="e.g. Official circular" /></Field><Field label="URL"><input type="url" className={inputClass} value={link.url} onChange={(e) => updateArrayItem("additionalInfo", "importantLinks", index, "url", e.target.value)} placeholder="https://..." /></Field><button type="button" onClick={() => updateSection("additionalInfo", "importantLinks", form.additionalInfo.importantLinks.filter((_, i) => i !== index))} className="rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">Remove</button></div>)}</div>}
            </div>
          </div>
        </section>

        {formError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>}

        <div className="sticky bottom-3 flex flex-col-reverse justify-end gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row">
          <Link to={isEdit ? `/dashboard/jobs/${id}` : "/dashboard/jobs"} className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</Link>
          <button type="submit" disabled={mutation.isPending} className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60">
            {mutation.isPending ? "Saving..." : isEdit ? "Save changes" : "Create job"}
          </button>
        </div>
      </form>
    </div>
  );
}

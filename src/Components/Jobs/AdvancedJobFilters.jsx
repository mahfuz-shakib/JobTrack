const CATEGORIES = ["All", "BCS", "Non-Cadre", "Government Bank", "Ministry", "Directorate", "Autonomous Institution", "Technical / IT", "Other"];
const STATUSES = ["All", "Not Applied", "Applied", "Admit Card Available", "Exam Completed", "Result Published"];
const PRIORITIES = ["All", "High", "Medium", "Low"];

export default function AdvancedJobFilters({ filters, onChange, onReset }) {
  const update = (key, value) => onChange?.({ ...filters, [key]: value });
  const selectClass = "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-semibold text-slate-900">Filter opportunities</h2><p className="mt-1 text-xs text-slate-500">Search and narrow your saved jobs by category, progress and priority.</p></div><button type="button" onClick={onReset} className="text-sm font-medium text-sky-700 hover:text-sky-900">Clear filters</button></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className="text-xs font-medium text-slate-600 sm:col-span-2 xl:col-span-1">Search<input value={filters.search || ""} onChange={(e) => update("search", e.target.value)} placeholder="Title, organization, circular no." className={selectClass}/></label>
        <label className="text-xs font-medium text-slate-600">Category<select value={filters.category || "All"} onChange={(e) => update("category", e.target.value)} className={selectClass}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-xs font-medium text-slate-600">Application status<select value={filters.status || "All"} onChange={(e) => update("status", e.target.value)} className={selectClass}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-xs font-medium text-slate-600">Priority<select value={filters.priority || "All"} onChange={(e) => update("priority", e.target.value)} className={selectClass}>{PRIORITIES.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="text-xs font-medium text-slate-600">Sort by<select value={filters.sort || "newest"} onChange={(e) => update("sort", e.target.value)} className={selectClass}><option value="newest">Recently added</option><option value="oldest">Oldest first</option><option value="deadline">Nearest deadline</option><option value="exam">Next exam stage</option><option value="priority">Priority</option></select></label>
      </div>
      <div className="mt-4 flex flex-wrap gap-5 border-t border-slate-100 pt-3">
        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={Boolean(filters.favorite)} onChange={(e) => update("favorite", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"/>Favorites only</label>
        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={Boolean(filters.upcomingOnly)} onChange={(e) => update("upcomingOnly", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"/>Upcoming deadlines only</label>
      </div>
    </section>
  );
}

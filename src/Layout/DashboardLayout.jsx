import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { CalendarDays, CalendarClock, Home, LayoutDashboard, LogOut, Plus, BriefcaseBusiness } from "lucide-react";
import useAuth from "../Hooks/useAuth";

const navigation = [
  { label: "Home", path: "/", icon: Home, end: true },
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "All jobs", path: "/dashboard/jobs", icon: BriefcaseBusiness },
  { label: "Calendar", path: "/dashboard/calendar", icon: CalendarDays },
];

export default function DashboardLayout() {
  const { user, logOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const pageTitle = location.pathname.endsWith("/calendar") ? "Calendar"
    : location.pathname.endsWith("/new") ? "Add job"
      : location.pathname.endsWith("/edit") ? "Edit job"
        : /^\/dashboard\/jobs\/[^/]+$/.test(location.pathname) ? "Job details"
          : location.pathname === "/dashboard/jobs" ? "Job applications" : "Dashboard";

  const handleLogout = async () => {
    try {
      await logOut();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8fc] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-lg font-bold text-white">J</div>
          <div><p className="text-lg font-bold tracking-tight">JobTrack</p><p className="text-[11px] font-medium text-slate-400">PERSONAL WORKSPACE</p></div>
        </div>
        <div className="px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          {navigation.map(({ label, path, icon: Icon, end }) => (
            <NavLink key={path} to={path} end={end} className={({ isActive }) => `mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
              <Icon size={18} />{label}
            </NavLink>
          ))}
          <Link to="/dashboard#next-exams" className="mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><CalendarClock size={18}/>Next exams</Link>
          <NavLink to="/dashboard/jobs/new" className="mt-5 flex items-center gap-3 rounded-xl bg-slate-900 px-3 py-3 text-sm font-semibold text-white hover:bg-slate-700"><Plus size={18} /> Add a job</NavLink>
        </div>
        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="mb-3 truncate px-2 text-xs text-slate-500">{user?.email || "Signed in"}</div>
          <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-8">
          <div><p className="text-xs font-medium text-slate-400">WORKSPACE</p><h1 className="mt-1 text-lg font-bold tracking-tight">{pageTitle}</h1></div>
          <div className="flex items-center gap-3">
            <Link to="/dashboard/jobs/new" className="hidden items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-700 sm:inline-flex"><Plus size={15}/> Add job</Link>
            <div className="hidden text-right sm:block"><p className="text-sm font-semibold text-slate-800">{user?.displayName || "My Account"}</p><p className="max-w-52 truncate text-xs text-slate-400">{user?.email}</p></div>
            <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{(user?.displayName?.[0] || user?.email?.[0] || "M").toUpperCase()}</div>
            <button onClick={handleLogout} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 lg:hidden">Logout</button>
          </div>
        </header>
        <nav aria-label="Dashboard navigation" className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
          {navigation.map(({ label, path, icon: Icon, end }) => (
            <NavLink key={path} to={path} end={end} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}>
              <Icon size={15}/>{label}
            </NavLink>
          ))}
          <Link to="/dashboard#next-exams" className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"><CalendarClock size={15}/>Next exams</Link>
          <NavLink to="/dashboard/jobs/new" className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"><Plus size={15}/>Add job</NavLink>
        </nav>
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}

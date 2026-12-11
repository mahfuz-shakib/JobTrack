import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { BriefcaseBusiness, CalendarDays, LayoutDashboard, LogIn, LogOut, Menu, Plus, UserPlus, X } from "lucide-react";
import useAuth from "../Hooks/useAuth";

const linkClass = ({ isActive }) => `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition ${isActive ? "bg-sky-50 text-sky-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`;

export default function Navbar() {
  const { user, loading, logOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleLogout = async () => {
    try {
      await logOut();
      setMobileOpen(false);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };
  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-sm font-black text-white">J</span><span className="text-lg font-bold tracking-tight text-slate-900">JobTrack</span></Link>
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          {!user && <><a href="/#features" className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950">Features</a><a href="/#how-it-works" className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950">How it works</a></>}
          {!loading && (user ? <>
            <NavLink to="/dashboard/jobs" className={linkClass}><BriefcaseBusiness size={15}/> Jobs</NavLink>
            <NavLink to="/dashboard/calendar" className={linkClass}><CalendarDays size={15}/> Calendar</NavLink>
            <NavLink to="/dashboard#next-exams" className={linkClass}><LayoutDashboard size={15}/> Next exams</NavLink>
            <NavLink to="/dashboard" end className={linkClass}>Dashboard</NavLink>
            <Link to="/dashboard/jobs/new" className="ml-2 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-700"><Plus size={16}/> Add Job</Link>
            <button onClick={handleLogout} className="ml-1 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700"><LogOut size={15}/> Sign out</button>
          </> : <><Link to="/login" className="ml-2 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"><LogIn size={15}/> Log in</Link><Link to="/register" className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"><UserPlus size={15}/> Get started</Link></>)}
        </div>
        <button type="button" onClick={() => setMobileOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-700 md:hidden" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen}>{mobileOpen ? <X size={19}/> : <Menu size={19}/>}</button>
      </nav>
      {mobileOpen && <div className="border-t border-slate-100 bg-white px-4 py-3 shadow-lg md:hidden"><div className="mx-auto grid max-w-7xl gap-1">
        <NavLink to="/" end onClick={closeMenu} className={linkClass}>Home</NavLink>
        {!user && <><a href="/#features" onClick={closeMenu} className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600">Features</a><a href="/#how-it-works" onClick={closeMenu} className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600">How it works</a></>}
        {!loading && (user ? <><NavLink to="/dashboard" end onClick={closeMenu} className={linkClass}><LayoutDashboard size={16}/> Dashboard</NavLink><NavLink to="/dashboard/jobs" onClick={closeMenu} className={linkClass}><BriefcaseBusiness size={16}/> Jobs</NavLink><NavLink to="/dashboard/calendar" onClick={closeMenu} className={linkClass}><CalendarDays size={16}/> Calendar</NavLink><NavLink to="/dashboard#next-exams" onClick={closeMenu} className={linkClass}>Next exams</NavLink><Link to="/dashboard/jobs/new" onClick={closeMenu} className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white"><Plus size={16}/> Add Job</Link><button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"><LogOut size={16}/> Sign out</button></> : <><Link to="/login" onClick={closeMenu} className="inline-flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold text-slate-700"><LogIn size={16}/> Log in</Link><Link to="/register" onClick={closeMenu} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white"><UserPlus size={16}/> Get started</Link></>)}
      </div></div>}
    </header>
  );
}

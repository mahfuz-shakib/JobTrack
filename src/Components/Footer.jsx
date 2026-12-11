import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Link to="/" className="font-bold text-slate-800">JobTrack</Link>
        <p>Organize your opportunities. Stay ready for what comes next.</p>
        <p>© {new Date().getFullYear()} JobTrack</p>
      </div>
    </footer>
  );
}

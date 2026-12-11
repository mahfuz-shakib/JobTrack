import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { getAuth, GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import "../firebase/firebase.config";
import useAuth from "../Hooks/useAuth";

const readableError = (error) => {
  const messages = {
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/popup-closed-by-user": "Google sign-in was closed before completion.",
  };
  return messages[error?.code] || error?.message || "Sign-in failed. Please try again.";
};

export default function Login() {
  const auth = getAuth();
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const finishLogin = () => navigate(location.state?.from?.pathname || "/dashboard", { replace: true });

  const handleEmailLogin = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, form.email.trim(), form.password);
      setUser(credential.user);
      finishLogin();
    } catch (err) {
      setError(readableError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      setUser(credential.user);
      finishLogin();
    } catch (err) {
      setError(readableError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-slate-900 p-10 text-white md:flex"><div><p className="text-sm font-bold tracking-wide text-sky-300">JOBTRACK</p><h1 className="mt-10 text-4xl font-black leading-tight">Welcome back to your progress.</h1><p className="mt-5 text-sm leading-7 text-slate-300">Your saved opportunities, application status, and important dates are ready when you are.</p></div><p className="text-xs text-slate-400">One workspace. A clearer plan.</p></div>
        <div className="p-6 sm:p-10">
          <p className="text-sm font-semibold text-sky-700">YOUR WORKSPACE</p><h2 className="mt-2 text-3xl font-black text-slate-900">Log in</h2><p className="mt-2 text-sm text-slate-500">Continue managing your job applications.</p>
          <button type="button" onClick={handleGoogleLogin} disabled={loading} className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"><GoogleMark/>Continue with Google</button>
          <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200"/><span className="text-xs text-slate-400">OR WITH EMAIL</span><span className="h-px flex-1 bg-slate-200"/></div>
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <label className="block"><span className="text-sm font-semibold text-slate-700">Email address</span><input type="email" autoComplete="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100" placeholder="you@example.com"/></label>
            <label className="block"><span className="text-sm font-semibold text-slate-700">Password</span><input type="password" autoComplete="current-password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100" placeholder="Enter your password"/></label>
            {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            <button disabled={loading} className="w-full rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-60">{loading ? "Please wait..." : "Log in"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">New to JobTrack? <Link to="/register" className="font-bold text-sky-700 hover:text-sky-900">Create an account</Link></p>
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  return <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.73 7.18l7.62 5.91c4.45-4.1 7.15-10.14 7.15-17.56Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>;
}

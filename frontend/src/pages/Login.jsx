import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, AlertCircle, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(user.role === 'Admin' ? '/admin/dashboard' : '/worker/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const data = await login(identifier, password);
      if (data) {
        navigate(data.role === 'Admin' ? '/admin/dashboard' : '/worker/dashboard');
      } else {
        setError('Invalid credentials');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.16),_transparent_30%)]" />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <div className="grid w-full max-w-6xl gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="hidden overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-10 shadow-2xl shadow-slate-900/10 backdrop-blur-xl lg:flex lg:flex-col lg:justify-center lg:gap-8">
            <div className="inline-flex items-center gap-3 rounded-full bg-primary-50 px-4 py-2 text-sm text-primary-700 shadow-sm shadow-primary-100/80">
              <ShieldCheck className="h-5 w-5" />
              Secure NGO staff access
            </div>
            <div>
              <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                Welcome to the NGO Dashboard
              </h2>
              <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
                Fast, clean, and secure login for administrators and field workers. Start your day with access to reports, analytics, and submission tools all in one place.
              </p>
            </div>
            <div className="grid gap-4 text-slate-700 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200/70 bg-slate-50 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Worker focus</p>
                <p className="mt-3 text-sm leading-6">Quick submission, report tracking, and real-time notifications for field teams.</p>
              </div>
              <div className="rounded-3xl border border-slate-200/70 bg-slate-50 p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Admin control</p>
                <p className="mt-3 text-sm leading-6">Monitor performance, approve requests, and manage mission-critical analytics effortlessly.</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white/95 p-10 shadow-2xl shadow-slate-900/10 backdrop-blur-xl">
            <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-primary-100 opacity-50 blur-2xl" />
            <div className="absolute -left-24 bottom-8 h-64 w-64 rounded-full bg-emerald-100 opacity-40 blur-2xl" />
            <div className="relative">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.32em] text-primary-700">Staff login</p>
                  <h1 className="mt-3 text-3xl font-extrabold text-slate-950 sm:text-4xl">Welcome Back</h1>
                </div>
                <div className="rounded-2xl bg-slate-900 px-3 py-2 text-xs font-semibold uppercase tracking-[0.32em] text-white shadow-sm">
                  NGO Portal
                </div>
              </div>
              <p className="text-sm text-slate-600">Sign in to access your personalized dashboard and manage field reports with confidence.</p>
            </div>

            {error && (
              <div className="mt-6 flex items-start gap-2 rounded-3xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                {error}
              </div>
            )}

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-5">
                <label className="block text-sm font-medium text-slate-700">Email or Worker ID</label>
                <input
                  type="text"
                  required
                  className="block w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 transition"
                  placeholder="admin@example.com or FW-123456"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>

              <div className="space-y-5">
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <input
                  type="password"
                  required
                  className="block w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 transition"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="group relative flex w-full items-center justify-center rounded-3xl bg-primary-600 px-5 py-4 text-sm font-semibold text-white shadow-xl shadow-primary-500/15 transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <span className="absolute left-6 inline-flex h-5 w-5 items-center justify-center text-white">
                  <LogIn className="h-5 w-5" />
                </span>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 flex flex-col gap-3 text-center text-sm text-slate-500 sm:flex-row sm:justify-between">
              <p>New to the portal? <Link to="/" className="font-semibold text-primary-600 hover:text-primary-700">Contact support</Link></p>
              <p className="hidden sm:block">Your data is protected and monitored securely.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

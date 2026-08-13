import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicHeader from '../../components/public/PublicHeader';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Login | MUTHUMUNI AYURVEDA SUWA MADURA';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const loggedInUser = await login({ email, password });
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      
      if (loggedInUser.role === 'patient') {
        navigate('/');
      } else {
        navigate('/my-profile');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#faf8f2] text-slate-800 flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(20,61,34,0.12),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(197,146,24,0.14),transparent_28%)] pointer-events-none" />

      <PublicHeader />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          <div className="rounded-[2rem] bg-white border border-[#ebe2ce] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#143d22] via-[#1f4d2d] to-[#143d22] px-6 py-8 sm:px-10 sm:py-10 text-white">
              <p className="text-xs uppercase tracking-[0.35em] text-[#d6c28d] font-semibold">Sign in</p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-bold leading-tight">Continue to your workspace</h1>
              <p className="mt-4 text-sm sm:text-base text-white/80 leading-7">
                Doctor, therapist, intern, and receptionist accounts are approved by an admin before they can sign in.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-start gap-2.5">
                  <span className="mt-0.5 w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@muthumuniayurveda.lk"
                    autoComplete="email"
                    required
                    className="w-full rounded-2xl border border-[#d7ceb9] bg-[#faf8f2] py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#c59218] focus:border-[#c59218] transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-2xl border border-[#d7ceb9] bg-[#faf8f2] py-3 pl-11 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#c59218] focus:border-[#c59218] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-slate-500 transition hover:bg-white hover:text-[#143d22]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-slate-500 leading-6">Use the account details approved by the clinic team.</p>
                <Link to="/register" className="text-sm font-semibold text-[#143d22] hover:text-[#c59218] transition">
                  Need an account?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#143d22] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#143d22]/10 transition hover:bg-[#0f311a] disabled:opacity-60"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-[#f0e7d6] px-6 sm:px-8 py-4 bg-[#faf8f2] flex items-center justify-between gap-3 text-xs text-slate-500">
              <span>New to the system?</span>
              <Link to="/register" className="font-semibold text-[#143d22] hover:text-[#c59218] transition">
                Register here
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;

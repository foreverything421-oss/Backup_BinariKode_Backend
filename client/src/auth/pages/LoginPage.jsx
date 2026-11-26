import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setError('');
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (loading) return;

    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const user = await login(form);
      if (user?.mustChangePassword) {
        toast('First-time login: Please set a new password.', { icon: '🔐' });
        window.location.href = '/set-password';
        return;
      }
      toast.success(`Welcome back, ${user.fullName ? user.fullName.split(' ')[0] : 'User'}!`);
      // Redirect based on role
      const roleMap = {
        super_admin: '/admin',
        college_admin: '/admin',
        admin: '/admin',
        hod: '/teacher',
        teacher: '/teacher',
        student: '/student',
      };
      const destination = roleMap[user.role] || '/student';
      window.location.href = destination;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 flex items-center justify-center p-4 font-ibm-sans selection:bg-amber-200 dark:selection:bg-amber-900/50 selection:text-stone-900 dark:selection:text-amber-100 transition-colors duration-150">
      <div className="w-full max-w-md animate-slide-up relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center mb-8">
          <Link to="/" className="flex items-center gap-3.5 group">
            <LogoBadge size={44} className="group-hover:scale-105 transition-transform" />
            <div>
              <div className="flex items-center text-2xl tracking-tight leading-none">
                <span className="font-extrabold text-stone-900 dark:text-stone-100">Binari</span>
                <span className="font-bold text-amber-600 dark:text-amber-500">Kode</span>
              </div>
              <p className="text-[10px] font-ibm-mono text-stone-500 dark:text-stone-400 font-medium uppercase tracking-widest mt-1">
                Campus Coding Engine
              </p>
            </div>
          </Link>
        </div>

        {/* Card */}
        <div className="card shadow-sm p-7">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">Sign in</h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">Enter your credentials to access your dashboard</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-lg p-3 mb-4 animate-fade-in">
              <AlertCircle size={16} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email */}
            <div className="form-group">
              <label htmlFor="login-email" className="label">Email address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@college.edu"
                className={`input ${error ? 'input-error' : ''}`}
                autoComplete="email"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="label mb-0">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-medium hover:underline transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`input pr-10 ${error ? 'input-error' : ''}`}
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary btn-lg mt-2 w-full flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="spinner w-4 h-4" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  Sign in
                </>
              )}
            </button>
          </form>

          <div className="divider" />

          <p className="text-center text-stone-500 dark:text-stone-400 text-sm">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold underline underline-offset-2 transition-colors">
              Create one
            </Link>
          </p>
        </div>

        <p className="text-center text-stone-500 dark:text-stone-400 text-xs mt-6 font-ibm-mono">
          [!] Only authorized campus email addresses can sign in.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

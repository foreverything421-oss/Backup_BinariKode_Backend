import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle, Shield, Check, Lock } from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';
import { authService } from '@/auth/services/authService';
import OtpVerificationPanel from '@/auth/components/OtpVerificationPanel';
import toast from 'react-hot-toast';

const passwordRules = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p) => /[0-9]/.test(p) },
];

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const queryEmail = searchParams.get('email') || '';
  const queryName = searchParams.get('name') || '';
  const inviteToken = searchParams.get('inviteToken') || '';

  const [form, setForm] = useState({
    email: queryEmail,
    password: '',
    confirmPassword: '',
    fullName: queryName,
  });

  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [targetEmail, setTargetEmail] = useState(queryEmail);

  const { register, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (queryEmail) {
      setForm((p) => ({ ...p, email: queryEmail }));
      setTargetEmail(queryEmail);
    }
  }, [queryEmail]);

  const handleChange = (e) => {
    setError('');
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const isPasswordMatch = form.password && form.confirmPassword && form.password === form.confirmPassword;
  const isPasswordMismatch = form.password && form.confirmPassword && form.password !== form.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.fullName) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!form.confirmPassword) {
      setError('Please confirm your password.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please ensure both passwords match.');
      return;
    }

    const failing = passwordRules.filter((r) => !r.test(form.password));
    if (failing.length) {
      setError(failing.map((r) => r.label).join(', ') + ' required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // 1. Register with authorized email credentials
      const res = await authService.registerTeacher({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });

      const data = res.data?.data || {};

      // If registration is direct (students: zero Brevo emails consumed)
      if (data.requiresVerification === false && data.token) {
        localStorage.setItem('token', data.token);
        if (data.user?.collegeCode) {
          localStorage.setItem('collegeCode', data.user.collegeCode);
        }
        toast.success('Registration completed successfully! Welcome to BinariKode.');
        window.location.href = data.user?.role === 'teacher' ? '/teacher' : ['college_admin', 'admin'].includes(data.user?.role) ? (data.user?.hubManagement ? '/teacher' : '/admin/micro-hub') : '/student';
        return;
      }

      toast.success('Registration initiated! Enter the 6-digit code sent to your email.');
      setTargetEmail(form.email);
      setIsOtpStep(true);
    } catch (err) {
      // If error indicates not faculty allowlist, fallback to standard register or surface clear error
      const msg = err.response?.data?.message || err.message || 'Registration failed.';
      if (msg.includes('strictly for academic faculty') || msg.includes('contact your administrator')) {
        // Fallback to standard student register
        try {
          const stdRes = await register({
            email: form.email,
            password: form.password,
            fullName: form.fullName,
          });
          if (stdRes?.data?.role) {
            const user = await login({ email: form.email, password: form.password });
            toast.success(`Welcome, ${user.fullName ? user.fullName.split(' ')[0] : 'User'}!`);
            window.location.href = '/student';
          } else {
            setTargetEmail(form.email);
            setIsOtpStep(true);
          }
          return;
        } catch (stdErr) {
          setError(stdErr.response?.data?.message || stdErr.message || 'Registration failed.');
        }
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // If in OTP Verification Mode, render interactive verification panel
  if (isOtpStep) {
    return (
      <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 flex items-center justify-center p-4 font-ibm-sans transition-colors duration-150">
        <div className="w-full max-w-md animate-slide-up relative z-10 flex flex-col items-center">
          <Link to="/" className="flex items-center gap-3.5 group mb-8">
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

          <OtpVerificationPanel
            email={targetEmail || form.email}
            onBack={() => setIsOtpStep(false)}
            onSuccessRedirect="/teacher"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 flex items-center justify-center p-4 font-ibm-sans transition-colors duration-150">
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

        <div className="card shadow-sm p-7 border border-stone-200 dark:border-stone-800">
          <div className="mb-6">
            {queryEmail ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-2">
                <Shield size={13} />
                <span>Institutional Invitation Accepted</span>
              </div>
            ) : null}
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
              Create account
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
              {queryEmail
                ? 'Complete your profile, set your password, and verify via 6-digit code'
                : 'Your institutional email must be pre-authorized by an administrator'}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-lg p-3 mb-4 animate-fade-in">
              <AlertCircle size={16} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Full Name */}
            <div className="form-group">
              <label htmlFor="reg-name" className="label">
                Full name <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Prof. Alan Turing"
                className="input"
                autoComplete="name"
                disabled={loading}
                required
                autoFocus
              />
            </div>

            {/* Email Address */}
            <div className="form-group">
              <label htmlFor="reg-email" className="label">
                Email address <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@college.edu"
                className={`input ${queryEmail ? 'bg-stone-50 dark:bg-stone-900/80 font-ibm-mono text-xs' : ''}`}
                autoComplete="email"
                disabled={loading || Boolean(queryEmail)}
                required
              />
              {queryEmail && (
                <p className="text-[11px] text-stone-400 mt-1">
                  Locked to the address invited by your department head.
                </p>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="reg-password" className="label">
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="input pr-10"
                  autoComplete="new-password"
                  disabled={loading}
                  required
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

              {/* Password strength checklist */}
              {form.password && (
                <div className="flex flex-col gap-1 mt-2">
                  {passwordRules.map((rule) => {
                    const pass = rule.test(form.password);
                    return (
                      <div
                        key={rule.label}
                        className={`flex items-center gap-2 text-xs transition-colors font-ibm-mono ${
                          pass
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : 'text-stone-400 dark:text-stone-500'
                        }`}
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full ${
                            pass ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-stone-300 dark:bg-stone-700'
                          }`}
                        />
                        {rule.label}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="reg-confirm-password" className="label mb-0">
                  Confirm Password <span className="text-red-600">*</span>
                </label>
                {isPasswordMatch && (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Check size={13} /> Passwords match
                  </span>
                )}
                {isPasswordMismatch && (
                  <span className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                    Passwords do not match
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  id="reg-confirm-password"
                  type={showConfirmPass ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`input pr-10 ${
                    isPasswordMismatch
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                      : isPasswordMatch
                      ? 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20'
                      : ''
                  }`}
                  autoComplete="new-password"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              id="register-submit"
              type="submit"
              disabled={loading || (form.password && form.confirmPassword && !isPasswordMatch)}
              className="btn-primary btn-lg mt-2 w-full flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="spinner w-4 h-4" /> Creating account...
                </>
              ) : (
                <>
                  <UserPlus size={16} /> Create account
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-stone-500 dark:text-stone-400 mt-1 leading-normal">
              By creating an account, you agree to BinariKode&apos;s{' '}
              <Link to="/terms" target="_blank" className="text-amber-700 dark:text-amber-400 underline hover:text-amber-800">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" target="_blank" className="text-amber-700 dark:text-amber-400 underline hover:text-amber-800">
                Privacy Policy
              </Link>.
            </p>
          </form>

          <div className="divider" />

          <p className="text-center text-stone-500 dark:text-stone-400 text-sm">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold underline underline-offset-2 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

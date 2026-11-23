import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  LogOut,
} from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';
import toast from 'react-hot-toast';

const SetPasswordPage = () => {
  const { user, updateFirstTimePassword, logout } = useAuth();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password rules validation
  const rules = useMemo(() => {
    return {
      minLength: newPassword.length >= 8,
      hasUpper: /[A-Z]/.test(newPassword),
      hasNumber: /[0-9]/.test(newPassword),
      hasMatch: newPassword.length > 0 && newPassword === confirmPassword,
    };
  }, [newPassword, confirmPassword]);

  const allRulesPassed = rules.minLength && rules.hasUpper && rules.hasNumber && rules.hasMatch;

  // Password strength score (0 to 4)
  const strengthScore = useMemo(() => {
    let score = 0;
    if (rules.minLength) score += 1;
    if (rules.hasUpper) score += 1;
    if (rules.hasNumber) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return score;
  }, [newPassword, rules]);

  const strengthMeta = useMemo(() => {
    switch (strengthScore) {
      case 1:
        return { label: 'Weak', color: 'bg-red-500', text: 'text-red-500', width: 'w-1/4' };
      case 2:
        return { label: 'Fair', color: 'bg-amber-500', text: 'text-amber-500', width: 'w-2/4' };
      case 3:
        return { label: 'Good', color: 'bg-blue-500', text: 'text-blue-500', width: 'w-3/4' };
      case 4:
        return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-500', width: 'w-full' };
      default:
        return { label: 'Too short', color: 'bg-stone-300 dark:bg-stone-700', text: 'text-stone-400', width: 'w-0' };
    }
  }, [strengthScore]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!newPassword || !confirmPassword) {
      setError('Please fill in both password fields.');
      return;
    }

    if (!rules.minLength) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (!rules.hasUpper) {
      setError('Password must contain at least one uppercase letter (A-Z).');
      return;
    }

    if (!rules.hasNumber) {
      setError('Password must contain at least one numeric digit (0-9).');
      return;
    }

    if (!rules.hasMatch) {
      setError('Confirmation password does not match new password.');
      return;
    }

    setLoading(true);
    try {
      const updatedUser = await updateFirstTimePassword({ newPassword, confirmPassword });
      toast.success('Permanent password set successfully! Welcome aboard.');
      
      const roleMap = {
        super_admin: '/admin',
        college_admin: '/admin',
        admin: '/admin',
        hod: '/teacher',
        teacher: '/teacher',
        student: '/student',
      };
      const destination = roleMap[updatedUser?.role] || '/admin';
      window.location.href = destination;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/';
    } catch (err) {
      console.error('Logout error:', err);
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 flex items-center justify-center p-4 font-ibm-sans selection:bg-amber-200 dark:selection:bg-amber-900/50 selection:text-stone-900 dark:selection:text-amber-100 transition-colors duration-150">
      <div className="w-full max-w-lg animate-slide-up relative z-10 py-8">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center mb-6">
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
        <div className="card shadow-sm p-7 border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#141210] rounded-2xl">
          
          {/* Badge & Title */}
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 mb-3">
              <ShieldCheck size={14} />
              <span>Initial Security Setup</span>
            </div>
            <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
              Create Your Password
            </h2>
            <p className="text-stone-600 dark:text-stone-400 text-sm mt-1.5 leading-relaxed">
              Welcome, <span className="font-semibold text-stone-900 dark:text-stone-200">{user?.fullName || 'Admin'}</span>. Since your organization account was initialized with a temporary password, please configure a new permanent password to secure your institutional portal.
            </p>
          </div>

          {/* Account Details Box */}
          <div className="bg-stone-50 dark:bg-[#1c1917] border border-stone-200 dark:border-stone-800 rounded-xl p-3.5 mb-6 text-xs flex items-center justify-between">
            <div>
              <span className="text-stone-500 dark:text-stone-400">Signed in as:</span>
              <p className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5 truncate max-w-[280px]">
                {user?.email}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono uppercase bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 font-semibold">
              {user?.role?.replace('_', ' ')}
            </span>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-lg p-3 mb-5 animate-fade-in">
              <AlertCircle size={16} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* New Password */}
            <div className="form-group">
              <label htmlFor="new-password" className="label text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                New Permanent Password
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showNewPass ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setError('');
                    setNewPassword(e.target.value);
                  }}
                  placeholder="Enter new secure password"
                  className="input pr-10 text-sm"
                  autoComplete="new-password"
                  disabled={loading}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password Strength Meter */}
              {newPassword.length > 0 && (
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-stone-500 dark:text-stone-400">Strength:</span>
                    <span className={`font-semibold ${strengthMeta.text}`}>{strengthMeta.label}</span>
                  </div>
                  <div className="h-1.5 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div className={`h-full ${strengthMeta.color} ${strengthMeta.width} transition-all duration-300`} />
                  </div>
                </div>
              )}
            </div>

            {/* Confirm New Password */}
            <div className="form-group">
              <label htmlFor="confirm-password" className="label text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirmPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setError('');
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder="Re-enter new password"
                  className="input pr-10 text-sm"
                  autoComplete="new-password"
                  disabled={loading}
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

            {/* Requirements Checklist */}
            <div className="bg-stone-50/80 dark:bg-[#181614] border border-stone-200 dark:border-stone-800 rounded-xl p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-stone-700 dark:text-stone-300 mb-1">Password Requirements:</p>
              
              <div className="flex items-center gap-2">
                {rules.minLength ? (
                  <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle size={14} className="text-stone-400 dark:text-stone-600 flex-shrink-0" />
                )}
                <span className={rules.minLength ? 'text-stone-900 dark:text-stone-200' : 'text-stone-500'}>
                  At least 8 characters long
                </span>
              </div>

              <div className="flex items-center gap-2">
                {rules.hasUpper ? (
                  <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle size={14} className="text-stone-400 dark:text-stone-600 flex-shrink-0" />
                )}
                <span className={rules.hasUpper ? 'text-stone-900 dark:text-stone-200' : 'text-stone-500'}>
                  At least one uppercase letter (A-Z)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {rules.hasNumber ? (
                  <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle size={14} className="text-stone-400 dark:text-stone-600 flex-shrink-0" />
                )}
                <span className={rules.hasNumber ? 'text-stone-900 dark:text-stone-200' : 'text-stone-500'}>
                  At least one numeric digit (0-9)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {rules.hasMatch ? (
                  <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle size={14} className="text-stone-400 dark:text-stone-600 flex-shrink-0" />
                )}
                <span className={rules.hasMatch ? 'text-stone-900 dark:text-stone-200' : 'text-stone-500'}>
                  Passwords match
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="set-password-submit"
              type="submit"
              disabled={loading || !allRulesPassed}
              className="btn-primary btn-lg mt-2 w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="spinner w-4 h-4" />
                  Saving New Password...
                </>
              ) : (
                <>
                  <Lock size={16} />
                  <span>Set New Password &amp; Continue</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Logout switch option */}
          <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800/80 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span>Not you or need to switch?</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-stone-700 dark:text-stone-300 hover:text-red-600 dark:hover:text-red-400 transition-colors font-medium cursor-pointer"
            >
              <LogOut size={13} />
              <span>Log out</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SetPasswordPage;

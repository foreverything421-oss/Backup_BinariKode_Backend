import { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { authService } from '@/auth/services/authService';
import toast from 'react-hot-toast';

const STEPS = {
  EMAIL: 'email',
  OTP: 'otp',
  PASSWORD: 'password',
  SUCCESS: 'success',
};

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  // Wizard flow state
  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState('');

  // Password fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Status & error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isUnregistered, setIsUnregistered] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [isResending, setIsResending] = useState(false);

  // OTP Input refs
  const inputRefs = useRef([]);
  const timerRef = useRef(null);

  // Auto-focus first input when entering OTP step
  useEffect(() => {
    if (step === STEPS.OTP && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  // Resend cooldown timer
  useEffect(() => {
    if (step === STEPS.OTP && resendCooldown > 0) {
      timerRef.current = setTimeout(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [step, resendCooldown]);

  // Password validation rules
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
        return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
      case 2:
        return { label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
      case 3:
        return { label: 'Good', color: 'bg-blue-500', width: 'w-3/4' };
      case 4:
        return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
      default:
        return { label: 'Too short', color: 'bg-stone-300 dark:bg-stone-700', width: 'w-0' };
    }
  }, [strengthScore]);

  // ==========================================
  // 1. Submit Email (Request Password Reset)
  // ==========================================
  const handleRequestOtp = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    setLoading(true);
    setError('');
    setIsUnregistered(false);

    try {
      await authService.forgotPassword(trimmedEmail);
      toast.success('Verification code sent to your email.');
      setResendCooldown(60);
      setStep(STEPS.OTP);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to send recovery code.';
      setError(msg);
      // Check if student has not registered yet
      if (err.response?.status === 404 || msg.toLowerCase().includes('register first') || msg.toLowerCase().includes("haven't registered")) {
        setIsUnregistered(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 2. OTP Input Handlers & Verification
  // ==========================================
  const handleOtpChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      return;
    }

    const digit = cleaned[cleaned.length - 1];
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setError('');

    // Advance to next box
    if (index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }

    // Auto-submit when all 6 digits are typed
    if (index === 5 || newOtp.every((d) => d !== '')) {
      const fullCode = newOtp.join('');
      if (fullCode.length === 6) {
        handleVerifyOtp(fullCode);
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    const digits = pastedData.replace(/\D/g, '').slice(0, 6);
    if (!digits) return;

    const newOtp = [...otp];
    for (let i = 0; i < digits.length; i++) {
      newOtp[i] = digits[i];
    }
    setOtp(newOtp);
    setError('');

    if (digits.length === 6) {
      inputRefs.current[5]?.focus();
      handleVerifyOtp(digits);
    } else {
      inputRefs.current[digits.length]?.focus();
    }
  };

  const handleVerifyOtp = async (codeToVerify) => {
    const code = typeof codeToVerify === 'string' ? codeToVerify : otp.join('');
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await authService.verifyForgotPasswordOtp({
        email: email.trim().toLowerCase(),
        otp: code,
      });

      const token = res.data?.data?.resetToken;
      if (!token) {
        throw new Error('Verification succeeded but reset token was not received.');
      }

      setResetToken(token);
      toast.success('Code verified successfully.');
      setStep(STEPS.PASSWORD);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setError('');

    try {
      await authService.forgotPassword(email.trim().toLowerCase());
      toast.success('New 6-digit verification code sent.');
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to resend code.');
    } finally {
      setIsResending(false);
    }
  };

  // ==========================================
  // 3. Reset Password & Revoke All Sessions
  // ==========================================
  const handleResetPassword = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (loading) return;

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
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.resetPassword({
        resetToken,
        newPassword,
        confirmPassword,
      });

      toast.success('Password reset successfully! All sessions signed out.');
      setStep(STEPS.SUCCESS);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to reset password.');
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
          {/* ========================================================= */}
          {/* STEP 1: Enter Email                                      */}
          {/* ========================================================= */}
          {step === STEPS.EMAIL && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                  Reset Password
                </h2>
                <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
                  Enter your registered campus email to receive a 6-digit recovery code.
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-xl p-4 mb-5 animate-fade-in space-y-2">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle size={17} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                    <p className="text-red-700 dark:text-red-300 text-sm font-medium leading-snug">
                      {error}
                    </p>
                  </div>

                  {/* If user hasn't registered yet, offer direct one-click registration */}
                  {isUnregistered && (
                    <div className="pt-2 border-t border-red-200/60 dark:border-red-900/40 flex items-center justify-between">
                      <span className="text-xs text-red-600 dark:text-red-400">
                        Need an account first?
                      </span>
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                      >
                        <UserPlus size={13} />
                        Register Now
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleRequestOtp} className="flex flex-col gap-4">
                <div className="form-group">
                  <label htmlFor="recovery-email" className="label">
                    Campus Email address
                  </label>
                  <div className="relative">
                    <input
                      id="recovery-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                        setIsUnregistered(false);
                      }}
                      placeholder="you@college.edu"
                      className={`input pl-10 ${error ? 'input-error' : ''}`}
                      autoComplete="email"
                      autoFocus
                      disabled={loading}
                    />
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="btn-primary btn-lg mt-2 w-full flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="spinner w-4 h-4" />
                      Sending Verification Code...
                    </>
                  ) : (
                    <>
                      Send Recovery Code
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <div className="divider" />

              <div className="text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 transition-colors font-medium cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  Return to sign in
                </Link>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 2: 6-Digit OTP Verification                        */}
          {/* ========================================================= */}
          {step === STEPS.OTP && (
            <div>
              <div className="mb-6 text-center">
                <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto mb-3 border border-amber-200 dark:border-amber-900/60">
                  <KeyRound size={22} />
                </div>
                <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                  Enter 6-Digit Code
                </h2>
                <p className="text-stone-500 dark:text-stone-400 text-xs mt-1">
                  We sent a recovery code to{' '}
                  <span className="font-semibold text-stone-800 dark:text-stone-200 font-ibm-mono">
                    {email}
                  </span>
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-xl p-3.5 mb-4 animate-fade-in">
                  <AlertCircle size={16} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-red-700 dark:text-red-300 text-xs font-medium">{error}</p>
                </div>
              )}

              {/* 6 Digit Input Boxes */}
              <div className="flex justify-between gap-2 mb-6">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (inputRefs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    disabled={loading}
                    className={`w-11 h-13 text-center text-xl font-bold font-ibm-mono rounded-xl border bg-white dark:bg-[#141210] transition-all outline-none ${
                      digit
                        ? 'border-amber-500 ring-2 ring-amber-500/20 text-stone-900 dark:text-stone-100'
                        : 'border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200'
                    } focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20`}
                  />
                ))}
              </div>

              {/* Verify Button */}
              <button
                type="button"
                onClick={() => handleVerifyOtp()}
                disabled={loading || otp.join('').length !== 6}
                className="btn-primary btn-lg w-full flex items-center justify-center gap-2 cursor-pointer mb-4"
              >
                {loading ? (
                  <>
                    <div className="spinner w-4 h-4" />
                    Verifying Code...
                  </>
                ) : (
                  <>
                    Verify & Continue
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              {/* Resend & Back Buttons */}
              <div className="flex items-center justify-between text-xs text-stone-500 pt-2 border-t border-[#e0dbce] dark:border-[#292524]">
                <button
                  type="button"
                  onClick={() => {
                    setStep(STEPS.EMAIL);
                    setError('');
                  }}
                  className="hover:text-stone-800 dark:hover:text-stone-200 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft size={12} />
                  Change email
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResending}
                  className={`flex items-center gap-1 font-semibold transition-colors ${
                    resendCooldown > 0
                      ? 'text-stone-400 cursor-not-allowed'
                      : 'text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 cursor-pointer'
                  }`}
                >
                  <RefreshCw size={12} className={isResending ? 'animate-spin' : ''} />
                  {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend code'}
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 3: Enter New Password                              */}
          {/* ========================================================= */}
          {step === STEPS.PASSWORD && (
            <div>
              <div className="mb-6">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-2">
                  <ShieldCheck size={18} />
                  <span className="text-xs font-semibold uppercase tracking-wider font-ibm-mono">
                    Identity Verified
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                  Create New Password
                </h2>
                <p className="text-stone-500 dark:text-stone-400 text-xs mt-1">
                  Choose a strong, secure password. Submitting will sign you out of all devices.
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-xl p-3.5 mb-4 animate-fade-in">
                  <AlertCircle size={16} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-red-700 dark:text-red-300 text-xs font-medium">{error}</p>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* New Password */}
                <div className="form-group">
                  <label htmlFor="new-password" className="label">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showNewPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setError('');
                      }}
                      placeholder="••••••••"
                      className="input pr-10"
                      autoFocus
                      disabled={loading}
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

                  {/* Strength Bar */}
                  {newPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${strengthMeta.color} ${strengthMeta.width}`}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-ibm-mono text-stone-500">
                        <span>Strength:</span>
                        <span className="font-semibold">{strengthMeta.label}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="form-group">
                  <label htmlFor="confirm-password" className="label">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirm-password"
                      type={showConfirmPass ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError('');
                      }}
                      placeholder="••••••••"
                      className="input pr-10"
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

                {/* Password Requirements Checklist */}
                <div className="p-3 bg-[#f6f4ee] dark:bg-[#1c1917] rounded-xl border border-[#e0dbce] dark:border-[#292524] space-y-1.5 text-xs font-ibm-mono">
                  <div
                    className={`flex items-center gap-2 ${
                      rules.minLength
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500'
                    }`}
                  >
                    <span className="w-4 flex items-center justify-center">
                      {rules.minLength ? '✓' : '•'}
                    </span>
                    <span>At least 8 characters long</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 ${
                      rules.hasUpper
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500'
                    }`}
                  >
                    <span className="w-4 flex items-center justify-center">
                      {rules.hasUpper ? '✓' : '•'}
                    </span>
                    <span>At least one uppercase letter (A-Z)</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 ${
                      rules.hasNumber
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500'
                    }`}
                  >
                    <span className="w-4 flex items-center justify-center">
                      {rules.hasNumber ? '✓' : '•'}
                    </span>
                    <span>At least one number (0-9)</span>
                  </div>
                  <div
                    className={`flex items-center gap-2 ${
                      rules.hasMatch
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-500'
                    }`}
                  >
                    <span className="w-4 flex items-center justify-center">
                      {rules.hasMatch ? '✓' : '•'}
                    </span>
                    <span>Passwords match</span>
                  </div>
                </div>

                {/* Submit Reset */}
                <button
                  type="submit"
                  disabled={loading || !allRulesPassed}
                  className="btn-primary btn-lg w-full flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  {loading ? (
                    <>
                      <div className="spinner w-4 h-4" />
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      <Lock size={16} />
                      Reset Password &amp; Sign Out Everywhere
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 4: Success & Revocation Confirmation                */}
          {/* ========================================================= */}
          {step === STEPS.SUCCESS && (
            <div className="text-center py-4 space-y-5 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-300 dark:border-emerald-800">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                  Password Reset Complete
                </h2>
                <p className="text-stone-500 dark:text-stone-400 text-xs mt-2 max-w-sm mx-auto leading-relaxed">
                  Your password has been successfully updated. For your security, all active sessions and logins across all browsers and devices have been revoked.
                </p>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl text-left text-xs font-ibm-mono text-amber-800 dark:text-amber-300">
                <span className="font-bold uppercase tracking-wider block mb-0.5">
                  Security Confirmation
                </span>
                <span>
                  • All existing sessions logged out: Yes<br />
                  • Account protection level: Maximum
                </span>
              </div>

              <Link
                to="/login"
                className="btn-primary btn-lg w-full inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Sign In with New Password
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>

        <p className="text-center text-stone-500 dark:text-stone-400 text-xs mt-6 font-ibm-mono">
          [!] BinariKode Identity &amp; Access Protection System
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

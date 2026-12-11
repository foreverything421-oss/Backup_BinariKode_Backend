import { useState, useRef, useEffect } from 'react';
import { Mail, CheckCircle, AlertCircle, RefreshCw, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { authService } from '@/auth/services/authService';
import { useAuth } from '@/auth/hooks/useAuth';
import StudentProfileCompletionModal from '@/student/components/StudentProfileCompletionModal';
import toast from 'react-hot-toast';

export default function OtpVerificationPanel({
  email,
  onBack,
  onSuccessRedirect = '/teacher',
}) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);
  const [isResending, setIsResending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [studentUser, setStudentUser] = useState(null);

  const inputRefs = useRef([]);
  const timerRef = useRef(null);

  // Auto-focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // 60-second cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      timerRef.current = setTimeout(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(timerRef.current);
  }, [resendCooldown]);

  const handleInputChange = (index, value) => {
    // Only accept numeric digits
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      return;
    }

    const digit = cleaned[cleaned.length - 1]; // Take the last digit
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setError('');

    // Advance to next input
    if (index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }

    // If all 6 digits are filled, auto-submit
    if (index === 5 || newOtp.every((d) => d !== '')) {
      const fullCode = newOtp.join('');
      if (fullCode.length === 6) {
        verifyCode(fullCode);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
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
      verifyCode(digits);
    } else {
      inputRefs.current[digits.length]?.focus();
    }
  };

  const verifyCode = async (codeToVerify) => {
    const fullCode = codeToVerify || otp.join('');
    if (fullCode.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await authService.verifyOtp({ email, otp: fullCode });
      const { user, token } = res.data?.data || {};

      if (token) {
        localStorage.setItem('token', token);
      }
      if (user?.collegeCode) {
        localStorage.setItem('collegeCode', user.collegeCode);
      }

      setIsVerified(true);
      toast.success('Email verified successfully! Welcome to BinariKode.');

      // If user is a student whose academic profile is not yet filled, trigger profile setup immediately!
      if (user?.role === 'student' && user.tenantKind !== 'micro_hub' && (!user.rollNumber || !user.passingYear || !user.section)) {
        setStudentUser(user);
        return;
      }

      const targetPath = user?.role === 'student' ? '/student' : user?.tenantKind === 'micro_hub' ? (user?.hubManagement ? '/teacher' : '/admin/micro-hub') : onSuccessRedirect;
      setTimeout(() => {
        window.location.href = targetPath;
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
      // Clear inputs for re-try
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return;

    setIsResending(true);
    setError('');
    try {
      const res = await authService.resendOtp(email);
      toast.success(res.data?.message || 'New verification code dispatched.');
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code.');
    } finally {
      setIsResending(false);
    }
  };

  if (studentUser) {
    return (
      <StudentProfileCompletionModal
        user={studentUser}
        onComplete={() => {
          window.location.href = '/student';
        }}
      />
    );
  }

  if (isVerified) {
    return (
      <div className="card max-w-md w-full text-center p-8 shadow-xl border border-stone-200 dark:border-stone-800 animate-slide-up">
        <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center mx-auto mb-4 animate-bounce">
          <CheckCircle size={34} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-2">
          Email Verified!
        </h2>
        <p className="text-stone-600 dark:text-stone-400 text-sm mb-4">
          Your account has been activated. Redirecting you to your dashboard...
        </p>
        <Loader2 size={24} className="animate-spin text-amber-600 mx-auto" />
      </div>
    );
  }

  return (
    <div className="card max-w-md w-full p-8 shadow-xl border border-stone-200 dark:border-stone-800 animate-slide-up">
      {/* Icon & Title */}
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3.5 shadow-sm">
          <KeyRound size={26} />
        </div>
        <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
          Verify Your Email
        </h2>
        <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-xs mx-auto leading-relaxed">
          We sent a 6-digit confirmation code to:
        </p>
        <p className="font-ibm-mono text-xs font-semibold text-stone-800 dark:text-stone-200 mt-0.5 bg-stone-100 dark:bg-stone-800 px-2.5 py-1 rounded inline-block">
          {email}
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2 animate-shake">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* 6-Digit Code Inputs */}
      <div className="flex justify-center items-center gap-2.5 mb-6" onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleInputChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            disabled={loading}
            className={`w-11 h-13 text-center text-xl font-bold font-ibm-mono rounded-lg border transition-all outline-none ${
              digit
                ? 'border-amber-500 bg-amber-500/5 text-amber-700 dark:text-amber-400 shadow-sm'
                : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
            }`}
          />
        ))}
      </div>

      {/* Manual Submit Button */}
      <button
        onClick={() => verifyCode()}
        disabled={loading || otp.some((d) => !d)}
        className="btn-primary w-full justify-center text-xs py-2.5 flex items-center gap-2 mb-4"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Verifying Code...</span>
          </>
        ) : (
          <span>Verify &amp; Activate Account</span>
        )}
      </button>

      {/* Resend & Back Controls */}
      <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 border-t border-stone-100 dark:border-stone-800 pt-4">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 hover:text-stone-700 dark:hover:text-stone-200 transition"
          >
            <ArrowLeft size={13} />
            <span>Edit Email</span>
          </button>
        ) : (
          <div></div>
        )}

        <button
          type="button"
          onClick={handleResend}
          disabled={resendCooldown > 0 || isResending}
          className={`flex items-center gap-1 font-semibold transition ${
            resendCooldown > 0
              ? 'text-stone-400 dark:text-stone-500 cursor-not-allowed'
              : 'text-amber-600 dark:text-amber-400 hover:text-amber-700'
          }`}
        >
          <RefreshCw size={12} className={isResending ? 'animate-spin' : ''} />
          <span>
            {isResending
              ? 'Sending...'
              : resendCooldown > 0
              ? `Resend code in ${resendCooldown}s`
              : 'Resend Code'}
          </span>
        </button>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { authService } from '@/auth/services/authService';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token found in the URL.');
      return;
    }

    const verify = async () => {
      try {
        const { data } = await authService.verifyEmail(token);
        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. The link may have expired.');
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 flex items-center justify-center p-4 font-ibm-sans transition-colors duration-150">
      <div className="w-full max-w-md animate-slide-up">
        <div className="flex flex-col items-center justify-center mb-8">
          <Link to="/" className="flex items-center gap-3.5 group">
            <LogoBadge size={44} className="group-hover:scale-105 transition-transform" />
            <div>
              <div className="flex items-center text-2xl tracking-tight leading-none">
                <span className="font-extrabold text-stone-900 dark:text-stone-100">Binari</span>
                <span className="font-bold text-amber-600 dark:text-amber-500">Kode</span>
              </div>
            </div>
          </Link>
        </div>

        <div className="card text-center shadow-sm p-8">
          {status === 'verifying' && (
            <>
              <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-center justify-center mx-auto mb-4">
                <Loader2 size={32} className="text-amber-700 dark:text-amber-400 animate-spin" />
              </div>
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-2">Verifying your email...</h2>
              <p className="text-stone-500 dark:text-stone-400 text-sm">Please wait a moment.</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-2">Email verified!</h2>
              <p className="text-stone-600 dark:text-stone-400 text-sm mb-6">{message}</p>
              <Link to="/login" className="btn-primary w-full justify-center">Continue to sign in</Link>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 flex items-center justify-center mx-auto mb-4">
                <XCircle size={32} className="text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-2">Verification failed</h2>
              <p className="text-stone-600 dark:text-stone-400 text-sm mb-6">{message}</p>
              <div className="flex flex-col gap-3">
                <Link to="/login" className="btn-secondary w-full justify-center">Back to sign in</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;

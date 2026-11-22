import { useNavigate } from 'react-router-dom';
import ScrollReveal from '../components/ScrollReveal';
import { useAuth } from '@/auth/hooks/useAuth';

export default function ClosingCTA() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashboardPath = user?.role === 'student' ? '/student' : (user?.role === 'teacher' || user?.role === 'hod') ? '/teacher' : '/admin';

  return (
    <section className="w-full py-20 border-t border-[#e0dbce] box-border">
      <div className="w-full px-5 box-border">
        <ScrollReveal
          direction="up"
          delay={50}
          duration={700}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 w-full border border-[#e0dbce] bg-white p-8 md:p-10 box-border"
        >
          <div className="flex-1">
            <span className="font-vt323 text-lg tracking-[2px] text-[#b45309] uppercase mb-2.5 block">GET STARTED</span>
            <h2 className="font-ibm-mono text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold text-[#1c1917] mb-3 leading-tight">Set up your class today.</h2>
            <p className="font-ibm-sans text-base text-[#5f5b55] leading-relaxed max-w-[65ch] m-0">
              BinariKode is a self-contained platform. Register, create a question, invite your students
              by email, and start tracking their progress within the same session.
            </p>
          </div>
          <div className="flex flex-row md:flex-col items-start md:items-end gap-2.5 shrink-0">
            {user ? (
              <button
                className="inline-block font-ibm-mono text-base font-medium tracking-wide px-7 py-3 bg-[#b45309] hover:bg-[#92400e] text-white border border-[#b45309] hover:border-[#92400e] cursor-pointer rounded-none transition-colors whitespace-nowrap"
                onClick={() => navigate(dashboardPath)}
              >
                Dashboard
              </button>
            ) : (
              <>
                <button
                  className="inline-block font-ibm-mono text-base font-medium tracking-wide px-7 py-3 bg-[#b45309] hover:bg-[#92400e] text-white border border-[#b45309] hover:border-[#92400e] cursor-pointer rounded-none transition-colors whitespace-nowrap"
                  onClick={() => navigate('/register')}
                >
                  Get Started
                </button>
                <button
                  className="inline-block font-ibm-mono text-base font-medium tracking-wide px-7 py-3 bg-white hover:text-black hover:border-[#1c1917] text-[#1c1917] border border-[#cac4b5] cursor-pointer rounded-none transition-colors whitespace-nowrap"
                  onClick={() => navigate('/login')}
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

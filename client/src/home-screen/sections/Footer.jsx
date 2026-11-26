import { useNavigate } from 'react-router-dom';
import ScrollReveal from '../components/ScrollReveal';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';

export default function Footer() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashboardPath = user?.role === 'student' ? '/student' : (user?.role === 'teacher' || user?.role === 'hod') ? '/teacher' : '/admin';

  return (
    <footer className="w-full py-6 border-t border-[#e0dbce] box-border">
      <ScrollReveal direction="none" delay={50} duration={500} className="w-full px-5 box-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap">
        <span className="font-ibm-mono text-[1.05rem] font-extrabold inline-flex items-center gap-2">
          <LogoBadge size={26} />
          <span>
            <span className="text-[#0c0a09] font-extrabold">Binari</span><span className="text-[#d97706] font-extrabold">Kode</span>
          </span>
        </span>
        <span className="font-ibm-sans text-[0.85rem] text-[#8c857b]">Built for college classrooms. &copy; 2024</span>
        <div className="flex gap-6">
          {user ? (
            <a
              href="#"
              className="font-ibm-sans text-[0.85rem] text-[#b45309] font-semibold hover:text-[#92400e] no-underline transition-colors"
              onClick={(e) => { e.preventDefault(); navigate(dashboardPath); }}
            >
              Dashboard
            </a>
          ) : (
            <>
              <a
                href="#"
                className="font-ibm-sans text-[0.85rem] text-[#8c857b] hover:text-[#5f5b55] no-underline transition-colors"
                onClick={(e) => { e.preventDefault(); navigate('/login'); }}
              >
                Log In
              </a>
              <a
                href="#"
                className="font-ibm-sans text-[0.85rem] text-[#8c857b] hover:text-[#5f5b55] no-underline transition-colors"
                onClick={(e) => { e.preventDefault(); navigate('/register'); }}
              >
                Register
              </a>
            </>
          )}
          <a
            href="#"
            className="font-ibm-sans text-[0.85rem] text-[#8c857b] hover:text-[#5f5b55] no-underline transition-colors"
            onClick={(e) => { e.preventDefault(); navigate('/terms'); }}
          >
            Terms
          </a>
          <a
            href="#"
            className="font-ibm-sans text-[0.85rem] text-[#8c857b] hover:text-[#5f5b55] no-underline transition-colors"
            onClick={(e) => { e.preventDefault(); navigate('/privacy'); }}
          >
            Privacy
          </a>
          <a
            href="mailto:contact@binarikode.com"
            className="font-ibm-sans text-[0.85rem] text-[#8c857b] hover:text-[#5f5b55] no-underline transition-colors"
          >
            Contact
          </a>
        </div>
      </ScrollReveal>
    </footer>
  );
}

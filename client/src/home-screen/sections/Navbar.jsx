import { useNavigate } from 'react-router-dom';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';

export default function Navbar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashboardPath = user?.role === 'student' ? '/student' : (user?.role === 'teacher' || user?.role === 'hod') ? '/teacher' : '/admin';

  const handleLogoClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-[#f6f4ee] border-b border-[#e0dbce]">
      <div className="w-full h-[54px] px-5 flex items-center justify-between box-border">
        <a href="#" className="font-ibm-mono text-[1.15rem] font-extrabold no-underline whitespace-nowrap shrink-0 inline-flex items-center gap-2.5" onClick={handleLogoClick}>
          <LogoBadge size={28} />
          <span>
            <span className="text-[#0c0a09] font-extrabold">Binari</span><span className="text-[#d97706] font-extrabold">Kode</span>
          </span>
        </a>
        <div className="hidden md:flex gap-8 ml-9 mr-auto">
          <a href="#how-it-works" className="font-ibm-sans text-[0.88rem] text-[#5f5b55] hover:text-[#b45309] no-underline whitespace-nowrap transition-colors">How it Works</a>
          <a href="#languages" className="font-ibm-sans text-[0.88rem] text-[#5f5b55] hover:text-[#b45309] no-underline whitespace-nowrap transition-colors">Languages</a>
          <a href="#proctoring" className="font-ibm-sans text-[0.88rem] text-[#5f5b55] hover:text-[#b45309] no-underline whitespace-nowrap transition-colors">Proctoring</a>
          <a href="#faq" className="font-ibm-sans text-[0.88rem] text-[#5f5b55] hover:text-[#b45309] no-underline whitespace-nowrap transition-colors">FAQ</a>
        </div>
        <div className="flex gap-3 items-center shrink-0">
          {user ? (
            <button
              className="inline-block font-ibm-mono text-xs font-semibold px-4 py-1.5 bg-[#b45309] hover:bg-[#92400e] text-white border border-[#b45309] hover:border-[#92400e] cursor-pointer rounded-none transition-colors whitespace-nowrap"
              onClick={() => navigate(dashboardPath)}
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                className="inline-block font-ibm-mono text-xs font-semibold px-4 py-1.5 bg-white text-[#1c1917] border border-[#cac4b5] hover:border-[#1c1917] hover:text-[#0c0a09] cursor-pointer rounded-none transition-colors whitespace-nowrap"
                onClick={() => navigate('/login')}
              >
                Log In
              </button>
              <button
                className="inline-block font-ibm-mono text-xs font-semibold px-4 py-1.5 bg-[#b45309] hover:bg-[#92400e] text-white border border-[#b45309] hover:border-[#92400e] cursor-pointer rounded-none transition-colors whitespace-nowrap"
                onClick={() => navigate('/register')}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

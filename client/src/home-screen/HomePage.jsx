import HomeScreen from './HomeScreen';
import LandingPage from './LandingPage';
import { ScrollProgressBar } from './components/ScrollReveal';

export default function HomePage() {
  return (
    <div className="w-full overflow-x-clip box-border bg-[#f6f4ee] text-[#1c1917] font-ibm-sans text-base leading-relaxed">
      <ScrollProgressBar />
      <HomeScreen />
      <LandingPage />
    </div>
  );
}

import ProductShowcase from './sections/ProductShowcase';
import HowItWorks from './sections/HowItWorks';
import AudienceSection from './sections/AudienceSection';
import ProctoredTests from './sections/ProctoredTests';
import LanguagesSection from './sections/LanguagesSection';
import SafetyPrivacy from './sections/SafetyPrivacy';
import FAQSection from './sections/FAQSection';
import ClosingCTA from './sections/ClosingCTA';
import Footer from './sections/Footer';

export default function LandingPage() {
  return (
    <div className="w-full">
      <main>
        <ProductShowcase />
        <HowItWorks />
        <AudienceSection />
        <ProctoredTests />
        <LanguagesSection />
        <SafetyPrivacy />
        <FAQSection />
        <ClosingCTA />
      </main>
      <Footer />
    </div>
  );
}

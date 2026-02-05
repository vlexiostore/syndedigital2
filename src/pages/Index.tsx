import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProductGrid from '@/components/ProductGrid';
import TrustSection from '@/components/TrustSection';
import Testimonials from '@/components/Testimonials';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import { usePageTracking } from '@/hooks/use-page-tracking';

const Index = () => {
  usePageTracking();

  return (
    <div className="min-h-screen bg-background relative">
      <FloatingParticles />
      <Header />
      <main className="relative z-10">
        <Hero />
        <div className="bg-grid-pattern">
          <ProductGrid limit={6} showSeeAll={true} />
          <TrustSection />
          <Testimonials />
        </div>
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
};

export default Index;

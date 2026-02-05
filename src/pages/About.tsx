import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import AnimatedSection from '@/components/AnimatedSection';
import { usePageTracking } from '@/hooks/use-page-tracking';
import { usePageContent } from '@/hooks/use-page-content';
import { 
  Shield, 
  Zap, 
  MessageCircle, 
  CheckCircle,
  Target,
  Heart,
  Users,
  Award
} from 'lucide-react';

const About = () => {
  usePageTracking();
  const { getContent, loading } = usePageContent('about');

  const whyChooseUs = [
    "Secure & verified subscriptions",
    "Instant delivery with clear communication",
    "Professional support before and after purchase",
    "Trusted by thousands of users",
    "No fake promises, no hidden tricks",
  ];

  const missionPoints = [
    { icon: Shield, text: "Make premium tools affordable" },
    { icon: Zap, text: "Deliver instant and verified access" },
    { icon: CheckCircle, text: "Maintain transparency in every order" },
    { icon: MessageCircle, text: "Provide reliable WhatsApp and email support" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid-pattern relative">
      <FloatingParticles />
      <Header />
      <main className="relative z-10 pt-24">
        {/* Hero Section */}
        <section className="py-16">
          <div className="container mx-auto px-4 text-center">
            <AnimatedSection>
              <p className="text-primary text-sm font-medium uppercase tracking-wider mb-2">
                About Us
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 font-montserrat text-foreground">
                {getContent('hero_title', 'About Syne Digitals')}
              </h1>
            </AnimatedSection>
          </div>
        </section>

        {/* Our Story Section */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <AnimatedSection>
              <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl p-8 md:p-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Heart className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground font-montserrat">
                    {getContent('story_title', 'Our Story')}
                  </h2>
                </div>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    <strong className="text-foreground">Syne Digitals</strong> {getContent('story_content', 'was created with one clear goal: to make premium digital tools accessible and affordable for everyone.')}
                  </p>
                  <p>
                    In today's fast-moving digital world, tools like AI, SEO, and creative software are no longer optional — they're essential. 
                    Unfortunately, their high prices stop many students, freelancers, and small businesses from growing.
                  </p>
                  <p className="text-primary font-medium">That's where we step in.</p>
                  <p>
                    We provide verified, secure access to premium AI, SEO, and creative subscriptions at a fraction of the original cost — 
                    without compromising reliability or support.
                  </p>
                  <p className="font-medium text-foreground">
                    Our focus is simple: real access, fair pricing, and long-term trust.
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* Our Mission Section */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <AnimatedSection>
              <div className="max-w-4xl mx-auto bg-primary rounded-2xl p-8 md:p-12 text-primary-foreground">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary-foreground/10 flex items-center justify-center">
                    <Target className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h2 className="text-2xl font-bold font-montserrat">
                    {getContent('mission_title', 'Our Mission')}
                  </h2>
                </div>
                <div className="space-y-6">
                  <p className="text-primary-foreground/90 leading-relaxed">
                    {getContent('mission_content', 'Our mission is to empower creators, freelancers, students, and agencies by giving them access to the tools they need to succeed — without overpaying.')}
                  </p>
                  <p className="font-medium">We aim to:</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {missionPoints.map((point, index) => (
                      <div key={index} className="flex items-center gap-3 bg-primary-foreground/10 rounded-xl p-4">
                        <point.icon className="h-5 w-5 text-primary-foreground shrink-0" />
                        <span className="text-sm">{point.text}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-lg font-semibold text-center pt-4">
                    We believe smart work deserves smart pricing.
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <AnimatedSection>
              <div className="max-w-4xl mx-auto bg-card border border-border rounded-2xl p-8 md:p-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground font-montserrat">Why Choose Us</h2>
                </div>
                <div className="space-y-4">
                  {whyChooseUs.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-border">
                  <p className="text-foreground font-medium text-center">
                    At Syne Digitals, trust is not a feature — it's the foundation.
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* Founder Section */}
        <section className="py-12 pb-20">
          <div className="container mx-auto px-4">
            <AnimatedSection>
              <div className="max-w-4xl mx-auto bg-secondary rounded-2xl p-8 md:p-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground font-montserrat">About the Founder</h2>
                </div>
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  {/* Founder Avatar */}
                  <div className="w-32 h-32 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-4xl font-bold font-montserrat shrink-0">
                    {getContent('founder_name', 'Faizan Khan').split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="space-y-4 text-center md:text-left">
                    <div>
                      <h3 className="text-xl font-bold text-foreground font-montserrat">
                        {getContent('founder_name', 'Faizan Khan')}
                      </h3>
                      <p className="text-primary font-medium">
                        {getContent('founder_title', 'Founder — Syne Digitals')}
                      </p>
                    </div>
                    <div className="space-y-3 text-muted-foreground leading-relaxed">
                      <p>
                        {getContent('founder_bio', 'Syne Digitals is founded by Faizan Khan, a passionate digital entrepreneur with a strong interest in web development, digital tools, and online business solutions.')}
                      </p>
                      <p>
                        With firsthand experience in freelancing, learning platforms, and digital subscriptions, 
                        he understands the real challenges people face when accessing premium tools. 
                        His vision is to build a transparent, customer-focused platform where users can rely on 
                        quality, honesty, and consistent support.
                      </p>
                      <p className="text-foreground font-medium">
                        This store is not just a business — it's a long-term brand built on trust, growth, and community value.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
};

export default About;
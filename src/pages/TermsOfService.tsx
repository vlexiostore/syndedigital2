import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { usePageContent } from "@/hooks/use-page-content";
import { FileText, Eye, Calendar, Globe, Settings, CreditCard, User, Shield, Copyright, AlertTriangle, RefreshCw, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const TermsOfService = () => {
  const { getContent, loading } = usePageContent('terms-of-service');

  const quickNavItems = [
    { 
      id: "use", 
      title: "Use of Services", 
      description: "Rules for using our platform",
      icon: Settings
    },
    { 
      id: "subscriptions", 
      title: "Subscriptions", 
      description: "Access and billing terms",
      icon: CreditCard
    },
    { 
      id: "account", 
      title: "Account Responsibility", 
      description: "Your security obligations",
      icon: User
    },
    { 
      id: "liability", 
      title: "Liability", 
      description: "Our legal limitations",
      icon: Shield
    },
  ];

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-24">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <AnimatedSection>
            <div className="text-center mb-12">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary flex items-center justify-center">
                <FileText className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 font-montserrat">
                {getContent('hero_title', 'Terms of Service')}
              </h1>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                {getContent('intro', 'Please read these terms carefully before using our services. By using Syne Digitals, you agree to these terms.')}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Badge variant="secondary" className="gap-2 px-4 py-2">
                  <Calendar className="h-4 w-4" />
                  Last Updated: December 30, 2024
                </Badge>
                <Badge variant="secondary" className="gap-2 px-4 py-2">
                  <Globe className="h-4 w-4" />
                  Version 1.0
                </Badge>
              </div>
            </div>
          </AnimatedSection>

          {/* Quick Navigation */}
          <AnimatedSection delay={100}>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8">
              <div className="flex items-center gap-2 mb-6">
                <Eye className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-xl font-bold text-foreground">Quick Navigation</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {quickNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="flex flex-col items-start p-4 bg-secondary/50 hover:bg-secondary border border-border rounded-xl text-left transition-all hover:border-primary/50"
                  >
                    <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {/* Introduction */}
          <AnimatedSection delay={150}>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8">
              <h2 className="text-xl font-bold text-foreground mb-4">Introduction</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Welcome to Syne Digitals ("we," "our," or "us"). These Terms of Service govern your use of our website and services. By accessing or using our platform, you agree to be bound by these terms.
                </p>
                <p>
                  If you do not agree with any part of these terms, please do not use our services.
                </p>
              </div>
            </div>
          </AnimatedSection>

          {/* Use of Services */}
          <AnimatedSection delay={200}>
            <div id="use" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <Settings className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">
                  1. {getContent('usage_title', 'Use of Services')}
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('usage_content', 'When using our services, you agree to:')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Use our tools and subscriptions only for lawful purposes.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Not misuse, share login credentials, or attempt unauthorized access.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Respect intellectual property rights and usage guidelines.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Subscriptions */}
          <AnimatedSection delay={250}>
            <div id="subscriptions" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">
                  2. {getContent('subscriptions_title', 'Subscriptions & Payment')}
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('subscriptions_content', 'Subscriptions grant access to our tools for the purchased period.')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Some subscriptions are marked refundable; others are non-refundable.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>For non-refundable items, we may provide replacements or support if issues occur.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Refund requests must be made within 7 days for eligible subscriptions.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Account Responsibility */}
          <AnimatedSection delay={300}>
            <div id="account" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <User className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">3. Account Responsibility</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Keep your account credentials secure and confidential.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>You are responsible for all activity under your account.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Notify us immediately of any unauthorized access or security breach.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Intellectual Property */}
          <AnimatedSection delay={350}>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Copyright className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">4. Intellectual Property</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>All tools, software, and content are owned by us or our partners.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>You may not copy, resell, or redistribute any content without permission.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Limitation of Liability */}
          <AnimatedSection delay={400}>
            <div id="liability" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">
                  5. {getContent('liability_title', 'Limitation of Liability')}
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('liability_content', 'Syne Digitals is not liable for any indirect, incidental, or consequential damages arising from your use of our services.')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>We strive for quality service but cannot guarantee uninterrupted access.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Our total liability is limited to the amount paid for the service.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Changes to Terms */}
          <AnimatedSection delay={450}>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <RefreshCw className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">6. Changes to Terms</h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>We may update these Terms of Service at any time.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Continued use after updates means you accept the new terms.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>We will notify users of significant changes via email or website notice.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Contact */}
          <AnimatedSection delay={500}>
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">Contact Us</h2>
              </div>
              <p className="text-muted-foreground mb-4">
                If you have any questions about these Terms of Service, please contact us:
              </p>
              <a 
                href="mailto:support@synedigitals.com" 
                className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              >
                <Mail className="h-4 w-4" />
                support@synedigitals.com
              </a>
            </div>
          </AnimatedSection>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TermsOfService;
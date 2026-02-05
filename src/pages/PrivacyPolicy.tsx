import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { usePageContent } from "@/hooks/use-page-content";
import { Shield, Eye, Calendar, Globe, FileText, Users, Lock, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PrivacyPolicy = () => {
  const { getContent, loading } = usePageContent('privacy-policy');

  const quickNavItems = [
    { 
      id: "information", 
      title: "Information We Collect", 
      description: "What data we gather and why",
      icon: FileText
    },
    { 
      id: "usage", 
      title: "How We Use Your Data", 
      description: "Purposes and legal basis",
      icon: Eye
    },
    { 
      id: "sharing", 
      title: "Data Sharing", 
      description: "When and with whom we share",
      icon: Users
    },
    { 
      id: "rights", 
      title: "Your Rights", 
      description: "Control over your data",
      icon: Lock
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
                <Shield className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 font-montserrat">
                {getContent('hero_title', 'Privacy Policy')}
              </h1>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                {getContent('intro', 'Your privacy is important to us. This policy explains how we collect, use, and protect your information.')}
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
                  Welcome to Syne Digitals ("we," "our," or "us"). We are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, use our services, or interact with us.
                </p>
                <p>
                  By using our services, you agree to the collection and use of information in accordance with this policy. If you do not agree with our policies and practices, please do not use our services.
                </p>
              </div>
            </div>
          </AnimatedSection>

          {/* Information We Collect */}
          <AnimatedSection delay={200}>
            <div id="information" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <h2 className="text-xl font-bold text-foreground mb-4">
                1. {getContent('data_collection_title', 'Information We Collect')}
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('data_collection_content', 'We collect information that you provide directly to us, including:')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Personal Information:</strong> Name, email, phone number, and payment details when you purchase subscriptions.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Usage Information:</strong> IP address, browser type, pages visited, and activity on our site.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Cookies:</strong> Small files to improve user experience and track analytics.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* How We Use Your Data */}
          <AnimatedSection delay={250}>
            <div id="usage" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <h2 className="text-xl font-bold text-foreground mb-4">
                2. {getContent('data_usage_title', 'How We Use Your Information')}
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('data_usage_content', 'We use the information we collect for various purposes:')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>To process subscriptions and payments securely.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>To communicate updates, renewals, offers, or service information.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>To improve our website, tools, and customer experience.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>To comply with legal obligations and prevent fraud.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Data Sharing */}
          <AnimatedSection delay={300}>
            <div id="sharing" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <h2 className="text-xl font-bold text-foreground mb-4">3. Data Sharing</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>We do not sell or rent your personal information. We may share information with:</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Payment Providers:</strong> To complete transactions securely.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Legal Authorities:</strong> If required by law or to protect our rights.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Security */}
          <AnimatedSection delay={350}>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8">
              <h2 className="text-xl font-bold text-foreground mb-4">4. Security</h2>
              <p className="text-muted-foreground">
                We use industry-standard security measures to protect your data, including encryption and secure servers. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </div>
          </AnimatedSection>

          {/* Your Rights */}
          <AnimatedSection delay={400}>
            <div id="rights" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <h2 className="text-xl font-bold text-foreground mb-4">5. Your Rights</h2>
              <div className="space-y-4 text-muted-foreground">
                <p>You have the right to:</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Access the personal data we hold about you.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Request correction of any inaccurate information.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span>Request deletion of your personal data.</span>
                  </li>
                </ul>
                <p>
                  To exercise these rights, contact us at{" "}
                  <a href={`mailto:${getContent('contact_email', 'support@synedigitals.com')}`} className="text-primary hover:underline">
                    {getContent('contact_email', 'support@synedigitals.com')}
                  </a>.
                </p>
              </div>
            </div>
          </AnimatedSection>

          {/* Contact */}
          <AnimatedSection delay={450}>
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">Contact Us</h2>
              </div>
              <p className="text-muted-foreground mb-4">
                If you have any questions about this Privacy Policy or our data practices, please contact us:
              </p>
              <a 
                href={`mailto:${getContent('contact_email', 'support@synedigitals.com')}`}
                className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              >
                <Mail className="h-4 w-4" />
                {getContent('contact_email', 'support@synedigitals.com')}
              </a>
            </div>
          </AnimatedSection>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
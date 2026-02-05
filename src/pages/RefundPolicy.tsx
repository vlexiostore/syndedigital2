import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AnimatedSection from "@/components/AnimatedSection";
import { usePageContent } from "@/hooks/use-page-content";
import { RotateCcw, Eye, Calendar, Globe, CheckCircle, XCircle, RefreshCw, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const RefundPolicy = () => {
  const { getContent, loading } = usePageContent('refund-policy');

  const quickNavItems = [
    { 
      id: "refundable", 
      title: "Refundable Subscriptions", 
      description: "When you can get a refund",
      icon: CheckCircle
    },
    { 
      id: "non-refundable", 
      title: "Non-Refundable Items", 
      description: "What cannot be refunded",
      icon: XCircle
    },
    { 
      id: "resolution", 
      title: "Resolution Process", 
      description: "How we handle requests",
      icon: RefreshCw
    },
    { 
      id: "contact", 
      title: "Contact Support", 
      description: "Get help with refunds",
      icon: Mail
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
                <RotateCcw className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 font-montserrat">
                {getContent('hero_title', 'Refund Policy')}
              </h1>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                {getContent('intro', 'We want you to be satisfied with your purchase. Learn about our refund process and eligibility.')}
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
                  At Syne Digitals, we strive to provide the best digital subscription services. We understand that sometimes things don't work out as expected, and we're here to help.
                </p>
                <p>
                  Please read our refund policy carefully to understand your options and the process for requesting a refund.
                </p>
              </div>
            </div>
          </AnimatedSection>

          {/* Refundable Subscriptions */}
          <AnimatedSection delay={200}>
            <div id="refundable" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="h-6 w-6 text-[hsl(var(--green))]" />
                <h2 className="text-xl font-bold text-foreground">
                  {getContent('eligibility_title', 'Refundable Subscriptions')}
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('eligibility_content', 'The following conditions apply to refundable subscriptions:')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-[hsl(var(--green))] mt-2 shrink-0" />
                    <span>Only subscriptions explicitly marked as refundable are eligible for a refund.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-[hsl(var(--green))] mt-2 shrink-0" />
                    <span>Refund requests must be made within <strong className="text-foreground">7 days</strong> of purchase.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-[hsl(var(--green))] mt-2 shrink-0" />
                    <span>
                      Contact us at{" "}
                      <a href="mailto:support@synedigitals.com" className="text-primary hover:underline">
                        support@synedigitals.com
                      </a>{" "}
                      with your subscription ID and reason.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-[hsl(var(--green))] mt-2 shrink-0" />
                    <span>Refunds are processed to the original payment method within 5-7 business days.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Non-Refundable Subscriptions */}
          <AnimatedSection delay={250}>
            <div id="non-refundable" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <XCircle className="h-6 w-6 text-destructive" />
                <h2 className="text-xl font-bold text-foreground">
                  {getContent('exclusions_title', 'Non-Refundable Subscriptions')}
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('exclusions_content', 'Some subscriptions are non-refundable due to their nature:')}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-destructive mt-2 shrink-0" />
                    <span>Subscriptions not marked as refundable are generally non-refundable.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-destructive mt-2 shrink-0" />
                    <span>Digital products that have been accessed or used cannot be refunded.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-destructive mt-2 shrink-0" />
                    <span>If you face issues with access or the tool, we will try our best to provide a replacement or assist you.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Resolution Process */}
          <AnimatedSection delay={300}>
            <div id="resolution" className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 md:p-8 mb-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <RefreshCw className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">
                  {getContent('process_title', 'Resolution Process')}
                </h2>
              </div>
              <div className="space-y-4 text-muted-foreground">
                <p>{getContent('process_content', "Here's how we handle refund and support requests:")}</p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Refundable subscriptions:</strong> Approved refunds will be processed to your original payment method.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Non-refundable subscriptions:</strong> We may provide replacement access, store credit, or technical support to fix issues.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                    <span><strong className="text-foreground">Response time:</strong> We aim to respond to all refund requests within 24-48 hours.</span>
                  </li>
                </ul>
              </div>
            </div>
          </AnimatedSection>

          {/* Contact */}
          <AnimatedSection delay={350}>
            <div id="contact" className="bg-primary/10 border border-primary/20 rounded-2xl p-6 md:p-8 scroll-mt-24">
              <div className="flex items-center gap-3 mb-4">
                <Mail className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-bold text-foreground">Contact Support</h2>
              </div>
              <p className="text-muted-foreground mb-4">
                Need help with a refund or have questions about your purchase? We're here to help!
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

export default RefundPolicy;
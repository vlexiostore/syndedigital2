import { useState } from 'react';
import { Mail, Phone, MessageCircle, Send, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AnimatedSection from '@/components/AnimatedSection';
import { useSiteSettings } from '@/hooks/use-site-settings';

const Contact = () => {
  const { settings } = useSiteSettings();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Open WhatsApp with the form data
    const whatsappNumber = settings?.whatsapp_number || '923147025402';
    const message = `*New Contact Form Submission*%0A%0A*Name:* ${formData.name}%0A*Email:* ${formData.email}%0A*Subject:* ${formData.subject}%0A*Message:* ${formData.message}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');

    toast.success('Message sent! We will get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
    setIsSubmitting(false);
  };

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Us',
      value: settings?.email || 'support@synedigitals.com',
      href: `mailto:${settings?.email || 'support@synedigitals.com'}`,
      description: 'We reply within 24 hours',
    },
    {
      icon: Phone,
      title: 'Call Us',
      value: settings?.phone || '+92 314 7025402',
      href: `tel:${settings?.phone || '+923147025402'}`,
      description: 'Mon-Sat, 10AM-8PM PKT',
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: settings?.whatsapp_number || '+92 314 7025402',
      href: `https://wa.me/${settings?.whatsapp_number || '923147025402'}`,
      description: 'Instant response available',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20 lg:pb-8">
        {/* Hero Section */}
        <section className="py-12 md:py-20">
          <div className="container mx-auto px-4">
            <AnimatedSection>
              <div className="text-center max-w-3xl mx-auto mb-12">
                <h1 className="text-3xl md:text-5xl font-bold mb-4">
                  Get in <span className="text-primary">Touch</span>
                </h1>
                <p className="text-muted-foreground text-lg">
                  Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
                </p>
              </div>
            </AnimatedSection>

            {/* Contact Info Cards */}
            <AnimatedSection delay={100}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {contactInfo.map((info, index) => (
                  <a
                    key={index}
                    href={info.href}
                    target={info.icon === MessageCircle ? '_blank' : undefined}
                    rel={info.icon === MessageCircle ? 'noopener noreferrer' : undefined}
                    className="group"
                  >
                    <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                      <CardContent className="p-6 text-center">
                        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                          <info.icon className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="font-semibold text-lg mb-1">{info.title}</h3>
                        <p className="text-primary font-medium mb-1">{info.value}</p>
                        <p className="text-sm text-muted-foreground">{info.description}</p>
                      </CardContent>
                    </Card>
                  </a>
                ))}
              </div>
            </AnimatedSection>

            {/* Contact Form & Additional Info */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 max-w-6xl mx-auto">
              {/* Contact Form */}
              <AnimatedSection delay={200} className="lg:col-span-3">
                <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                  <CardHeader>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Send className="h-6 w-6 text-primary" />
                      Send us a Message
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Your Name *</Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            className="bg-background/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                            className="bg-background/50"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                          id="subject"
                          name="subject"
                          placeholder="How can we help you?"
                          value={formData.subject}
                          onChange={handleInputChange}
                          required
                          className="bg-background/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                          id="message"
                          name="message"
                          placeholder="Tell us more about your inquiry..."
                          value={formData.message}
                          onChange={handleInputChange}
                          required
                          rows={5}
                          className="bg-background/50 resize-none"
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full" 
                        size="lg"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>Sending...</>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </AnimatedSection>

              {/* Additional Info */}
              <AnimatedSection delay={300} className="lg:col-span-2">
                <Card className="bg-card/50 backdrop-blur-sm border-border/50 h-full">
                  <CardHeader>
                    <CardTitle className="text-xl">Additional Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1">Our Location</h4>
                        <p className="text-sm text-muted-foreground">
                          {settings?.city || 'Lahore'}, {settings?.country || 'Pakistan'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium mb-1">Business Hours</h4>
                        <p className="text-sm text-muted-foreground">
                          {settings?.business_hours || 'Monday - Saturday: 10AM - 8PM PKT'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border/50">
                      <h4 className="font-medium mb-3">Quick Response</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        For fastest response, reach us on WhatsApp. We typically respond within minutes during business hours.
                      </p>
                      <Button 
                        variant="outline" 
                        className="w-full border-primary/50 hover:bg-primary/10"
                        asChild
                      >
                        <a 
                          href={`https://wa.me/${settings?.whatsapp_number || '923147025402'}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Chat on WhatsApp
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;

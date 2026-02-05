import { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AnimatedSection from './AnimatedSection';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
}

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      const { data, error } = await supabase
        .from('testimonials')
        .select('id, name, role, rating, text')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!error && data) {
        setTestimonials(data);
      }
      setLoading(false);
    };

    fetchTestimonials();
  }, []);

  const nextTestimonial = () => {
    if (testimonials.length === 0) return;
    setCurrentIndex((currentIndex + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    if (testimonials.length === 0) return;
    setCurrentIndex((currentIndex - 1 + testimonials.length) % testimonials.length);
  };

  const goToTestimonial = (index: number) => {
    setCurrentIndex(index);
  };

  if (loading) {
    return (
      <section id="testimonials" className="py-20 relative">
        <div className="container mx-auto px-4 relative z-[5]">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null;
  }

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section id="testimonials" className="py-10 sm:py-20 relative">
      {/* Bottom Gradient Blend to Footer */}
      <div className="absolute bottom-0 left-0 right-0 h-12 sm:h-16 bg-gradient-to-b from-transparent to-background pointer-events-none z-10" />
      
      <div className="container mx-auto px-3 sm:px-4 relative z-[5]">
        {/* Section Header */}
        <AnimatedSection>
          <div className="text-center mb-6 sm:mb-12">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-primary/10 border border-primary/20 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-6">
              <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-primary text-primary" />
              <span className="text-primary text-xs sm:text-sm font-medium">Customer Reviews</span>
            </div>
            <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2 sm:mb-4 font-montserrat">
              What Our Customers Say
            </h2>
            <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
              Real reviews from satisfied customers who trust Syne Digitals for their premium tool needs
            </p>
          </div>
        </AnimatedSection>

        {/* Carousel - Simple */}
        <div className="relative max-w-4xl mx-auto">
          {/* Navigation Arrows */}
          <Button
            variant="outline"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 sm:-translate-x-4 md:-translate-x-16 z-10 h-8 w-8 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl border-border bg-background/50 hover:bg-background hover:border-primary"
            onClick={prevTestimonial}
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 sm:translate-x-4 md:translate-x-16 z-10 h-8 w-8 sm:h-12 sm:w-12 rounded-lg sm:rounded-xl border-border bg-background/50 hover:bg-background hover:border-primary"
            onClick={nextTestimonial}
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>

          {/* Testimonial Card - No Animation */}
          <div className="bg-card border border-border rounded-xl sm:rounded-2xl p-4 sm:p-8 md:p-12 relative min-h-[240px] sm:min-h-[280px] md:min-h-[280px] flex flex-col mx-6 sm:mx-0">
            {/* Quote Mark */}
            <div className="absolute top-3 left-3 sm:top-6 sm:left-6 md:top-8 md:left-8">
              <span className="text-4xl sm:text-6xl md:text-7xl text-primary font-serif leading-none">"</span>
            </div>

            {/* Content */}
            <div className="pt-8 sm:pt-12 md:pt-16 text-center flex-1 flex flex-col justify-center">
              {/* Stars */}
              <div className="flex justify-center gap-0.5 sm:gap-1 mb-3 sm:mb-6">
                {Array.from({ length: currentTestimonial.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 sm:h-5 sm:w-5 fill-primary text-primary" />
                ))}
              </div>

              {/* Review Text */}
              <div className="h-[60px] sm:h-[80px] md:h-[60px] flex items-center justify-center mb-4 sm:mb-8">
                <p className="text-sm sm:text-lg md:text-xl text-muted-foreground italic leading-relaxed max-w-2xl mx-auto line-clamp-3">
                  "{currentTestimonial.text}"
                </p>
              </div>

              {/* Customer Info */}
              <div className="flex items-center justify-center gap-2 sm:gap-4">
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <span className="text-base sm:text-xl font-bold text-primary-foreground">
                    {currentTestimonial.name.charAt(0)}
                  </span>
                </div>

                <div className="text-left">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <p className="font-semibold text-foreground text-sm sm:text-base">{currentTestimonial.name}</p>
                    <div className="flex items-center gap-0.5 sm:gap-1 bg-[hsl(var(--green))]/20 text-[hsl(var(--green))] px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium">
                      <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      Verified
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground">{currentTestimonial.role}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Dot Indicators */}
          <div className="flex justify-center gap-1.5 sm:gap-2 mt-4 sm:mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => goToTestimonial(index)}
                className={cn(
                  "h-2 sm:h-3 rounded-full",
                  index === currentIndex
                    ? 'bg-primary w-4 sm:w-6'
                    : 'bg-muted-foreground/30 hover:bg-muted-foreground/50 w-2 sm:w-3'
                )}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

import { useState, useEffect } from 'react';
import { X, Sparkles, Gift, Bell, Megaphone, Zap, PartyPopper, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface PopupSettings {
  id: string;
  enabled: boolean;
  title: string;
  message: string;
  cta_text: string;
  cta_link: string;
  delay_seconds: number;
  template: string;
  bg_color: string | null;
  text_color: string | null;
  button_color: string | null;
  button_text_color: string | null;
  icon: string;
  show_confetti: boolean;
  animation: string;
  position: string;
  overlay_blur: boolean;
}

const POPUP_SHOWN_KEY = 'announcement_popup_shown';

// Template presets
const templateStyles: Record<string, {
  bg: string;
  text: string;
  button: string;
  buttonText: string;
  icon: string;
  gradient?: string;
}> = {
  default: {
    bg: 'bg-card',
    text: 'text-foreground',
    button: 'bg-primary hover:bg-primary/90',
    buttonText: 'text-primary-foreground',
    icon: 'sparkle',
  },
  sale: {
    bg: 'bg-gradient-to-br from-red-600 to-orange-500',
    text: 'text-white',
    button: 'bg-white hover:bg-white/90',
    buttonText: 'text-red-600',
    icon: 'gift',
    gradient: 'from-red-600 to-orange-500',
  },
  welcome: {
    bg: 'bg-gradient-to-br from-blue-600 to-purple-600',
    text: 'text-white',
    button: 'bg-white hover:bg-white/90',
    buttonText: 'text-blue-600',
    icon: 'sparkle',
    gradient: 'from-blue-600 to-purple-600',
  },
  announcement: {
    bg: 'bg-gradient-to-br from-emerald-600 to-teal-500',
    text: 'text-white',
    button: 'bg-white hover:bg-white/90',
    buttonText: 'text-emerald-600',
    icon: 'megaphone',
    gradient: 'from-emerald-600 to-teal-500',
  },
  minimal: {
    bg: 'bg-background border-2 border-border',
    text: 'text-foreground',
    button: 'bg-foreground hover:bg-foreground/90',
    buttonText: 'text-background',
    icon: 'bell',
  },
  festive: {
    bg: 'bg-gradient-to-br from-amber-500 via-pink-500 to-purple-600',
    text: 'text-white',
    button: 'bg-white hover:bg-white/90',
    buttonText: 'text-purple-600',
    icon: 'party',
    gradient: 'from-amber-500 via-pink-500 to-purple-600',
  },
  urgent: {
    bg: 'bg-gradient-to-br from-red-700 to-red-900',
    text: 'text-white',
    button: 'bg-yellow-400 hover:bg-yellow-300',
    buttonText: 'text-red-900',
    icon: 'alert',
    gradient: 'from-red-700 to-red-900',
  },
  custom: {
    bg: 'bg-card',
    text: 'text-foreground',
    button: 'bg-primary hover:bg-primary/90',
    buttonText: 'text-primary-foreground',
    icon: 'sparkle',
  },
};

const iconComponents: Record<string, React.ElementType> = {
  sparkle: Sparkles,
  gift: Gift,
  bell: Bell,
  megaphone: Megaphone,
  zap: Zap,
  party: PartyPopper,
  alert: AlertTriangle,
};

// Confetti component
const Confetti = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      {[...Array(50)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-full animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-10px',
            backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'][i % 8],
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${3 + Math.random() * 2}s`,
          }}
        />
      ))}
    </div>
  );
};

export const AnnouncementPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<PopupSettings | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const fetchPopupSettings = async () => {
      if (sessionStorage.getItem(POPUP_SHOWN_KEY)) {
        return;
      }

      const { data, error } = await supabase
        .from('popup_settings')
        .select('*')
        .single();

      if (error || !data || !data.enabled) {
        return;
      }

      setSettings(data);

      const timer = setTimeout(() => {
        setIsOpen(true);
        if (data.show_confetti) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }
        sessionStorage.setItem(POPUP_SHOWN_KEY, 'true');
      }, (data.delay_seconds || 3) * 1000);

      return () => clearTimeout(timer);
    };

    fetchPopupSettings();
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    setShowConfetti(false);
  };

  const handleCtaClick = () => {
    if (settings?.cta_link) {
      if (settings.cta_link.startsWith('http')) {
        window.open(settings.cta_link, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = settings.cta_link;
      }
    }
    handleClose();
  };

  if (!isOpen || !settings) {
    return null;
  }

  const template = templateStyles[settings.template] || templateStyles.default;
  const IconComponent = iconComponents[settings.icon] || Sparkles;

  // Animation classes
  const animationClasses: Record<string, string> = {
    zoom: 'animate-in zoom-in-95 duration-300',
    'slide-up': 'animate-in slide-in-from-bottom duration-300',
    'slide-down': 'animate-in slide-in-from-top duration-300',
    fade: 'animate-in fade-in duration-500',
    bounce: 'animate-in zoom-in-95 duration-300',
  };

  // Position classes
  const positionClasses: Record<string, string> = {
    center: 'items-center justify-center',
    top: 'items-start justify-center pt-20',
    bottom: 'items-end justify-center pb-20',
    'bottom-right': 'items-end justify-end p-6',
    'bottom-left': 'items-end justify-start p-6',
  };

  // Custom styles
  const customBg = settings.template === 'custom' && settings.bg_color 
    ? { backgroundColor: settings.bg_color } 
    : {};
  const customText = settings.template === 'custom' && settings.text_color 
    ? { color: settings.text_color } 
    : {};
  const customButton = settings.template === 'custom' && settings.button_color 
    ? { backgroundColor: settings.button_color } 
    : {};
  const customButtonText = settings.template === 'custom' && settings.button_text_color 
    ? { color: settings.button_text_color } 
    : {};

  return (
    <>
      {showConfetti && <Confetti />}
      
      <div 
        className={cn(
          "fixed inset-0 z-50 flex p-4",
          settings.overlay_blur ? "bg-background/80 backdrop-blur-sm" : "bg-background/60",
          positionClasses[settings.position] || positionClasses.center,
          "animate-in fade-in duration-300"
        )}
      >
        <div 
          className={cn(
            "relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden",
            settings.template !== 'custom' && template.bg,
            animationClasses[settings.animation] || animationClasses.zoom
          )}
          style={customBg}
        >
          {/* Decorative background elements for gradient templates */}
          {template.gradient && (
            <>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            </>
          )}

          {/* Close button */}
          <button
            onClick={handleClose}
            className={cn(
              "absolute top-4 right-4 p-1.5 rounded-full transition-colors z-10",
              template.gradient ? "hover:bg-white/20 text-white" : "hover:bg-muted text-muted-foreground"
            )}
            aria-label="Close popup"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Content */}
          <div className="relative p-6 pt-8 text-center">
            {/* Icon */}
            <div className={cn(
              "mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center",
              template.gradient ? "bg-white/20" : "bg-primary/10"
            )}>
              <IconComponent className={cn(
                "h-7 w-7",
                template.gradient ? "text-white" : "text-primary"
              )} />
            </div>

            <h2 
              className={cn(
                "text-2xl font-bold mb-3",
                settings.template !== 'custom' && template.text
              )}
              style={customText}
            >
              {settings.title}
            </h2>
            
            <p 
              className={cn(
                "mb-6 leading-relaxed opacity-90",
                settings.template !== 'custom' && template.text
              )}
              style={customText}
            >
              {settings.message}
            </p>

            <div className="flex flex-col gap-3">
              <Button
                onClick={handleCtaClick}
                className={cn(
                  "w-full font-semibold",
                  settings.template !== 'custom' && template.button,
                  settings.template !== 'custom' && template.buttonText
                )}
                style={{...customButton, ...customButtonText}}
                size="lg"
              >
                {settings.cta_text}
              </Button>
              
              <button
                onClick={handleClose}
                className={cn(
                  "text-sm transition-colors",
                  template.gradient ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

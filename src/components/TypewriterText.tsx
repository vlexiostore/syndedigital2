import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface TypewriterTextProps {
  text: string;
  speed?: number;
  delay?: number;
  showCursor?: boolean;
  className?: string;
}

const TypewriterText = ({
  text,
  speed = 50,
  delay = 0,
  showCursor = true,
  className,
}: TypewriterTextProps) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCursorBlink, setShowCursorBlink] = useState(true);

  useEffect(() => {
    setDisplayedText('');
    setIsTyping(false);
    
    const startDelay = setTimeout(() => {
      setIsTyping(true);
    }, delay);

    return () => clearTimeout(startDelay);
  }, [text, delay]);

  useEffect(() => {
    if (!isTyping) return;

    if (displayedText.length < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText(text.slice(0, displayedText.length + 1));
      }, speed);

      return () => clearTimeout(timer);
    } else {
      // Typing complete - optionally hide cursor after a delay
      if (!showCursor) {
        const hideCursor = setTimeout(() => {
          setShowCursorBlink(false);
        }, 1000);
        return () => clearTimeout(hideCursor);
      }
    }
  }, [displayedText, text, speed, isTyping, showCursor]);

  return (
    <span className={cn('inline', className)}>
      {displayedText}
      {showCursorBlink && (
        <span className="animate-blink ml-0.5 inline-block w-[2px] h-[1em] bg-current align-middle" />
      )}
    </span>
  );
};

export default TypewriterText;

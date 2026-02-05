import { useState, useEffect } from 'react';
import { usePageTransition } from '@/contexts/PageTransitionContext';

const PageTransition = () => {
  const { isTransitioning } = usePageTransition();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isTransitioning) {
      setProgress(0);
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return 90;
          return prev + Math.random() * 20 + 10;
        });
      }, 50);
      return () => clearInterval(timer);
    } else {
      setProgress(100);
      const resetTimer = setTimeout(() => setProgress(0), 300);
      return () => clearTimeout(resetTimer);
    }
  }, [isTransitioning]);

  if (!isTransitioning && progress === 0) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[200] h-1 bg-secondary/50">
      <div 
        className="h-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

export default PageTransition;

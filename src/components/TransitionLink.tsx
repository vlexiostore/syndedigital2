import { ReactNode, MouseEvent } from 'react';
import { usePageTransition } from '@/contexts/PageTransitionContext';

interface TransitionLinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

const TransitionLink = ({ to, children, className, onClick }: TransitionLinkProps) => {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Don't intercept external links or hash links on same page
    if (to.startsWith('http') || to.startsWith('mailto:') || to.startsWith('tel:')) {
      return;
    }
    
    e.preventDefault();
    onClick?.();
    navigateWithTransition(to);
  };

  return (
    <a href={to} onClick={handleClick} className={className}>
      {children}
    </a>
  );
};

export default TransitionLink;

import { ReactNode } from 'react';
import { usePageVisibility } from '@/hooks/use-page-visibility';
import NotFound from '@/pages/NotFound';

interface PageGuardProps {
  slug: string;
  children: ReactNode;
}

const PageGuard = ({ slug, children }: PageGuardProps) => {
  const { isPageEnabled, loading } = usePageVisibility();

  // Show loading state (you could also show children during loading)
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If page is disabled, show 404
  if (!isPageEnabled(slug)) {
    return <NotFound />;
  }

  return <>{children}</>;
};

export default PageGuard;

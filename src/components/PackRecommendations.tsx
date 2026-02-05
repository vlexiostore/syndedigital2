import { useDigitalPacks } from '@/hooks/use-digital-packs';
import DigitalPackCard from '@/components/DigitalPackCard';
import { Skeleton } from '@/components/ui/skeleton';

interface PackRecommendationsProps {
  currentPackId: string;
  categoryId: string | null;
}

const PackRecommendations = ({ currentPackId, categoryId }: PackRecommendationsProps) => {
  const { data: packs, isLoading } = useDigitalPacks();

  if (isLoading) {
    return (
      <section className="mb-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
          Related Packs
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card rounded-xl overflow-hidden border border-border">
              <Skeleton className="aspect-video" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!packs || packs.length <= 1) {
    return null;
  }

  // Filter out current pack and prioritize same category
  const otherPacks = packs.filter(p => p.id !== currentPackId);
  
  // Get packs from same category first
  const sameCategoryPacks = categoryId 
    ? otherPacks.filter(p => p.category_id === categoryId)
    : [];
  
  // Fill remaining slots with other packs
  const otherCategoryPacks = otherPacks.filter(p => p.category_id !== categoryId);
  
  // Combine and limit to 4
  const recommendedPacks = [...sameCategoryPacks, ...otherCategoryPacks].slice(0, 4);

  if (recommendedPacks.length === 0) {
    return null;
  }

  return (
    <section className="mb-16">
      <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
        Related Packs
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recommendedPacks.map((pack) => (
          <DigitalPackCard key={pack.id} pack={pack} />
        ))}
      </div>
    </section>
  );
};

export default PackRecommendations;

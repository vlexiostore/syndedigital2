import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, Info } from 'lucide-react';
import { useSiteSettings } from '@/hooks/use-site-settings';
import { useCurrency } from '@/contexts/CurrencyContext';
import TransitionLink from '@/components/TransitionLink';
import type { Course } from '@/hooks/use-courses';

interface CourseCardProps {
  course: Course;
}

const CourseCard = ({ course }: CourseCardProps) => {
  const { settings } = useSiteSettings();
  const { formatPrice } = useCurrency();

  return (
    <Card className="group relative overflow-hidden bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 rounded-xl sm:rounded-2xl">
      {/* Image Section */}
      <div className="relative aspect-video overflow-hidden bg-secondary">
        {course.image ? (
          <img
            src={course.image}
            alt={course.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <GraduationCap className="h-8 w-8 sm:h-12 sm:w-12 text-muted-foreground/50" />
          </div>
        )}
        
        {/* Price/Free Badge */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
          {course.is_free ? (
            <Badge className="bg-green-500 hover:bg-green-500 text-white font-bold px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs">
              FREE
            </Badge>
          ) : (
            <Badge className="bg-primary hover:bg-primary text-primary-foreground font-bold px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs">
              {formatPrice(course.price)}
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-3 sm:p-4 space-y-2 sm:space-y-3">
        {/* Category Badge */}
        {course.category && (
          <Badge variant="outline" className="text-[10px] sm:text-xs">
            {course.category.name}
          </Badge>
        )}

        {/* Title */}
        <h3 className="font-semibold text-sm sm:text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {course.name}
        </h3>

        {/* Description */}
        {course.description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
            {course.description}
          </p>
        )}

        {/* Buttons */}
        <div className="pt-1 sm:pt-2 space-y-2">
          {/* View Details Button */}
          <TransitionLink to={`/course/${course.id}`} className="block">
            <Button variant="default" className="w-full gap-1.5 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5">
              <Info className="h-3 w-3 sm:h-4 sm:w-4" />
              View Details
            </Button>
          </TransitionLink>
        </div>
      </CardContent>
    </Card>
  );
};

export default CourseCard;

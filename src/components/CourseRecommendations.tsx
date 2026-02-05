import { useCourses } from '@/hooks/use-courses';
import CourseCard from '@/components/CourseCard';
import { Skeleton } from '@/components/ui/skeleton';

interface CourseRecommendationsProps {
  currentCourseId: string;
  categoryId: string | null;
}

const CourseRecommendations = ({ currentCourseId, categoryId }: CourseRecommendationsProps) => {
  const { data: courses, isLoading } = useCourses();

  if (isLoading) {
    return (
      <section className="mb-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
          Related Courses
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

  if (!courses || courses.length <= 1) {
    return null;
  }

  // Filter out current course and prioritize same category
  const otherCourses = courses.filter(c => c.id !== currentCourseId);
  
  // Get courses from same category first
  const sameCategoryCourses = categoryId 
    ? otherCourses.filter(c => c.category_id === categoryId)
    : [];
  
  // Fill remaining slots with other courses
  const otherCategoryCourses = otherCourses.filter(c => c.category_id !== categoryId);
  
  // Combine and limit to 4
  const recommendedCourses = [...sameCategoryCourses, ...otherCategoryCourses].slice(0, 4);

  if (recommendedCourses.length === 0) {
    return null;
  }

  return (
    <section className="mb-16">
      <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
        Related Courses
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recommendedCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </section>
  );
};

export default CourseRecommendations;

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, GraduationCap, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import { useAllCourses, type Course } from '@/hooks/use-courses';
import { z } from 'zod';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const courseSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200, 'Name must be less than 200 characters'),
  description: z.string().trim().max(1000, 'Description must be less than 1000 characters').optional().nullable(),
  image: z.string().trim().url('Must be a valid URL').max(500, 'URL is too long').optional().nullable().or(z.literal('')),
  category_id: z.string().uuid().optional().nullable().or(z.literal('')),
  is_free: z.boolean(),
  price: z.number().min(0, 'Price must be positive').max(10000000, 'Price is too high'),
  claim_link: z.string().trim().url('Must be a valid URL').max(500, 'URL is too long').optional().nullable().or(z.literal('')),
  whatsapp_message: z.string().trim().max(500, 'Message must be less than 500 characters').optional().nullable(),
  status: z.enum(['active', 'inactive']),
});

interface CoursesManagerProps {
  onUpdate?: () => void;
}

const CoursesManager = ({ onUpdate }: CoursesManagerProps) => {
  const queryClient = useQueryClient();
  const { data: courses = [], isLoading } = useAllCourses();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [localCourses, setLocalCourses] = useState<Course[]>([]);

  // Keep local courses in sync with fetched data
  if (courses.length > 0 && localCourses.length === 0) {
    setLocalCourses(courses);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const currentCourses = localCourses.length > 0 ? localCourses : courses;
    const oldIndex = currentCourses.findIndex((c) => c.id === active.id);
    const newIndex = currentCourses.findIndex((c) => c.id === over.id);

    const reorderedCourses = arrayMove(currentCourses, oldIndex, newIndex);
    
    // Optimistic update
    setLocalCourses(reorderedCourses.map((c, i) => ({ ...c, sort_order: i })));

    // Update in database
    for (let i = 0; i < reorderedCourses.length; i++) {
      await supabase
        .from('courses')
        .update({ sort_order: i })
        .eq('id', reorderedCourses[i].id);
    }

    toast.success('Course order updated');
    queryClient.invalidateQueries({ queryKey: ['courses'] });
    onUpdate?.();
  };

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    category_id: '',
    is_free: false,
    price: 0,
    claim_link: '',
    whatsapp_message: '',
    status: 'active' as 'active' | 'inactive',
    sort_order: 0,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) throw error;
      return data;
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      image: '',
      category_id: '',
      is_free: false,
      price: 0,
      claim_link: '',
      whatsapp_message: '',
      status: 'active',
      sort_order: 0,
    });
    setEditingCourse(null);
    setErrors({});
  };

  const openEditDialog = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      description: course.description || '',
      image: course.image || '',
      category_id: course.category_id || '',
      is_free: course.is_free,
      price: course.price,
      claim_link: course.claim_link || '',
      whatsapp_message: course.whatsapp_message || '',
      status: course.status as 'active' | 'inactive',
      sort_order: course.sort_order,
    });
    setIsDialogOpen(true);
  };

  const validateForm = () => {
    try {
      courseSchema.parse({
        ...formData,
        image: formData.image || null,
        category_id: formData.category_id || null,
        claim_link: formData.claim_link || null,
      });
      setErrors({});
      return true;
    } catch (e) {
      if (e instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        e.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error('Please fix the validation errors');
      return;
    }

    const courseData = {
      name: formData.name,
      description: formData.description || null,
      image: formData.image || null,
      category_id: formData.category_id || null,
      is_free: formData.is_free,
      price: formData.is_free ? 0 : formData.price,
      claim_link: formData.is_free ? (formData.claim_link || null) : null,
      whatsapp_message: !formData.is_free ? (formData.whatsapp_message || null) : null,
      status: formData.status,
      sort_order: formData.sort_order,
    };

    try {
      if (editingCourse) {
        const { error } = await supabase
          .from('courses')
          .update(courseData)
          .eq('id', editingCourse.id);
        if (error) throw error;
        toast.success('Course updated successfully');
      } else {
        const { error } = await supabase
          .from('courses')
          .insert(courseData);
        if (error) throw error;
        toast.success('Course created successfully');
      }

      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['courses-all'] });
      setIsDialogOpen(false);
      resetForm();
      onUpdate?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save course');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
      
      toast.success('Course deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['courses-all'] });
      onUpdate?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete course');
    }
  };

  const toggleStatus = async (course: Course) => {
    const newStatus = course.status === 'active' ? 'inactive' : 'active';
    try {
      const { error } = await supabase
        .from('courses')
        .update({ status: newStatus })
        .eq('id', course.id);
      if (error) throw error;
      
      toast.success(`Course ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['courses-all'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Courses</h2>
          <p className="text-muted-foreground">Manage free and paid courses</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCourse ? 'Edit Course' : 'Add New Course'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Course name"
                  />
                  {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
                </div>

                <div className="col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Course description"
                    rows={3}
                  />
                  {errors.description && <p className="text-sm text-destructive mt-1">{errors.description}</p>}
                </div>

                <div className="col-span-2">
                  <Label>Image URL</Label>
                  <Input
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://..."
                  />
                  {errors.image && <p className="text-sm text-destructive mt-1">{errors.image}</p>}
                </div>

                <div>
                  <Label>Category</Label>
                  <Select
                    value={formData.category_id || "none"}
                    onValueChange={(value) => setFormData({ ...formData, category_id: value === "none" ? "" : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No category</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value as 'active' | 'inactive' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-2">
                  <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
                    <div>
                      <Label className="text-base">Free Course</Label>
                      <p className="text-sm text-muted-foreground">Toggle on for free courses with claim link</p>
                    </div>
                    <Switch
                      checked={formData.is_free}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_free: checked })}
                    />
                  </div>
                </div>

                {formData.is_free ? (
                  <div className="col-span-2">
                    <Label>Claim Link *</Label>
                    <Input
                      value={formData.claim_link}
                      onChange={(e) => setFormData({ ...formData, claim_link: e.target.value })}
                      placeholder="https://... (where users will be redirected)"
                    />
                    {errors.claim_link && <p className="text-sm text-destructive mt-1">{errors.claim_link}</p>}
                    <p className="text-xs text-muted-foreground mt-1">
                      Users will be redirected to this link when they click "Claim Free"
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <Label>Price (PKR) *</Label>
                      <Input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                        placeholder="0"
                        min={0}
                      />
                      {errors.price && <p className="text-sm text-destructive mt-1">{errors.price}</p>}
                    </div>

                    <div>
                      <Label>Sort Order</Label>
                      <Input
                        type="number"
                        value={formData.sort_order}
                        onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                        min={0}
                      />
                    </div>

                    <div className="col-span-2">
                      <Label>WhatsApp Message</Label>
                      <Textarea
                        value={formData.whatsapp_message}
                        onChange={(e) => setFormData({ ...formData, whatsapp_message: e.target.value })}
                        placeholder="Hi! I want to enroll in..."
                        rows={2}
                      />
                      {errors.whatsapp_message && <p className="text-sm text-destructive mt-1">{errors.whatsapp_message}</p>}
                      <p className="text-xs text-muted-foreground mt-1">
                        Leave empty for default message with course name and price
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit}>
                  {editingCourse ? 'Update' : 'Create'} Course
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Courses List */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-secondary rounded-lg animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No courses yet. Add your first course!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
            <GripVertical className="w-3 h-3" />
            Drag and drop to reorder courses. Top courses appear first on the website.
          </p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={(localCourses.length > 0 ? localCourses : courses).map(c => c.id)}
              strategy={verticalListSortingStrategy}
            >
              {(localCourses.length > 0 ? localCourses : courses).map((course, index) => (
                <SortableCourseItem
                  key={course.id}
                  course={course}
                  index={index}
                  onEdit={openEditDialog}
                  onDelete={handleDelete}
                  onToggleStatus={toggleStatus}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
};

// Sortable Course Item Component
interface SortableCourseItemProps {
  course: Course;
  index: number;
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (course: Course) => void;
}

const SortableCourseItem = ({ course, index, onEdit, onDelete, onToggleStatus }: SortableCourseItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: course.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50 transition-all ${
        isDragging ? 'shadow-lg border-primary z-50 opacity-90' : 'hover:border-border'
      } ${course.status === 'inactive' ? 'opacity-60' : ''}`}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded touch-none"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </button>

      {/* Position Badge */}
      <span className="text-xs font-medium text-muted-foreground w-6 text-center">
        #{index + 1}
      </span>

      {/* Course Icon */}
      <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
        <GraduationCap className="w-5 h-5 text-primary" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-medium truncate text-sm">{course.name}</h4>
          {course.category && (
            <Badge variant="outline" className="text-xs hidden sm:inline-flex">
              {course.category.name}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {course.is_free ? 'FREE' : `Rs. ${course.price}`}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Switch
          checked={course.status === 'active'}
          onCheckedChange={() => onToggleStatus(course)}
        />
      </div>

      <div className="flex gap-1 flex-shrink-0">
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit(course)}>
          <Pencil className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onDelete(course.id)}>
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
};

export default CoursesManager;

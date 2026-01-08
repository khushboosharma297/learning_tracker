import { useState, useMemo } from 'react';
import { Plus, BookOpen, Search } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { CourseCard } from '@/components/CourseCard';
import { CourseForm } from '@/components/CourseForm';
import { LoadingPage } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useCourses, useCreateCourse, useUpdateCourse, useDeleteCourse, type Course } from '@/hooks/useCourses';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { CourseFormData } from '@/lib/validations';

export default function Courses() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: courses, isLoading, error, refetch } = useCourses();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  // Fetch all modules for all courses to calculate progress
  const courseIds = courses?.map(c => c.id) || [];
  const { data: allModules } = useQuery({
    queryKey: ['all-modules', courseIds],
    queryFn: async () => {
      if (courseIds.length === 0) return [];
      const { data, error } = await supabase
        .from('modules')
        .select('course_id, progress')
        .in('course_id', courseIds);
      if (error) throw error;
      return data || [];
    },
    enabled: courseIds.length > 0,
  });

  const moduleStats = useMemo(() => {
    const stats: Record<string, { count: number; avgProgress: number }> = {};
    if (allModules) {
      courseIds.forEach(id => {
        const courseModules = allModules.filter(m => m.course_id === id);
        const totalProgress = courseModules.reduce((sum, m) => sum + m.progress, 0);
        stats[id] = {
          count: courseModules.length,
          avgProgress: courseModules.length > 0 ? Math.round(totalProgress / courseModules.length) : 0,
        };
      });
    }
    return stats;
  }, [allModules, courseIds]);

  const filteredCourses = useMemo(() => {
    if (!courses) return [];
    if (!searchQuery.trim()) return courses;
    const query = searchQuery.toLowerCase();
    return courses.filter(
      c => c.title.toLowerCase().includes(query) || c.description?.toLowerCase().includes(query)
    );
  }, [courses, searchQuery]);

  const handleCreate = () => {
    setEditingCourse(null);
    setFormOpen(true);
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setFormOpen(true);
  };

  const handleSubmit = async (data: CourseFormData) => {
    try {
      if (editingCourse) {
        await updateCourse.mutateAsync({ id: editingCourse.id, data });
        toast.success('Course updated');
      } else {
        await createCourse.mutateAsync(data);
        toast.success('Course created');
      }
      setFormOpen(false);
      setEditingCourse(null);
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCourse.mutateAsync(deleteId);
      toast.success('Course deleted');
    } catch (err) {
      toast.error('Failed to delete course');
    }
    setDeleteId(null);
  };

  if (isLoading) return <LoadingPage />;
  if (error) {
    return (
      <Layout>
        <ErrorState onRetry={refetch} />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Courses</h1>
          <p className="mt-1 text-muted-foreground">Manage your learning courses</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          New Course
        </Button>
      </div>

      {courses && courses.length > 0 && (
        <div className="mb-6">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      )}

      {!courses || courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-12 w-12" />}
          title="No courses yet"
          description="Create your first course to start organizing your learning."
          action={
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Course
            </Button>
          }
        />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={<Search className="h-12 w-12" />}
          title="No matches found"
          description="Try a different search term."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              moduleCount={moduleStats[course.id]?.count || 0}
              averageProgress={moduleStats[course.id]?.avgProgress || 0}
              onEdit={handleEdit}
              onDelete={setDeleteId}
            />
          ))}
        </div>
      )}

      <CourseForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
        initialData={editingCourse}
        isLoading={createCourse.isPending || updateCourse.isPending}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this course? All modules will be deleted as well. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}

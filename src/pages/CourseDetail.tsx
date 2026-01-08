import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, BookOpen, Clock, TrendingUp } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { ModuleItem } from '@/components/ModuleItem';
import { ModuleForm } from '@/components/ModuleForm';
import { ProgressBar } from '@/components/ProgressBar';
import { StatCard } from '@/components/StatCard';
import { LoadingPage } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useCourse } from '@/hooks/useCourses';
import { useModules, useCreateModule, useUpdateModule, useDeleteModule, type Module } from '@/hooks/useModules';
import { toast } from 'sonner';
import type { ModuleFormData } from '@/lib/validations';

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: course, isLoading: courseLoading, error: courseError } = useCourse(id!);
  const { data: modules, isLoading: modulesLoading, error: modulesError, refetch } = useModules(id!);
  
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const deleteModule = useDeleteModule();

  const isLoading = courseLoading || modulesLoading;
  const error = courseError || modulesError;

  if (isLoading) return <LoadingPage />;
  if (error || !course) {
    return (
      <Layout>
        <ErrorState 
          title="Course not found"
          message="The course you're looking for doesn't exist or you don't have access to it."
          onRetry={() => navigate('/courses')}
        />
      </Layout>
    );
  }

  const totalProgress = modules?.reduce((sum, m) => sum + m.progress, 0) || 0;
  const averageProgress = modules && modules.length > 0 ? Math.round(totalProgress / modules.length) : 0;
  const totalTimeSpent = modules?.reduce((sum, m) => sum + m.time_spent, 0) || 0;

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours} hours`;
  };

  const handleCreateModule = () => {
    setEditingModule(null);
    setFormOpen(true);
  };

  const handleEditModule = (module: Module) => {
    setEditingModule(module);
    setFormOpen(true);
  };

  const handleSubmitModule = async (data: ModuleFormData) => {
    try {
      if (editingModule) {
        await updateModule.mutateAsync({ 
          id: editingModule.id, 
          courseId: id!, 
          data 
        });
        toast.success('Module updated');
      } else {
        await createModule.mutateAsync({ courseId: id!, data });
        toast.success('Module created');
      }
      setFormOpen(false);
      setEditingModule(null);
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  const handleUpdateProgress = async (moduleId: string, data: { progress?: number; time_spent?: number }) => {
    try {
      await updateModule.mutateAsync({ 
        id: moduleId, 
        courseId: id!, 
        data 
      });
    } catch (err) {
      toast.error('Failed to update progress');
    }
  };

  const handleDeleteModule = async () => {
    if (!deleteId) return;
    try {
      await deleteModule.mutateAsync({ id: deleteId, courseId: id! });
      toast.success('Module deleted');
    } catch (err) {
      toast.error('Failed to delete module');
    }
    setDeleteId(null);
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <Link 
          to="/courses" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to courses
        </Link>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{course.title}</h1>
            {course.description && (
              <p className="mt-2 text-muted-foreground">{course.description}</p>
            )}
          </div>
          <Button onClick={handleCreateModule}>
            <Plus className="mr-2 h-4 w-4" />
            Add Module
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Modules"
          value={modules?.length || 0}
          icon={<BookOpen className="h-5 w-5" />}
        />
        <StatCard
          title="Progress"
          value={`${averageProgress}%`}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          title="Time Spent"
          value={formatTime(totalTimeSpent)}
          icon={<Clock className="h-5 w-5" />}
        />
      </div>

      {/* Progress bar */}
      {modules && modules.length > 0 && (
        <Card className="mb-8 animate-fade-in">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Course Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressBar value={averageProgress} size="lg" showLabel />
          </CardContent>
        </Card>
      )}

      {/* Modules list */}
      {!modules || modules.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-12 w-12" />}
          title="No modules yet"
          description="Add your first module to start tracking progress."
          action={
            <Button onClick={handleCreateModule}>
              <Plus className="mr-2 h-4 w-4" />
              Add Module
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Modules</h2>
          {modules.map((module) => (
            <ModuleItem
              key={module.id}
              module={module}
              onUpdate={handleUpdateProgress}
              onEdit={handleEditModule}
              onDelete={setDeleteId}
            />
          ))}
        </div>
      )}

      <ModuleForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmitModule}
        initialData={editingModule}
        isLoading={createModule.isPending || updateModule.isPending}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Module</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this module? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteModule} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}

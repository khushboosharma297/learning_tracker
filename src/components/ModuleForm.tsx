import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { moduleSchema, type ModuleFormData } from '@/lib/validations';
import type { Module } from '@/hooks/useModules';

interface ModuleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ModuleFormData) => void;
  initialData?: Module | null;
  isLoading?: boolean;
}

export function ModuleForm({ open, onOpenChange, onSubmit, initialData, isLoading }: ModuleFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModuleFormData>({
    resolver: zodResolver(moduleSchema),
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      progress: initialData?.progress || 0,
      time_spent: initialData?.time_spent || 0,
    },
  });

  const handleFormSubmit = (data: ModuleFormData) => {
    onSubmit(data);
    reset();
  };

  const handleClose = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Module' : 'Add Module'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="module-title">Title</Label>
            <Input
              id="module-title"
              {...register('title')}
              placeholder="e.g., Getting Started"
              className="mt-1.5"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="module-description">Description (optional)</Label>
            <Textarea
              id="module-description"
              {...register('description')}
              placeholder="Brief description of the module..."
              rows={3}
              className="mt-1.5"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleClose(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : initialData ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

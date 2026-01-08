import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ModuleFormData } from '@/lib/validations';

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  progress: number;
  time_spent: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export function useModules(courseId: string) {
  return useQuery({
    queryKey: ['modules', courseId],
    queryFn: async (): Promise<Module[]> => {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: true });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!courseId,
  });
}

export function useCreateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ courseId, data }: { courseId: string; data: ModuleFormData }) => {
      // Get the max sort_order for this course
      const { data: existing } = await supabase
        .from('modules')
        .select('sort_order')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: false })
        .limit(1);
      
      const nextOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0;

      const { data: module, error } = await supabase
        .from('modules')
        .insert({
          course_id: courseId,
          title: data.title,
          description: data.description || null,
          progress: data.progress || 0,
          time_spent: data.time_spent || 0,
          sort_order: nextOrder,
        })
        .select()
        .single();
      
      if (error) throw error;
      return module;
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({ queryKey: ['modules', courseId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, courseId, data }: { id: string; courseId: string; data: Partial<ModuleFormData> }) => {
      const { data: module, error } = await supabase
        .from('modules')
        .update({
          ...data,
          description: data.description || null,
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return module;
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({ queryKey: ['modules', courseId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, courseId }: { id: string; courseId: string }) => {
      const { error } = await supabase
        .from('modules')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({ queryKey: ['modules', courseId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

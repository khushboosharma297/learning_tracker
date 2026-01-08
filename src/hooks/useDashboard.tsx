import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface DashboardData {
  totalCourses: number;
  totalModules: number;
  overallProgress: number;
  totalTimeSpent: number;
  lastActiveCourse: {
    id: string;
    title: string;
    updated_at: string;
  } | null;
}

export function useDashboard() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['dashboard', user?.id],
    queryFn: async (): Promise<DashboardData> => {
      // Get all courses
      const { data: courses, error: coursesError } = await supabase
        .from('courses')
        .select('id, title, updated_at')
        .order('updated_at', { ascending: false });
      
      if (coursesError) throw coursesError;

      if (!courses || courses.length === 0) {
        return {
          totalCourses: 0,
          totalModules: 0,
          overallProgress: 0,
          totalTimeSpent: 0,
          lastActiveCourse: null,
        };
      }

      // Get all modules for these courses
      const courseIds = courses.map(c => c.id);
      const { data: modules, error: modulesError } = await supabase
        .from('modules')
        .select('progress, time_spent')
        .in('course_id', courseIds);
      
      if (modulesError) throw modulesError;

      const totalModules = modules?.length || 0;
      const totalProgress = modules?.reduce((sum, m) => sum + m.progress, 0) || 0;
      const overallProgress = totalModules > 0 ? Math.round(totalProgress / totalModules) : 0;
      const totalTimeSpent = modules?.reduce((sum, m) => sum + m.time_spent, 0) || 0;

      return {
        totalCourses: courses.length,
        totalModules,
        overallProgress,
        totalTimeSpent,
        lastActiveCourse: courses[0] || null,
      };
    },
    enabled: !!user,
  });
}

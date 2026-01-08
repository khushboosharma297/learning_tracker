import { Link } from 'react-router-dom';
import { MoreVertical, Pencil, Trash2, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ProgressBar } from '@/components/ProgressBar';
import type { Course } from '@/hooks/useCourses';
import { formatDistanceToNow } from 'date-fns';

interface CourseCardProps {
  course: Course;
  moduleCount: number;
  averageProgress: number;
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
}

export function CourseCard({ course, moduleCount, averageProgress, onEdit, onDelete }: CourseCardProps) {
  return (
    <Card className="group animate-slide-up transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <Link to={`/courses/${course.id}`}>
              <CardTitle className="line-clamp-1 text-lg hover:text-primary transition-colors">
                {course.title}
              </CardTitle>
            </Link>
            {course.description && (
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {course.description}
              </p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(course)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(course.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <BookOpen className="h-4 w-4" />
            <span>{moduleCount} module{moduleCount !== 1 ? 's' : ''}</span>
          </div>
          <span>•</span>
          <span>Updated {formatDistanceToNow(new Date(course.updated_at), { addSuffix: true })}</span>
        </div>
        <div className="mt-4">
          <ProgressBar value={averageProgress} size="sm" showLabel />
        </div>
      </CardContent>
    </Card>
  );
}

import { useState } from 'react';
import { MoreVertical, Pencil, Trash2, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ProgressBar } from '@/components/ProgressBar';
import type { Module } from '@/hooks/useModules';

interface ModuleItemProps {
  module: Module;
  onUpdate: (id: string, data: { progress?: number; time_spent?: number }) => void;
  onEdit: (module: Module) => void;
  onDelete: (id: string) => void;
}

export function ModuleItem({ module, onUpdate, onEdit, onDelete }: ModuleItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localProgress, setLocalProgress] = useState(module.progress);
  const [localTimeSpent, setLocalTimeSpent] = useState(module.time_spent);

  const handleProgressChange = (value: number[]) => {
    setLocalProgress(value[0]);
  };

  const handleProgressCommit = () => {
    if (localProgress !== module.progress) {
      onUpdate(module.id, { progress: localProgress });
    }
  };

  const handleTimeSpentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(0, parseInt(e.target.value) || 0);
    setLocalTimeSpent(value);
  };

  const handleTimeSpentBlur = () => {
    if (localTimeSpent !== module.time_spent) {
      onUpdate(module.id, { time_spent: localTimeSpent });
    }
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <Card className="animate-slide-up transition-shadow hover:shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div 
            className="flex-1 cursor-pointer" 
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <h4 className="font-medium text-foreground">{module.title}</h4>
            {module.description && (
              <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                {module.description}
              </p>
            )}
            <div className="mt-3 flex items-center gap-4">
              <div className="flex-1">
                <ProgressBar value={module.progress} size="sm" />
              </div>
              <span className="text-sm font-medium text-foreground min-w-[40px] text-right">
                {module.progress}%
              </span>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span>{formatTime(module.time_spent)}</span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 ml-2">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(module)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(module.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isExpanded && (
          <div className="mt-4 space-y-4 border-t pt-4 animate-fade-in">
            <div>
              <Label className="text-sm">Update Progress</Label>
              <div className="flex items-center gap-4 mt-2">
                <Slider
                  value={[localProgress]}
                  onValueChange={handleProgressChange}
                  onValueCommit={handleProgressCommit}
                  max={100}
                  step={5}
                  className="flex-1"
                />
                <span className="text-sm font-medium min-w-[40px] text-right">{localProgress}%</span>
              </div>
            </div>
            <div>
              <Label htmlFor={`time-${module.id}`} className="text-sm">Time Spent (minutes)</Label>
              <Input
                id={`time-${module.id}`}
                type="number"
                min="0"
                value={localTimeSpent}
                onChange={handleTimeSpentChange}
                onBlur={handleTimeSpentBlur}
                className="mt-2 w-32"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { Link } from 'react-router-dom';
import { BookOpen, Clock, TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { StatCard } from '@/components/StatCard';
import { ProgressBar } from '@/components/ProgressBar';
import { LoadingPage } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDashboard } from '@/hooks/useDashboard';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { data: dashboard, isLoading, error, refetch } = useDashboard();

  if (isLoading) return <LoadingPage />;
  if (error) {
    return (
      <Layout>
        <ErrorState onRetry={refetch} />
      </Layout>
    );
  }

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours} hours`;
  };

  if (!dashboard || dashboard.totalCourses === 0) {
    return (
      <Layout>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Track your learning progress</p>
        </div>
        <EmptyState
          icon={<BookOpen className="h-12 w-12" />}
          title="No courses yet"
          description="Create your first course to start tracking your learning journey."
          action={
            <Link to="/courses">
              <Button>
                <BookOpen className="mr-2 h-4 w-4" />
                Create Course
              </Button>
            </Link>
          }
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Track your learning progress</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Courses"
          value={dashboard.totalCourses}
          icon={<BookOpen className="h-5 w-5" />}
        />
        <StatCard
          title="Total Modules"
          value={dashboard.totalModules}
          icon={<Calendar className="h-5 w-5" />}
        />
        <StatCard
          title="Overall Progress"
          value={`${dashboard.overallProgress}%`}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          title="Time Invested"
          value={formatTime(dashboard.totalTimeSpent)}
          icon={<Clock className="h-5 w-5" />}
        />
      </div>

      {/* Progress Overview & Last Active */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle className="text-lg">Progress Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <ProgressBar value={dashboard.overallProgress} size="lg" showLabel />
              <p className="text-sm text-muted-foreground">
                {dashboard.overallProgress === 100
                  ? "Congratulations! You've completed all modules."
                  : dashboard.overallProgress > 50
                  ? "You're making great progress! Keep it up."
                  : "Keep learning! Every module counts."}
              </p>
            </div>
          </CardContent>
        </Card>

        {dashboard.lastActiveCourse && (
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle className="text-lg">Last Active Course</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">
                    {dashboard.lastActiveCourse.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Updated{' '}
                    {formatDistanceToNow(new Date(dashboard.lastActiveCourse.updated_at), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                <Link to={`/courses/${dashboard.lastActiveCourse.id}`}>
                  <Button variant="outline" size="sm">
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}

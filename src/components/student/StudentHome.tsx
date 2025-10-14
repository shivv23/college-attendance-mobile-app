import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { api, CourseSection } from '../../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';
import { SyncStatus } from '../SyncStatus';
import { QuickStartDialog } from '../QuickStartDialog';
import { Clock, LogOut, History, BarChart3, Settings } from 'lucide-react';

interface StudentHomeProps {
  onCheckIn: (section: CourseSection) => void;
  onViewHistory: () => void;
  onViewStats: () => void;
  onSettings: () => void;
}

export function StudentHome({ onCheckIn, onViewHistory, onViewStats, onSettings }: StudentHomeProps) {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState<CourseSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTutorial, setShowTutorial] = useState(() => {
    return !localStorage.getItem('attendco_student_tutorial_seen');
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await api.getCoursesToday();
      setCourses(data);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeStatus = (startTime: string, endTime: string) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (now < start) {
      const minutes = Math.floor((start.getTime() - now.getTime()) / 60000);
      return { label: `Starts in ${minutes}m`, variant: 'secondary' as const };
    } else if (now >= start && now <= end) {
      return { label: 'In Progress', variant: 'default' as const };
    } else {
      return { label: 'Ended', variant: 'outline' as const };
    }
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {showTutorial && <QuickStartDialog role="student" />}
      
      {/* Header */}
      <div className="border-b bg-white/80 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div>
            <h1>My Classes</h1>
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground">Welcome back, {user?.name}</p>
              <SyncStatus />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onViewStats}>
              <BarChart3 className="mr-2 size-4" />
              Stats
            </Button>
            <Button variant="outline" size="sm" onClick={onViewHistory}>
              <History className="mr-2 size-4" />
              History
            </Button>
            <Button variant="ghost" size="icon" size="sm" onClick={onSettings}>
              <Settings className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" size="sm" onClick={logout}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto p-4">
        <div className="mb-4">
          <h2>Today's Classes</h2>
          <p className="text-muted-foreground">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">No classes scheduled for today</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => {
              const status = getTimeStatus(course.startTime, course.endTime);
              const isActive = status.label === 'In Progress';
              
              return (
                <Card key={course.id} className={isActive ? 'border-primary' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{course.code}</CardTitle>
                        <CardDescription>{course.title}</CardDescription>
                      </div>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Clock className="size-4" />
                      <span>
                        {formatTime(course.startTime)} - {formatTime(course.endTime)}
                      </span>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => onCheckIn(course)}
                      disabled={!isActive}
                    >
                      {isActive ? 'Check In Now' : 'Check-In Unavailable'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

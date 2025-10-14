import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { analytics, CourseStats } from '../../lib/analytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Activity,
  TrendingUp,
  Download,
  LogOut,
  Settings,
  BarChart3,
  Clock,
  CheckCircle
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AdminDashboardProps {
  onSettings: () => void;
}

export function AdminDashboard({ onSettings }: AdminDashboardProps) {
  const { user, logout } = useAuth();
  const [systemStats, setSystemStats] = useState(analytics.getSystemStats());
  const [courseStats, setCourseStats] = useState<CourseStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const courses = analytics.getCourseStats();
      setCourseStats(courses);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    analytics.exportToCSV(courseStats, 'course_statistics');
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  const attendanceDistribution = [
    { name: 'Excellent (90-100%)', value: 720, color: '#10b981' },
    { name: 'Good (75-89%)', value: 380, color: '#3b82f6' },
    { name: 'Fair (60-74%)', value: 80, color: '#f59e0b' },
    { name: 'Poor (<60%)', value: 20, color: '#ef4444' }
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <div className="border-b bg-white/80 backdrop-blur dark:bg-slate-950/80">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div>
            <h1 className="flex items-center gap-2">
              <Activity className="size-8" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onSettings}>
              <Settings className="mr-2 size-4" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="mr-2 size-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4">
        {/* System Overview */}
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Users className="size-4" />
                Total Users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{systemStats.totalUsers.toLocaleString()}</div>
              <p className="text-muted-foreground text-xs">
                {systemStats.totalStudents} students, {systemStats.totalInstructors} instructors
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Activity className="size-4" />
                Active Sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{systemStats.activeSessions}</div>
              <Badge variant="outline" className="mt-1">
                Live Now
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <CheckCircle className="size-4" />
                Total Check-Ins
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{systemStats.totalCheckIns.toLocaleString()}</div>
              <p className="text-muted-foreground text-xs">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <TrendingUp className="size-4" />
                Avg Attendance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-green-600">{systemStats.avgAttendanceRate}%</div>
              <p className="text-muted-foreground text-xs">System-wide</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Course Statistics</CardTitle>
                    <CardDescription>Performance by course</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleExportData}>
                    <Download className="mr-2 size-4" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {courseStats.map((course) => (
                    <Card key={course.courseId}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="flex items-center gap-2">
                              <BookOpen className="size-5" />
                              {course.courseName}
                            </h4>
                            <div className="mt-2 grid gap-2 text-sm md:grid-cols-3">
                              <div>
                                <span className="text-muted-foreground">Sessions:</span>{' '}
                                <strong>{course.totalSessions}</strong>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Students:</span>{' '}
                                <strong>{course.totalStudents}</strong>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Avg Attendance:</span>{' '}
                                <strong className={
                                  course.avgAttendance >= 90 ? 'text-green-600' :
                                  course.avgAttendance >= 75 ? 'text-blue-600' : 'text-orange-600'
                                }>
                                  {course.avgAttendance}%
                                </strong>
                              </div>
                            </div>
                          </div>
                          <Badge 
                            variant={
                              course.avgAttendance >= 90 ? 'default' : 
                              course.avgAttendance >= 75 ? 'secondary' : 'destructive'
                            }
                          >
                            {course.avgAttendance >= 90 ? 'Excellent' : 
                             course.avgAttendance >= 75 ? 'Good' : 'Needs Attention'}
                          </Badge>
                        </div>
                        
                        {/* Mini trend chart */}
                        <div className="mt-4">
                          <ResponsiveContainer width="100%" height={60}>
                            <LineChart data={course.trend.map((value, index) => ({ 
                              week: `W${index + 1}`, 
                              value 
                            }))}>
                              <Line 
                                type="monotone" 
                                dataKey="value" 
                                stroke="#3b82f6" 
                                strokeWidth={2}
                                dot={false}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                          <p className="text-center text-muted-foreground text-xs">
                            7-week trend
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Attendance Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Attendance Distribution</CardTitle>
                  <CardDescription>Students by performance level</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={attendanceDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {attendanceDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {attendanceDistribution.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div 
                            className="size-3 rounded-full" 
                            style={{ backgroundColor: item.color }}
                          />
                          <span>{item.name}</span>
                        </div>
                        <strong>{item.value} students</strong>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Sessions Per Course */}
              <Card>
                <CardHeader>
                  <CardTitle>Sessions by Course</CardTitle>
                  <CardDescription>Total sessions conducted</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={courseStats}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="courseName" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="totalSessions" radius={[8, 8, 0, 0]}>
                        {courseStats.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="size-5" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950/20">
                    <p className="text-green-600 text-sm">Uptime</p>
                    <p className="text-2xl">{systemStats.systemUptime}</p>
                  </div>
                  <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950/20">
                    <p className="text-blue-600 text-sm">Total Sessions</p>
                    <p className="text-2xl">{systemStats.totalSessions}</p>
                  </div>
                  <div className="rounded-lg bg-purple-50 p-4 dark:bg-purple-950/20">
                    <p className="text-purple-600 text-sm">Active Now</p>
                    <p className="text-2xl">{systemStats.activeSessions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Generate Reports</CardTitle>
                <CardDescription>Export data for analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Button variant="outline" className="justify-start" onClick={handleExportData}>
                    <Download className="mr-2 size-4" />
                    Export Course Statistics
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Download className="mr-2 size-4" />
                    Export Student Data
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Download className="mr-2 size-4" />
                    Export Session Logs
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Download className="mr-2 size-4" />
                    Export System Report
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { action: 'Session started', course: 'CS 101', time: '2 min ago' },
                    { action: '95 students checked in', course: 'MATH 201', time: '15 min ago' },
                    { action: 'Session ended', course: 'PHYS 301', time: '45 min ago' },
                    { action: 'New instructor registered', course: 'System', time: '1 hour ago' }
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center justify-between border-b pb-2 last:border-0">
                      <div>
                        <p>{activity.action}</p>
                        <p className="text-muted-foreground text-sm">{activity.course}</p>
                      </div>
                      <Badge variant="outline">{activity.time}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { analytics, AttendanceStats } from '../../lib/analytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  BarChart3
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface StudentStatsProps {
  onBack: () => void;
}

export function StudentStats({ onBack }: StudentStatsProps) {
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [trends, setTrends] = useState<{ date: string; rate: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const statsData = analytics.calculateStudentStats();
      const trendsData = analytics.getAttendanceTrends(14); // Last 2 weeks
      setStats(statsData);
      setTrends(trendsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="size-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="size-4 text-red-600" />;
      default:
        return <Minus className="size-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse">Loading statistics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900 p-4">
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <div className="mb-6">
          <h1 className="flex items-center gap-2">
            <BarChart3 className="size-8" />
            My Statistics
          </h1>
          <p className="text-muted-foreground">Your attendance performance overview</p>
        </div>

        {/* Overview Cards */}
        <div className="mb-4 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Calendar className="size-4" />
                Total Classes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{stats.totalClasses}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <CheckCircle className="size-4 text-green-600" />
                Present
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-green-600">{stats.totalPresent}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <Clock className="size-4 text-orange-600" />
                Late
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-orange-600">{stats.totalLate}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2">
                <XCircle className="size-4 text-red-600" />
                Absent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-red-600">{stats.totalAbsent}</div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Rate */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Overall Attendance Rate</CardTitle>
            <CardDescription>Your attendance performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-4xl">{stats.attendanceRate}%</div>
              <div className="flex items-center gap-2">
                <Badge 
                  variant={stats.attendanceRate >= 90 ? 'default' : stats.attendanceRate >= 75 ? 'secondary' : 'destructive'}
                  className="text-lg px-3 py-1"
                >
                  {stats.attendanceRate >= 90 ? 'Excellent' : 
                   stats.attendanceRate >= 75 ? 'Good' : 'Needs Improvement'}
                </Badge>
                <div className={`flex items-center gap-1 ${getTrendColor(stats.recentTrend)}`}>
                  {getTrendIcon(stats.recentTrend)}
                  <span className="text-sm capitalize">{stats.recentTrend}</span>
                </div>
              </div>
            </div>
            <Progress value={stats.attendanceRate} className="h-3" />
            <div className="flex justify-between text-muted-foreground text-sm">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Trend */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Attendance Trend</CardTitle>
            <CardDescription>Last 14 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  domain={[0, 100]}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #ccc',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [`${value.toFixed(1)}%`, 'Attendance']}
                />
                <Line 
                  type="monotone" 
                  dataKey="rate" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Breakdown */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
            <CardDescription>Distribution of attendance statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[
                { name: 'Present', count: stats.totalPresent, fill: '#10b981' },
                { name: 'Late', count: stats.totalLate, fill: '#f59e0b' },
                { name: 'Absent', count: stats.totalAbsent, fill: '#ef4444' }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Insights */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.attendanceRate >= 90 && (
              <div className="flex items-start gap-3 rounded-lg bg-green-50 p-3 dark:bg-green-950/20">
                <CheckCircle className="size-5 shrink-0 text-green-600" />
                <div>
                  <p className="text-green-900 dark:text-green-100">
                    <strong>Outstanding!</strong> You have excellent attendance.
                  </p>
                </div>
              </div>
            )}
            
            {stats.recentTrend === 'up' && (
              <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-950/20">
                <TrendingUp className="size-5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-blue-900 dark:text-blue-100">
                    Your attendance has been improving lately. Keep it up!
                  </p>
                </div>
              </div>
            )}
            
            {stats.totalAbsent > 5 && (
              <div className="flex items-start gap-3 rounded-lg bg-orange-50 p-3 dark:bg-orange-950/20">
                <Clock className="size-5 shrink-0 text-orange-600" />
                <div>
                  <p className="text-orange-900 dark:text-orange-100">
                    You have {stats.totalAbsent} absences. Consider maintaining regular attendance.
                  </p>
                </div>
              </div>
            )}

            {stats.attendanceRate < 75 && (
              <div className="flex items-start gap-3 rounded-lg bg-red-50 p-3 dark:bg-red-950/20">
                <XCircle className="size-5 shrink-0 text-red-600" />
                <div>
                  <p className="text-red-900 dark:text-red-100">
                    <strong>Attention:</strong> Your attendance is below 75%. Please attend classes regularly.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { analytics, SessionAnalytics } from '../../lib/analytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  ArrowLeft, 
  Calendar,
  Users,
  Clock,
  Signal,
  Search,
  Download,
  TrendingUp
} from 'lucide-react';

interface SessionHistoryProps {
  onBack: () => void;
}

export function SessionHistory({ onBack }: SessionHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  
  // Mock session data
  const sessions: SessionAnalytics[] = [
    {
      sessionId: 'session_1',
      date: '2/15/2025',
      totalScans: 142,
      uniqueStudents: 89,
      avgRSSI: -68,
      peakTime: '9:15 AM',
      duration: 45,
      checkInRate: 93.7
    },
    {
      sessionId: 'session_2',
      date: '2/14/2025',
      totalScans: 138,
      uniqueStudents: 87,
      avgRSSI: -72,
      peakTime: '9:10 AM',
      duration: 42,
      checkInRate: 91.6
    },
    {
      sessionId: 'session_3',
      date: '2/13/2025',
      totalScans: 145,
      uniqueStudents: 90,
      avgRSSI: -65,
      peakTime: '9:20 AM',
      duration: 48,
      checkInRate: 94.7
    }
  ];

  const handleExport = () => {
    analytics.exportToCSV(sessions, 'session_history');
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.date.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-slate-950 dark:to-slate-900 p-4">
      <div className="container mx-auto max-w-6xl">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1>Session History</h1>
            <p className="text-muted-foreground">Review past attendance sessions</p>
          </div>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 size-4" />
            Export
          </Button>
        </div>

        {/* Filters */}
        <Card className="mb-4">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by date..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterCourse} onValueChange={setFilterCourse}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  <SelectItem value="cs101">CS 101</SelectItem>
                  <SelectItem value="math201">MATH 201</SelectItem>
                  <SelectItem value="phys301">PHYS 301</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <div className="mb-4 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{sessions.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Avg Students</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">
                {Math.round(sessions.reduce((sum, s) => sum + s.uniqueStudents, 0) / sessions.length)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Avg Check-in Rate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-green-600">
                {(sessions.reduce((sum, s) => sum + s.checkInRate, 0) / sessions.length).toFixed(1)}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Scans</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">
                {sessions.reduce((sum, s) => sum + s.totalScans, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {filteredSessions.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No sessions found
              </CardContent>
            </Card>
          ) : (
            filteredSessions.map((session) => (
              <Card key={session.sessionId} className="transition-shadow hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="mb-3 flex items-center gap-3">
                        <Calendar className="size-5 text-muted-foreground" />
                        <h3>{session.date}</h3>
                        <Badge variant={session.checkInRate >= 90 ? 'default' : 'secondary'}>
                          {session.checkInRate}% Check-in Rate
                        </Badge>
                      </div>
                      
                      <div className="grid gap-3 md:grid-cols-4">
                        <div className="flex items-center gap-2">
                          <Users className="size-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Students</p>
                            <p>{session.uniqueStudents}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Signal className="size-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Avg RSSI</p>
                            <p>{session.avgRSSI} dBm</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Clock className="size-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Duration</p>
                            <p>{session.duration} min</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <TrendingUp className="size-4 text-muted-foreground" />
                          <div>
                            <p className="text-muted-foreground text-xs">Peak Time</p>
                            <p>{session.peakTime}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

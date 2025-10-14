import { useState, useEffect } from 'react';
import { api, AttendanceRecord } from '../../lib/api';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';
import { ArrowLeft, Calendar, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface AttendanceHistoryProps {
  onBack: () => void;
}

export function AttendanceHistory({ onBack }: AttendanceHistoryProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await api.getAttendanceHistory();
      setRecords(data);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-green-600"><CheckCircle className="mr-1 size-3" />Present</Badge>;
      case 'late':
        return <Badge variant="secondary"><Clock className="mr-1 size-3" />Late</Badge>;
      case 'tentative':
        return <Badge variant="outline"><AlertCircle className="mr-1 size-3" />Tentative</Badge>;
      default:
        return <Badge variant="destructive">Absent</Badge>;
    }
  };

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-2xl">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Attendance History</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2 border-b pb-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            ) : records.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <Calendar className="mx-auto mb-2 size-12 opacity-50" />
                <p>No attendance records yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {records.map((record) => (
                  <div key={record.id} className="border-b pb-4 last:border-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4>{record.sectionCode}</h4>
                          {getStatusBadge(record.status)}
                        </div>
                        <p className="text-muted-foreground text-sm">{record.sectionTitle}</p>
                        <div className="mt-1 flex items-center gap-2 text-muted-foreground text-xs">
                          <Calendar className="size-3" />
                          <span>{record.sessionDate}</span>
                          {record.checkInTime && (
                            <>
                              <span>•</span>
                              <Clock className="size-3" />
                              <span>{formatTime(record.checkInTime)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

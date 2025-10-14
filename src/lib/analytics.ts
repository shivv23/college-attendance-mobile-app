/**
 * Analytics service for attendance data analysis
 */

import { storage, ScanEntry } from './storage';

export interface AttendanceStats {
  totalClasses: number;
  totalPresent: number;
  totalLate: number;
  totalAbsent: number;
  attendanceRate: number;
  recentTrend: 'up' | 'down' | 'stable';
}

export interface CourseStats {
  courseId: string;
  courseName: string;
  totalSessions: number;
  avgAttendance: number;
  totalStudents: number;
  trend: number[];
}

export interface SessionAnalytics {
  sessionId: string;
  date: string;
  totalScans: number;
  uniqueStudents: number;
  avgRSSI: number;
  peakTime: string;
  duration: number;
  checkInRate: number;
}

class AnalyticsService {
  /**
   * Calculate student attendance statistics
   */
  calculateStudentStats(): AttendanceStats {
    // Mock implementation - in real app, fetch from API
    const mockData = {
      totalClasses: 45,
      totalPresent: 38,
      totalLate: 4,
      totalAbsent: 3
    };

    const attendanceRate = (mockData.totalPresent / mockData.totalClasses) * 100;
    
    // Calculate trend (mock)
    const recentRate = 85; // Last 5 classes
    const overallRate = attendanceRate;
    const trend = recentRate > overallRate + 5 ? 'up' : 
                  recentRate < overallRate - 5 ? 'down' : 'stable';

    return {
      ...mockData,
      attendanceRate: Math.round(attendanceRate * 10) / 10,
      recentTrend: trend
    };
  }

  /**
   * Get course statistics for instructor
   */
  getCourseStats(): CourseStats[] {
    // Mock implementation
    return [
      {
        courseId: 'cs101',
        courseName: 'CS 101',
        totalSessions: 28,
        avgAttendance: 89.5,
        totalStudents: 95,
        trend: [85, 87, 90, 88, 92, 89, 91]
      },
      {
        courseId: 'math201',
        courseName: 'MATH 201',
        totalSessions: 26,
        avgAttendance: 92.3,
        totalStudents: 80,
        trend: [90, 91, 93, 92, 94, 91, 93]
      },
      {
        courseId: 'phys301',
        courseName: 'PHYS 301',
        totalSessions: 24,
        avgAttendance: 85.7,
        totalStudents: 65,
        trend: [82, 85, 84, 87, 86, 88, 85]
      }
    ];
  }

  /**
   * Analyze a specific session
   */
  analyzeSession(sessionId: string): SessionAnalytics {
    const entries = storage.getScanEntries(sessionId);
    
    if (entries.length === 0) {
      return {
        sessionId,
        date: new Date().toISOString(),
        totalScans: 0,
        uniqueStudents: 0,
        avgRSSI: 0,
        peakTime: 'N/A',
        duration: 0,
        checkInRate: 0
      };
    }

    const uniqueProofs = new Set(entries.map(e => e.proof));
    const totalRSSI = entries.reduce((sum, e) => sum + e.rssiMed, 0);
    const avgRSSI = Math.round(totalRSSI / entries.length);

    // Find peak check-in time (mock)
    const timestamps = entries.map(e => e.timestamp);
    const minTime = Math.min(...timestamps);
    const maxTime = Math.max(...timestamps);
    const duration = Math.round((maxTime - minTime) / 60000); // minutes

    return {
      sessionId,
      date: new Date(minTime).toLocaleDateString(),
      totalScans: entries.length,
      uniqueStudents: uniqueProofs.size,
      avgRSSI,
      peakTime: new Date(minTime + 600000).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      }),
      duration,
      checkInRate: entries.length > 0 ? 100 : 0
    };
  }

  /**
   * Get attendance trends over time
   */
  getAttendanceTrends(days: number = 30): { date: string; rate: number }[] {
    const trends = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Mock data with some variation
      const rate = 80 + Math.random() * 20;
      
      trends.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        rate: Math.round(rate * 10) / 10
      });
    }
    
    return trends;
  }

  /**
   * Get time distribution of check-ins
   */
  getCheckInTimeDistribution(): { time: string; count: number }[] {
    // Mock data showing when students typically check in
    return [
      { time: '0-5 min', count: 45 },
      { time: '5-10 min', count: 32 },
      { time: '10-15 min', count: 15 },
      { time: '15-20 min', count: 5 },
      { time: '20+ min', count: 3 }
    ];
  }

  /**
   * Export attendance data as CSV
   */
  exportToCSV(data: any[], filename: string): void {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${Date.now()}.csv`;
    link.click();
  }

  /**
   * Calculate admin-level statistics
   */
  getSystemStats() {
    return {
      totalUsers: 1245,
      totalInstructors: 45,
      totalStudents: 1200,
      activeSessions: 8,
      totalSessions: 342,
      avgAttendanceRate: 87.5,
      totalCheckIns: 28934,
      systemUptime: '99.8%'
    };
  }
}

export const analytics = new AnalyticsService();

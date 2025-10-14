/**
 * API Client with offline queue support
 * Mock implementation for demo
 */

import { storage, PendingCheckIn, ScanEntry } from './storage';

const API_BASE_URL = 'https://api.example.com';

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    role: 'student' | 'instructor' | 'admin';
    name: string;
    email: string;
  };
}

export interface CourseSection {
  id: string;
  code: string;
  title: string;
  startTime: string;
  endTime: string;
}

export interface Session {
  id: string;
  sectionId: string;
  sessionSecret: string;
  passcodeSeed: string;
  startTime: number;
  endTime: number;
  intervalSeconds: number;
  passcodeInterval: number;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  sectionCode: string;
  sectionTitle: string;
  status: 'present' | 'late' | 'tentative' | 'absent';
  checkInTime?: number;
  sessionDate: string;
}

class APIClient {
  private online = navigator.onLine;

  constructor() {
    // Monitor online status
    window.addEventListener('online', () => {
      this.online = true;
      this.processPendingQueue();
    });
    window.addEventListener('offline', () => {
      this.online = false;
    });
  }

  /**
   * Login
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    // Mock implementation
    await this.delay(500);

    // Demo users
    if (email.includes('admin')) {
      return {
        token: 'mock_admin_token_' + Date.now(),
        user: {
          id: 'admin_' + Math.random().toString(36).substr(2, 9),
          role: 'admin',
          name: 'Admin',
          email
        }
      };
    } else if (email.includes('student')) {
      return {
        token: 'mock_student_token_' + Date.now(),
        user: {
          id: 'student_' + Math.random().toString(36).substr(2, 9),
          role: 'student',
          name: email.split('@')[0],
          email
        }
      };
    } else if (email.includes('instructor') || email.includes('prof')) {
      return {
        token: 'mock_instructor_token_' + Date.now(),
        user: {
          id: 'instructor_' + Math.random().toString(36).substr(2, 9),
          role: 'instructor',
          name: email.split('@')[0],
          email
        }
      };
    }

    throw new Error('Invalid credentials');
  }

  /**
   * Bind device
   */
  async bindDevice(deviceId: string): Promise<void> {
    await this.delay(300);
    console.log('Device bound:', deviceId);
  }

  /**
   * Get today's courses (Student)
   */
  async getCoursesToday(): Promise<CourseSection[]> {
    await this.delay(400);

    // Mock data - today's classes
    const now = new Date();
    const sections: CourseSection[] = [
      {
        id: 'cs101_sec1',
        code: 'CS 101',
        title: 'Introduction to Computer Science',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0).toISOString(),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 30).toISOString()
      },
      {
        id: 'math201_sec2',
        code: 'MATH 201',
        title: 'Calculus II',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0).toISOString(),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 30).toISOString()
      },
      {
        id: 'phys301_sec1',
        code: 'PHYS 301',
        title: 'Quantum Mechanics',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0).toISOString(),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 30).toISOString()
      }
    ];

    return sections;
  }

  /**
   * Start session (Instructor)
   */
  async startSession(sectionId: string): Promise<Session> {
    await this.delay(300);

    const now = Date.now();
    return {
      id: 'session_' + Date.now(),
      sectionId,
      sessionSecret: this.generateSecret(),
      passcodeSeed: this.generateSecret(),
      startTime: now,
      endTime: now + 3600000, // 1 hour
      intervalSeconds: 10,
      passcodeInterval: 60
    };
  }

  /**
   * Upload instructor scan log
   */
  async uploadInstructorScans(sessionId: string, entries: ScanEntry[]): Promise<void> {
    if (!this.online) {
      console.log('Offline: Scans will be uploaded when online');
      return;
    }

    await this.delay(500);
    console.log('Uploaded scans for session:', sessionId, entries);
    
    // Mark as synced
    storage.markScanEntriesSynced(sessionId);
  }

  /**
   * Submit check-in (Student)
   */
  async submitCheckIn(checkIn: Omit<PendingCheckIn, 'localId' | 'status'>): Promise<void> {
    if (!this.online) {
      // Queue for later
      const localId = storage.addPendingCheckIn({
        ...checkIn,
        status: 'queued'
      });
      console.log('Offline: Check-in queued', localId);
      return;
    }

    await this.delay(600);
    console.log('Check-in submitted:', checkIn);
  }

  /**
   * Get attendance history (Student)
   */
  async getAttendanceHistory(): Promise<AttendanceRecord[]> {
    await this.delay(400);

    // Mock history
    const records: AttendanceRecord[] = [
      {
        id: 'rec1',
        sessionId: 'session_1',
        sectionCode: 'CS 101',
        sectionTitle: 'Introduction to Computer Science',
        status: 'present',
        checkInTime: Date.now() - 86400000,
        sessionDate: new Date(Date.now() - 86400000).toLocaleDateString()
      },
      {
        id: 'rec2',
        sessionId: 'session_2',
        sectionCode: 'MATH 201',
        sectionTitle: 'Calculus II',
        status: 'present',
        checkInTime: Date.now() - 172800000,
        sessionDate: new Date(Date.now() - 172800000).toLocaleDateString()
      },
      {
        id: 'rec3',
        sessionId: 'session_3',
        sectionCode: 'PHYS 301',
        sectionTitle: 'Quantum Mechanics',
        status: 'late',
        checkInTime: Date.now() - 259200000,
        sessionDate: new Date(Date.now() - 259200000).toLocaleDateString()
      }
    ];

    return records;
  }

  /**
   * Close session (Instructor)
   */
  async closeSession(sessionId: string): Promise<{ present: number; late: number; tentative: number }> {
    await this.delay(400);

    // Mock summary
    return {
      present: Math.floor(Math.random() * 100) + 20,
      late: Math.floor(Math.random() * 10),
      tentative: Math.floor(Math.random() * 5)
    };
  }

  /**
   * Process pending queue when back online
   */
  private async processPendingQueue(): Promise<void> {
    const pending = storage.getPendingCheckIns();
    const queued = pending.filter(c => c.status === 'queued');

    for (const checkIn of queued) {
      try {
        storage.updatePendingCheckIn(checkIn.localId, { status: 'sent' });
        
        await this.submitCheckIn({
          sessionId: checkIn.sessionId,
          eid: checkIn.eid,
          eidRssi: checkIn.eidRssi,
          proof: checkIn.proof,
          salt: checkIn.salt,
          passcode: checkIn.passcode,
          timestamp: checkIn.timestamp,
          deviceId: checkIn.deviceId
        });

        storage.updatePendingCheckIn(checkIn.localId, { status: 'confirmed' });
        
        // Remove after confirmation
        setTimeout(() => {
          storage.removePendingCheckIn(checkIn.localId);
        }, 5000);
      } catch (error) {
        storage.updatePendingCheckIn(checkIn.localId, {
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  }

  private generateSecret(): string {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  get isOnline(): boolean {
    return this.online;
  }
}

export const api = new APIClient();

/**
 * Offline-first storage service using localStorage
 */

export interface DeviceBinding {
  deviceId: string;
  deviceSecret: string;
  createdAt: number;
}

export interface PendingCheckIn {
  localId: string;
  sessionId: string;
  eid: string;
  eidRssi: number;
  proof: string;
  salt: string;
  passcode: string;
  timestamp: number;
  deviceId: string;
  status: 'queued' | 'sent' | 'confirmed' | 'failed';
  error?: string;
}

export interface ScanEntry {
  localId: string;
  sessionId: string;
  proof: string;
  timestamp: number;
  rssiMin: number;
  rssiMed: number;
  rssiMax: number;
  synced: boolean;
}

export interface User {
  id: string;
  role: 'student' | 'instructor' | 'admin';
  name: string;
  email: string;
}

class StorageService {
  private readonly PREFIX = 'attendco_';

  // Auth & Device
  getUser(): User | null {
    const data = localStorage.getItem(this.PREFIX + 'user');
    return data ? JSON.parse(data) : null;
  }

  setUser(user: User | null): void {
    if (user) {
      localStorage.setItem(this.PREFIX + 'user', JSON.stringify(user));
    } else {
      localStorage.removeItem(this.PREFIX + 'user');
    }
  }

  getAuthToken(): string | null {
    return localStorage.getItem(this.PREFIX + 'token');
  }

  setAuthToken(token: string | null): void {
    if (token) {
      localStorage.setItem(this.PREFIX + 'token', token);
    } else {
      localStorage.removeItem(this.PREFIX + 'token');
    }
  }

  getDeviceBinding(): DeviceBinding | null {
    const data = localStorage.getItem(this.PREFIX + 'device_binding');
    return data ? JSON.parse(data) : null;
  }

  setDeviceBinding(binding: DeviceBinding): void {
    localStorage.setItem(this.PREFIX + 'device_binding', JSON.stringify(binding));
  }

  // Pending Check-ins (Student)
  getPendingCheckIns(): PendingCheckIn[] {
    const data = localStorage.getItem(this.PREFIX + 'pending_checkins');
    return data ? JSON.parse(data) : [];
  }

  addPendingCheckIn(checkIn: Omit<PendingCheckIn, 'localId'>): string {
    const checkIns = this.getPendingCheckIns();
    const localId = crypto.randomUUID();
    const newCheckIn: PendingCheckIn = { ...checkIn, localId };
    checkIns.push(newCheckIn);
    localStorage.setItem(this.PREFIX + 'pending_checkins', JSON.stringify(checkIns));
    return localId;
  }

  updatePendingCheckIn(localId: string, updates: Partial<PendingCheckIn>): void {
    const checkIns = this.getPendingCheckIns();
    const index = checkIns.findIndex(c => c.localId === localId);
    if (index !== -1) {
      checkIns[index] = { ...checkIns[index], ...updates };
      localStorage.setItem(this.PREFIX + 'pending_checkins', JSON.stringify(checkIns));
    }
  }

  removePendingCheckIn(localId: string): void {
    const checkIns = this.getPendingCheckIns().filter(c => c.localId !== localId);
    localStorage.setItem(this.PREFIX + 'pending_checkins', JSON.stringify(checkIns));
  }

  // Scan Entries (Instructor)
  getScanEntries(sessionId?: string): ScanEntry[] {
    const data = localStorage.getItem(this.PREFIX + 'scan_entries');
    const entries: ScanEntry[] = data ? JSON.parse(data) : [];
    return sessionId ? entries.filter(e => e.sessionId === sessionId) : entries;
  }

  addScanEntry(entry: Omit<ScanEntry, 'localId'>): string {
    const entries = this.getScanEntries();
    const localId = crypto.randomUUID();
    const newEntry: ScanEntry = { ...entry, localId };
    entries.push(newEntry);
    localStorage.setItem(this.PREFIX + 'scan_entries', JSON.stringify(entries));
    return localId;
  }

  updateScanEntry(localId: string, updates: Partial<ScanEntry>): void {
    const entries = this.getScanEntries();
    const index = entries.findIndex(e => e.localId === localId);
    if (index !== -1) {
      entries[index] = { ...entries[index], ...updates };
      localStorage.setItem(this.PREFIX + 'scan_entries', JSON.stringify(entries));
    }
  }

  markScanEntriesSynced(sessionId: string): void {
    const entries = this.getScanEntries();
    const updated = entries.map(e => 
      e.sessionId === sessionId ? { ...e, synced: true } : e
    );
    localStorage.setItem(this.PREFIX + 'scan_entries', JSON.stringify(updated));
  }

  // Clear all data
  clear(): void {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  }
}

export const storage = new StorageService();

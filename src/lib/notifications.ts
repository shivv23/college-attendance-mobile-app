/**
 * Notification service
 */

import { toast } from 'sonner@2.0.3';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

class NotificationService {
  private readonly STORAGE_KEY = 'attendco_notifications';
  private readonly MAX_NOTIFICATIONS = 50;

  /**
   * Show a toast notification
   */
  show(title: string, message?: string, type: NotificationType = 'info'): void {
    const enabled = localStorage.getItem('attendco_notifications') !== 'false';
    
    if (!enabled) return;

    // Vibrate if enabled
    const vibrationEnabled = localStorage.getItem('attendco_vibration') !== 'false';
    if (vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate(100);
    }

    // Show toast
    switch (type) {
      case 'success':
        toast.success(title, { description: message });
        break;
      case 'error':
        toast.error(title, { description: message });
        break;
      case 'warning':
        toast.warning(title, { description: message });
        break;
      default:
        toast.info(title, { description: message });
    }

    // Store notification
    this.addNotification({ title, message: message || '', type });
  }

  /**
   * Add notification to history
   */
  private addNotification(data: { title: string; message: string; type: NotificationType }): void {
    const notifications = this.getNotifications();
    
    const notification: Notification = {
      id: crypto.randomUUID(),
      ...data,
      timestamp: Date.now(),
      read: false
    };

    notifications.unshift(notification);

    // Keep only recent notifications
    const trimmed = notifications.slice(0, this.MAX_NOTIFICATIONS);
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmed));
  }

  /**
   * Get all notifications
   */
  getNotifications(): Notification[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  /**
   * Mark notification as read
   */
  markAsRead(id: string): void {
    const notifications = this.getNotifications();
    const updated = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
  }

  /**
   * Mark all as read
   */
  markAllAsRead(): void {
    const notifications = this.getNotifications();
    const updated = notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
  }

  /**
   * Get unread count
   */
  getUnreadCount(): number {
    return this.getNotifications().filter(n => !n.read).length;
  }

  /**
   * Clear all notifications
   */
  clear(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Notify check-in success
   */
  notifyCheckInSuccess(): void {
    this.show('Check-In Successful', 'Your attendance has been recorded', 'success');
  }

  /**
   * Notify check-in queued
   */
  notifyCheckInQueued(): void {
    this.show('Check-In Queued', 'Will sync when back online', 'info');
  }

  /**
   * Notify session started
   */
  notifySessionStarted(courseName: string): void {
    this.show('Session Started', `${courseName} attendance is now open`, 'info');
  }

  /**
   * Notify session ended
   */
  notifySessionEnded(courseName: string, count: number): void {
    this.show('Session Ended', `${count} students checked in for ${courseName}`, 'success');
  }

  /**
   * Notify low attendance
   */
  notifyLowAttendance(): void {
    this.show('Attendance Warning', 'Your attendance is below 75%', 'warning');
  }

  /**
   * Notify sync complete
   */
  notifySyncComplete(count: number): void {
    if (count > 0) {
      this.show('Sync Complete', `${count} check-in${count > 1 ? 's' : ''} synced`, 'success');
    }
  }
}

export const notifications = new NotificationService();

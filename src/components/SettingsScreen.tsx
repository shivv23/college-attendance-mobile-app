import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { themeManager, Theme } from '../lib/theme';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  ArrowLeft, 
  Moon, 
  Sun, 
  Monitor,
  Bell,
  Vibrate,
  Smartphone,
  Shield,
  Database,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface SettingsScreenProps {
  onBack: () => void;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { user, deviceBinding, logout } = useAuth();
  const [theme, setTheme] = useState<Theme>('system');
  const [notifications, setNotifications] = useState(true);
  const [vibration, setVibration] = useState(true);
  const [autoSync, setAutoSync] = useState(true);

  useEffect(() => {
    setTheme(themeManager.getTheme());
    const stored = localStorage.getItem('attendco_notifications');
    if (stored !== null) setNotifications(stored === 'true');
    const vibr = localStorage.getItem('attendco_vibration');
    if (vibr !== null) setVibration(vibr === 'true');
    const sync = localStorage.getItem('attendco_auto_sync');
    if (sync !== null) setAutoSync(sync === 'true');
  }, []);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    themeManager.setTheme(newTheme);
    toast.success(`Theme changed to ${newTheme}`);
  };

  const handleNotificationToggle = (enabled: boolean) => {
    setNotifications(enabled);
    localStorage.setItem('attendco_notifications', String(enabled));
    toast.success(enabled ? 'Notifications enabled' : 'Notifications disabled');
  };

  const handleVibrationToggle = (enabled: boolean) => {
    setVibration(enabled);
    localStorage.setItem('attendco_vibration', String(enabled));
  };

  const handleAutoSyncToggle = (enabled: boolean) => {
    setAutoSync(enabled);
    localStorage.setItem('attendco_auto_sync', String(enabled));
  };

  const handleClearCache = () => {
    const confirmed = window.confirm('Clear all cached data? This will not affect your account.');
    if (confirmed) {
      localStorage.removeItem('attendco_pending_checkins');
      localStorage.removeItem('attendco_scan_entries');
      toast.success('Cache cleared successfully');
    }
  };

  const handleLogout = () => {
    const confirmed = window.confirm('Are you sure you want to logout?');
    if (confirmed) {
      logout();
    }
  };

  const themeIcons = {
    light: Sun,
    dark: Moon,
    system: Monitor
  };

  const ThemeIcon = themeIcons[theme];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
      <div className="container mx-auto max-w-2xl">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <div className="mb-6">
          <h1>Settings</h1>
          <p className="text-muted-foreground">Manage your preferences and account</p>
        </div>

        {/* Profile Info */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Name</Label>
                <p className="text-muted-foreground text-sm">{user?.name}</p>
              </div>
              <Badge variant="outline">{user?.role}</Badge>
            </div>
            <Separator />
            <div>
              <Label>Email</Label>
              <p className="text-muted-foreground text-sm">{user?.email}</p>
            </div>
            <Separator />
            <div>
              <Label>User ID</Label>
              <p className="font-mono text-muted-foreground text-xs">{user?.id}</p>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ThemeIcon className="size-5" />
              Appearance
            </CardTitle>
            <CardDescription>Customize the app's appearance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Theme</Label>
              <Select value={theme} onValueChange={(value) => handleThemeChange(value as Theme)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center gap-2">
                      <Sun className="size-4" />
                      Light
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center gap-2">
                      <Moon className="size-4" />
                      Dark
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center gap-2">
                      <Monitor className="size-4" />
                      System
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">
                {theme === 'system' ? 'Matches your device settings' : `${theme} mode enabled`}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="size-5" />
              Notifications
            </CardTitle>
            <CardDescription>Manage notification preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Push Notifications</Label>
                <p className="text-muted-foreground text-sm">
                  Receive alerts for check-ins and sessions
                </p>
              </div>
              <Switch checked={notifications} onCheckedChange={handleNotificationToggle} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Vibrate className="size-4 text-muted-foreground" />
                <div className="space-y-0.5">
                  <Label>Vibration</Label>
                  <p className="text-muted-foreground text-sm">Haptic feedback</p>
                </div>
              </div>
              <Switch checked={vibration} onCheckedChange={handleVibrationToggle} />
            </div>
          </CardContent>
        </Card>

        {/* Device & Sync */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="size-5" />
              Device & Sync
            </CardTitle>
            <CardDescription>Manage device and sync settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Device ID</Label>
              <p className="font-mono text-muted-foreground text-xs break-all">
                {deviceBinding?.deviceId || 'Not bound'}
              </p>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-sync</Label>
                <p className="text-muted-foreground text-sm">
                  Automatically sync when online
                </p>
              </div>
              <Switch checked={autoSync} onCheckedChange={handleAutoSyncToggle} />
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="size-5" />
              Security
            </CardTitle>
            <CardDescription>Device security information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Device Secret</Label>
              <p className="text-muted-foreground text-sm">
                Your device has a unique 32-byte secret for generating proofs
              </p>
              <div className="mt-2 rounded bg-muted p-2 font-mono text-xs">
                {deviceBinding?.deviceSecret.substring(0, 16)}...
              </div>
            </div>
            <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950/20">
              <p className="text-sm">
                <strong>Note:</strong> Your device secret never leaves this device and is used to
                cryptographically sign attendance proofs.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="size-5" />
              Data Management
            </CardTitle>
            <CardDescription>Manage local data and cache</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" onClick={handleClearCache} className="w-full">
              <Trash2 className="mr-2 size-4" />
              Clear Cache
            </Button>
            <p className="text-muted-foreground text-xs">
              Clears pending check-ins and scan entries. Does not affect your account.
            </p>
          </CardContent>
        </Card>

        {/* Logout */}
        <Card className="mb-4 border-destructive">
          <CardContent className="pt-6">
            <Button variant="destructive" onClick={handleLogout} className="w-full">
              Logout
            </Button>
          </CardContent>
        </Card>

        {/* App Info */}
        <div className="text-center text-muted-foreground text-sm">
          <p>AttendCo v1.0.0</p>
          <p className="text-xs">© 2025 - Secure BLE Attendance System</p>
        </div>
      </div>
    </div>
  );
}

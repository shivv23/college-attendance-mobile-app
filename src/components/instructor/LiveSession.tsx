import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CourseSection, Session, api } from '../../lib/api';
import { bleSimulator } from '../../lib/ble-simulator';
import { generateEID, generatePasscode } from '../../lib/crypto';
import { storage } from '../../lib/storage';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { 
  ArrowLeft, 
  Bluetooth, 
  Users, 
  Signal, 
  Upload, 
  CheckCircle,
  Loader2
} from 'lucide-react';

interface LiveSessionProps {
  section: CourseSection;
  onBack: () => void;
}

interface StudentScan {
  proof: string;
  firstSeen: number;
  lastSeen: number;
  rssiMin: number;
  rssiMax: number;
  rssiSum: number;
  count: number;
}

export function LiveSession({ section, onBack }: LiveSessionProps) {
  const { deviceBinding } = useAuth();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentEID, setCurrentEID] = useState('');
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [passcodeCountdown, setPasscodeCountdown] = useState(60);
  const [isAdvertising, setIsAdvertising] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [syncing, setSyncing] = useState(false);
  
  const [studentScans, setStudentScans] = useState<Map<string, StudentScan>>(new Map());
  const [recentRSSI, setRecentRSSI] = useState<number[]>([]);
  
  const eidIntervalRef = useRef<number>();
  const passcodeIntervalRef = useRef<number>();

  useEffect(() => {
    initSession();

    return () => {
      stopAll();
    };
  }, []);

  const initSession = async () => {
    try {
      const sessionData = await api.startSession(section.id);
      setSession(sessionData);
      
      // Generate initial EID and passcode
      await updateEID(sessionData);
      await updatePasscode(sessionData);
      
      // Start auto-rotation
      startEIDRotation(sessionData);
      startPasscodeRotation(sessionData);
      
      // Auto-start advertising and scanning
      startAdvertising();
      startScanning();
    } catch (error) {
      console.error('Failed to start session:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateEID = async (sessionData: Session) => {
    const eid = await generateEID(sessionData.sessionSecret, sessionData.intervalSeconds);
    setCurrentEID(eid);
    
    if (isAdvertising && deviceBinding) {
      bleSimulator.updateAdvertisement({ eid });
    }
  };

  const updatePasscode = async (sessionData: Session) => {
    const code = await generatePasscode(sessionData.passcodeSeed, sessionData.passcodeInterval);
    setCurrentPasscode(code);
  };

  const startEIDRotation = (sessionData: Session) => {
    eidIntervalRef.current = window.setInterval(() => {
      updateEID(sessionData);
    }, sessionData.intervalSeconds * 1000);
  };

  const startPasscodeRotation = (sessionData: Session) => {
    // Update countdown every second
    const countdownInterval = setInterval(() => {
      const now = Math.floor(Date.now() / 1000);
      const elapsed = now % sessionData.passcodeInterval;
      setPasscodeCountdown(sessionData.passcodeInterval - elapsed);
    }, 1000);

    // Rotate passcode
    passcodeIntervalRef.current = window.setInterval(() => {
      updatePasscode(sessionData);
    }, sessionData.passcodeInterval * 1000);

    return () => clearInterval(countdownInterval);
  };

  const startAdvertising = () => {
    if (!deviceBinding || !session) return;
    
    bleSimulator.startAdvertising('instructor', { eid: currentEID }, deviceBinding.deviceId);
    setIsAdvertising(true);
  };

  const stopAdvertising = () => {
    bleSimulator.stopAdvertising();
    setIsAdvertising(false);
  };

  const startScanning = () => {
    bleSimulator.startScanning((result) => {
      if (result.advertisement.type === 'student' && result.advertisement.proof) {
        handleStudentScan(result.advertisement.proof, result.rssi, result.advertisement.timestamp);
      }
    }, { type: 'student' });
    
    setIsScanning(true);
  };

  const stopScanning = () => {
    bleSimulator.stopScanning();
    setIsScanning(false);
  };

  const handleStudentScan = (proof: string, rssi: number, timestamp: number) => {
    setStudentScans(prev => {
      const updated = new Map(prev);
      const existing = updated.get(proof);
      
      if (existing) {
        updated.set(proof, {
          proof,
          firstSeen: existing.firstSeen,
          lastSeen: timestamp,
          rssiMin: Math.min(existing.rssiMin, rssi),
          rssiMax: Math.max(existing.rssiMax, rssi),
          rssiSum: existing.rssiSum + rssi,
          count: existing.count + 1
        });
      } else {
        updated.set(proof, {
          proof,
          firstSeen: timestamp,
          lastSeen: timestamp,
          rssiMin: rssi,
          rssiMax: rssi,
          rssiSum: rssi,
          count: 1
        });
        
        // Save to storage
        if (session) {
          storage.addScanEntry({
            sessionId: session.id,
            proof,
            timestamp,
            rssiMin: rssi,
            rssiMed: rssi,
            rssiMax: rssi,
            synced: false
          });
        }
      }
      
      return updated;
    });

    // Track recent RSSI for signal strength display
    setRecentRSSI(prev => [...prev.slice(-20), rssi]);

    // Auto-sync if enabled
    if (autoSync && session) {
      syncScans();
    }
  };

  const syncScans = async () => {
    if (!session || syncing) return;
    
    setSyncing(true);
    try {
      const entries = storage.getScanEntries(session.id).filter(e => !e.synced);
      
      if (entries.length > 0) {
        await api.uploadInstructorScans(session.id, entries);
      }
    } catch (error) {
      console.error('Failed to sync scans:', error);
    } finally {
      setSyncing(false);
    }
  };

  const stopAll = () => {
    stopAdvertising();
    stopScanning();
    if (eidIntervalRef.current) clearInterval(eidIntervalRef.current);
    if (passcodeIntervalRef.current) clearInterval(passcodeIntervalRef.current);
  };

  const handleEndSession = async () => {
    stopAll();
    
    if (session) {
      // Final sync
      await syncScans();
      
      try {
        const summary = await api.closeSession(session.id);
        console.log('Session closed:', summary);
      } catch (error) {
        console.error('Failed to close session:', error);
      }
    }
    
    onBack();
  };

  const getStrongestRecentRSSI = () => {
    if (recentRSSI.length === 0) return -100;
    return Math.max(...recentRSSI);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" onClick={handleEndSession} className="mb-4">
          <ArrowLeft className="mr-2 size-4" />
          End Session
        </Button>

        {/* Session Info */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>{section.code} - {section.title}</CardTitle>
            <p className="text-muted-foreground text-sm">
              Session started at {new Date().toLocaleTimeString()}
            </p>
          </CardHeader>
        </Card>

        {/* EID Display */}
        <Card className="mb-4 border-2 border-primary">
          <CardContent className="p-6">
            <div className="text-center">
              <Label className="text-muted-foreground text-sm">Current EID</Label>
              <div className="my-2 rounded-lg bg-primary p-4 font-mono text-4xl text-primary-foreground tracking-widest">
                {currentEID}
              </div>
              <p className="text-muted-foreground text-xs">
                Rotating every {session?.intervalSeconds}s
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Passcode Display */}
        <Card className="mb-4 border-2 border-green-500">
          <CardContent className="p-6">
            <div className="text-center">
              <Label className="text-muted-foreground text-sm">Announce This Passcode</Label>
              <div className="my-2 rounded-lg bg-green-600 p-4 font-mono text-5xl tracking-widest text-white">
                {currentPasscode}
              </div>
              <div className="space-y-2">
                <Progress value={(passcodeCountdown / (session?.passcodeInterval || 60)) * 100} />
                <p className="text-muted-foreground text-xs">
                  Changes in {passcodeCountdown}s
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Controls */}
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bluetooth className="size-5" />
                <Label>Advertising</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  checked={isAdvertising} 
                  onCheckedChange={(checked) => checked ? startAdvertising() : stopAdvertising()}
                />
                <Badge variant={isAdvertising ? 'default' : 'secondary'}>
                  {isAdvertising ? 'Active' : 'Stopped'}
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Signal className="size-5" />
                <Label>Scanning</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  checked={isScanning} 
                  onCheckedChange={(checked) => checked ? startScanning() : stopScanning()}
                />
                <Badge variant={isScanning ? 'default' : 'secondary'}>
                  {isScanning ? 'Active' : 'Stopped'}
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="size-5" />
                <Label>Auto-sync</Label>
              </div>
              <Switch checked={autoSync} onCheckedChange={setAutoSync} />
            </div>

            <Button 
              variant="outline" 
              className="w-full" 
              onClick={syncScans}
              disabled={syncing || !api.isOnline}
            >
              {syncing ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 size-4" />
                  Sync Now
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Live Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-muted p-4 text-center">
                <Users className="mx-auto mb-2 size-6 text-muted-foreground" />
                <div className="text-2xl">{studentScans.size}</div>
                <p className="text-muted-foreground text-sm">Unique Students</p>
              </div>
              
              <div className="rounded-lg bg-muted p-4 text-center">
                <Signal className="mx-auto mb-2 size-6 text-muted-foreground" />
                <div className="text-2xl">{getStrongestRecentRSSI()} dBm</div>
                <p className="text-muted-foreground text-sm">Strongest Signal</p>
              </div>
              
              <div className="col-span-2 rounded-lg bg-muted p-4 text-center md:col-span-1">
                <CheckCircle className="mx-auto mb-2 size-6 text-muted-foreground" />
                <div className="text-2xl">
                  {storage.getScanEntries(session?.id).filter(e => e.synced).length}
                </div>
                <p className="text-muted-foreground text-sm">Synced Scans</p>
              </div>
            </div>

            {/* Recent scans */}
            {studentScans.size > 0 && (
              <div className="border-t pt-4">
                <h4 className="mb-2">Recent Check-Ins</h4>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {Array.from(studentScans.values())
                    .sort((a, b) => b.lastSeen - a.lastSeen)
                    .slice(0, 10)
                    .map((scan) => (
                      <div key={scan.proof} className="flex items-center justify-between rounded border bg-card p-2 text-sm">
                        <span className="font-mono">{scan.proof}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {scan.rssiMax} dBm
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {scan.count}x
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Debug Info */}
        <Card className="mt-4 bg-muted/50">
          <CardContent className="p-4 text-xs">
            <p className="text-muted-foreground">Debug Info:</p>
            <p>Session ID: {session?.id}</p>
            <p>EID: {currentEID}</p>
            <p>Passcode: {currentPasscode}</p>
            <p>Advertising: {isAdvertising ? 'Yes' : 'No'}</p>
            <p>Scanning: {isScanning ? 'Yes' : 'No'}</p>
            <p>Online: {api.isOnline ? 'Yes' : 'No'}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

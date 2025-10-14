import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CourseSection, api } from '../../lib/api';
import { bleSimulator } from '../../lib/ble-simulator';
import { generateStudentProof, generateSalt } from '../../lib/crypto';
import { storage } from '../../lib/storage';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { ArrowLeft, Bluetooth, CheckCircle, XCircle, Loader2, Signal } from 'lucide-react';

interface CheckInScreenProps {
  section: CourseSection;
  onBack: () => void;
}

type CheckInState = 
  | 'scanning'
  | 'found'
  | 'passcode'
  | 'advertising'
  | 'submitting'
  | 'success'
  | 'error';

export function CheckInScreen({ section, onBack }: CheckInScreenProps) {
  const { deviceBinding } = useAuth();
  const [state, setState] = useState<CheckInState>('scanning');
  const [instructorEID, setInstructorEID] = useState<string>('');
  const [instructorRSSI, setInstructorRSSI] = useState<number>(-100);
  const [passcode, setPasscode] = useState('');
  const [studentProof, setStudentProof] = useState('');
  const [salt, setSalt] = useState('');
  const [advertisingProgress, setAdvertisingProgress] = useState(0);
  const [error, setError] = useState('');
  const [isOffline, setIsOffline] = useState(!api.isOnline);
  
  const scanTimeoutRef = useRef<number>();
  const advertisingTimeoutRef = useRef<number>();

  useEffect(() => {
    startScanning();

    // Monitor online status
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      bleSimulator.stopScanning();
      bleSimulator.stopAdvertising();
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
      if (advertisingTimeoutRef.current) clearTimeout(advertisingTimeoutRef.current);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const startScanning = () => {
    setState('scanning');
    setError('');
    
    let foundEID = '';
    let bestRSSI = -100;

    bleSimulator.startScanning((result) => {
      if (result.advertisement.type === 'instructor' && result.advertisement.eid) {
        const eid = result.advertisement.eid;
        const rssi = result.rssi;
        
        // Update if this is a better signal
        if (rssi > bestRSSI) {
          foundEID = eid;
          bestRSSI = rssi;
          setInstructorEID(eid);
          setInstructorRSSI(rssi);
        }
      }
    }, { type: 'instructor' });

    // Timeout after 30 seconds
    scanTimeoutRef.current = window.setTimeout(() => {
      bleSimulator.stopScanning();
      
      if (foundEID && bestRSSI >= -85) {
        setState('found');
        setTimeout(() => setState('passcode'), 1500);
      } else if (foundEID) {
        setError(`Signal too weak (${bestRSSI} dBm). Move closer to instructor.`);
        setState('error');
      } else {
        setError('No instructor found. Make sure the instructor has started the session.');
        setState('error');
      }
    }, 30000);
  };

  const handlePasscodeSubmit = async () => {
    if (passcode.length !== 4) {
      setError('Passcode must be 4 digits');
      return;
    }

    if (!deviceBinding) {
      setError('Device not bound');
      return;
    }

    try {
      // Generate student proof
      const newSalt = generateSalt();
      setSalt(newSalt);
      
      const proof = await generateStudentProof(
        deviceBinding.deviceSecret,
        section.id,
        newSalt
      );
      setStudentProof(proof);

      // Start advertising
      setState('advertising');
      bleSimulator.startAdvertising('student', { proof }, deviceBinding.deviceId);

      // Show progress
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 5;
        setAdvertisingProgress(progress);
        if (progress >= 100) clearInterval(progressInterval);
      }, 1000);

      // Stop after 20 seconds
      advertisingTimeoutRef.current = window.setTimeout(async () => {
        bleSimulator.stopAdvertising();
        clearInterval(progressInterval);
        await submitCheckIn(proof, newSalt);
      }, 20000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate proof');
      setState('error');
    }
  };

  const submitCheckIn = async (proof: string, usedSalt: string) => {
    setState('submitting');

    if (!deviceBinding) {
      setError('Device not bound');
      setState('error');
      return;
    }

    try {
      await api.submitCheckIn({
        sessionId: section.id,
        eid: instructorEID,
        eidRssi: instructorRSSI,
        proof,
        salt: usedSalt,
        passcode,
        timestamp: Date.now(),
        deviceId: deviceBinding.deviceId
      });

      setState('success');
    } catch (err) {
      if (isOffline) {
        // Successfully queued offline
        setState('success');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to submit check-in');
        setState('error');
      }
    }
  };

  const getSignalStrength = () => {
    if (instructorRSSI >= -60) return { label: 'Excellent', color: 'text-green-600' };
    if (instructorRSSI >= -70) return { label: 'Good', color: 'text-blue-600' };
    if (instructorRSSI >= -80) return { label: 'Fair', color: 'text-yellow-600' };
    return { label: 'Weak', color: 'text-red-600' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-md">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>{section.code}</CardTitle>
            <p className="text-muted-foreground text-sm">{section.title}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Scanning State */}
            {state === 'scanning' && (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-100">
                  <Bluetooth className="size-8 animate-pulse text-blue-600" />
                </div>
                <div>
                  <h3>Searching for instructor...</h3>
                  <p className="text-muted-foreground text-sm">
                    Make sure you're in the classroom
                  </p>
                </div>
                {instructorEID && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <Signal className="size-4" />
                      <span>Found: {instructorEID}</span>
                    </div>
                    <div className={`text-sm ${getSignalStrength().color}`}>
                      Signal: {getSignalStrength().label} ({instructorRSSI} dBm)
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Found State */}
            {state === 'found' && (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle className="size-8 text-green-600" />
                </div>
                <div>
                  <h3>Instructor Found!</h3>
                  <p className="text-muted-foreground text-sm">EID: {instructorEID}</p>
                  <p className={`text-sm ${getSignalStrength().color}`}>
                    {getSignalStrength().label} signal ({instructorRSSI} dBm)
                  </p>
                </div>
              </div>
            )}

            {/* Passcode Entry */}
            {state === 'passcode' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="passcode">Enter 4-Digit Passcode</Label>
                  <p className="text-muted-foreground text-sm">
                    The instructor will announce the passcode in class
                  </p>
                  <Input
                    id="passcode"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    placeholder="0000"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ''))}
                    className="text-center text-2xl tracking-widest"
                    autoFocus
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handlePasscodeSubmit}
                  disabled={passcode.length !== 4}
                >
                  Submit
                </Button>
              </div>
            )}

            {/* Advertising State */}
            {state === 'advertising' && (
              <div className="space-y-4">
                <div className="space-y-2 text-center">
                  <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-100">
                    <Loader2 className="size-8 animate-spin text-blue-600" />
                  </div>
                  <h3>Proving Presence...</h3>
                  <p className="text-muted-foreground text-sm">
                    Keep the app open for {Math.ceil((100 - advertisingProgress) / 5)} seconds
                  </p>
                </div>
                <div className="space-y-2">
                  <Progress value={advertisingProgress} />
                  <p className="text-center text-muted-foreground text-xs">
                    Your proof: {studentProof}
                  </p>
                </div>
              </div>
            )}

            {/* Submitting State */}
            {state === 'submitting' && (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-100">
                  <Loader2 className="size-8 animate-spin text-blue-600" />
                </div>
                <div>
                  <h3>Submitting Check-In...</h3>
                  <p className="text-muted-foreground text-sm">Please wait</p>
                </div>
              </div>
            )}

            {/* Success State */}
            {state === 'success' && (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle className="size-8 text-green-600" />
                </div>
                <div>
                  <h3>Check-In {isOffline ? 'Queued' : 'Complete'}!</h3>
                  <p className="text-muted-foreground text-sm">
                    {isOffline 
                      ? 'Your attendance will be submitted when back online'
                      : 'Your attendance has been recorded'}
                  </p>
                </div>
                {isOffline && (
                  <Alert>
                    <AlertDescription>
                      You're offline. Check-in saved and will sync automatically.
                    </AlertDescription>
                  </Alert>
                )}
                <Button className="w-full" onClick={onBack}>
                  Done
                </Button>
              </div>
            )}

            {/* Error State */}
            {state === 'error' && (
              <div className="space-y-4">
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100">
                    <XCircle className="size-8 text-red-600" />
                  </div>
                  <div>
                    <h3>Check-In Failed</h3>
                    <Alert variant="destructive" className="mt-2">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={onBack}>
                    Cancel
                  </Button>
                  <Button className="flex-1" onClick={startScanning}>
                    Try Again
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Debug Info */}
        <Card className="mt-4 bg-muted/50">
          <CardContent className="p-4 text-xs">
            <p className="text-muted-foreground">Debug Info:</p>
            <p>State: {state}</p>
            <p>EID: {instructorEID || 'none'}</p>
            <p>RSSI: {instructorRSSI} dBm</p>
            <p>Proof: {studentProof || 'none'}</p>
            <p>Online: {api.isOnline ? 'Yes' : 'No'}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

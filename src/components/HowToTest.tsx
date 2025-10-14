import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Smartphone, Radio, CheckCircle } from 'lucide-react';

export function HowToTest() {
  return (
    <div className="container mx-auto max-w-4xl space-y-6 p-4">
      <div className="text-center">
        <h1>How to Test AttendCo</h1>
        <p className="text-muted-foreground">
          Simulate a two-device BLE attendance system in your browser
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
          <CardDescription>
            Open two browser windows to simulate instructor and student devices
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
              <span className="text-primary-foreground">1</span>
            </div>
            <div className="flex-1">
              <h3>Open Two Windows</h3>
              <p className="text-muted-foreground text-sm">
                Open this app in two separate browser windows or tabs to simulate two different devices.
              </p>
              <div className="mt-2 flex gap-2">
                <Badge variant="outline">Window 1: Instructor</Badge>
                <Badge variant="outline">Window 2: Student</Badge>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
              <span className="text-primary-foreground">2</span>
            </div>
            <div className="flex-1">
              <h3>Login with Different Roles</h3>
              <p className="text-muted-foreground text-sm">
                Use the demo account buttons to quickly login:
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                <li className="flex items-center gap-2">
                  <Users className="size-4 text-purple-600" />
                  <span><strong>Window 1:</strong> Login as <code className="rounded bg-muted px-1">instructor@university.edu</code></span>
                </li>
                <li className="flex items-center gap-2">
                  <Smartphone className="size-4 text-blue-600" />
                  <span><strong>Window 2:</strong> Login as <code className="rounded bg-muted px-1">student@university.edu</code></span>
                </li>
              </ul>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
              <span className="text-primary-foreground">3</span>
            </div>
            <div className="flex-1">
              <h3>Start Instructor Session</h3>
              <p className="text-muted-foreground text-sm">
                In the instructor window:
              </p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
                <li>Click "Start Attendance Session" on any course</li>
                <li>Note the rotating <strong>EID</strong> (8 characters)</li>
                <li>Note the <strong>4-digit passcode</strong> displayed</li>
              </ul>
              <div className="mt-2 flex items-center gap-2 rounded border border-green-200 bg-green-50 p-2 text-sm">
                <Radio className="size-4 text-green-600" />
                <span>The instructor is now advertising their presence via simulated BLE</span>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
              <span className="text-primary-foreground">4</span>
            </div>
            <div className="flex-1">
              <h3>Student Check-In</h3>
              <p className="text-muted-foreground text-sm">
                In the student window:
              </p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
                <li>Click "Check In Now" on the same course</li>
                <li>Wait for the app to detect the instructor's EID (should be instant)</li>
                <li>Enter the <strong>4-digit passcode</strong> shown on instructor screen</li>
                <li>Wait 20 seconds while student proof is broadcast</li>
              </ul>
            </div>
          </div>

          {/* Step 5 */}
          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
              <span className="text-primary-foreground">5</span>
            </div>
            <div className="flex-1">
              <h3>Verify on Instructor Side</h3>
              <p className="text-muted-foreground text-sm">
                Switch back to the instructor window:
              </p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
                <li>You should see the student's proof appear in "Recent Check-Ins"</li>
                <li>"Unique Students" counter should increment</li>
                <li>Signal strength (RSSI) should be displayed</li>
              </ul>
              <div className="mt-2 flex items-center gap-2 rounded border border-blue-200 bg-blue-50 p-2 text-sm">
                <CheckCircle className="size-4 text-blue-600" />
                <span>Both sides have verified each other's presence!</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Concepts */}
      <Card>
        <CardHeader>
          <CardTitle>Key Concepts</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <h4>Ephemeral ID (EID)</h4>
            <p className="text-muted-foreground text-sm">
              Instructor broadcasts a rotating 8-character code every 10 seconds. Students scan for this to confirm instructor presence.
            </p>
          </div>
          <div>
            <h4>Student Proof</h4>
            <p className="text-muted-foreground text-sm">
              Student generates a unique 10-character proof and broadcasts it for 20 seconds. Instructor scans for these.
            </p>
          </div>
          <div>
            <h4>Passcode</h4>
            <p className="text-muted-foreground text-sm">
              4-digit code that rotates every 60 seconds. Prevents remote check-ins as it must be announced verbally.
            </p>
          </div>
          <div>
            <h4>RSSI Threshold</h4>
            <p className="text-muted-foreground text-sm">
              Signal strength must be ≥ -85 dBm to verify physical proximity. Simulated randomly in this demo.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Offline Testing */}
      <Card>
        <CardHeader>
          <CardTitle>Test Offline Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-inside list-decimal space-y-2 text-sm">
            <li>Open Browser DevTools (F12)</li>
            <li>Go to Network tab</li>
            <li>Select "Offline" from throttling dropdown</li>
            <li>Complete a check-in - it will be queued</li>
            <li>Set back to "Online"</li>
            <li>Check-in will automatically sync</li>
          </ol>
          <p className="mt-2 text-muted-foreground text-sm">
            This demonstrates the offline-first architecture where attendance is captured even without internet connection.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

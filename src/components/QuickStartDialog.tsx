import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Bluetooth, Radio, KeyRound, CheckCircle } from 'lucide-react';

interface QuickStartDialogProps {
  role: 'student' | 'instructor';
}

export function QuickStartDialog({ role }: QuickStartDialogProps) {
  const [open, setOpen] = useState(true);
  const [step, setStep] = useState(0);

  const handleClose = () => {
    localStorage.setItem(`attendco_${role}_tutorial_seen`, 'true');
    setOpen(false);
  };

  const studentSteps = [
    {
      icon: Bluetooth,
      title: 'Find Your Class',
      description: 'Browse today\'s classes on the home screen. Check-in buttons are only active during class time.',
      color: 'text-blue-600'
    },
    {
      icon: Radio,
      title: 'Scan for Instructor',
      description: 'Tap "Check In Now" and the app will scan for your instructor\'s BLE beacon. Make sure you\'re in the classroom!',
      color: 'text-green-600'
    },
    {
      icon: KeyRound,
      title: 'Enter Passcode',
      description: 'Your instructor will announce a 4-digit passcode. Enter it to verify you\'re physically present.',
      color: 'text-orange-600'
    },
    {
      icon: CheckCircle,
      title: 'Complete Check-In',
      description: 'Keep the app open for 20 seconds while your proof is broadcast. Done!',
      color: 'text-purple-600'
    }
  ];

  const instructorSteps = [
    {
      icon: Bluetooth,
      title: 'Select Your Class',
      description: 'Choose a class from today\'s schedule and tap "Start Attendance Session".',
      color: 'text-purple-600'
    },
    {
      icon: Radio,
      title: 'Start Broadcasting',
      description: 'Your device will broadcast a rotating EID (Ephemeral ID) every 10 seconds for students to detect.',
      color: 'text-blue-600'
    },
    {
      icon: KeyRound,
      title: 'Announce Passcode',
      description: 'A 4-digit passcode is displayed on screen. Read it aloud to your class every minute.',
      color: 'text-green-600'
    },
    {
      icon: CheckCircle,
      title: 'Monitor Check-Ins',
      description: 'Watch as student proofs appear in real-time. The app automatically scans and logs attendance.',
      color: 'text-orange-600'
    }
  ];

  const steps = role === 'student' ? studentSteps : instructorSteps;
  const currentStep = steps[step];
  const Icon = currentStep.icon;

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Welcome {role === 'student' ? 'Student' : 'Instructor'}! 👋
          </DialogTitle>
          <DialogDescription>
            Quick guide to using AttendCo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Progress */}
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full ${
                  i === step ? 'bg-primary' : i < step ? 'bg-primary/50' : 'bg-muted'
                }`}
              />
            ))}
          </div>

          {/* Current Step */}
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-3">
              <div className={`rounded-full bg-muted p-3 ${currentStep.color}`}>
                <Icon className="size-6" />
              </div>
              <div>
                <h3>{currentStep.title}</h3>
                <Badge variant="outline" className="mt-1">
                  Step {step + 1} of {steps.length}
                </Badge>
              </div>
            </div>
            <p className="text-muted-foreground text-sm">
              {currentStep.description}
            </p>
          </div>

          {/* Navigation */}
          <div className="flex gap-2">
            {step > 0 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                className="flex-1"
              >
                Previous
              </Button>
            )}
            {step < steps.length - 1 ? (
              <Button
                onClick={() => setStep(step + 1)}
                className="flex-1"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleClose}
                className="flex-1"
              >
                Get Started
              </Button>
            )}
          </div>

          {/* Skip */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="w-full text-muted-foreground"
          >
            Skip Tutorial
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

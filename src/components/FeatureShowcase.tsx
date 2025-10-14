import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Activity, 
  BarChart3, 
  History, 
  Moon,
  Bell,
  Download,
  Sparkles
} from 'lucide-react';

export function FeatureShowcase() {
  const [open, setOpen] = useState(() => {
    return !localStorage.getItem('attendco_features_seen_v2');
  });
  const [step, setStep] = useState(0);

  const features = [
    {
      icon: Activity,
      title: "Admin Dashboard",
      description: "Complete system analytics with charts, statistics, and export functionality. Monitor all courses, users, and sessions in real-time.",
      color: "text-purple-600 bg-purple-100 dark:bg-purple-950/20"
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Visualize attendance trends, course performance, and student statistics with beautiful interactive charts powered by Recharts.",
      color: "text-blue-600 bg-blue-100 dark:bg-blue-950/20"
    },
    {
      icon: History,
      title: "Session History",
      description: "Review all past attendance sessions with detailed metrics including RSSI, check-in rates, and peak times. Search and export data easily.",
      color: "text-green-600 bg-green-100 dark:bg-green-950/20"
    },
    {
      icon: Moon,
      title: "Dark Mode",
      description: "Beautiful dark theme with smooth transitions. Choose light, dark, or system preference that automatically adapts to your device.",
      color: "text-indigo-600 bg-indigo-100 dark:bg-indigo-950/20"
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Get real-time updates with toast notifications and haptic feedback. Track notification history and customize your preferences.",
      color: "text-orange-600 bg-orange-100 dark:bg-orange-950/20"
    },
    {
      icon: Download,
      title: "Export & Reports",
      description: "Export attendance data, session logs, and course statistics to CSV for further analysis in Excel or other tools.",
      color: "text-pink-600 bg-pink-100 dark:bg-pink-950/20"
    }
  ];

  const currentFeature = features[step];
  const Icon = currentFeature.icon;

  const handleClose = () => {
    localStorage.setItem('attendco_features_seen_v2', 'true');
    setOpen(false);
  };

  const handleNext = () => {
    if (step < features.length - 1) {
      setStep(step + 1);
    } else {
      handleClose();
    }
  };

  const handleSkip = () => {
    handleClose();
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-purple-600">
            <Sparkles className="size-6 text-white" />
          </div>
          <DialogTitle className="text-center">
            What's New in AttendCo
          </DialogTitle>
          <DialogDescription className="text-center">
            Discover powerful new features and enhancements
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Progress indicators */}
          <div className="flex gap-2">
            {features.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i === step ? 'bg-primary' : 
                  i < step ? 'bg-primary/50' : 
                  'bg-muted'
                }`}
              />
            ))}
          </div>

          {/* Feature card */}
          <div className="space-y-4 py-4">
            <div className={`mx-auto flex size-16 items-center justify-center rounded-2xl ${currentFeature.color}`}>
              <Icon className="size-8" />
            </div>
            
            <div className="space-y-2 text-center">
              <h3>{currentFeature.title}</h3>
              <p className="text-muted-foreground">
                {currentFeature.description}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Badge variant="outline">
                Feature {step + 1} of {features.length}
              </Badge>
              <Badge variant="secondary">NEW</Badge>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleSkip}
              className="flex-1"
            >
              Skip Tour
            </Button>
            <Button
              onClick={handleNext}
              className="flex-1"
            >
              {step < features.length - 1 ? 'Next' : 'Get Started'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { Button } from './ui/button';
import { cn } from './ui/utils';
import { Home, History, BarChart3, Settings } from 'lucide-react';

interface BottomNavProps {
  activeView: string;
  onNavigate: (view: string) => void;
  role: 'student' | 'instructor' | 'admin';
}

export function BottomNav({ activeView, onNavigate, role }: BottomNavProps) {
  const studentItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'stats', icon: BarChart3, label: 'Stats' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  const instructorItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  const items = role === 'student' ? studentItems : instructorItems;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
      <nav className="flex items-center justify-around p-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => onNavigate(item.id)}
              className={cn(
                'flex flex-col items-center gap-1 h-auto py-2 px-3',
                isActive && 'text-primary bg-primary/10'
              )}
            >
              <Icon className="size-5" />
              <span className="text-xs">{item.label}</span>
            </Button>
          );
        })}
      </nav>
    </div>
  );
}

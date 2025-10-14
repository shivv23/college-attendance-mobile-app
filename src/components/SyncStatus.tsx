import { useState, useEffect } from 'react';
import { storage } from '../lib/storage';
import { api } from '../lib/api';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Wifi, WifiOff, Upload, CheckCircle } from 'lucide-react';

export function SyncStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const updateStatus = () => {
      setIsOnline(api.isOnline);
      const pending = storage.getPendingCheckIns();
      const queued = pending.filter(p => p.status === 'queued' || p.status === 'sent');
      setPendingCount(queued.length);
    };

    updateStatus();

    // Update every 2 seconds
    const interval = setInterval(updateStatus, 2000);

    // Listen for online/offline events
    const handleOnline = () => updateStatus();
    const handleOffline = () => updateStatus();
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && pendingCount === 0) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="outline" className="gap-1 border-green-200 bg-green-50 text-green-700">
              <Wifi className="size-3" />
              Online
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Connected - All synced</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  if (!isOnline) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="outline" className="gap-1 border-orange-200 bg-orange-50 text-orange-700">
              <WifiOff className="size-3" />
              Offline
              {pendingCount > 0 && ` (${pendingCount})`}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>
              {pendingCount > 0
                ? `${pendingCount} check-in${pendingCount > 1 ? 's' : ''} pending sync`
                : 'Offline mode active'}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="outline" className="gap-1 border-blue-200 bg-blue-50 text-blue-700 animate-pulse">
            <Upload className="size-3" />
            Syncing ({pendingCount})
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>Syncing {pendingCount} check-in{pendingCount > 1 ? 's' : ''}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

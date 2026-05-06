import { Menu, Bell, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface MobileHeaderProps {
  onMenuClick?: () => void;
  notificationCount?: number;
  onLogout?: () => void;
  userName?: string;
}

export function MobileHeader({ onMenuClick, notificationCount = 0, onLogout, userName }: MobileHeaderProps) {
  return (
    <div className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onMenuClick}>
            <Menu className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-semibold text-lg">Health Monitor</h1>
            <p className="text-xs text-gray-500">{userName || 'Real-time tracking'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
            {notificationCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                {notificationCount}
              </Badge>
            )}
          </div>
          {onLogout && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              title="Log Out"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { Menu, Search, Sun, Moon, Bell, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

/**
 * Simple top navbar: search box, theme toggle, alerts link with badge, and sign out.
 */
export default function Navbar({
  onOpenMobileMenu,
  alerts = [],
  searchQuery = '',
  onSearchChange,
}) {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const unreadCount = alerts.filter((a) => !a.resolved).length;

  const handleLogout = () => {
    logout();
    toast.info('Signed out');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface px-4 sm:px-6">
      {/* Left: mobile menu + search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden rounded-lg p-1.5 text-content-muted hover:bg-elevated"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative flex-1 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search servers…"
            aria-label="Search servers"
            className="nexus-input pl-9 py-1.5 text-sm"
          />
        </div>
      </div>

      {/* Right: theme toggle, alerts bell, user + logout */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="rounded-lg p-2 text-content-muted hover:bg-elevated hover:text-content transition-colors"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('/alerts')}
          aria-label={`Alerts (${unreadCount} active)`}
          title="View alerts"
          className="relative rounded-lg p-2 text-content-muted hover:bg-elevated hover:text-content transition-colors"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-critical px-1 text-[10px] font-bold text-white tabular-nums">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-line">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-info/15 text-xs font-semibold text-info">
            {user?.name?.charAt(0) || 'A'}
          </div>
          <span className="text-xs font-medium text-content">{user?.name || 'Admin'}</span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-lg p-2 text-content-muted hover:bg-red-500/10 hover:text-critical transition-colors"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

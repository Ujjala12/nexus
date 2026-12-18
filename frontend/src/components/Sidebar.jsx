import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Server,
  Network,
  BrainCircuit,
  Bell,
  FileBarChart2,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Activity,
} from 'lucide-react';

// Main navigation links (one per page)
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/servers', label: 'Servers', icon: Server },
  { to: '/lan', label: 'LAN Devices', icon: Network },
  { to: '/analytics', label: 'AI Analytics', icon: BrainCircuit },
  { to: '/alerts', label: 'Alerts', icon: Bell, badgeKey: 'alerts' },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/**
 * Simple collapsible sidebar (drawer on mobile).
 */
export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadAlerts = 0,
}) {
  const renderSidebar = (isMobile = false) => (
    <div className="flex h-full flex-col bg-surface border-r border-line">
      {/* Brand */}
      <div className="flex h-14 items-center justify-between border-b border-line px-4">
        <NavLink
          to="/dashboard"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-info text-white">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          {(!collapsed || isMobile) && (
            <span className="text-sm font-bold tracking-wider text-content">NEXUS</span>
          )}
        </NavLink>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="rounded-lg p-1 text-content-muted hover:bg-elevated"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex rounded-lg p-1 text-content-muted hover:bg-elevated"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, badgeKey }) => {
          const badge = badgeKey === 'alerts' ? unreadAlerts : 0;
          return (
            <NavLink
              key={to}
              to={to}
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed && !isMobile ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-info/15 text-blue-600 dark:text-blue-400'
                    : 'text-content-muted hover:bg-elevated hover:text-content'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {(!collapsed || isMobile) && <span className="flex-1 truncate">{label}</span>}
              {badge > 0 && (!collapsed || isMobile) && (
                <span className="rounded-full bg-critical px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`hidden lg:block shrink-0 transition-all duration-200 ${collapsed ? 'w-16' : 'w-56'}`}>
        <div className="sticky top-0 h-screen">{renderSidebar(false)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative z-10 h-full w-60">{renderSidebar(true)}</aside>
        </div>
      )}
    </>
  );
}

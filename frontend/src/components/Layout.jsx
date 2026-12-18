import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import useWebSocket from '../hooks/useWebSocket';

/**
 * Main app layout: Sidebar + Navbar + page content.
 * Shares live servers, alerts, and search query with all child pages.
 */
export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { servers, alerts, isConnected, lastUpdated, resolveAlertLocal } = useWebSocket();
  const unreadAlerts = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="flex min-h-screen bg-canvas text-content">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        unreadAlerts={unreadAlerts}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          alerts={alerts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 max-w-7xl w-full mx-auto">
          <Outlet
            context={{
              servers,
              alerts,
              searchQuery,
              setSearchQuery,
              isConnected,
              lastUpdated,
              resolveAlertLocal,
            }}
          />
        </main>
      </div>
    </div>
  );
}

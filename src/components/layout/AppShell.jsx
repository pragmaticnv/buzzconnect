import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileTabBar } from './MobileTabBar';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

export function AppShell() {
  const { user, profile, loading } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUiStore();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-trust-gradient">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Optionally, enforce role checks here if needed
  // if (profile?.role !== 'vendor') { ... }

  return (
    <div className="flex h-screen overflow-hidden bg-trust-gradient">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Mobile & Desktop */}
      <div className={`
        fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 md:relative md:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        <MobileTabBar />
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';

export function TopBar() {
  const { profile } = useAuthStore();
  const { toggleSidebar } = useUiStore();

  return (
    <header className="bg-surface border-b border-border h-16 flex items-center justify-between px-4 md:px-8 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="md:hidden p-2 text-text-muted hover:text-text transition-colors"
        >
          <Menu size={24} />
        </button>
        <Link to="/" className="md:hidden flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer">
          <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
          <span className="font-heading font-bold text-lg text-text tracking-wide">BizConnect</span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-text-muted hover:text-text transition-colors relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-surface"></span>
        </button>
        <div className="w-8 h-8 rounded-full bg-bg border border-border flex items-center justify-center text-sm font-medium text-text overflow-hidden">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            profile?.full_name?.charAt(0).toUpperCase() || 'U'
          )}
        </div>
      </div>
    </header>
  );
}

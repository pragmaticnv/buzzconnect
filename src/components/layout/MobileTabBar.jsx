import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  MessageSquare, 
  Settings
} from 'lucide-react';

const mobileNavItems = [
  { icon: LayoutDashboard, label: 'Home', path: '/dashboard' },
  { icon: MapIcon, label: 'Discover', path: '/discover' },
  { icon: MessageSquare, label: 'Messages', path: '/dashboard/messages' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

export function MobileTabBar() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border px-6 py-2 z-50 pb-safe">
      <nav className="flex justify-between items-center">
        {mobileNavItems.map((item, i) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={i}
              to={item.path}
              className={({ isActive }) => 
                `flex flex-col items-center p-2 transition-colors ${
                  isActive ? 'text-primary' : 'text-text-muted'
                }`
              }
            >
              <Icon size={24} className="mb-1" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

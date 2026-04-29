import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Store, 
  Map as MapIcon, 
  Handshake, 
  Package, 
  MessageSquare, 
  Settings
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Store, label: 'My Storefront', path: '/dashboard/storefront' },
  { icon: MapIcon, label: 'Discover Partners', path: '/discover' },
  { icon: Handshake, label: 'Collaborations', path: '/dashboard/collaborations' },
  { icon: Package, label: 'Bundles', path: '/dashboard/bundles' },
  { icon: MessageSquare, label: 'Messages', path: '/dashboard/messages' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

export function Sidebar() {
  const { business } = useAuthStore();

  return (
    <aside className="w-64 bg-surface border-r border-border h-screen sticky top-0 hidden md:flex flex-col">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
          <div className="w-3 h-3 rounded-full bg-primary"></div>
          <span className="font-heading font-bold text-xl text-text tracking-wide">BizConnect</span>
        </Link>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={i}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'text-text-muted hover:bg-bg hover:text-text'
                }`
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        {business ? (
          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 rounded-full bg-bg flex items-center justify-center overflow-hidden border border-border">
              {business.logo_url ? (
                <img src={business.logo_url} alt={business.name} className="w-full h-full object-cover" />
              ) : (
                <Store size={20} className="text-text-muted" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text truncate">{business.name}</p>
              <p className="text-xs text-text-muted truncate capitalize">{business.category}</p>
            </div>
          </div>
        ) : (
          <div className="text-center p-2 text-sm text-text-muted">
            <p>Finish your profile</p>
          </div>
        )}
      </div>
    </aside>
  );
}

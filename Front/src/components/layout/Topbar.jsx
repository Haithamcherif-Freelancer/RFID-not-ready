import React, { useState } from 'react';
import {
  Menu,
  Bell,
  Search,
  SlidersHorizontal,
  ChevronDown,
  LogOut,
  Shield,
  UserCheck,
  HardHat,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { useTheme } from '../../context/ThemeContext';

export function Topbar({ setIsMobileOpen, onOpenSearchModal }) {
  const { isDark } = useTheme();
  const { user, role, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const location = useLocation();

  // Page title mapping
  const pageTitles = {
    '/': 'WareHub',
    '/inventory': 'Inventory Management',
    '/products': 'Product Catalog',
    '/categories': 'Categories',
    '/orders': 'Order Management',
    '/picking': 'Pick-to-Light Operations',
    '/warehouses': 'Warehouses & Zones',
    '/workers': 'Floor Staff & Workers',
    '/movements': 'Stock Movements',
    '/reports': 'Analytics & Reports',
    '/logs': 'Activity Logs',
    '/notifications': 'System Notifications',
    '/settings': 'Platform Settings',
  };

  const currentTitle = pageTitles[location.pathname] || 'WareHub';

  const roleConfigs = {
    ADMIN: { label: 'Administrator', icon: Shield, color: 'text-[#D2F822] bg-[#D2F822]/10 border-[#D2F822]/30' },
    CHEF: { label: 'Chef Magasin', icon: UserCheck, color: 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/30' },
    MANAGER: { label: 'Warehouse Manager', icon: UserCheck, color: 'text-[#38BDF8] bg-[#38BDF8]/10 border-[#38BDF8]/30' },
    WORKER: { label: 'Frontline Staff / Worker', icon: HardHat, color: 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30' },
  };

  const currentRole = roleConfigs[role] || roleConfigs.ADMIN;
  const RoleIcon = currentRole.icon;

  return (
    <header className={cn(
      'sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b backdrop-blur-md px-4 lg:px-8 transition-colors',
      isDark
        ? 'border-white/[0.06] bg-[#121215]/90'
        : 'border-black/[0.08] bg-white/90 text-[#111827]',
    )}>
      {/* Left: Mobile Trigger & Brand Title */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="md:hidden p-2 rounded-xl text-[#8E8E98] hover:text-[#F4F4F6] hover:bg-[#25252C] transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xl font-extrabold tracking-tight text-[#F4F4F6]">
            {currentTitle}
          </span>
          {location.pathname === '/' && (
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#D2F822]/15 text-[#D2F822] border border-[#D2F822]/30">
              LIVE IoT
            </span>
          )}
        </div>
      </div>

      {/* Right Controls matching the Reference Photo */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Pill Search Input */}
        <button
          onClick={onOpenSearchModal}
          className="flex items-center gap-2.5 h-9 px-4 rounded-full bg-[#1C1C21] hover:bg-[#25252C] border border-white/[0.08] text-xs text-[#8E8E98] hover:text-[#F4F4F6] transition-all w-36 sm:w-56 lg:w-64 text-left"
        >
          <Search className="h-3.5 w-3.5 text-[#8E8E98] shrink-0" />
          <span className="flex-1 truncate">Search...</span>
          <kbd className="hidden lg:inline-flex px-1.5 py-0.5 rounded bg-[#25252C] border border-white/[0.1] font-mono text-[9px] text-[#8E8E98]">
            Search
          </kbd>
        </button>

        

        {/* Month Dropdown Pill Button */}
        <button className="hidden sm:flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#1C1C21] hover:bg-[#25252C] border border-white/[0.08] text-xs font-medium text-[#F4F4F6] transition-colors">
          <span>Month</span>
          <ChevronDown className="w-3 h-3 text-[#8E8E98]" />
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-9 h-9 rounded-full bg-[#1C1C21] hover:bg-[#25252C] border border-white/[0.08] flex items-center justify-center text-[#8E8E98] hover:text-[#F4F4F6] transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D2F822] ring-2 ring-[#121215]" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#1C1C21] border border-white/[0.1] shadow-2xl z-50 overflow-hidden text-xs">
              <div className="flex items-center justify-between p-3.5 border-b border-white/[0.06] bg-[#18181D]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#F4F4F6]">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[#D2F822]/20 px-2 py-0.5 text-[10px] font-mono text-[#D2F822] font-bold">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                <button
                  onClick={markAllAsRead}
                  className="text-[11px] text-[#D2F822] hover:underline font-medium"
                >
                  Mark all read
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.04]">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => markAsRead(notif.id)}
                    className={cn(
                      'p-3.5 transition-colors cursor-pointer hover:bg-[#25252C]',
                      !notif.isRead && 'bg-[#D2F822]/[0.04]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#F4F4F6]">{notif.title}</p>
                      {!notif.isRead && <span className="h-2 w-2 rounded-full bg-[#D2F822] shrink-0 mt-1" />}
                    </div>
                    <p className="mt-1 text-[#8E8E98] line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                to="/notifications"
                onClick={() => setShowNotifications(false)}
                className="block p-2.5 text-center font-semibold text-[#D2F822] hover:bg-[#25252C] border-t border-white/[0.06] transition-colors"
              >
                View all notifications &rarr;
              </Link>
            </div>
          )}
        </div>

        {/* User Profile (Avatar + Aria Frontline Staff) */}
        <div className="relative pl-1">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 p-1 rounded-full hover:bg-[#25252C] transition-colors"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
              alt={user?.name || 'User'}
              className="h-8 w-8 rounded-full object-cover ring-2 ring-[#D2F822]/40"
            />
            <div className="hidden lg:flex flex-col text-left pr-1">
              <span className="text-xs font-bold text-[#F4F4F6] leading-none">{user?.name || 'User'}</span>
              <span className="text-[10px] text-[#8E8E98] mt-1 leading-none">{role}</span>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1C1C21] border border-white/[0.1] p-2 shadow-2xl z-50 text-xs">
              <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                <p className="font-bold text-[#F4F4F6]">{user?.name}</p>
                <p className="text-[11px] text-[#8E8E98] font-mono">{user?.email}</p>
              </div>


              <Link
                to="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#F4F4F6] hover:bg-[#25252C] font-medium"
              >
                Platform Settings
              </Link>
              <button
                onClick={() => {
                  logout();
                  setShowProfileMenu(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[#EF4444] hover:bg-[#EF4444]/10 font-medium text-left transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronsLeft,
  ChevronsRight,
  Boxes,
  Power,
  Sun,
  Moon,
} from 'lucide-react';
import { NAVIGATION_ITEMS } from '../../constants/navigation';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/cn';

export function Sidebar({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) {
  const { role, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const location = useLocation();

  // Filter items based on active user role
  const allowedItems = NAVIGATION_ITEMS.filter((item) => item.roles.includes(role));

  const sidebarContent = (
    <div className={cn(
      'flex h-full flex-col justify-between overflow-y-auto overflow-x-hidden p-3 border-r transition-colors',
      isDark
        ? 'bg-[#131316] border-white/[0.06] text-[#F4F4F6]'
        : 'bg-white border-black/[0.08] text-[#111827]',
    )}>
      <div>
        {/* Brand Cube Logo & Collapse Chevron */}
        <div className="flex items-center justify-between px-1 py-2 mb-5">
          <NavLink to="/" className="flex items-center gap-3 group">
            {/* Neon Lime Cube Logo */}
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#D2F822] text-[#121215] shadow-lg shadow-[#D2F822]/20 group-hover:scale-105 transition-transform">
              <Boxes className="h-5 w-5" />
            </div>

            {(!isCollapsed || isMobileOpen) && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                className="flex flex-col"
              >
                <span className="font-extrabold tracking-tight text-base text-[#F4F4F6]">
                  Ware<span className="text-[#D2F822]">Hub</span>
                </span>
                <span className="text-[10px] uppercase font-mono font-medium tracking-widest text-[#8E8E98]">
                  Industry 4.0
                </span>
              </motion.div>
            )}
          </NavLink>

          {/* Expand/Collapse Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex h-7 w-7 items-center justify-center rounded-lg text-[#8E8E98] hover:text-[#F4F4F6] hover:bg-[#25252C] transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Links Column */}
        <nav className="space-y-2">
          {allowedItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => isMobileOpen && setIsMobileOpen(false)}
                className={({ isActive: active }) =>
                  cn(
                    'group relative flex items-center transition-all select-none',
                    isCollapsed && !isMobileOpen
                      ? 'justify-center py-1'
                      : 'gap-3.5 rounded-xl px-3 py-2.5 text-xs font-semibold'
                  )
                }
              >
                {/* When collapsed: round icon pill */}
                {isCollapsed && !isMobileOpen ? (
                  <div
                    className={cn(
                      'w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200',
                      isActive
                        ? 'bg-[#D2F822] text-[#121215] shadow-lg shadow-[#D2F822]/25 scale-105'
                        : 'text-[#8E8E98] hover:text-[#F4F4F6] hover:bg-[#25252C]'
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                ) : (
                  <>
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0',
                        isActive
                          ? 'bg-[#D2F822] text-[#121215] shadow-md shadow-[#D2F822]/20'
                          : 'text-[#8E8E98] group-hover:text-[#F4F4F6]'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span
                      className={cn(
                        'truncate text-xs font-medium',
                        isActive ? 'text-[#F4F4F6] font-bold' : 'text-[#8E8E98] group-hover:text-[#F4F4F6]'
                      )}
                    >
                      {item.title}
                    </span>

                    {item.badge && (
                      <span className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-mono bg-[#25252C] text-[#D2F822]">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}

                {/* Collapsed Tooltip */}
                {isCollapsed && !isMobileOpen && (
                  <div className="absolute left-full ml-3 hidden rounded-xl bg-[#1C1C21] border border-white/[0.1] px-3 py-1.5 text-xs font-medium text-white shadow-2xl group-hover:block z-50 whitespace-nowrap">
                    {item.title}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls: Theme Toggle & Logout */}
      <div className="pt-4 border-t border-white/[0.06] space-y-3 flex flex-col items-center">
        {/* Dark/Light Mode Pill Switch */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          aria-pressed={!isDark}
          className={cn(
            'relative w-11 h-6 rounded-full border p-0.5 flex items-center transition-colors',
            isDark ? 'bg-[#1C1C21] border-white/[0.08]' : 'bg-[#E2E8F0] border-black/[0.12]',
          )}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className={cn(
              'w-5 h-5 rounded-full flex items-center justify-center text-[10px]',
              isDark
                ? 'bg-[#25252C] text-[#D2F822] translate-x-0'
                : 'bg-[#D2F822] text-[#121215] translate-x-5'
            )}
          >
            {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
          </motion.div>
        </button>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#8E8E98] hover:text-[#EF4444] hover:bg-[#25252C] transition-colors"
          title="Logout"
        >
          <Power className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Default compact or expandable) */}
      <aside
        className={cn(
          'hidden md:block shrink-0 transition-all duration-300 ease-in-out z-30',
          isCollapsed ? 'w-20' : 'w-60'
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Backdrop & Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative h-full w-64 max-w-[85vw]"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

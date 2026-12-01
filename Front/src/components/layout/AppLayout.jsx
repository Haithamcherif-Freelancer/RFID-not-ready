import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlobalSearchModal } from './GlobalSearchModal';
import { ToastContainer } from '../common/ToastContainer';
import { pageTransitionVariants } from '../../animations/variants';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/cn';

export function AppLayout() {
  const { isDark } = useTheme();
  // Start with collapsed icon sidebar (identical to reference photo)
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();

  return (
    <div className={cn(
      'flex min-h-screen font-sans selection:bg-[#D2F822] selection:text-black transition-colors duration-200',
      isDark ? 'bg-[#121215] text-[#F4F4F6]' : 'bg-[#F5F7FA] text-[#111827]',
    )}>
      {/* Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <Topbar
          setIsMobileOpen={setIsMobileOpen}
          onOpenSearchModal={() => setIsSearchOpen(true)}
        />

        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1560px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageTransitionVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Command Palette */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      {/* Floating System Toasts */}
      <ToastContainer />
    </div>
  );
}

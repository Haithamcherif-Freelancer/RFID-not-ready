import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, AlertOctagon, X } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { cn } from '../../utils/cn';

export function ToastContainer() {
  const { toasts, removeToast } = useNotifications();

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 text-[#D2F822] shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />,
    danger: <AlertOctagon className="h-5 w-5 text-rose-400 shrink-0" />,
    info: <Info className="h-5 w-5 text-[#38BDF8] shrink-0" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'pointer-events-auto flex items-center gap-3 p-4 rounded-2xl border border-white/[0.1] bg-[#1B1B20]/95 backdrop-blur-md shadow-2xl text-sm font-medium text-[#F4F4F6]'
            )}
          >
            {iconMap[toast.type] || iconMap.info}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded text-[#8E8E98] hover:text-[#F4F4F6]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

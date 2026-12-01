import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#121215] flex items-center justify-center px-6 selection:bg-[#D2F822] selection:text-black">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center max-w-md"
      >
        {/* Glowing 404 */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative mb-8"
        >
          <span className="text-[9rem] font-black text-transparent bg-clip-text bg-gradient-to-b from-[#D2F822] to-[#D2F822]/10 leading-none select-none font-mono">
            404
          </span>
          {/* Glow behind the text */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-48 h-24 bg-[#D2F822]/10 rounded-full blur-3xl" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span className="text-amber-400 text-sm font-semibold uppercase tracking-widest font-mono">
              Page Not Found
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#F4F4F6] mb-3">
            Route does not exist
          </h1>
          <p className="text-[#8E8E98] text-sm leading-relaxed mb-8">
            The page you're looking for has been moved or does not exist in the WareHub portal.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold rounded-full transition-all shadow-[0_0_20px_rgba(210,248,34,0.25)]"
          >
            <Home className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-12 text-[#8E8E98]/40 text-xs tracking-widest uppercase font-mono"
        >
          WareHub · AH Smart Warehouse System
        </motion.p>
      </motion.div>
    </div>
  );
}

import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  darkMode: boolean;
}

export default function EmptyState({ title, description, darkMode }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col items-center justify-center p-10 rounded-2xl text-center space-y-4 max-w-sm mx-auto ${
        darkMode ? 'text-zinc-400' : 'text-slate-500'
      }`}
    >
      <div className="relative flex items-center justify-center">
        {/* Ambient subtle blur glow backdrop */}
        <div className={`absolute w-20 h-20 rounded-full blur-2xl opacity-20 transition-all duration-500 ${
          darkMode ? 'bg-orange-500/30' : 'bg-blue-500/20'
        }`} />
        
        {/* Outer dotted circles */}
        <div className={`absolute w-24 h-24 rounded-full border border-dashed animate-spin-slow ${
          darkMode ? 'border-zinc-800' : 'border-slate-100'
        }`} style={{ animationDuration: '40s' }} />

        {/* Minimalist Tech-styled Container Box */}
        <div className={`relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-xs transition-all duration-300 ${
          darkMode ? 'bg-zinc-800 text-zinc-500' : 'bg-slate-50 text-slate-400'
        }`}>
          <Inbox className="w-6 h-6" />
        </div>
        
        <motion.div
          animate={{ y: [0, -2, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="absolute -top-1 -right-1"
        >
          <Sparkles className={`w-4 h-4 ${
            darkMode ? 'text-orange-400' : 'text-[#002FA7]'
          }`} />
        </motion.div>
      </div>

      <div className="space-y-1 mt-2">
        <h4 className={`text-[13px] font-semibold tracking-tight transition-all ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
          {title}
        </h4>
        <p className="text-[11px] opacity-70 leading-relaxed max-w-[240px] mx-auto">
          {description}
        </p>
      </div>
    </motion.div>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ShieldCheck, HelpCircle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
  darkMode: boolean;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  type = 'warning',
  onConfirm,
  onCancel,
  darkMode,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  // Header icon & color based on type
  const getColors = () => {
    switch (type) {
      case 'danger':
        return {
          icon: <AlertTriangle className="w-6 h-6 text-rose-500" />,
          btnConfirm: 'bg-rose-600 hover:bg-rose-700 text-white',
          badge: 'bg-rose-500/10 text-rose-500',
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-6 h-6 text-amber-500" />,
          btnConfirm: darkMode ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'bg-[#002FA7] hover:bg-[#002585] text-white',
          badge: 'bg-amber-500/10 text-amber-500',
        };
      case 'info':
      default:
        return {
          icon: <HelpCircle className="w-6 h-6 text-blue-500" />,
          btnConfirm: darkMode ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'bg-[#002FA7] hover:bg-[#002585] text-white',
          badge: 'bg-blue-500/10 text-blue-500',
        };
    }
  };

  const { icon, btnConfirm, badge } = getColors();

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Dialog container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className={`relative w-full max-w-md overflow-hidden rounded-2xl shadow-xl border ${
            darkMode 
              ? 'bg-zinc-900 border-zinc-800 text-zinc-100' 
              : 'bg-white border-slate-100 text-slate-800'
          }`}
        >
          {/* Header banner background ornament */}
          <div className={`absolute top-0 left-0 right-0 h-1.5 ${
            type === 'danger' ? 'bg-rose-600' : type === 'warning' ? 'bg-amber-500' : 'bg-blue-600'
          }`} />

          {/* Close Button */}
          <button
            onClick={onCancel}
            className={`absolute top-4 right-4 p-1 rounded-full transition-all cursor-pointer ${
              darkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'
            }`}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6 pt-8 space-y-4">
            <div className="flex gap-4">
              <div className={`p-2.5 rounded-xl h-fit shrink-0 ${badge}`}>
                {icon}
              </div>
              <div className="space-y-1">
                <h3 className="text-[15px] font-bold tracking-tight">
                  {title}
                </h3>
                <p className={`text-[12px] leading-relaxed opacity-75 ${
                  darkMode ? 'text-zinc-400' : 'text-slate-600'
                }`}>
                  {message}
                </p>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onCancel}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                  darkMode 
                    ? 'border-zinc-800 bg-zinc-800 hover:bg-zinc-750 text-zinc-300' 
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                {cancelText}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onConfirm();
                  onCancel();
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer ${btnConfirm}`}
              >
                {confirmText}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

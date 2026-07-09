import React from 'react';
import { motion } from 'motion/react';

interface SkeletonLoaderProps {
  type: 'grid' | 'table' | 'chart' | 'detail';
  darkMode: boolean;
}

export default function SkeletonLoader({ type, darkMode }: SkeletonLoaderProps) {
  // Common shimmering animation or pulse
  const shimmerClass = darkMode 
    ? 'bg-zinc-800/60 animate-pulse' 
    : 'bg-slate-100 animate-pulse';

  const subShimmerClass = darkMode
    ? 'bg-zinc-700/50'
    : 'bg-slate-200/60';

  if (type === 'grid') {
    return (
      <div className="space-y-6">
        {/* Skeleton Top Row Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`p-5 rounded-xl shadow-xs space-y-3 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
              <div className="flex justify-between items-center">
                <div className={`h-6 w-16 rounded ${shimmerClass}`} />
                <div className={`h-5 w-5 rounded-full ${shimmerClass}`} />
              </div>
              <div className={`h-3 w-28 rounded ${subShimmerClass} animate-pulse`} />
              <div className={`h-2.5 w-3/4 rounded ${subShimmerClass} animate-pulse`} />
            </div>
          ))}
        </div>

        {/* Skeleton Main Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`lg:col-span-2 p-5 rounded-xl shadow-xs space-y-4 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
            <div className="flex items-center gap-2">
              <div className={`h-5 w-5 rounded-full ${shimmerClass}`} />
              <div className={`h-4 w-32 rounded ${shimmerClass}`} />
            </div>
            <div className="space-y-3 pt-2">
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex items-center justify-between py-3 border-b border-slate-100/40 dark:border-zinc-800/20">
                  <div className="space-y-1.5 flex-1">
                    <div className={`h-4 w-1/3 rounded ${shimmerClass}`} />
                    <div className={`h-3 w-1/4 rounded ${subShimmerClass} animate-pulse`} />
                  </div>
                  <div className={`h-7 w-16 rounded-lg ${shimmerClass}`} />
                </div>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-xl shadow-xs space-y-4 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
            <div className="flex items-center gap-2">
              <div className={`h-5 w-5 rounded-full ${shimmerClass}`} />
              <div className={`h-4 w-24 rounded ${shimmerClass}`} />
            </div>
            <div className="space-y-3.5 pt-1">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="flex gap-3">
                  <div className={`h-8 w-8 rounded-lg ${shimmerClass}`} />
                  <div className="space-y-1 flex-1">
                    <div className={`h-3.5 w-1/2 rounded ${shimmerClass}`} />
                    <div className={`h-2.5 w-3/4 rounded ${subShimmerClass} animate-pulse`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className={`p-5 rounded-xl shadow-xs space-y-4 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100/40 dark:border-zinc-800/20">
          <div className="flex gap-2">
            <div className={`h-8 w-24 rounded-lg ${shimmerClass}`} />
            <div className={`h-8 w-32 rounded-lg ${shimmerClass}`} />
          </div>
          <div className={`h-8 w-48 rounded-lg ${shimmerClass}`} />
        </div>
        <div className="space-y-3.5">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-center gap-3 flex-1">
                <div className={`h-9 w-9 rounded-full ${shimmerClass}`} />
                <div className="space-y-1.5 flex-1">
                  <div className={`h-4 w-1/4 rounded ${shimmerClass}`} />
                  <div className={`h-3 w-1/3 rounded ${subShimmerClass} animate-pulse`} />
                </div>
              </div>
              <div className={`h-3 w-20 rounded ${shimmerClass} hidden sm:block`} />
              <div className={`h-6 w-16 rounded-full ${shimmerClass}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((card) => (
          <div key={card} className={`p-5 rounded-xl shadow-xs space-y-6 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`h-5 w-5 rounded-full ${shimmerClass}`} />
                <div className={`h-4 w-36 rounded ${shimmerClass}`} />
              </div>
              <div className={`h-6 w-16 rounded ${subShimmerClass} animate-pulse`} />
            </div>
            
            {/* Simulated Chart Container */}
            <div className="relative h-60 w-full rounded-lg flex items-end justify-between p-4 bg-slate-50/50 dark:bg-zinc-950/20">
              {[35, 60, 45, 80, 55, 90, 70, 85].map((height, i) => (
                <div key={i} className="flex flex-col items-center gap-2 flex-1 mx-1">
                  <div 
                    style={{ height: `${height}%` }} 
                    className={`w-full rounded-t-md opacity-70 ${shimmerClass}`} 
                  />
                  <div className={`h-2.5 w-6 rounded ${subShimmerClass}`} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Detail / Form Skeleton view
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className={`lg:col-span-2 p-5 rounded-xl shadow-xs space-y-5 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
        <div className={`h-5 w-40 rounded ${shimmerClass}`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((f) => (
            <div key={f} className="space-y-2">
              <div className={`h-3 w-16 rounded ${subShimmerClass}`} />
              <div className={`h-9 w-full rounded-lg ${shimmerClass}`} />
            </div>
          ))}
        </div>
        <div className="space-y-2 pt-2">
          <div className={`h-3 w-16 rounded ${subShimmerClass}`} />
          <div className={`h-20 w-full rounded-lg ${shimmerClass}`} />
        </div>
        <div className="flex justify-end gap-2">
          <div className={`h-8 w-16 rounded-lg ${shimmerClass}`} />
          <div className={`h-8 w-24 rounded-lg ${shimmerClass}`} />
        </div>
      </div>
      <div className={`p-5 rounded-xl shadow-xs space-y-4 ${darkMode ? 'bg-zinc-900/40' : 'bg-white'}`}>
        <div className={`h-5 w-24 rounded ${shimmerClass}`} />
        {[1, 2, 3].map((r) => (
          <div key={r} className="p-3.5 rounded-lg border border-slate-100/40 dark:border-zinc-800/20 space-y-2">
            <div className={`h-4 w-20 rounded ${shimmerClass}`} />
            <div className={`h-2.5 w-full rounded ${subShimmerClass}`} />
            <div className={`h-2.5 w-3/4 rounded ${subShimmerClass}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

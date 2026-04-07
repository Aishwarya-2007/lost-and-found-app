import React from 'react';

export default function SkeletonItemCard() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-[4/3] bg-slate-200"></div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="h-6 bg-slate-200 rounded-lg w-3/4 mb-4"></div>
        <div className="flex gap-2 mb-4 mt-auto">
          <div className="h-6 bg-slate-200 rounded-lg w-16"></div>
          <div className="h-6 bg-slate-200 rounded-lg w-20"></div>
        </div>
        <div className="pt-4 border-t border-slate-100 flex justify-between">
          <div className="h-4 bg-slate-200 rounded w-24"></div>
        </div>
      </div>
    </div>
  );
}

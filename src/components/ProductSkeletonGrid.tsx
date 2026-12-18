import React from 'react';

export const ProductSkeletonGrid: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="bg-white border border-zinc-200 rounded-lg overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] w-full bg-zinc-200/70" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-28 bg-zinc-200 rounded" />
            <div className="h-5 w-3/4 bg-zinc-200 rounded" />
            <div className="h-4 w-full bg-zinc-100 rounded" />
            <div className="pt-4 flex items-center justify-between border-t border-zinc-100">
              <div className="h-5 w-24 bg-zinc-200 rounded" />
              <div className="h-8 w-20 bg-zinc-200 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};


import React from 'react';
import Skeleton from '../ui/Skeleton';

const LookCardSkeleton = (): React.ReactNode => {
  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="h-7 w-2/3" />
        </div>
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="grid grid-cols-3 gap-1 px-4 pb-4 mt-auto">
        <Skeleton className="aspect-square rounded-lg" />
        <Skeleton className="aspect-square rounded-lg" />
        <Skeleton className="aspect-square rounded-lg" />
      </div>
    </div>
  );
};

export default LookCardSkeleton;

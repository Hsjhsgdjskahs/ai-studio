
import React from 'react';
import Skeleton from '../ui/Skeleton';

const ProductCardSkeleton = (): React.ReactNode => {
  return (
    <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <Skeleton className="w-full h-72" />
      <div className="p-4 border-t border-slate-100 dark:border-slate-800">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-3" />
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-8 w-1/4" />
        </div>
      </div>
    </div>
  );
};

export default ProductCardSkeleton;

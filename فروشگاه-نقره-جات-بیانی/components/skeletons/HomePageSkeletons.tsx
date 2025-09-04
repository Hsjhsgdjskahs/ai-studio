
import React from 'react';
import Skeleton from '../ui/Skeleton';
import ProductCardSkeleton from './ProductCardSkeleton';

export const FeaturedLookSkeleton = (): React.ReactNode => (
  <div className="grid md:grid-cols-2 gap-10 items-center">
    <div className="text-center md:text-right">
        <Skeleton className="h-5 w-32 mx-auto md:mx-0" />
        <Skeleton className="h-12 w-3/4 mt-3 mx-auto md:mx-0" />
        <Skeleton className="h-5 w-full my-6 mx-auto md:mx-0" />
        <Skeleton className="h-5 w-5/6 my-1 mx-auto md:mx-0" />
        <Skeleton className="h-12 w-48 mt-6 mx-auto md:mx-0" />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-4">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
      <div className="space-y-4 pt-12">
        <ProductCardSkeleton />
      </div>
    </div>
  </div>
);

export const TrendForecastSkeleton = (): React.ReactNode => (
  <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 md:p-12 shadow-lg overflow-hidden animate-pulse">
    <div className="relative z-10 text-center max-w-4xl mx-auto">
        <div className="flex justify-center items-center gap-3 mb-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-10 w-80" />
      </div>
      <Skeleton className="h-8 w-64 mx-auto mt-6" />
      <Skeleton className="h-6 w-full max-w-2xl mx-auto my-5" />
      <Skeleton className="h-6 w-3/4 max-w-2xl mx-auto my-1" />
      <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

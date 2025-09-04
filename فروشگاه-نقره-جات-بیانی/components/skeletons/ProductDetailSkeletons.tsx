
import React from 'react';
import Skeleton from '../ui/Skeleton';
import ProductCardSkeleton from './ProductCardSkeleton';

export const StyleSuggestionSkeleton = (): React.ReactNode => (
  <div className="text-center">
    <div className="flex items-center justify-center gap-3 mb-10">
      <Skeleton className="h-8 w-8" />
      <Skeleton className="h-9 w-72" />
    </div>
    <Skeleton className="h-16 w-full max-w-3xl mx-auto mb-10" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8 max-w-3xl mx-auto">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
    </div>
  </div>
);

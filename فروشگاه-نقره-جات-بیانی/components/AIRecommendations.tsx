
import React from 'react';
import { Product } from '../types';
import ProductCard from './ProductCard';
import { Sparkles } from 'lucide-react';
import ProductCardSkeleton from './skeletons/ProductCardSkeleton';

interface AIRecommendationsProps {
  products: Product[];
  isLoading: boolean;
}

const AIRecommendations: React.FC<AIRecommendationsProps> = ({ products, isLoading }) => {
  if (isLoading) {
    return (
      <section>
        <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-10 flex items-center justify-center gap-3">
          <Sparkles className="text-slate-500 dark:text-slate-400" />
          پیشنهاد هوشمند برای شما
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null; // Don't show the section if there are no recommendations
  }

  return (
    <section>
      <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-10 flex items-center justify-center gap-3">
        <Sparkles className="text-slate-500 dark:text-slate-400" />
        پیشنهاد هوشمند برای شما
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default AIRecommendations;

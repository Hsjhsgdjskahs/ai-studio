
import React, { useEffect } from 'react';
import { useProducts } from '../context/ProductContext';
import LookCard from '../components/LookCard';
import { Palmtree } from 'lucide-react';
import LookCardSkeleton from '../components/skeletons/LookCardSkeleton';

const ShopTheLookPage = (): React.ReactNode => {
  const { curatedLooks, fetchLooks, areLooksLoading } = useProducts();

  useEffect(() => {
    fetchLooks();
  }, [fetchLooks]);

  return (
    <div>
      <div className="border-b border-slate-200 dark:border-slate-700/80 pb-6 mb-10 text-center">
        <div className="flex justify-center items-center gap-3 mb-2">
            <Palmtree size={40} className="text-slate-600 dark:text-slate-300" />
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white text-glow">خرید بر اساس استایل</h1>
        </div>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl mx-auto">
            از استایل‌های منتخب ما که توسط هوش مصنوعی و با الهام از ترندهای روز طراحی شده‌اند، ایده بگیرید و خرید کنید.
        </p>
      </div>

      {areLooksLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <LookCardSkeleton />
            <LookCardSkeleton />
            <LookCardSkeleton />
        </div>
      ) : curatedLooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {curatedLooks.map((look, index) => (
            <div key={index} className="reveal-on-scroll" style={{ transitionDelay: `${index * 100}ms`}}>
                <LookCard look={look} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 fade-in-up">
          <p className="text-xl text-slate-500 dark:text-slate-400">در حال حاضر استایلی برای نمایش وجود ندارد.</p>
        </div>
      )}
    </div>
  );
};

export default ShopTheLookPage;
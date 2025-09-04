
import React, { useState } from 'react';
import { useProducts } from '../context/ProductContext';
import { getStyleAdvice } from '../services/geminiService';
import Button from './ui/Button';
import ProductCard from './ProductCard';
import Loader from './ui/Loader';
import { Sparkles, Wand2 } from 'lucide-react';
import { Product } from '../types';

interface AdviceResult {
  advice: string;
  products: Product[];
}

const StyleAdvisorComponent = (): React.ReactNode => {
  const { products: allProducts } = useProducts();
  const [outfit, setOutfit] = useState('');
  const [occasion, setOccasion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AdviceResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outfit.trim() && !occasion.trim()) {
      setError('لطفاً حداقل یکی از فیلدها را برای دریافت پیشنهاد پر کنید.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    const cacheKey = `styleAdvice-${outfit.trim()}-${occasion.trim()}`;
    const cachedResult = localStorage.getItem(cacheKey);

    if (cachedResult) {
      try {
        const parsedResult = JSON.parse(cachedResult);
        setResult(parsedResult);
        setIsLoading(false);
        return; 
      } catch (e) {
        console.error("Failed to parse cached style advice:", e);
        localStorage.removeItem(cacheKey);
      }
    }

    try {
      const { advice, recommendedIds } = await getStyleAdvice(outfit, occasion, allProducts);
      if (recommendedIds.length > 0) {
        const recommendedProducts = allProducts.filter(p => recommendedIds.includes(p.id));
        const newResult = { advice, products: recommendedProducts };
        setResult(newResult);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(newResult));
        } catch (e) {
          console.error("Failed to cache style advice:", e);
        }
      } else {
        setError(advice || 'پیشنهادی متناسب با درخواست شما یافت نشد.');
      }
    } catch (err) {
      setError('خطایی در ارتباط با هوش مصنوعی رخ داد. لطفاً دوباره تلاش کنید.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-gradient-to-br dark:from-slate-900/50 dark:to-slate-950/50 border border-slate-200 dark:border-[hsl(var(--primary-hue),_50%,_30%)] rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-lg relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-100/20 dark:from-slate-800/20 via-transparent to-transparent"></div>
      <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-slate-400/10 dark:bg-[hsl(var(--primary-hue),50%,50%,0.05)] blur-3xl opacity-50"></div>
      <div className="relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex justify-center items-center gap-3 mb-4">
              <Wand2 size={32} className="text-slate-600 dark:text-slate-300" />
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-glow">استایلیست هوشمند شما</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            به هوش مصنوعی ما بگویید چه لباسی پوشیده‌اید و به چه مناسبتی می‌روید تا بهترین جواهرات نقره را برای تکمیل استایل شما پیشنهاد دهیم.
          </p>
          <form onSubmit={handleGetAdvice} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <textarea
                value={outfit}
                onChange={(e) => setOutfit(e.target.value)}
                placeholder="مثال: یک پیراهن مشکی بلند و ساده"
                aria-label="توضیحات لباس"
                rows={3}
                className="luxe-textarea resize-none"
              />
              <textarea
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="مثال: مهمانی رسمی شبانه"
                aria-label="مناسبت"
                rows={3}
                className="luxe-textarea resize-none"
              />
            </div>
             {error && <p className="error-text">{error}</p>}
            <Button type="submit" variant="primary" isLoading={isLoading} className="px-10 py-3 text-lg">
              <Sparkles size={20} />
              دریافت پیشنهاد
            </Button>
          </form>

          
          {isLoading && (
            <Loader text="هوش مصنوعی در حال بررسی استایل شما و یافتن بهترین جواهرات است..." />
          )}

          {result && (
            <div className="mt-12 text-center fade-in-up">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">پیشنهاد ما برای شما</h3>
              <p className="text-slate-700 dark:text-slate-200 text-lg max-w-2xl mx-auto mb-10 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">{result.advice}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {result.products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StyleAdvisor = React.memo(StyleAdvisorComponent);
export default StyleAdvisor;
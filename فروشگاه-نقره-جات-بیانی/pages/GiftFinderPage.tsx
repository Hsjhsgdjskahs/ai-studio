import React, { useState } from 'react';
import { useProducts } from '../context/ProductContext';
import { getGiftRecommendation } from '../services/geminiService';
import Button from '../components/ui/Button';
import ProductCard from '../components/ProductCard';
import Loader from '../components/ui/Loader';
import { Sparkles, Gift } from 'lucide-react';
import { Product } from '../types';
import Section from '../components/Section';
import Input from '../components/ui/Input';

interface GiftResult {
  advice: string;
  products: Product[];
}

const GiftFinderPage = (): React.ReactNode => {
  const { products: allProducts } = useProducts();
  const [occasion, setOccasion] = useState('');
  const [recipientStyle, setRecipientStyle] = useState('');
  const [relationship, setRelationship] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GiftResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGetAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occasion.trim() && !recipientStyle.trim() && !relationship.trim()) {
      setError('لطفاً حداقل یکی از فیلدها را برای دریافت پیشنهاد پر کنید.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const { advice, recommendedIds } = await getGiftRecommendation(occasion, recipientStyle, relationship, allProducts);
      if (recommendedIds && recommendedIds.length > 0) {
        const recommendedProducts = allProducts.filter(p => recommendedIds.includes(p.id));
        setResult({ advice, products: recommendedProducts });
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
    <div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-lg">
        <div className="max-w-3xl mx-auto text-center">
            <div className="flex justify-center items-center gap-3 mb-4">
                <Gift size={32} className="text-slate-600 dark:text-slate-300" />
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-glow">راهنمای هوشمند هدیه</h1>
            </div>
            <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">
            نمی‌دانید چه هدیه‌ای بخرید؟ به ما بگویید برای چه کسی و چه مناسبتی هدیه می‌خواهید تا بهترین گزینه‌ها را به شما پیشنهاد دهیم.
            </p>
            <form onSubmit={handleGetAdvice} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-right">
                <Input label="مناسبت" value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="مثال: تولد، سالگرد ازدواج" />
                <Input label="استایل گیرنده" value={recipientStyle} onChange={(e) => setRecipientStyle(e.target.value)} placeholder="مثال: کلاسیک، مدرن، هنری" />
                <Input label="رابطه شما با او" value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder="مثال: دوست، مادر، همسر" />
            </div>
            {error && <p className="error-text text-center">{error}</p>}
            <Button type="submit" variant="primary" isLoading={isLoading} className="px-10 py-3 text-lg">
                <Sparkles size={20} />
                پیدا کردن هدیه
            </Button>
            </form>
        </div>
        </div>
        
        {isLoading && (
            <Section>
                <Loader text="هوش مصنوعی در حال جستجو برای یافتن هدیه‌ای بی‌نظیر است..." />
            </Section>
        )}

        {result && (
            <Section>
                <div className="mt-4 text-center fade-in-up">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">پیشنهاد ویژه ما برای شما</h3>
                    <p className="text-slate-700 dark:text-slate-200 text-lg max-w-3xl mx-auto mb-10 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">{result.advice}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {result.products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                    </div>
                </div>
            </Section>
        )}
    </div>
  );
};

export default GiftFinderPage;
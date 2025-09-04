
import React, { useState, useEffect, useRef } from 'react';
import { useProducts } from '../context/ProductContext';
import { getRecommendationsFromImage } from '../services/geminiService';
import { Product } from '../types';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import ProductCard from '../components/ProductCard';
import { Sparkles, Camera, UploadCloud, X } from 'lucide-react';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
  
interface RecommendationResult {
  analysis: string;
  products: Product[];
}

const loadingMessages = [
    "در حال تحلیل استایل تصویر...",
    "شناسایی پالت رنگی و بافت‌ها...",
    "جستجو در کلکسیون برای یافتن بهترین‌ها...",
    "آماده‌سازی پیشنهادات شخصی‌سازی شده...",
];

const AIVisualSearchPage = (): React.ReactNode => {
  const { products: allProducts } = useProducts();
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageIntervalRef = useRef<number | null>(null);

  const stopLoadingMessages = () => {
    if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
  };

  useEffect(() => {
    return () => stopLoadingMessages();
  }, []);
  
  const startLoadingMessages = () => {
    let index = 0;
    setLoadingMessage(loadingMessages[index]);
    messageIntervalRef.current = window.setInterval(() => {
        index = (index + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[index]);
    }, 3000);
  };
  
  const handleFileChange = (files: FileList | null) => {
    const file = files?.[0];
    setError(null);
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError(`فرمت فایل نامعتبر است. لطفاً از فرمت‌های مجاز (JPG, PNG, WebP) استفاده کنید.`);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(`حجم فایل نباید بیشتر از ${MAX_FILE_SIZE_MB} مگابایت باشد.`);
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };
  
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFileChange(e.dataTransfer.files);
  };
  
  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setError('لطفاً یک تصویر برای تحلیل آپلود کنید.');
      return;
    }
    setError(null);
    setResult(null);
    setIsLoading(true);
    startLoadingMessages();

    try {
      const base64String = await toBase64(imageFile);
      const { analysis, recommendedIds } = await getRecommendationsFromImage(base64String, imageFile.type, prompt, allProducts);
      
      if (recommendedIds && recommendedIds.length > 0) {
        const recommendedProducts = allProducts.filter(p => recommendedIds.includes(p.id));
        setResult({ analysis, products: recommendedProducts });
      } else {
        setError(analysis || 'پیشنهادی متناسب با تصویر شما یافت نشد.');
      }
    } catch (err: any) {
      setError(err.message || 'خطا در ارتباط با هوش مصنوعی. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsLoading(false);
      stopLoadingMessages();
    }
  };

  return (
    <div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-lg">
            <div className="max-w-3xl mx-auto text-center">
                 <div className="flex justify-center items-center gap-3 mb-4">
                    <Camera size={32} className="text-slate-600 dark:text-slate-300" />
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-glow">جستجوی بصری با AI</h1>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-2xl mx-auto">
                    یک عکس از استایل، لباس یا هر الهام دیگری آپلود کنید تا جواهرات متناسب با آن را به شما پیشنهاد دهیم.
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <input type="file" ref={fileInputRef} onChange={(e) => handleFileChange(e.target.files)} className="hidden" accept={ALLOWED_MIME_TYPES.join(',')} />
                        <div 
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onClick={() => !imagePreview && fileInputRef.current?.click()}
                            className={`relative cursor-pointer bg-slate-100 dark:bg-slate-800/50 border-2 border-dashed rounded-lg p-6 text-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500 transition-all min-h-[180px] flex items-center justify-center ${error ? 'border-red-500/70' : 'border-slate-300 dark:border-slate-600'}`}
                        >
                            {imagePreview ? (
                                <>
                                  <img src={imagePreview} alt="پیش‌نمایش آپلود" className="max-h-48 mx-auto rounded-md" />
                                  <button type="button" onClick={clearImage} className="absolute top-3 right-3 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition-colors">
                                    <X size={16} />
                                  </button>
                                </>
                            ) : (
                                <div className="flex flex-col items-center gap-2">
                                    <UploadCloud size={32} />
                                    <span>برای آپلود، تصویر را اینجا بکشید یا کلیک کنید</span>
                                    <span className="text-xs text-slate-400 dark:text-slate-500">حداکثر حجم: {MAX_FILE_SIZE_MB} مگابایت</span>
                                </div>
                            )}
                        </div>
                         {error && <p className="error-text text-center">{error}</p>}
                    </div>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="توضیحات بیشتر (اختیاری): مثال: برای یک مهمانی رسمی"
                        aria-label="توضیحات بیشتر"
                        rows={2}
                        className="luxe-textarea resize-none"
                    />
                    <Button type="submit" variant="primary" isLoading={isLoading} disabled={!imageFile} className="px-10 py-3 text-lg">
                        <Sparkles size={20} />
                        پیدا کردن جواهرات
                    </Button>
                </form>
            </div>
        </div>

        <div className="mt-12 text-center">
            {isLoading && <Loader text={loadingMessage} />}
            
            {result && (
                <div className="fade-in-up">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">پیشنهاد استایلیست ما</h2>
                    <p className="text-slate-700 dark:text-slate-200 text-lg max-w-3xl mx-auto mb-10 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">{result.analysis}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {result.products.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default AIVisualSearchPage;
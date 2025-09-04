import React, { useState, useRef, useEffect } from 'react';
import { generateTrendForecast } from '../../services/geminiService';
import { TrendForecast } from '../../types';
import Button from '../ui/Button';
import Loader from '../ui/Loader';
import { TrendingUp, Sparkles } from 'lucide-react';

const loadingMessages = [
    "در حال جمع‌آوری داده‌های بازار...",
    "تحلیل الگوهای نوظهور در صنعت مد...",
    "بررسی ترندهای شبکه‌های اجتماعی...",
    "تدوین پیش‌بینی نهایی...",
];

const AITrendForecasterComponent = (): React.ReactNode => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [forecast, setForecast] = useState<TrendForecast | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const messageIntervalRef = useRef<number | null>(null);

  const stopLoadingMessages = () => {
    if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
        messageIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopLoadingMessages();
    };
  }, []);

  const startLoadingMessages = () => {
    let messageIndex = 0;
    setLoadingMessage(loadingMessages[messageIndex]);
    messageIntervalRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[messageIndex]);
    }, 2500);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setForecast(null);
    setError(null);
    startLoadingMessages();
    try {
      const generatedForecast = await generateTrendForecast();
      setForecast(generatedForecast);
    } catch (e: any) {
      setError(e.message || "خطا در ارتباط با سرویس هوش مصنوعی.");
    } finally {
      setIsGenerating(false);
      stopLoadingMessages();
    }
  };

  return (
    <div className="space-y-5 bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 relative h-full flex flex-col">
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
        <TrendingUp size={20} className="text-slate-500 dark:text-slate-400" />
        پیش‌بینی ترند با هوش مصنوعی
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        با یک کلیک، ترندهای فصل آینده در صنعت جواهرات نقره را کشف کنید.
      </p>
      
      <div className="flex-grow flex flex-col justify-center items-center">
        {isGenerating ? (
            <Loader text={loadingMessage} />
        ) : forecast ? (
          <div className="w-full text-right fade-in-up space-y-4">
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">{forecast.title}</h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{forecast.forecast}</p>
            <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-sm text-slate-500 dark:text-slate-400">کلمات کلیدی:</span>
                {forecast.keywords.map(keyword => (
                    <span key={keyword} className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium px-2.5 py-1 rounded-full">{keyword}</span>
                ))}
            </div>
          </div>
        ) : (
            <div className="text-center">
                <p className="text-slate-500 dark:text-slate-400 mb-4">برای شروع تحلیل، دکمه زیر را فشار دهید.</p>
            </div>
        )}
      </div>

      <Button
        onClick={handleGenerate}
        isLoading={isGenerating}
        className="w-full mt-5"
        variant="secondary"
      >
        <Sparkles size={16} />
        اکنون پیش‌بینی کن
      </Button>

      {error && <p className="text-center text-red-500 dark:text-red-400 text-sm mt-3">{error}</p>}
    </div>
  );
};

const AITrendForecaster = React.memo(AITrendForecasterComponent);
export default AITrendForecaster;


import React, { useState, useMemo, useEffect } from 'react';
import { useProducts } from '../../context/ProductContext';
import { generateMarketingCopy } from '../../services/geminiService';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import { Sparkles, Copy, Instagram } from 'lucide-react';
import Loader from '../ui/Loader';

// A simple SVG for Twitter/X
const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
        <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865l8.875 11.633Z"/>
    </svg>
);

interface AIMarketingAssistantProps {
    productForMarketingId: string | null;
    onGenerationComplete: () => void;
}

const AIMarketingAssistantComponent: React.FC<AIMarketingAssistantProps> = ({ productForMarketingId, onGenerationComplete }) => {
  const { products } = useProducts();
  const { showToast } = useToast();
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copy, setCopy] = useState<{ instagram: string; tweet: string } | null>(null);

  const selectedProduct = useMemo(
    () => products.find(p => p.id === selectedProductId),
    [products, selectedProductId]
  );
  
  const handleGenerate = async () => {
    if (!selectedProduct) {
      alert('لطفاً یک محصول را برای تولید محتوا انتخاب کنید.');
      return;
    }

    setIsGenerating(true);
    setCopy(null);
    try {
      const generatedCopy = await generateMarketingCopy(selectedProduct);
      setCopy(generatedCopy);
    } catch (e) {
      console.error(e);
      showToast("خطا در ارتباط با سرویس هوش مصنوعی.", 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (productForMarketingId) {
        setSelectedProductId(productForMarketingId);
        setCopy(null); // Reset previous results if any
    }
  }, [productForMarketingId]);
  
  useEffect(() => {
    // Automatically trigger generation if the selectedProduct is the one we were told to generate for
    if (productForMarketingId && selectedProduct && selectedProduct.id === productForMarketingId) {
        handleGenerate();
        onGenerationComplete(); // Reset the trigger in the parent component
    }
  }, [selectedProduct, productForMarketingId, onGenerationComplete]);


  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    showToast(`متن ${type} کپی شد!`, 'success');
  };

  return (
    <div className="space-y-5 bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 relative">
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
        <Sparkles size={20} className="text-slate-500 dark:text-slate-400" />
        دستیار بازاریابی هوشمند
      </h3>
      <div className="space-y-4">
        <div>
          <label htmlFor="product-select" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
            ۱. یک محصول را انتخاب کنید (یا از لیست محصولات انتخاب کنید)
          </label>
          <select
            id="product-select"
            value={selectedProductId}
            onChange={(e) => {
                setSelectedProductId(e.target.value);
                setCopy(null); // Reset results on new selection
            }}
            className="luxe-select"
          >
            <option value="">-- انتخاب محصول --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        
        {selectedProduct && (
            <div className="bg-slate-100 dark:bg-slate-800/50 p-3 rounded-lg flex items-center gap-4 border border-slate-200 dark:border-slate-700/60 fade-in-up">
                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-16 h-16 rounded-md object-cover" />
                <div>
                    <p className="font-bold text-slate-800 dark:text-white">{selectedProduct.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{selectedProduct.category}</p>
                </div>
            </div>
        )}

        <Button
          onClick={handleGenerate}
          isLoading={isGenerating}
          disabled={!selectedProductId}
          className="w-full"
          variant="secondary"
        >
           ۲. تولید متن تبلیغاتی
        </Button>
      </div>

      {isGenerating && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 mt-5">
            <Loader text="هوش مصنوعی در حال نوشتن متن‌های جذاب برای محصول شماست..." />
        </div>
      )}

      {copy && !isGenerating && (
        <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-700/80 mt-5 fade-in-up">
           <h4 className="text-lg font-bold text-slate-900 dark:text-white">نتایج تولید شده:</h4>
           {/* Instagram Card */}
            <div className="bg-slate-100/70 dark:bg-slate-900/40 p-4 rounded-lg border border-slate-200 dark:border-slate-700/60">
                 <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                        <Instagram size={16} />
                        <span>کپشن اینستاگرام</span>
                    </div>
                    <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => handleCopy(copy.instagram, 'اینستاگرام')}>
                        <Copy size={14} /> کپی
                    </Button>
                 </div>
                 <p className="text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800/50 p-3 rounded-md whitespace-pre-wrap">{copy.instagram}</p>
            </div>
           
           {/* Twitter/X Card */}
            <div className="bg-slate-100/70 dark:bg-slate-900/40 p-4 rounded-lg border border-slate-200 dark:border-slate-700/60">
                 <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                        <XIcon />
                        <span>متن توییت</span>
                    </div>
                     <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => handleCopy(copy.tweet, 'توییت')}>
                        <Copy size={14} /> کپی
                    </Button>
                 </div>
                 <p className="text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800/50 p-3 rounded-md whitespace-pre-wrap">{copy.tweet}</p>
            </div>
        </div>
      )}
    </div>
  );
};

const AIMarketingAssistant = React.memo(AIMarketingAssistantComponent);
export default AIMarketingAssistant;

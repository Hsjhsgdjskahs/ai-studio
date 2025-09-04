import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { generateEnhancedDescription } from '../../services/geminiService';
import Loader from './Loader';
import { X, Sparkles } from 'lucide-react';

interface AIDescriptionModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

const AIDescriptionModal: React.FC<AIDescriptionModalProps> = ({ product, isOpen, onClose }) => {
  const [description, setDescription] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const fetchDescription = async () => {
        setIsLoading(true);
        setError(null);
        setDescription(null);
        try {
          const generatedDesc = await generateEnhancedDescription(product);
          setDescription(generatedDesc);
        } catch (err: any) {
          setError(err.message || 'خطا در تولید توضیحات.');
        } finally {
          setIsLoading(false);
        }
      };
      fetchDescription();
    }
  }, [isOpen, product]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-fast"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-desc-title"
    >
      <div
        className="glass-panel rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-fade-in-down"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex justify-between items-center p-4 border-b border-[var(--glass-border-light)] dark:border-[var(--glass-border-dark)]">
          <div className="flex items-center gap-3">
            <Sparkles className="text-slate-500 dark:text-slate-400" />
            <h2 id="ai-desc-title" className="text-lg font-bold text-slate-800 dark:text-white">
              توضیحات هوشمند برای: {product.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 rounded-full transition-colors"
            aria-label="بستن"
          >
            <X size={20} />
          </button>
        </header>
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {isLoading && <Loader text="هوش مصنوعی در حال نوشتن یک داستان برای این محصول است..." />}
          {error && <p className="text-center text-red-500 dark:text-red-400">{error}</p>}
          {description && (
            <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed whitespace-pre-wrap">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIDescriptionModal;
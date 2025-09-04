
import { useState, useCallback } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useToast } from '../context/ToastContext';
import { findProductsByDescription } from '../services/geminiService';

export const useSmartSearch = () => {
  const [isAiModeActive, setIsAiModeActive] = useState(false);
  
  const { products, setAiSearchQuery, setAiSearchResults, isAiSearching, setIsAiSearching } = useProducts();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const toggleAiMode = useCallback(() => {
    setIsAiModeActive(prev => !prev);
  }, []);

  const handleAiSearchSubmit = useCallback(async (query: string): Promise<boolean> => {
    if (!query.trim()) {
      showToast("لطفاً توضیحاتی برای جستجوی هوشمند وارد کنید.", 'error');
      return false;
    }
    setIsAiSearching(true);
    setAiSearchQuery(query);
    setAiSearchResults(null);

    try {
      const ids = await findProductsByDescription(query, products);
      setAiSearchResults(ids);
      navigate('/products');
      return true;
    } catch (error: any) {
      console.error("AI Search failed:", error);
      showToast(error.message || "خطا در جستجوی هوشمند.", 'error');
      setAiSearchResults([]); // Set to empty array on error to show 'not found' message
      return false;
    } finally {
      setIsAiSearching(false);
    }
  }, [products, setAiSearchQuery, setAiSearchResults, showToast, navigate, setIsAiSearching]);

  return {
    isAiModeActive,
    isAiSearching,
    toggleAiMode,
    handleAiSearchSubmit,
  };
};

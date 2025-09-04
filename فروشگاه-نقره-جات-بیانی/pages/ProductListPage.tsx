import React, { useState, useMemo, useEffect } from 'react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { X, Sparkles } from 'lucide-react';
import Button from '../components/ui/Button';
import { Product } from '../types';
import ProductCardSkeleton from '../components/skeletons/ProductCardSkeleton';
import Loader from '../components/ui/Loader';

const ProductListPage = (): React.ReactNode => {
  const { products, searchTerm, setSearchTerm, aiSearchQuery, aiSearchResults, setAiSearchResults, setAiSearchQuery, isAiSearching } = useProducts();
  
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('default');
  const [priceRange, setPriceRange] = useState<number | null>(null);

  const isAiMode = aiSearchResults !== null || isAiSearching;
  const [isFilterSectionMounted, setIsFilterSectionMounted] = useState(!isAiMode);
  const [filterAnimationClass, setFilterAnimationClass] = useState('');

  useEffect(() => {
    if (isAiMode) {
      setFilterAnimationClass('animate-fade-out-up');
      const timer = setTimeout(() => {
        setIsFilterSectionMounted(false);
      }, 350);
      return () => clearTimeout(timer);
    } else {
      setIsFilterSectionMounted(true);
      setFilterAnimationClass('animate-fade-in-down');
    }
  }, [isAiMode]);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(products.map(p => p.category));
    return ['all', ...Array.from(uniqueCategories)];
  }, [products]);

  const { minPrice, maxPrice } = useMemo(() => {
    if (products.length === 0) return { minPrice: 0, maxPrice: 10000000 };
    const prices = products.map(p => p.price);
    return {
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
    };
  }, [products]);

  useEffect(() => {
    if (maxPrice > 0 && priceRange === null) {
        setPriceRange(maxPrice);
    }
  }, [maxPrice, priceRange]);


  const filteredProducts = useMemo(() => {
    if (isAiSearching) {
      return []; // Return empty array while searching, skeletons will be shown
    }
    if (aiSearchResults !== null) {
      // If AI search results exist, show them in the order AI provided them.
      return aiSearchResults.map(id => products.find(p => p.id === id)).filter(Boolean) as Product[];
    }

    let tempProducts = [...products];

    // Category filter
    if (activeCategory !== 'all') {
      tempProducts = tempProducts.filter(p => p.category === activeCategory);
    }
    
    // Price filter
    if (priceRange !== null) {
      tempProducts = tempProducts.filter(p => p.price <= priceRange);
    }

    // Search filter
    if (searchTerm.trim() !== '') {
        const lowercasedTerm = searchTerm.toLowerCase().trim();
        tempProducts = tempProducts.filter(product => 
            product.name.toLowerCase().includes(lowercasedTerm) ||
            product.category.toLowerCase().includes(lowercasedTerm) ||
            product.description.toLowerCase().includes(lowercasedTerm)
        );
    }
    
    // Sorting
    if (sortBy === 'price-asc') {
      tempProducts.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      tempProducts.sort((a, b) => b.price - a.price);
    }

    return tempProducts;
  }, [products, activeCategory, searchTerm, priceRange, sortBy, aiSearchResults, isAiSearching]);
  
  const resetFilters = () => {
    setActiveCategory('all');
    setSortBy('default');
    setPriceRange(maxPrice);
    setSearchTerm('');
  };

  const clearAiSearch = () => {
    setAiSearchResults(null);
    setAiSearchQuery('');
  };
  
  const areFiltersActive = activeCategory !== 'all' || sortBy !== 'default' || priceRange !== maxPrice || searchTerm !== '';

  const getCategoryDisplayName = (category: string) => {
    if (category === 'all') return 'همه';
    return category;
  }
  
  // Create a unique key for the product grid to re-trigger animations on filter change
  const gridKey = useMemo(() => {
    return JSON.stringify({
      category: activeCategory,
      sortBy: sortBy,
      priceRange: priceRange,
      searchTerm: searchTerm,
      isAiMode: isAiMode,
      aiSearchQuery: aiSearchQuery
    });
  }, [activeCategory, sortBy, priceRange, searchTerm, isAiMode, aiSearchQuery]);

  const renderTitle = () => {
    if (isAiMode) {
      return (
        <div className="flex flex-col items-center text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-3 text-glow flex items-center gap-3">
              <Sparkles className="text-slate-500 dark:text-slate-400" />
              نتایج جستجوی هوشمند
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mb-4 italic">برای: "{aiSearchQuery}"</p>
            {isAiSearching ? (
                <Loader text="هوش مصنوعی در حال جستجو..." />
            ) : (
                <Button variant="ghost" onClick={clearAiSearch}>
                    <X size={16} /> پاک کردن نتایج
                </Button>
            )}
        </div>
      );
    }
    return (
       <>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 text-glow">
          {searchTerm ? `نتایج جستجو برای: "${searchTerm}"` : 'کلکسیون محصولات'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          {filteredProducts.length} محصول یافت شد.
        </p>
       </>
    );
  };

  return (
    <div>
      <div className="border-b border-slate-200 dark:border-slate-700/80 pb-6 mb-10">
        {renderTitle()}
      </div>
      
      {/* Filters Section */}
      {isFilterSectionMounted && (
         <div className={`bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-10 backdrop-blur-sm ${filterAnimationClass}`}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
              <div className="lg:col-span-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">دسته‌بندی</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        onClick={() => setActiveCategory(category)}
                        className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95
                          ${activeCategory === category 
                            ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-black shadow-md' 
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`
                        }
                      >
                        {getCategoryDisplayName(category)}
                      </button>
                    ))}
                  </div>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="price-range" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">
                  محدوده قیمت: تا <span className="font-bold">{priceRange ? new Intl.NumberFormat('fa-IR').format(priceRange) : ''} تومان</span>
                </label>
                <input 
                    id="price-range"
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step={10000}
                    value={priceRange ?? maxPrice}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    disabled={priceRange === null}
                />
              </div>

              <div>
                <label htmlFor="sort-by" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">مرتب‌سازی</label>
                <select
                    id="sort-by"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="luxe-select"
                >
                    <option value="default">پیش‌فرض</option>
                    <option value="price-asc">ارزان‌ترین</option>
                    <option value="price-desc">گران‌ترین</option>
                </select>
              </div>
              
              <div>
                <Button variant="ghost" onClick={resetFilters} className="w-full" disabled={!areFiltersActive}>
                    <X size={16} />
                    پاک کردن فیلترها
                </Button>
              </div>

            </div>
          </div>
      )}
      
      {isAiSearching ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div key={gridKey} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product, index) => (
             <div key={product.id} className="reveal-on-scroll" style={{ transitionDelay: `${index * 50}ms`}}>
                <ProductCard product={product} />
             </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 fade-in-up">
           <h2 className="text-2xl text-slate-800 dark:text-white mb-3">محصولی یافت نشد.</h2>
           <p className="text-slate-500 dark:text-slate-400">
             {isAiMode ? "هوش مصنوعی محصولی مطابق با درخواست شما پیدا نکرد. لطفاً با عبارات دیگری دوباره امتحان کنید." : "فیلترهای خود را تغییر دهید یا آنها را پاک کنید."}
            </p>
           <Button variant="secondary" onClick={isAiMode ? clearAiSearch : resetFilters} className="mt-6">
                {isAiMode ? "بازگشت به همه محصولات" : "پاک کردن فیلترها"}
           </Button>
        </div>
      )}
    </div>
  );
};

export default ProductListPage;
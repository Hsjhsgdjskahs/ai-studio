
import React, { useState, useEffect } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link, useParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { getSimilarProductIds, generateProductStory, getStylingSuggestionsForProduct } from '../services/geminiService';
import { useCart } from '../context/CartContext';
import Button from '../components/ui/Button';
import AIRecommendations from '../components/AIRecommendations';
import Section from '../components/Section';
import { ShoppingCart, ArrowRight, Camera, Sparkles } from 'lucide-react';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { StyleSuggestionSkeleton } from '../components/skeletons/ProductDetailSkeletons';
import Skeleton from '../components/ui/Skeleton';
import AIDescriptionModal from '../components/ui/AIDescriptionModal';
import Breadcrumbs from '../components/ui/Breadcrumbs';

const ProductDetailPage = (): React.ReactNode => {
  const { id } = useParams<{ id: string }>();
  const { getProductById, products } = useProducts();
  const { addToCart } = useCart();
  const product = getProductById(id!);

  const [recommended, setRecommended] = useState<Product[]>([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(true);
  const [story, setStory] = useState<string | null>(null);
  const [isStoryLoading, setIsStoryLoading] = useState(false);
  const [styleSuggestion, setStyleSuggestion] = useState<{ advice: string; products: Product[] } | null>(null);
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(true);
  const [isAiDescOpen, setIsAiDescOpen] = useState(false);

  useEffect(() => {
    // Reset states when product changes
    setRecommended([]);
    setIsLoadingRecs(true);
    setStory(null);
    setIsStoryLoading(true);
    setStyleSuggestion(null);
    setIsSuggestionLoading(true);
    setIsAiDescOpen(false);
    window.scrollTo(0, 0);

    if (product) {
      const fetchRecommendations = async () => {
        try {
          const recommendedIds = await getSimilarProductIds(product, products);
          const recommendedProducts = products.filter(p => recommendedIds.includes(p.id) && p.id !== product.id);
          setRecommended(recommendedProducts);
        } finally {
          setIsLoadingRecs(false);
        }
      };
      
      const fetchStyleSuggestion = async () => {
        try {
          const { advice, recommendedIds } = await getStylingSuggestionsForProduct(product, products);
          if (advice && recommendedIds && recommendedIds.length > 0) {
            const recommendedProducts = products.filter(p => recommendedIds.includes(p.id));
            setStyleSuggestion({ advice, products: recommendedProducts });
          }
        } catch (error) {
          console.error("Failed to fetch style suggestions:", error);
        } finally {
          setIsSuggestionLoading(false);
        }
      };
      
      const fetchStory = async () => {
        setIsStoryLoading(true);
        try {
            const generatedStory = await generateProductStory(product);
            setStory(generatedStory);
        } catch (error) {
            console.error("Failed to fetch story:", error);
            setStory("داستان این قطعه در هاله‌ای از ابهام قرار دارد...");
        } finally {
            setIsStoryLoading(false);
        }
      };


      fetchRecommendations();
      fetchStyleSuggestion();
      fetchStory();
    }
  }, [id, product, products]);


  if (!product) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl text-slate-900 dark:text-white">محصول مورد نظر یافت نشد.</h1>
        <Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white mt-6 inline-flex items-center gap-2">
          بازگشت به لیست محصولات <ArrowRight size={18} />
        </Link>
      </div>
    );
  }
  
  const breadcrumbItems = [
    { label: 'خانه', path: '/' },
    { label: 'محصولات', path: '/products' },
    { label: product.name },
  ];

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
  };

  return (
    <>
      <div className="space-y-16">
        <Breadcrumbs items={breadcrumbItems} />
        <div className="bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-8 md:p-12 shadow-lg backdrop-blur-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
            <div className="rounded-lg overflow-hidden shadow-2xl shadow-black/5 dark:shadow-black/30">
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-auto object-cover" 
                loading="lazy"
                width="600"
                height="600"
              />
            </div>
            <div className="flex flex-col justify-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-2 font-semibold">{product.category}</p>
              <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-4 text-glow">{product.name}</h1>
              
              <div className="mb-6">
                  <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed">{product.description}</p>
                  <Button
                      variant="ghost"
                      onClick={() => setIsAiDescOpen(true)}
                      className="text-sm mt-2 px-3 py-1"
                  >
                      <Sparkles size={16} />
                      مشاهده توضیحات هوشمند
                  </Button>
              </div>

              {/* AI Story Section */}
              {isStoryLoading ? (
                  <div className="mb-8 space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                  </div>
              ) : story && (
                <blockquote className="mb-8 p-4 bg-slate-100 dark:bg-slate-800/40 border-r-4 border-slate-400 dark:border-slate-500 text-slate-600 dark:text-slate-300 italic rounded-r-lg fade-in-up">
                  {story}
                </blockquote>
              )}

              <div className="text-4xl font-bold text-slate-900 dark:text-white mb-8">{formatPrice(product.price)}</div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="primary" className="w-full" onClick={() => addToCart(product)}>
                  <ShoppingCart size={20} />
                  افزودن به سبد خرید
                </Button>
                 <Link to={`/virtual-try-on/${product.id}`} className="w-full sm:w-auto">
                   <Button variant="secondary" className="w-full">
                      <Camera size={20} />
                      پرو مجازی
                   </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        {/* AI Smart Stylist Section */}
        {(isSuggestionLoading || (styleSuggestion && styleSuggestion.products.length > 0)) && (
          <Section>
            {isSuggestionLoading ? (
              <StyleSuggestionSkeleton />
            ) : styleSuggestion && styleSuggestion.products.length > 0 ? (
              <div className="text-center fade-in-up">
                <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-10 flex items-center justify-center gap-3">
                  <Sparkles className="text-slate-500 dark:text-slate-400" />
                  پیشنهاد استایلیست هوشمند
                </h2>
                <blockquote className="text-slate-700 dark:text-slate-200 text-lg max-w-3xl mx-auto mb-10 bg-slate-100 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 italic relative">
                  <p>"{styleSuggestion.advice}"</p>
                </blockquote>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                  {styleSuggestion.products.map(p => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            ) : null}
          </Section>
        )}


        <AIRecommendations products={recommended} isLoading={isLoadingRecs} />
      </div>
      {product && <AIDescriptionModal isOpen={isAiDescOpen} onClose={() => setIsAiDescOpen(false)} product={product} />}
    </>
  );
};

export default ProductDetailPage;

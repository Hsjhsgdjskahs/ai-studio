

import React, { useState } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { Heart, ShoppingCart, Sparkles } from 'lucide-react';
import AIDescriptionModal from './ui/AIDescriptionModal';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { toggleWishlist, isInWishlist } = useProducts();
  const { addToCart } = useCart();
  const isFavorite = isInWishlist(product.id);
  
  const [isAiDescOpen, setIsAiDescOpen] = useState(false);

  const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;
  const isNew = product.dateAdded && (Date.now() - product.dateAdded < SEVEN_DAYS_IN_MS);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price);
  };

  return (
    <>
      <div
        className="group relative product-card-hover flex flex-col h-full"
      >
        {isNew && <div className="new-badge animate-fade-in">جدید</div>}

        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-4 right-4 z-30 p-2 rounded-full transition-all duration-300 transform hover:scale-110 active:scale-95 ${isFavorite ? 'bg-red-500/90 text-white' : 'bg-black/50 text-slate-300 hover:bg-black/70 hover:text-white'}`}
          aria-label="افزودن به علاقه‌مندی‌ها"
        >
          <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        <Link to={`/product/${product.id}`} className="block overflow-hidden relative z-0">
          <img 
            loading="lazy"
            width="600"
            height="600"
            className="w-full h-72 object-cover transition-transform duration-700 ease-in-out group-hover:scale-110" 
            src={product.imageUrl} 
            alt={product.name} 
          />
        </Link>
        
        <div className="product-card-content flex-grow flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1 truncate">{product.name}</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">{product.category}</p>
          <div className="flex justify-between items-center mt-auto">
            <div className="text-lg font-semibold text-slate-900 dark:text-white">
              <span>{formatPrice(product.price)}</span>
              <span className="text-sm mr-1">تومان</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsAiDescOpen(true); }}
                className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-700/60 transition-all duration-300 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                aria-label="توضیحات هوشمند"
                title="توضیحات هوشمند"
              >
                <Sparkles size={18} />
              </button>
              <button 
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); addToCart(product); }}
                className="btn-primary flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-bold opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300"
              >
                <ShoppingCart size={16} />
                افزودن
              </button>
            </div>
          </div>
        </div>
      </div>
      <AIDescriptionModal isOpen={isAiDescOpen} onClose={() => setIsAiDescOpen(false)} product={product} />
    </>
  );
};

export default React.memo(ProductCard);
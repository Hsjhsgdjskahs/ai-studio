
import React from 'react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { Heart } from 'lucide-react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';

const WishlistPage = (): React.ReactNode => {
  const { products, wishlist } = useProducts();
  
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));

  return (
    <div>
      <div className="border-b border-slate-200 dark:border-slate-700/80 pb-6 mb-10 text-center">
        <div className="flex justify-center items-center gap-3 mb-2">
            <Heart size={40} className="text-red-500 dark:text-red-400" />
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white text-glow">لیست علاقه‌مندی‌ها</h1>
        </div>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl mx-auto">
            محصولاتی که دوست داشتید را اینجا ذخیره کنید و بعداً به آن‌ها سر بزنید.
        </p>
      </div>
      
      {wishlistProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {wishlistProducts.map((product, index) => (
             <div key={product.id} className="fade-in-up" style={{ animationDelay: `${index * 50}ms`}}>
                <ProductCard product={product} />
             </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 fade-in-up">
          <h2 className="text-2xl text-slate-800 dark:text-white mb-3">لیست علاقه‌مندی‌های شما خالی است.</h2>
          <p className="text-slate-500 dark:text-slate-400">با کلیک روی آیکون <Heart className="inline w-4 h-4 text-red-500 dark:text-red-400" /> روی محصولات، آنها را به اینجا اضافه کنید.</p>
           <Link to="/products">
                <button className="mt-6 bg-slate-800 hover:bg-slate-900 dark:bg-slate-200 dark:hover:bg-white text-white dark:text-black px-6 py-2 rounded-md font-bold transition-all">
                    مرور محصولات
                </button>
            </Link>
        </div>
      )}
    </div>
  );
};

export default WishlistPage;

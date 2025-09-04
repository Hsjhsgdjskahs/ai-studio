
import React from 'react';
import { useProducts } from '../../context/ProductContext';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';

const RecentActivity = (): React.ReactNode => {
    const { products } = useProducts();

    // The 'products' state adds new items to the beginning of the array
    const recentProducts = products.slice(0, 5);

    return (
        <div className="bg-black/50 p-6 rounded-xl border border-slate-700 h-full">
             <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Clock size={20} className="text-slate-400"/>
                فعالیت‌های اخیر
            </h3>
            {recentProducts.length > 0 ? (
                 <ul className="space-y-4">
                    {recentProducts.map(product => (
                        <li key={product.id} className="flex items-center justify-between text-sm">
                            <div className="flex flex-col">
                                <span className="font-semibold text-slate-200">محصول جدید اضافه شد</span>
                                <Link to={`/product/${product.id}`} className="text-slate-400 hover:text-white transition-colors">
                                    {product.name}
                                </Link>
                            </div>
                            <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-1 rounded-md">{product.category}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-slate-400 py-8">فعالیت اخیری ثبت نشده است.</p>
            )}
        </div>
    );
};

export default RecentActivity;

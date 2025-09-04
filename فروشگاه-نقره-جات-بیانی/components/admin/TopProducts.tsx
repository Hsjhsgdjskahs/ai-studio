
import React, { useMemo } from 'react';
import { useProducts } from '../../context/ProductContext';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { Award } from 'lucide-react';

const TopProductsComponent = (): React.ReactNode => {
    const { products } = useProducts();

    const topProducts = useMemo(() => {
        // Mock sales data for demonstration
        return products
            .map(p => ({
                ...p,
                // Assign random sales count, ensuring some variance
                sales: Math.floor(Math.random() * (200 - 50 + 1) + 50) 
            }))
            .sort((a, b) => b.sales - a.sales)
            .slice(0, 4);
    }, [products]);

    return (
        <div className="bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-full">
             <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Award size={20} className="text-yellow-500 dark:text-yellow-400"/>
                محصولات پرفروش
            </h3>
            {topProducts.length > 0 ? (
                 <ul className="space-y-4">
                    {topProducts.map((product, index) => (
                        <li key={product.id} className="flex items-center justify-between text-sm gap-4 hover:bg-slate-100 dark:hover:bg-slate-800/50 p-2 -m-2 rounded-lg transition-colors">
                            <div className="flex items-center gap-3">
                                <img 
                                    src={product.imageUrl} 
                                    alt={product.name} 
                                    className="w-12 h-12 object-cover rounded-md"
                                    loading="lazy"
                                    width="48"
                                    height="48"
                                />
                                <div>
                                    <Link to={`/product/${product.id}`} className="font-semibold text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors">
                                        {product.name}
                                    </Link>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{product.category}</p>
                                </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                                <span className="font-bold text-slate-700 dark:text-slate-300">{product.sales}</span>
                                <span className="text-xs text-slate-500 dark:text-slate-500 mr-1">فروش</span>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-slate-500 dark:text-slate-400 py-8">محصولی برای نمایش وجود ندارد.</p>
            )}
        </div>
    );
};

const TopProducts = React.memo(TopProductsComponent);
export default TopProducts;

import React, { useMemo } from 'react';
import { useProducts } from '../../context/ProductContext';
import { Layers } from 'lucide-react';

const CategoryChartComponent = (): React.ReactNode => {
    const { products } = useProducts();

    const categoryData = useMemo(() => {
        const counts: { [key: string]: number } = {};
        products.forEach(p => {
            counts[p.category] = (counts[p.category] || 0) + 1;
        });

        const sortedCategories = Object.entries(counts)
            .sort(([, a], [, b]) => b - a)
            .map(([name, count]) => ({ name, count }));
        
        const maxCount = Math.max(...sortedCategories.map(c => c.count), 0);

        return sortedCategories.map(cat => ({
            ...cat,
            percentage: maxCount > 0 ? (cat.count / maxCount) * 100 : 0
        }));

    }, [products]);

    const barColors = [
        'bg-slate-600', 'bg-slate-500', 'bg-slate-400', 'bg-slate-300', 'bg-slate-200'
    ];
    
     const barColorsDark = [
        'bg-slate-300', 'bg-slate-400', 'bg-slate-500', 'bg-slate-600', 'bg-slate-700'
    ];

    return (
        <div className="bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 h-full">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Layers size={20} className="text-slate-500 dark:text-slate-400"/>
                پراکندگی محصولات در دسته‌بندی‌ها
            </h3>
            {categoryData.length > 0 ? (
                <div className="space-y-4">
                    {categoryData.map((cat, index) => (
                        <div key={cat.name} className="flex items-center gap-4 text-sm">
                            <span className="w-1/4 text-slate-600 dark:text-slate-300 truncate text-right">{cat.name}</span>
                            <div className="w-3/4 bg-slate-200 dark:bg-slate-700/50 rounded-full h-6">
                                <div 
                                    className={`chart-bar-fill h-6 rounded-full flex items-center justify-between px-3 ${barColors[index % barColors.length]} dark:${barColorsDark[index % barColorsDark.length]}`}
                                    style={{ width: `${cat.percentage}%` }}
                                >
                                    <span className="font-bold text-white dark:text-black">{cat.count}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-slate-500 dark:text-slate-400 py-8">داده‌ای برای نمایش چارت وجود ندارد.</p>
            )}
        </div>
    );
};

const CategoryChart = React.memo(CategoryChartComponent);
export default CategoryChart;

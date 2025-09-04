import React, { useMemo } from 'react';
import { useProducts } from '../../context/ProductContext';
import { Package, Tag, Layers } from 'lucide-react';

const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: string | number, colorClass: string }) => (
    <div className="bg-slate-100 dark:bg-slate-800/30 p-5 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClass}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
        </div>
    </div>
);


const AdminStatsComponent = (): React.ReactNode => {
    const { products } = useProducts();

    const stats = useMemo(() => {
        const totalProducts = products.length;
        const totalCategories = new Set(products.map(p => p.category)).size;
        const averagePrice = totalProducts > 0 
            ? products.reduce((acc, p) => acc + p.price, 0) / totalProducts
            : 0;

        return {
            totalProducts,
            totalCategories,
            averagePrice: new Intl.NumberFormat('fa-IR').format(Math.round(averagePrice)) + ' ت',
        }
    }, [products]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
                icon={<Package size={24} />} 
                title="تعداد کل محصولات" 
                value={stats.totalProducts} 
                colorClass="bg-blue-500/20 text-blue-500 dark:text-blue-300" 
            />
            <StatCard 
                icon={<Layers size={24} />} 
                title="تعداد دسته‌بندی‌ها" 
                value={stats.totalCategories} 
                colorClass="bg-green-500/20 text-green-500 dark:text-green-300"
            />
            <StatCard 
                icon={<Tag size={24} />} 
                title="میانگین قیمت" 
                value={stats.averagePrice}
                colorClass="bg-yellow-500/20 text-yellow-500 dark:text-yellow-300"
            />
        </div>
    );
};

const AdminStats = React.memo(AdminStatsComponent);
export default AdminStats;

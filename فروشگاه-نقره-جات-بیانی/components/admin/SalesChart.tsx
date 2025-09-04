import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';

const SalesChartComponent = (): React.ReactNode => {

    const salesData = useMemo(() => {
        const data = [];
        let previousValue = 50 + Math.random() * 50;
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            
            // Generate somewhat realistic-looking data
            const randomFactor = (Math.random() - 0.45) * 20;
            const dayOfWeekFactor = [1, 1.1, 1.2, 1.3, 1.5, 1.8, 1.4][date.getDay()]; // Weekends are higher
            previousValue += randomFactor;
            if (previousValue < 20) previousValue = 20;
            if (previousValue > 200) previousValue = 200;

            data.push({
                date: date.toLocaleDateString('fa-IR', { day: '2-digit', month: 'short' }),
                sales: Math.round(previousValue * dayOfWeekFactor * 10000)
            });
        }
        return data;
    }, []);

    const maxSale = useMemo(() => Math.max(...salesData.map(d => d.sales)), [salesData]);
    const totalSales = useMemo(() => salesData.reduce((sum, d) => sum + d.sales, 0), [salesData]);

    const formatPrice = (price: number) => {
        if (price >= 1000000) {
            return (price / 1000000).toFixed(1) + 'م';
        }
        if (price >= 1000) {
            return (price / 1000).toFixed(0) + 'ه';
        }
        return price;
    }

    return (
        <div className="bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-start mb-6">
                <div>
                     <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <TrendingUp size={20} className="text-slate-500 dark:text-slate-400"/>
                        نمودار فروش (۳۰ روز گذشته)
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">نمایش روند فروش روزانه فروشگاه.</p>
                </div>
                <div className="text-left">
                    <p className="text-sm text-slate-500 dark:text-slate-400">مجموع فروش</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">{formatPrice(totalSales)} تومان</p>
                </div>
            </div>
            <div className="flex items-end justify-between h-64 gap-1.5">
                {salesData.map((day, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                        <div 
                            className="w-full bg-slate-300 dark:bg-slate-700/60 rounded-t-md sales-chart-bar"
                            style={{ height: `${(day.sales / maxSale) * 100}%` }}
                        >
                        </div>
                        <div className="absolute bottom-full mb-2 w-max bg-slate-800 dark:bg-slate-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                            <p className="font-bold">{new Intl.NumberFormat('fa-IR').format(day.sales)} تومان</p>
                            <p className="text-slate-400 dark:text-slate-300 text-center">{day.date}</p>
                        </div>
                        { (index % 5 === 0) &&
                          <span className="text-xs text-slate-500 dark:text-slate-500 mt-2 absolute -bottom-5">{day.date}</span>
                        }
                    </div>
                ))}
            </div>
        </div>
    );
};

const SalesChart = React.memo(SalesChartComponent);
export default SalesChart;

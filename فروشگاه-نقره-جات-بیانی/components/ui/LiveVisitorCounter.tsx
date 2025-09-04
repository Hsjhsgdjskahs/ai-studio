import React, { useState, useEffect } from 'react';

const LiveVisitorCounter = (): React.ReactNode => {
    const [visitors, setVisitors] = useState(Math.floor(Math.random() * (45 - 15 + 1) + 15));

    useEffect(() => {
        const interval = setInterval(() => {
            setVisitors(prev => {
                const change = Math.floor(Math.random() * 5) - 2; // -2, -1, 0, 1, 2
                const newTotal = prev + change;
                return newTotal < 8 ? 8 : newTotal; // Ensure it doesn't drop too low
            });
        }, 3500); // Update every 3.5 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>
            <span>
                <strong className="font-semibold text-slate-700 dark:text-slate-200">{visitors}</strong> کاربر آنلاین
            </span>
        </div>
    );
};

export default LiveVisitorCounter;

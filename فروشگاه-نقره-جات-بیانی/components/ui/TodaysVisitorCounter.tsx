
import React, { useState } from 'react';
import { Eye } from 'lucide-react';

const TodaysVisitorCounter = (): React.ReactNode => {
    const [visitors] = useState(Math.floor(Math.random() * (850 - 350 + 1) + 350));

    return (
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Eye size={16} />
            <span>
                <strong className="font-semibold text-slate-700 dark:text-slate-200">{new Intl.NumberFormat('fa-IR').format(visitors)}</strong> بازدید امروز
            </span>
        </div>
    );
};

export default TodaysVisitorCounter;

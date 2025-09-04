
import React from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { Look } from '../types';
import { useProducts } from '../context/ProductContext';
import { Palmtree } from 'lucide-react';

interface LookCardProps {
  look: Look;
}

const LookCardComponent: React.FC<LookCardProps> = ({ look }) => {
  const { products } = useProducts();
  const lookProducts = products.filter(p => look.productIds.includes(p.id));

  return (
    <div className="group bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-lg transition-all duration-500 hover:shadow-slate-500/10 dark:hover:shadow-slate-500/10 hover:border-slate-400 dark:hover:border-slate-600 hover:-translate-y-2 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-2">
            <Palmtree className="text-slate-500 dark:text-slate-400" size={20} />
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white text-glow">{look.title}</h3>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-5 min-h-[40px]">{look.description}</p>
      </div>

      <div className="grid grid-cols-3 gap-1 px-4 pb-4 mt-auto">
        {lookProducts.map((product) => (
          <Link to={`/product/${product.id}`} key={product.id} className="block aspect-square rounded-lg overflow-hidden border-2 border-transparent group-hover:border-slate-400 dark:group-hover:border-slate-500 transition-all duration-300 hover:!border-slate-800 dark:hover:!border-white hover:scale-105">
            <img
              loading="lazy"
              width="600"
              height="600"
              className="w-full h-full object-cover"
              src={product.imageUrl}
              alt={product.name}
            />
          </Link>
        ))}
        {/* Fill empty slots to maintain layout */}
        {Array.from({ length: Math.max(0, 3 - lookProducts.length) }).map((_, index) => (
            <div key={`placeholder-${index}`} className="aspect-square rounded-lg bg-slate-100 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-700/50"></div>
        ))}
      </div>
    </div>
  );
};

const LookCard = React.memo(LookCardComponent);
export default LookCard;

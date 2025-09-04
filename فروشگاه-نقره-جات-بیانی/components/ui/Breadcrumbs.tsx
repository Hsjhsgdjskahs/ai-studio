import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  return (
    <nav aria-label="breadcrumb" className={`mb-6 ${className}`}>
      <ol className="flex items-center space-x-2 space-x-reverse text-sm">
        {items.map((item, index) => (
          <li key={index} className="flex items-center space-x-2 space-x-reverse">
            {item.path ? (
              <Link 
                to={item.path} 
                className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-slate-700 dark:text-slate-200" aria-current="page">
                {item.label}
              </span>
            )}
            
            {index < items.length - 1 && (
              <ChevronRight size={16} className="text-slate-400 dark:text-slate-500" />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;

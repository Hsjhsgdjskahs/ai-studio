
import React from 'react';
import { useProducts } from '../../context/ProductContext';
import Button from '../ui/Button';
import { Trash2, Edit, Sparkles } from 'lucide-react';
import { Product } from '../../types';

interface ProductManagerProps {
    onEdit: (product: Product) => void;
    onGenerateMarketing: (productId: string) => void;
}

const ProductManagerComponent: React.FC<ProductManagerProps> = ({ onEdit, onGenerateMarketing }) => {
  const { products, deleteProduct } = useProducts();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fa-IR').format(price) + ' تومان';
  };

  return (
    <div className="bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">لیست محصولات</h3>
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-right text-sm text-slate-600 dark:text-slate-300">
          <thead className="text-xs text-slate-700 dark:text-slate-200 uppercase bg-slate-100 dark:bg-slate-700/50">
            <tr>
              <th scope="col" className="px-6 py-3 rounded-r-lg">نام محصول</th>
              <th scope="col" className="px-6 py-3">دسته بندی</th>
              <th scope="col" className="px-6 py-3">قیمت</th>
              <th scope="col" className="px-6 py-3 text-center">عملیات هوشمند</th>
              <th scope="col" className="px-6 py-3 rounded-l-lg text-center">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-b border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <th scope="row" className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{product.name}</th>
                <td className="px-6 py-4">{product.category}</td>
                <td className="px-6 py-4">{formatPrice(product.price)}</td>
                <td className="px-6 py-4 text-center">
                   <Button variant="ghost" onClick={() => onGenerateMarketing(product.id)} className="px-3 py-1 text-xs">
                        <Sparkles size={16} />
                   </Button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center items-center gap-2">
                    <Button variant="secondary" onClick={() => onEdit(product)} className="px-3 py-1 text-xs">
                        <Edit size={16} />
                    </Button>
                    <Button variant="danger" onClick={() => deleteProduct(product.id)} className="px-3 py-1 text-xs">
                        <Trash2 size={16} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
       {products.length === 0 && (
        <p className="text-center text-slate-500 dark:text-slate-400 py-8">محصولی برای نمایش وجود ندارد.</p>
      )}
    </div>
  );
};

const ProductManager = React.memo(ProductManagerComponent);
export default ProductManager;

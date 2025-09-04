
import React from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Button from '../components/ui/Button';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';

const CartPage = (): React.ReactNode => {
  const { cart, cartCount, cartTotal, updateQuantity, removeFromCart } = useCart();

  const formatPrice = (price: number) => new Intl.NumberFormat('fa-IR').format(price) + ' تومان';

  if (cart.length === 0) {
    return (
      <div className="text-center py-20 fade-in-up">
        <ShoppingCart className="mx-auto h-16 w-16 text-slate-400 dark:text-slate-500" />
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mt-4">سبد خرید شما خالی است</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">به نظر می‌رسد هنوز چیزی به سبد خرید خود اضافه نکرده‌اید.</p>
        <Link to="/products">
          <Button variant="primary" className="mt-6">
            شروع خرید
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white text-center mb-10 text-glow">سبد خرید</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-2 bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm space-y-4">
          {cart.map(item => (
            <div key={item.product.id} className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-700/80 pb-4 last:border-b-0 last:pb-0">
              <img src={item.product.imageUrl} alt={item.product.name} className="w-24 h-24 object-cover rounded-md" />
              <div className="flex-grow">
                <Link to={`/product/${item.product.id}`} className="font-bold text-lg text-slate-800 dark:text-white hover:text-slate-900 dark:hover:text-slate-200">{item.product.name}</Link>
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.product.category}</p>
                <p className="md:hidden text-md font-semibold text-slate-700 dark:text-slate-300 mt-2">{formatPrice(item.product.price)}</p>
              </div>
              <div className="flex items-center gap-2 border border-slate-300 dark:border-slate-600 rounded-md p-1">
                <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"><Plus size={16} /></button>
                <span className="w-8 text-center font-semibold">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"><Minus size={16} /></button>
              </div>
              <p className="hidden md:block w-32 text-center font-semibold text-slate-700 dark:text-slate-300">{formatPrice(item.product.price * item.quantity)}</p>
              <button onClick={() => removeFromCart(item.product.id)} className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1 bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm sticky top-24">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-200 dark:border-slate-700/80 pb-4">خلاصه سفارش</h2>
          <div className="space-y-3 text-slate-700 dark:text-slate-300">
            <div className="flex justify-between">
              <span>جمع ({cartCount} محصول)</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>هزینه ارسال</span>
              <span>رایگان</span>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-700/80 my-3"></div>
            <div className="flex justify-between font-bold text-lg text-slate-900 dark:text-white">
              <span>مبلغ قابل پرداخت</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
          </div>
          <Link to="/checkout" className="w-full">
            <Button variant="primary" className="mt-6 w-full">
              ادامه فرآیند خرید
            </Button>
          </Link>
          <Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white mt-4 inline-flex items-center gap-2 text-sm">
            ادامه خرید <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CartPage;


import React, { useState } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, CheckCircle } from 'lucide-react';
import Button from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const CheckoutPage = (): React.ReactNode => {
  const { cart, cartTotal, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const formatPrice = (price: number) => new Intl.NumberFormat('fa-IR').format(price) + ' تومان';

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      clearCart();
      showToast('پرداخت شما با موفقیت انجام شد!', 'success');
      setTimeout(() => navigate('/'), 3000); // Redirect after 3s
    }, 2000);
  };
  
  if (isSuccess) {
    return (
        <div className="text-center py-20 fade-in-up">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mt-4">پرداخت موفق!</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">از خرید شما متشکریم. سفارش شما در حال آماده‌سازی است.</p>
            <p className="text-sm text-slate-400 mt-1">تا چند لحظه دیگر به صفحه اصلی منتقل می‌شوید...</p>
        </div>
    );
  }

  if (cart.length === 0 && !isProcessing) {
      return (
        <div className="text-center py-20">
            <h1 className="text-3xl text-slate-900 dark:text-white">سبد خرید شما خالی است.</h1>
            <Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white mt-6 inline-flex items-center gap-2">
                بازگشت به فروشگاه <ArrowRight size={18} />
            </Link>
        </div>
      );
  }

  const shippingCost = 0; // Free shipping
  const total = cartTotal + shippingCost;

  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 text-glow">پرداخت</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">سفارش خود را نهایی کنید.</p>
      
      <div className="max-w-md mx-auto bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-8 shadow-lg backdrop-blur-sm text-right">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">خلاصه سفارش</h2>
        <div className="space-y-3 text-slate-700 dark:text-slate-300 border-b border-slate-300 dark:border-slate-600/70 pb-4 mb-4">
            {cart.map(item => (
                <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="truncate pr-2">{item.product.name} (x{item.quantity})</span>
                    <span>{formatPrice(item.product.price * item.quantity)}</span>
                </div>
            ))}
             <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                <span>هزینه ارسال</span>
                <span>{shippingCost === 0 ? 'رایگان' : formatPrice(shippingCost)}</span>
            </div>
        </div>
        <div className="flex justify-between font-bold text-slate-900 dark:text-white text-lg">
            <span>مبلغ کل</span>
            <span>{formatPrice(total)}</span>
        </div>

        <Button onClick={handlePayment} isLoading={isProcessing} disabled={isProcessing} variant="primary" className="mt-8 w-full">
            <Lock size={20} />
            {isProcessing ? 'در حال پردازش...' : 'اتصال به درگاه پرداخت امن'}
        </Button>

        <p className="text-xs text-slate-500 dark:text-slate-500 mt-4 text-center">
            این یک صفحه نمایشی است و هیچ تراکنش واقعی انجام نمی‌شود.
        </p>
      </div>
       <Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white mt-8 inline-flex items-center gap-2">
          ادامه خرید <ArrowRight size={18} />
        </Link>
    </div>
  );
};

export default CheckoutPage;

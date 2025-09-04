
import React from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { Gem, Facebook, Instagram, Twitter } from 'lucide-react';
import LiveVisitorCounter from './ui/LiveVisitorCounter';
import TodaysVisitorCounter from './ui/TodaysVisitorCounter';

const FooterComponent = (): React.ReactNode => {
  return (
    <footer className="bg-slate-100/50 dark:bg-black/50 border-t border-slate-200 dark:border-slate-800 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-slate-600 dark:text-slate-300 text-center md:text-right">
          <div className="flex flex-col items-center md:items-start space-y-4">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-800 dark:text-white transition-transform hover:scale-105">
              <Gem className="text-slate-500 dark:text-slate-400" />
              <span>نقره‌جات بیانی</span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              جایی که ظرافت و زیبایی نقره، جاودانه می‌شود.
            </p>
            <div className="flex space-x-4 space-x-reverse pt-2">
              <a href="#" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"><Instagram size={20} /></a>
              <a href="#" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"><Twitter size={20} /></a>
              <a href="#" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"><Facebook size={20} /></a>
            </div>
          </div>
          
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">فروشگاه</h3>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">تمام محصولات</Link></li>
              <li><Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">گردنبند</Link></li>
              <li><Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">انگشتر</Link></li>
              <li><Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">دستبند</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">پشتیبانی</h3>
            <ul className="space-y-2">
              <li><Link to="/contact" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">تماس با ما</Link></li>
              <li><Link to="/support" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">سوالات متداول</Link></li>
              <li><Link to="/support" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">قوانین بازگشت کالا</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">عضویت در خبرنامه</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">از جدیدترین کلکسیون‌ها و تخفیف‌ها باخبر شوید.</p>
            <form className="flex">
              <input type="email" placeholder="ایمیل شما" className="luxe-input w-full rounded-r-md rounded-l-none px-3 py-2 text-sm" required />
              <button className="bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white px-4 rounded-l-md text-sm transition-colors">ثبت</button>
            </form>
          </div>
        </div>
        <div className="border-t border-slate-200 dark:border-slate-800 mt-8 pt-6 text-slate-500 dark:text-slate-500 text-sm flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} فروشگاه نقره‌جات بیانی. تمام حقوق محفوظ است.</p>
          <div className="flex items-center gap-6">
            <LiveVisitorCounter />
            <TodaysVisitorCounter />
          </div>
        </div>
      </div>
    </footer>
  );
};

const Footer = React.memo(FooterComponent);
export default Footer;
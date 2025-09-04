import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqData = [
  {
    question: 'جنس محصولات از چیست؟',
    answer: 'تمامی محصولات ما از نقره استرلینگ با عیار ۹۲۵ ساخته شده‌اند که بالاترین استاندارد کیفیت برای جواهرات نقره است.'
  },
  {
    question: 'چگونه می‌توانم سفارش خود را ثبت کنم؟',
    answer: 'پس از انتخاب محصول مورد نظر، روی دکمه "افزودن به سبد خرید" کلیک کرده و مراحل پرداخت را دنبال کنید.'
  },
  {
    question: 'آیا امکان بازگشت کالا وجود دارد؟',
    answer: 'بله، شما می‌توانید تا ۷ روز پس از دریافت کالا، در صورت عدم رضایت و با حفظ شرایط اولیه، محصول را بازگردانید. لطفاً برای اطلاعات بیشتر به بخش قوانین و مقررات مراجعه کنید.'
  },
  {
    question: 'زمان ارسال سفارشات چقدر است؟',
    answer: 'سفارشات در تهران طی ۱ تا ۲ روز کاری و برای سایر شهرها طی ۳ تا ۵ روز کاری از طریق پست پیشتاز ارسال می‌شوند.'
  }
];

interface FaqItemProps {
  item: { question: string; answer: string };
}

const FaqItem: React.FC<FaqItemProps> = ({ item }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-200 dark:border-slate-700/80">
      <button
        className="w-full flex justify-between items-center text-right py-5 px-2"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="text-lg font-medium text-slate-900 dark:text-white">{item.question}</span>
        <ChevronDown
          size={24}
          className={`text-slate-500 dark:text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-slate-800 dark:text-slate-200' : ''}`}
        />
      </button>
      <div
        className={`grid transition-all duration-500 ease-in-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
            <div className="p-4 pt-0 text-slate-600 dark:text-slate-300">
              <p>{item.answer}</p>
            </div>
        </div>
      </div>
    </div>
  );
};


const SupportPage = (): React.ReactNode => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white text-center mb-10 text-glow">پشتیبانی و سوالات متداول</h1>
      <div className="max-w-3xl mx-auto bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-lg backdrop-blur-sm">
        {faqData.map((item, index) => (
          <FaqItem key={index} item={item} />
        ))}
      </div>
    </div>
  );
};

export default SupportPage;
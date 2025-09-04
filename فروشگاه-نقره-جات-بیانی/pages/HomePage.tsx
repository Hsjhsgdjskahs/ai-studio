

import React, { useEffect, useRef } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import Button from '../components/ui/Button';
import StyleAdvisor from '../components/StyleAdvisor';
import Section from '../components/Section';
import { ArrowLeft, ChevronLeft, ChevronRight, TrendingUp, Sparkles } from 'lucide-react';
import AnimatedText from '../components/ui/AnimatedText';
import StoryReel from '../components/StoryReel';
import { FeaturedLookSkeleton, TrendForecastSkeleton } from '../components/skeletons/HomePageSkeletons';

const HomePage = (): React.ReactNode => {
  const { products, curatedLooks, fetchLooks, areLooksLoading, trendForecast, fetchTrendForecast, isTrendForecastLoading } = useProducts();
  const featuredProducts = products.slice(0, 8);
  const featuredLook = curatedLooks?.[0];
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchLooks();
    fetchTrendForecast();
  }, [fetchLooks, fetchTrendForecast]);
  
  const lookProducts = featuredLook ? products.filter(p => featuredLook.productIds.includes(p.id)) : [];
  
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = carouselRef.current.offsetWidth * 0.8;
      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="space-y-0 -mt-20">
      {/* Hero Section */}
      <section className="text-center relative overflow-hidden min-h-[85vh] flex items-center justify-center p-8">
         <div className="hero-aurora-bg"></div>
         <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent z-10"></div>
         <video
            key="hero-video"
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 z-0 w-full h-full object-cover hero-video-fade-in"
            style={{ filter: 'brightness(0.6)' }}
          >
            <source src="https://assets.mixkit.co/videos/preview/mixkit-black-and-silver-glitter-in-a-dark-liquid-4435-large.mp4" type="video/mp4" />
          </video>
         <div className="relative z-20 fade-in-up max-w-5xl mx-auto">
            <AnimatedText 
              as="h1" 
              text="هنر درخشان نقره" 
              className="text-6xl md:text-8xl lg:text-9xl font-black text-slate-900 dark:text-white mb-6 hero-title-gradient text-glow"
              style={{ fontFamily: "'DM Serif Display', serif" }}
            />
            <p className="text-lg md:text-xl text-slate-700 dark:text-slate-300 max-w-3xl mx-auto mb-10 fade-in-up" style={{animationDelay: '0.5s'}}>
              مجموعه‌ای بی‌نظیر از جواهرات دست‌ساز که هر قطعه، داستانی از زیبایی و ظرافت جاودانه را روایت می‌کند.
            </p>
            <div className="fade-in-up" style={{animationDelay: '0.8s'}}>
              <Link to="/products">
                <Button variant="ghost" className="btn-hero hero-cta-pulse py-3 px-10 text-lg group">
                  مشاهده کلکسیون
                  <ArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
         </div>
      </section>

      {/* Style Advisor Section */}
      <Section className="!pt-0 !pb-12 md:!pb-20 -mt-24 relative z-30">
        <StyleAdvisor />
      </Section>
      
      {/* Stories Section */}
      <Section className="!py-0">
        <StoryReel />
      </Section>


      {/* Featured Products Carousel */}
      <Section className="!pt-12 md:!pt-16">
        <div className="text-center">
             <div className="inline-block relative mb-12">
                 <h2 className="text-3xl md:text-4xl font-bold text-center text-slate-900 dark:text-white text-glow">جدیدترین محصولات ما</h2>
                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-transparent via-slate-400 dark:via-slate-500 to-transparent"></div>
             </div>
        </div>
        <div className="relative">
             <button
              onClick={() => scrollCarousel('right')}
              className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white/80 dark:bg-black/70 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-full p-2 shadow-md hover:scale-110 transition-transform hidden md:flex"
              aria-label="Previous Product"
            >
              <ChevronRight className="text-slate-600 dark:text-slate-300" />
            </button>
            <button
              onClick={() => scrollCarousel('left')}
              className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white/80 dark:bg-black/70 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-full p-2 shadow-md hover:scale-110 transition-transform hidden md:flex"
              aria-label="Next Product"
            >
              <ChevronLeft className="text-slate-600 dark:text-slate-300" />
            </button>
            <div 
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory product-carousel custom-scrollbar"
            >
              {featuredProducts.map((product) => (
                <div key={product.id} className="snap-center shrink-0 w-[80vw] sm:w-[40vw] md:w-[30vw] lg:w-[23%]">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            <div className="absolute top-0 bottom-6 -right-4 w-16 bg-gradient-to-l from-background-light dark:from-background-dark pointer-events-none md:hidden"></div>
            <div className="absolute top-0 bottom-6 -left-4 w-16 bg-gradient-to-r from-background-light dark:from-background-dark pointer-events-none md:hidden"></div>
        </div>
      </Section>

      {/* Featured Look Section */}
      <Section className="bg-transparent !pt-12 md:!pt-20">
          {areLooksLoading ? (
            <FeaturedLookSkeleton />
          ) : featuredLook ? (
            <div className="grid md:grid-cols-2 gap-10 items-center">
              <div className="text-center md:text-right">
                  <p className="text-slate-500 dark:text-slate-400 text-lg">استایل منتخب هفته</p>
                  <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white text-glow mt-2">{featuredLook.title}</h2>
                  <p className="text-slate-600 dark:text-slate-300 max-w-lg mx-auto md:mx-0 my-6 text-lg">{featuredLook.description}</p>
                  <Link to="/shop-the-look">
                      <Button variant="secondary" className="text-lg">
                          مشاهده تمام استایل‌ها
                      </Button>
                  </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  {lookProducts[0] && <ProductCard product={lookProducts[0]} />}
                  {lookProducts[2] && <ProductCard product={lookProducts[2]} />}
                </div>
                <div className="space-y-4 pt-12">
                  {lookProducts[1] && <ProductCard product={lookProducts[1]} />}
                </div>
              </div>
            </div>
          ) : null}
      </Section>

      {/* AI Trend Forecast Section */}
      <Section>
        {isTrendForecastLoading ? (
          <TrendForecastSkeleton />
        ) : trendForecast && (
          <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 md:p-12 shadow-lg overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-slate-400/10 dark:bg-slate-500/5 rounded-full blur-3xl opacity-70"></div>
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-slate-400/10 dark:bg-slate-500/5 rounded-full blur-3xl opacity-50"></div>
            <div className="relative z-10 text-center max-w-4xl mx-auto">
                <div className="flex justify-center items-center gap-3 mb-4">
                  <TrendingUp size={32} className="text-slate-600 dark:text-slate-300" />
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-glow">پیش‌بینی ترندهای فصل</h2>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-6">{trendForecast.title}</h3>
              <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto my-5 text-lg leading-relaxed">{trendForecast.forecast}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-4">
                  {trendForecast.keywords.map(keyword => (
                      <span key={keyword} className="flex items-center gap-1.5 bg-white/60 dark:bg-black/40 backdrop-blur-sm text-slate-700 dark:text-slate-300 text-sm font-medium px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 transition-transform hover:scale-105">
                        <Sparkles size={14} className="opacity-70"/>
                        {keyword}
                      </span>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Section>

    </div>
  );
};

export default HomePage;


import React, { useState, useEffect, useRef, useCallback } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Gem, UserCog, Gift, Palmtree, Heart, Wand2, Menu, X, Video, Search, ChevronDown, Camera, Sparkles, ShoppingCart, Mail, Home, ShoppingBag, User, LogIn } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Product } from '../types';
import { useSmartSearch } from '../hooks/useSmartSearch';

const HeaderComponent = (): React.ReactNode => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false);
  
  const [suggestions, setSuggestions] = useState<{ products: Product[], categories: string[] }>({ products: [], categories: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const aiMenuRef = useRef<HTMLDivElement>(null);

  const { products, searchTerm, setSearchTerm, setAiSearchResults } = useProducts();
  const { cartCount } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { isAiModeActive, isAiSearching, toggleAiMode, handleAiSearchSubmit } = useSmartSearch();
  
  const [inputValue, setInputValue] = useState(searchTerm);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const shouldLockScroll = isMenuOpen || isSearchOpen;
    document.body.style.overflow = shouldLockScroll ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMenuOpen, isSearchOpen]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (desktopSearchRef.current && !desktopSearchRef.current.contains(target)) {
            setShowSuggestions(false);
        }
        if (aiMenuRef.current && !aiMenuRef.current.contains(target)) {
            setIsAiMenuOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  useEffect(() => {
    if (isSearchOpen && mobileSearchInputRef.current) {
        mobileSearchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const getSuggestionsForTerm = useCallback((term: string) => {
    if (isAiModeActive) {
      setShowSuggestions(false);
      return;
    }
    if (term.length >= 2) {
      const lowercasedTerm = term.toLowerCase().trim();
      const matchingProducts = products.filter(p => p.name.toLowerCase().includes(lowercasedTerm)).slice(0, 5);
      const uniqueCategories = [...new Set(products.map(p => p.category))];
      const matchingCategories = uniqueCategories.filter(c => c.toLowerCase().includes(lowercasedTerm)).slice(0, 3);
      setSuggestions({ products: matchingProducts, categories: matchingCategories });
      setShowSuggestions(matchingProducts.length > 0 || matchingCategories.length > 0);
    } else {
      setShowSuggestions(false);
    }
  }, [products, isAiModeActive]);

  useEffect(() => {
    setInputValue(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    if (isAiModeActive) {
      setShowSuggestions(false);
      return;
    }
    const timer = setTimeout(() => {
      setSearchTerm(inputValue);
      getSuggestionsForTerm(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue, getSuggestionsForTerm, setSearchTerm, isAiModeActive]);

  const closeMenu = () => setIsMenuOpen(false);
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value);
  const handleFocus = () => {
    getSuggestionsForTerm(inputValue);
  };
  
  const handleClearSearch = () => {
    setInputValue('');
    setSearchTerm('');
    setShowSuggestions(false);
  };
  
  const handleKeywordSearch = () => {
    setShowSuggestions(false);
    setAiSearchResults(null);
    navigate('/products');
    if (isSearchOpen) setIsSearchOpen(false);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAiModeActive) {
      const success = await handleAiSearchSubmit(inputValue);
      if (success && isSearchOpen) {
        setIsSearchOpen(false);
      }
    } else {
      handleKeywordSearch();
    }
  };

  const handleSuggestionClick = (term: string) => {
    setInputValue(term);
    setSearchTerm(term);
    setAiSearchResults(null);
    setShowSuggestions(false);
    navigate('/products');
    if (isSearchOpen) setIsSearchOpen(false);
  };

  const desktopLinkBaseClass = "text-slate-600 dark:text-slate-300 transition-all duration-300 hover:text-slate-900 dark:hover:text-white dark:hover:drop-shadow-[0_0_5px_rgba(255,255,255,0.7)]";
  const mobileLinkClass = "text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white text-xl py-3 transition-colors duration-300 flex items-center gap-3 text-right";
  
  const getDesktopNavLinkClass = ({ isActive }: { isActive: boolean }) => {
    return `${desktopLinkBaseClass} nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`;
  };

  const renderSuggestions = () => (
    <>
      {suggestions.products.length > 0 && (
        <div className="p-2">
            <h4 className="text-xs font-bold uppercase text-slate-400 px-3 py-1">محصولات</h4>
            {suggestions.products.map(p => (
                <div key={p.id} onClick={() => handleSuggestionClick(p.name)} className="suggestion-item">
                    <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-md object-cover" />
                    <span>{p.name}</span>
                </div>
            ))}
        </div>
      )}
      {suggestions.categories.length > 0 && (
          <div className="p-2">
              <h4 className="text-xs font-bold uppercase text-slate-400 px-3 py-1">دسته‌بندی‌ها</h4>
              {suggestions.categories.map(c => (
                  <div key={c} onClick={() => handleSuggestionClick(c)} className="suggestion-item">{c}</div>
              ))}
          </div>
      )}
    </>
  );

  return (
    <>
      <header className={`sticky top-0 z-40 transition-all duration-300 ease-in-out animate-fade-in-slow ${isScrolled ? 'glass-panel shadow-lg' : 'bg-transparent border-b border-transparent'}`}>
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-800 dark:text-white transition-transform hover:scale-105">
              <Gem className="text-slate-500 dark:text-slate-400" />
              <span>نقره‌جات بیانی</span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-x-8 font-semibold">
              <NavLink to="/" className={getDesktopNavLinkClass}><span><Home size={16} /> خانه</span></NavLink>
              <NavLink to="/products" className={getDesktopNavLinkClass}><span><ShoppingBag size={16} /> محصولات</span></NavLink>
              
              <div ref={aiMenuRef} className="relative">
                <button onClick={() => setIsAiMenuOpen(!isAiMenuOpen)} className={`${desktopLinkBaseClass} nav-link flex items-center gap-1`}>
                    <span><Sparkles size={16}/> ابزارهای هوشمند</span>
                    <ChevronDown size={16} className={`transition-transform duration-300 ${isAiMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {isAiMenuOpen && (
                    <div className="absolute top-full right-0 mt-3 w-56 glass-panel rounded-lg shadow-xl animate-fade-in-fast p-2">
                        <Link to="/gift-finder" onClick={() => setIsAiMenuOpen(false)} className="ai-dropdown-item"><Gift size={18} /> راهنمای هدیه</Link>
                        <Link to="/ai-designer" onClick={() => setIsAiMenuOpen(false)} className="ai-dropdown-item"><Wand2 size={18} /> طراح جواهرات</Link>
                        <Link to="/ai-visual-search" onClick={() => setIsAiMenuOpen(false)} className="ai-dropdown-item"><Camera size={18} /> جستجوی بصری</Link>
                        <Link to="/ai-video-creator" onClick={() => setIsAiMenuOpen(false)} className="ai-dropdown-item"><Video size={18} /> خالق ویدیو</Link>
                    </div>
                )}
              </div>

              <NavLink to="/shop-the-look" className={getDesktopNavLinkClass}><span><Palmtree size={16} /> خرید استایل</span></NavLink>
              <NavLink to="/contact" className={getDesktopNavLinkClass}><span><Mail size={16} /> تماس با ما</span></NavLink>
            </nav>

            <div className="hidden md:flex items-center gap-2">
                <div ref={desktopSearchRef} className="relative">
                    <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                        <div className="relative">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={handleSearchChange}
                                onFocus={handleFocus}
                                placeholder={isAiModeActive ? "جواهر رویایی خود را توصیف کنید..." : "جستجو..."}
                                className={`luxe-input w-48 rounded-full pl-8 pr-4 py-1.5 text-sm transition-all duration-300 focus:w-64 focus:outline-none ${isAiModeActive ? 'border-purple-400 dark:border-purple-600 focus:ring-2 focus:ring-purple-400' : 'focus:ring-2 focus:ring-slate-400'}`}
                            />
                            {inputValue && !isAiSearching && (
                                <button type="button" onClick={handleClearSearch} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    <X size={16}/>
                                </button>
                            )}
                            {isAiSearching && (
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                            )}
                        </div>
                         <button
                            type="button"
                            onClick={toggleAiMode}
                            className={`p-2 rounded-full transition-all duration-300 ${isAiModeActive ? 'bg-purple-200 dark:bg-purple-700/50 text-purple-700 dark:text-purple-300' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700/50'} hover:scale-110 active:scale-95`}
                            aria-label="Toggle AI Search Mode"
                        >
                            <Sparkles size={16}/>
                        </button>
                    </form>
                    {showSuggestions && (
                        <div className="absolute top-full mt-2 w-72 glass-panel rounded-lg shadow-xl animate-fade-in-fast">
                           {renderSuggestions()}
                        </div>
                    )}
                </div>
              <ThemeToggle />
              <NavLink to="/wishlist" className={`${desktopLinkBaseClass} p-2 rounded-full`}><Heart /></NavLink>
              {/* FIX: Corrected typo from `desktopLinkBase-class` to `desktopLinkBaseClass`. */}
              <NavLink to="/cart" className={`${desktopLinkBaseClass} relative p-2 rounded-full`}>
                <ShoppingCart />
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </NavLink>
               {isAuthenticated ? (
                  <NavLink to="/profile" className={`${desktopLinkBaseClass} p-2 rounded-full`} aria-label="حساب کاربری"><User /></NavLink>
              ) : (
                  <NavLink to="/login" className={`${desktopLinkBaseClass} p-2 rounded-full`} aria-label="ورود"><LogIn /></NavLink>
              )}
              <NavLink to="/admin/login" className={`${desktopLinkBaseClass} p-2 rounded-full`} aria-label="پنل مدیریت"><UserCog /></NavLink>
            </div>
            
            <div className="md:hidden flex items-center gap-2">
                <button onClick={() => setIsSearchOpen(true)} aria-label="Open search" className="p-2 text-slate-600 dark:text-slate-300"><Search size={22} /></button>
                <NavLink to="/cart" aria-label="View cart" className="p-2 text-slate-600 dark:text-slate-300 relative">
                    <ShoppingCart size={22} />
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </NavLink>
                <button onClick={() => setIsMenuOpen(true)} aria-label="Open menu" className="p-2 text-slate-600 dark:text-slate-300"><Menu size={24} /></button>
            </div>
          </div>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/40" onClick={closeMenu}></div>
            <div className="relative z-10 w-4/5 max-w-sm h-full glass-panel shadow-xl flex flex-col p-6" style={{animation: 'slide-in 0.3s ease-out forwards'}}>
              <div className="flex justify-between items-center mb-8">
                <Link to="/" onClick={closeMenu} className="flex items-center gap-2 text-lg font-bold">
                  <Gem /> نقره‌جات بیانی
                </Link>
                <button onClick={closeMenu}><X size={24} /></button>
              </div>
              <nav className="flex flex-col space-y-2">
                <NavLink to="/" onClick={closeMenu} className={mobileLinkClass}><Gem size={20}/> خانه</NavLink>
                <NavLink to="/products" onClick={closeMenu} className={mobileLinkClass}><Sparkles size={20}/> محصولات</NavLink>
                <NavLink to="/shop-the-look" onClick={closeMenu} className={mobileLinkClass}><Palmtree size={20}/> خرید استایل</NavLink>
                <NavLink to="/contact" onClick={closeMenu} className={mobileLinkClass}><Mail size={20}/> تماس با ما</NavLink>
                
                <div className="pt-3 pb-1 mt-2 border-t border-slate-200 dark:border-slate-700/60">
                    <h4 className="text-sm font-bold uppercase text-slate-400 dark:text-slate-500 px-1">ابزارهای هوشمند</h4>
                </div>
                <NavLink to="/gift-finder" onClick={closeMenu} className={mobileLinkClass}><Gift size={20}/> راهنمای هدیه</NavLink>
                <NavLink to="/ai-designer" onClick={closeMenu} className={mobileLinkClass}><Wand2 size={20} /> طراح جواهرات</NavLink>
                <NavLink to="/ai-visual-search" onClick={closeMenu} className={mobileLinkClass}><Camera size={20} /> جستجوی بصری</NavLink>
                <NavLink to="/ai-video-creator" onClick={closeMenu} className={mobileLinkClass}><Video size={20} /> خالق ویدیو</NavLink>

                <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-700/60"></div>
                
                {isAuthenticated ? (
                  <NavLink to="/profile" onClick={closeMenu} className={mobileLinkClass}><User size={20}/> حساب کاربری</NavLink>
                ) : (
                  <NavLink to="/login" onClick={closeMenu} className={mobileLinkClass}><LogIn size={20}/> ورود</NavLink>
                )}
                <NavLink to="/wishlist" onClick={closeMenu} className={mobileLinkClass}><Heart size={20}/> علاقه‌مندی‌ها</NavLink>
                <NavLink to="/admin/login" onClick={closeMenu} className={mobileLinkClass}><UserCog size={20}/> پنل مدیریت</NavLink>
              </nav>
              <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700">
                <ThemeToggle />
              </div>
            </div>
          </div>
        )}
      </header>

      {isSearchOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto custom-scrollbar">
              <div className="container mx-auto px-4 pt-5 pb-5">
                  <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                      <div className="relative flex-grow">
                          <input
                              ref={mobileSearchInputRef}
                              type="text"
                              value={inputValue}
                              onChange={handleSearchChange}
                              onFocus={handleFocus}
                              placeholder={isAiModeActive ? "جواهر رویایی خود را توصیف کنید..." : "جستجوی محصول یا دسته..."}
                              className={`w-full glass-panel border-2 rounded-lg pl-4 pr-14 py-3 text-lg focus:outline-none transition-colors duration-300 ${isAiModeActive ? 'border-purple-400 focus:ring-2 focus:ring-purple-400' : 'border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-slate-500'}`}
                          />
                           <button
                              type="button"
                              onClick={toggleAiMode}
                              disabled={isAiSearching}
                              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all duration-300 transform active:scale-90 ${isAiModeActive ? 'bg-purple-500 text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                              aria-label="Toggle AI Search"
                            >
                                {isAiSearching ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Sparkles size={20}/>}
                           </button>
                      </div>
                      <button type="button" onClick={() => setIsSearchOpen(false)} className="text-slate-600 dark:text-slate-300 text-lg font-semibold px-2">
                          لغو
                      </button>
                  </form>
                  {showSuggestions && (
                      <div className="mt-4 glass-panel rounded-lg shadow-lg">
                           {renderSuggestions()}
                      </div>
                  )}
              </div>
          </div>
      )}
      <style>{`
        @keyframes slide-in {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
};

const Header = React.memo(HeaderComponent);
export default Header;
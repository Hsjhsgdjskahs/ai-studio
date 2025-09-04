
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import Button from '../components/ui/Button';
import ProductCard from '../components/ProductCard';
import { User, Heart, ShoppingBag, LogOut } from 'lucide-react';

const ProfilePage = (): React.ReactNode => {
    const [activeTab, setActiveTab] = useState('wishlist');
    const { user, logout } = useAuth();
    const { products, wishlist } = useProducts();
    const navigate = useNavigate();

    const wishlistProducts = products.filter(p => wishlist.includes(p.id));

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const TabButton = ({ tabName, label, icon }: { tabName: string, label:string, icon: React.ReactNode }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center gap-3 w-full text-right p-3 rounded-lg transition-colors ${activeTab === tabName ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold' : 'hover:bg-slate-100/50 dark:hover:bg-slate-800/50'}`}
        >
            {icon}
            {label}
        </button>
    );

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white text-glow">حساب کاربری من</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2">خوش آمدید، {user?.name || 'کاربر'}!</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar Navigation */}
                <aside className="md:col-span-1 glass-panel rounded-xl p-4 self-start">
                    <nav className="space-y-2">
                        <TabButton tabName="info" label="اطلاعات کاربری" icon={<User size={20} />} />
                        <TabButton tabName="wishlist" label="لیست علاقه‌مندی‌ها" icon={<Heart size={20} />} />
                        <TabButton tabName="orders" label="تاریخچه سفارشات" icon={<ShoppingBag size={20} />} />
                        <div className="pt-2 mt-2 border-t border-slate-200/50 dark:border-slate-700/50">
                             <button
                                onClick={handleLogout}
                                className="flex items-center gap-3 w-full text-right p-3 rounded-lg transition-colors text-red-600 dark:text-red-400 hover:bg-red-500/10"
                            >
                                <LogOut size={20} />
                                خروج از حساب
                            </button>
                        </div>
                    </nav>
                </aside>

                {/* Content Area */}
                <main className="md:col-span-3">
                    {activeTab === 'info' && (
                        <div className="glass-panel rounded-xl p-8 fade-in-up">
                            <h2 className="text-2xl font-bold mb-6">اطلاعات شما</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-slate-500 dark:text-slate-400">نام</label>
                                    <p className="text-lg font-semibold">{user?.name}</p>
                                </div>
                                <div>
                                    <label className="text-sm text-slate-500 dark:text-slate-400">ایمیل</label>
                                    <p className="text-lg font-semibold">{user?.email}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'wishlist' && (
                        <div className="fade-in-up">
                            <h2 className="text-2xl font-bold mb-6">علاقه‌مندی‌ها</h2>
                             {wishlistProducts.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {wishlistProducts.map((product, index) => (
                                    <div key={product.id} style={{ animationDelay: `${index * 50}ms`}}>
                                        <ProductCard product={product} />
                                    </div>
                                ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 glass-panel rounded-lg">
                                    <p className="text-slate-500 dark:text-slate-400">لیست علاقه‌مندی‌های شما خالی است.</p>
                                    <Link to="/products">
                                        <Button variant="secondary" className="mt-4">
                                            مشاهده محصولات
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="fade-in-up">
                            <h2 className="text-2xl font-bold mb-6">تاریخچه سفارشات</h2>
                            <div className="text-center py-12 glass-panel rounded-lg">
                                <p className="text-slate-500 dark:text-slate-400">شما هنوز هیچ سفارشی ثبت نکرده‌اید.</p>
                                <Link to="/products">
                                    <Button variant="secondary" className="mt-4">
                                        اولین خرید خود را انجام دهید
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ProfilePage;
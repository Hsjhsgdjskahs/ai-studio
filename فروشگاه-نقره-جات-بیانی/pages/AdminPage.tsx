
import React, { useState } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { useNavigate } from 'react-router-dom';
import AddProductForm from '../components/admin/AddProductForm';
import ProductManager from '../components/admin/ProductManager';
import AIMarketingAssistant from '../components/admin/AIMarketingAssistant';
import AdminStats from '../components/admin/AdminStats';
import { Product } from '../types';
import CategoryChart from '../components/admin/CategoryChart';
import { LayoutDashboard, List, Sparkles, LogOut, Clapperboard, Share2 } from 'lucide-react';
import SalesChart from '../components/admin/SalesChart';
import TopProducts from '../components/admin/TopProducts';
import AITrendForecaster from '../components/admin/AITrendForecaster';
import Button from '../components/ui/Button';
import AdminStoryManager from '../components/admin/AdminStoryManager';
import { useToast } from '../context/ToastContext';
import Breadcrumbs from '../components/ui/Breadcrumbs';

type AdminTab = 'dashboard' | 'manage' | 'ai' | 'stories' | 'integrations';

const AdminPage = (): React.ReactNode => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [productForMarketingId, setProductForMarketingId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const breadcrumbItems = [
    { label: 'خانه', path: '/' },
    { label: 'داشبورد مدیریت' },
  ];

  const handleEditClick = (product: Product) => {
    setProductToEdit(product);
    setActiveTab('manage'); // Switch to management tab on edit
  };

  const handleGenerateMarketingClick = (productId: string) => {
    setProductForMarketingId(productId);
    setActiveTab('ai');
  };

  const handleCancelEdit = () => {
    setProductToEdit(null);
  };
  
  const handleFormSubmit = () => {
    setProductToEdit(null); // Clear editing state after submission
  };

  const handleLogout = () => {
    sessionStorage.removeItem('isAdminAuthenticated');
    navigate('/admin/login');
  };
  
  const feedUrl = `${window.location.origin}${window.location.pathname}#/product-feed.xml`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(feedUrl);
    showToast('لینک فید محصولات کپی شد!', 'success');
  };

  const TabButton = ({ tabId, children }: { tabId: AdminTab, children: React.ReactNode }) => (
    <button onClick={() => setActiveTab(tabId)} className={`flex items-center gap-2 px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 border-b-2 admin-tab ${activeTab === tabId ? 'active' : 'border-transparent'}`}>
        {children}
    </button>
  );

  return (
    <div className="space-y-8">
      <Breadcrumbs items={breadcrumbItems} />
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700/80 pb-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white text-glow">داشبورد مدیریت</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">محصولات، محتوای هوش مصنوعی و آمار فروشگاه را مدیریت کنید.</p>
        </div>
        <Button onClick={handleLogout} variant="secondary">
          <LogOut size={16} />
          خروج امن
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-700/80">
        <TabButton tabId="dashboard"><LayoutDashboard size={18} /> داشبورد</TabButton>
        <TabButton tabId="manage"><List size={18} /> مدیریت محصولات</TabButton>
        <TabButton tabId="stories"><Clapperboard size={18} /> مدیریت استوری</TabButton>
        <TabButton tabId="ai"><Sparkles size={18} /> ابزارهای هوشمند</TabButton>
        <TabButton tabId="integrations"><Share2 size={18} /> اتصالات</TabButton>
      </div>

      <div className="pt-2">
        {activeTab === 'dashboard' && (
          <div className="space-y-10 fade-in-up">
            <AdminStats />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-3">
                    <div className="glass-panel p-6 rounded-xl"><SalesChart /></div>
                </div>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
                <div className="lg:col-span-3">
                    <div className="glass-panel p-6 rounded-xl h-full"><CategoryChart /></div>
                </div>
                <div className="lg:col-span-2">
                    <div className="glass-panel p-6 rounded-xl h-full"><TopProducts /></div>
                </div>
            </div>
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start fade-in-up">
            <div className="lg:col-span-2">
              <div className="glass-panel p-6 rounded-xl">
                <AddProductForm 
                  productToEdit={productToEdit}
                  onFormSubmit={handleFormSubmit}
                  onCancelEdit={handleCancelEdit}
                />
              </div>
            </div>
            <div className="lg:col-span-3">
              <div className="glass-panel p-6 rounded-xl">
                <ProductManager onEdit={handleEditClick} onGenerateMarketing={handleGenerateMarketingClick} />
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'stories' && (
            <div className="fade-in-up">
                 <AdminStoryManager />
            </div>
        )}

        {activeTab === 'ai' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start fade-in-up">
                 <div className="glass-panel p-6 rounded-xl h-full">
                    <AIMarketingAssistant 
                        productForMarketingId={productForMarketingId}
                        onGenerationComplete={() => setProductForMarketingId(null)}
                    />
                 </div>
                 <div className="glass-panel p-6 rounded-xl h-full">
                    <AITrendForecaster />
                 </div>
            </div>
        )}
        
        {activeTab === 'integrations' && (
            <div className="fade-in-up">
                <div className="glass-panel p-6 rounded-xl">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">اتصال به ترب (Torob)</h3>
                    <p className="text-slate-600 dark:text-slate-300 mb-5">
                        برای اتصال فروشگاه خود به سرویس مقایسه قیمت ترب، از لینک زیر به عنوان فید (خوراک) محصولات خود استفاده کنید. این لینک همیشه شامل آخرین لیست محصولات شما با قیمت‌های به‌روز خواهد بود.
                    </p>
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700 dark:text-gray-300">لینک فید XML محصولات شما:</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                readOnly
                                value={feedUrl}
                                className="luxe-input flex-grow"
                                onFocus={(e) => e.target.select()}
                            />
                            <Button onClick={handleCopyUrl} variant="secondary">کپی کردن</Button>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-500">
                            این لینک را در پنل فروشندگان ترب در بخش مربوط به فید محصولات وارد کنید.
                        </p>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default AdminPage;
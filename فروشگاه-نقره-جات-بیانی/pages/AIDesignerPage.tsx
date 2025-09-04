import React, { useState, useEffect, useRef } from 'react';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import { generateJewelryImage, editGeneratedImage } from '../services/geminiService';
// FIX: Replaced non-existent 'Cube' icon with 'Image' icon from lucide-react.
import { Wand2, Sparkles, Download, Edit, Image } from 'lucide-react';
import Input from '../components/ui/Input';

const loadingMessages = [
    "در حال تفسیر ایده خلاقانه شما...",
    "انتخاب پالت رنگ و مواد اولیه دیجیتال...",
    "ساخت پیش‌طرح‌های اولیه...",
    "پردازش نهایی و افزودن جزئیات...",
];

const AIDesignerPage = (): React.ReactNode => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const messageIntervalRef = useRef<number | null>(null);

  // State for editing & background changes
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isApplyingEdit, setIsApplyingEdit] = useState(false);
  const [customBgPrompt, setCustomBgPrompt] = useState('');


  const stopLoadingMessages = () => {
    if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
        messageIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopLoadingMessages();
    };
  }, []);

  const startLoadingMessages = () => {
    let messageIndex = 0;
    setLoadingMessage(loadingMessages[messageIndex]);
    messageIntervalRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[messageIndex]);
    }, 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim().length < 10) {
      setError('لطفاً ایده خود را با جزئیات بیشتری (حداقل ۱۰ کاراکتر) توصیف کنید.');
      return;
    }
    setError(null);
    setGeneratedImage(null);
    setIsLoading(true);
    // Reset editing state on new generation
    setIsEditing(false);
    setEditPrompt('');
    setIsApplyingEdit(false);
    
    startLoadingMessages();

    try {
        const imageUrl = await generateJewelryImage(prompt);
        setGeneratedImage(imageUrl);
    } catch (err: any) {
        setError(err.message || 'خطا در تولید تصویر. لطفاً دوباره تلاش کنید.');
    } finally {
        setIsLoading(false);
        stopLoadingMessages();
    }
  };
  
  const handleApplyEdit = async () => {
    if (!editPrompt.trim() || !generatedImage) {
        setError('لطفاً یک دستور برای ویرایش تصویر وارد کنید.');
        return;
    }
    setError(null);
    setIsApplyingEdit(true);

    try {
        // Extract base64 and mime type from data URL
        const mimeTypeMatch = generatedImage.match(/data:(image\/\w+);base64,/);
        if (!mimeTypeMatch) {
            throw new Error("Invalid image format.");
        }
        const mimeType = mimeTypeMatch[1];
        const base64ImageData = generatedImage.split(',')[1];
        
        const newImageUrl = await editGeneratedImage(base64ImageData, mimeType, editPrompt);
        setGeneratedImage(newImageUrl);
        setIsEditing(false); // Hide edit form on success
        setEditPrompt('');
    } catch (err: any) {
        setError(err.message || 'خطا در ویرایش تصویر.');
    } finally {
        setIsApplyingEdit(false);
    }
  };

  const handleChangeBackground = async (bgDescription: string) => {
    if (!bgDescription.trim() || !generatedImage || isApplyingEdit) {
      if (!bgDescription.trim()) setError('لطفاً یک توصیف برای پس‌زمینه وارد کنید.');
      return;
    }
    setError(null);
    setIsApplyingEdit(true);

    try {
      const mimeTypeMatch = generatedImage.match(/data:(image\/\w+);base64,/);
      if (!mimeTypeMatch) throw new Error("Invalid image format.");
      
      const mimeType = mimeTypeMatch[1];
      const base64ImageData = generatedImage.split(',')[1];
      
      const fullPrompt = `Change the background to: "${bgDescription}". Keep the jewelry in the foreground completely unchanged and realistic.`;
      
      const newImageUrl = await editGeneratedImage(base64ImageData, mimeType, fullPrompt);
      setGeneratedImage(newImageUrl);
      setCustomBgPrompt('');
    } catch (err: any) {
      setError(err.message || 'خطا در تغییر پس‌زمینه.');
    } finally {
      setIsApplyingEdit(false);
    }
  };

  return (
    <div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-lg">
            <div className="max-w-3xl mx-auto text-center">
                 <div className="flex justify-center items-center gap-3 mb-4">
                    <Wand2 size={32} className="text-slate-600 dark:text-slate-300" />
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-glow">طراح هوشمند جواهرات</h1>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-2xl mx-auto">
                    ایده جواهر رویایی خود را توصیف کنید و اجازه دهید هوش مصنوعی ما آن را برای شما به تصویر بکشد!
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="مثال: انگشتر نقره‌ای به شکل شاخه درخت با یک سنگ ماه به عنوان غنچه..."
                        aria-label="توصیف جواهر"
                        rows={4}
                        className={`luxe-textarea resize-none ${error ? 'input-invalid' : ''}`}
                    />
                    {error && <p className="error-text">{error}</p>}
                    <Button type="submit" variant="primary" isLoading={isLoading} className="px-10 py-3 text-lg">
                        <Sparkles size={20} />
                        طراحی کن!
                    </Button>
                </form>
            </div>
        </div>

        <div className="mt-12 text-center">
            {isLoading && (
                <Loader text={loadingMessage} />
            )}
            
            {generatedImage && (
                <div className="fade-in-up">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">طرح شما آماده است!</h2>
                    <div className="relative max-w-lg mx-auto rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-600 shadow-2xl shadow-black/10 dark:shadow-black/40">
                        <img src={generatedImage} alt="Generated Jewelry Design" className="w-full h-full object-cover" />
                         {isApplyingEdit && (
                            <div className="absolute inset-0 bg-black/70 flex flex-col justify-center items-center backdrop-blur-sm">
                                <Loader text="در حال اعمال تغییرات..." />
                            </div>
                        )}
                    </div>
                     
                    <div className="max-w-lg mx-auto mt-6">
                        {!isEditing ? (
                             <div className="space-y-4">
                                <div className="flex justify-center gap-4">
                                    <a href={generatedImage} download={`bayani-ai-design-${Date.now()}.jpg`}>
                                        <Button variant="secondary" disabled={isApplyingEdit}>
                                            <Download size={18} />
                                            دانلود تصویر
                                        </Button>
                                    </a>
                                    <Button variant="ghost" onClick={() => setIsEditing(true)} disabled={isApplyingEdit}>
                                        <Edit size={18} />
                                        ویرایش با AI
                                    </Button>
                                </div>
                                <div className="p-4 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-right">
                                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
                                        <Image size={18} />
                                        تغییر پس‌زمینه
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                                        <Button variant="secondary" className="w-full text-xs py-2" onClick={() => handleChangeBackground('a professional studio light setup')} disabled={isApplyingEdit}>نور استودیویی</Button>
                                        <Button variant="secondary" className="w-full text-xs py-2" onClick={() => handleChangeBackground('a minimalist black surface')} disabled={isApplyingEdit}>مشکی مینیمال</Button>
                                        <Button variant="secondary" className="w-full text-xs py-2" onClick={() => handleChangeBackground('a white marble surface')} disabled={isApplyingEdit}>سنگ مرمر</Button>
                                        <Button variant="secondary" className="w-full text-xs py-2" onClick={() => handleChangeBackground('a rustic wooden table')} disabled={isApplyingEdit}>میز چوبی</Button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            value={customBgPrompt}
                                            onChange={(e) => setCustomBgPrompt(e.target.value)}
                                            placeholder="یا یک پس‌زمینه دلخواه توصیف کنید..."
                                            className="flex-grow"
                                            disabled={isApplyingEdit}
                                        />
                                        <Button 
                                            variant="ghost" 
                                            onClick={() => handleChangeBackground(customBgPrompt)} 
                                            disabled={!customBgPrompt.trim() || isApplyingEdit}
                                            className="px-4"
                                        >
                                            اعمال
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-right">
                               <label htmlFor="edit-prompt" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">دستور ویرایش را وارد کنید:</label>
                               <textarea
                                    id="edit-prompt"
                                    value={editPrompt}
                                    onChange={(e) => setEditPrompt(e.target.value)}
                                    placeholder="مثال: یک پس‌زمینه مرمر سفید اضافه کن"
                                    rows={3}
                                    className="luxe-textarea w-full resize-none"
                               />
                               <div className="flex gap-3 mt-3">
                                    <Button variant="primary" onClick={handleApplyEdit} isLoading={isApplyingEdit} className="flex-grow">
                                        اعمال تغییرات
                                    </Button>
                                    <Button variant="secondary" onClick={() => setIsEditing(false)}>
                                        لغو
                                    </Button>
                               </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default AIDesignerPage;
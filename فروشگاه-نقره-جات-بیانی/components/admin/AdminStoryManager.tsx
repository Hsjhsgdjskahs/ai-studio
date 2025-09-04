import React, { useState, useRef } from 'react';
import { useProducts } from '../../context/ProductContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Plus, Trash2, UploadCloud } from 'lucide-react';

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const AdminStoryManager = (): React.ReactNode => {
    const { stories, addStory, deleteStory } = useProducts();
    const [headline, setHeadline] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<{ headline?: string, image?: string }>({});
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
          setImageFile(file);
          const previewUrl = URL.createObjectURL(file);
          setImagePreview(previewUrl);
          setErrors(prev => ({ ...prev, image: undefined }));
        }
    };

    const resetForm = () => {
        setHeadline('');
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
        if(fileInputRef.current) fileInputRef.current.value = '';
    }
    
    const validate = () => {
        const newErrors: { headline?: string, image?: string } = {};
        if (!headline.trim()) {
            newErrors.headline = "تیتر استوری الزامی است.";
        }
        if (!imageFile) {
            newErrors.image = "تصویر استوری الزامی است.";
        }
        return newErrors;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validationErrors = validate();
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        setIsSubmitting(true);
        try {
            const imageUrl = await toBase64(imageFile!);
            addStory({ headline, imageUrl });
            resetForm();
        } catch (error) {
            console.error("Error creating story:", error);
            alert("خطا در آپلود تصویر.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
            <div className="lg:col-span-2">
                <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">افزودن استوری جدید</h3>
                    <div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            className="hidden"
                            accept="image/*"
                        />
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className={`cursor-pointer bg-slate-100 dark:bg-slate-800/50 border-2 border-dashed rounded-lg p-6 text-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500 transition-all aspect-[9/16] flex items-center justify-center ${errors.image ? 'border-red-500/70' : 'border-slate-300 dark:border-slate-600'}`}
                        >
                            {imagePreview ? (
                                <img src={imagePreview} alt="پیش‌نمایش استوری" className="max-h-full mx-auto rounded-md" />
                            ) : (
                                <div className="flex flex-col items-center gap-2">
                                    <UploadCloud size={32} />
                                    <span>برای آپلود، تصویر را اینجا بکشید یا کلیک کنید</span>
                                    <span className="text-xs text-slate-400 dark:text-slate-500">ابعاد پیشنهادی: 9:16</span>
                                </div>
                            )}
                        </div>
                        {errors.image && <p className="error-text text-center">{errors.image}</p>}
                    </div>
                    <div>
                        <Input label="تیتر استوری" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="یک متن کوتاه و جذاب" className={errors.headline ? 'input-invalid' : ''} />
                        {errors.headline && <p className="error-text">{errors.headline}</p>}
                    </div>
                    <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
                        <Plus size={16} />
                        افزودن استوری
                    </Button>
                </form>
            </div>
            <div className="lg:col-span-3">
                 <div className="bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">لیست استوری‌های فعال</h3>
                    {stories.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {stories.map(story => (
                                <div key={story.id} className="relative group aspect-[9/16] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                                    <img src={story.imageUrl} alt={story.headline} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                                    <p className="absolute bottom-2 left-2 right-2 text-xs text-white font-semibold truncate">{story.headline}</p>
                                    <button 
                                        onClick={() => deleteStory(story.id)}
                                        className="absolute top-2 right-2 bg-red-600/80 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        aria-label="حذف استوری"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-slate-500 dark:text-slate-400 py-8">هیچ استوری فعالی وجود ندارد.</p>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default AdminStoryManager;
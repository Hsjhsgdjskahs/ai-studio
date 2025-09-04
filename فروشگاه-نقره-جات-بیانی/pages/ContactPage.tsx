import React, { useState, useRef } from 'react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Mail, Phone, MapPin, UploadCloud, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const ContactPage = (): React.ReactNode => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = "نام الزامی است.";
    if (!formData.email.trim()) {
        newErrors.email = "ایمیل الزامی است.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = "فرمت ایمیل نامعتبر است.";
    }
    if (formData.message.trim().length < 10) {
        newErrors.message = "پیام شما باید حداقل ۱۰ کاراکتر باشد.";
    }
    // File validation errors are handled separately for immediate feedback
    if (errors.image) {
        newErrors.image = errors.image;
    }
    return newErrors;
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    if (errors[e.target.id]) {
      setErrors({ ...errors, [e.target.id]: '' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrors(prev => ({...prev, image: ''}));
    
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setErrors(prev => ({...prev, image: `فرمت فایل نامعتبر است. (مجاز: JPG, PNG, WebP)`}));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors(prev => ({...prev, image: `حجم فایل نباید بیشتر از ${MAX_FILE_SIZE_MB} مگابایت باشد.`}));
      return;
    }
    
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };
  
  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setErrors(prev => ({...prev, image: ''}));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', message: '' });
    clearImage();
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
        setIsSubmitting(true);
        // Simulate API call
        console.log("Submitting form with data:", formData);
        if (imageFile) {
            console.log("Including file:", imageFile.name);
        }
        setTimeout(() => {
            setIsSubmitting(false);
            showToast('پیام شما با موفقیت ارسال شد!', 'success');
            resetForm();
        }, 1500);
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white text-center mb-10 text-glow">تماس با ما</h1>
      <div className="max-w-4xl mx-auto glass-panel rounded-xl p-8 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">ارسال پیام</h2>
            <div>
              <Input label="نام شما" id="name" type="text" placeholder="نام کامل" value={formData.name} onChange={handleChange} className={errors.name ? 'input-invalid' : ''} />
              {errors.name && <p className="error-text">{errors.name}</p>}
            </div>
             <div>
              <Input label="ایمیل" id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} className={errors.email ? 'input-invalid' : ''} />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">پیام شما</label>
              <textarea
                id="message"
                rows={5}
                className={`luxe-textarea ${errors.message ? 'input-invalid' : ''}`}
                placeholder="پیام خود را اینجا بنویسید..."
                value={formData.message}
                onChange={handleChange}
              ></textarea>
              {errors.message && <p className="error-text">{errors.message}</p>}
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">پیوست تصویر (اختیاری)</label>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden"
                    accept={ALLOWED_MIME_TYPES.join(',')}
                />
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative cursor-pointer bg-slate-100 dark:bg-slate-800/50 border-2 border-dashed rounded-lg p-6 text-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500 transition-all flex items-center justify-center min-h-[120px] ${errors.image ? 'border-red-500/70' : 'border-slate-300 dark:border-slate-600'}`}
                >
                    {imagePreview ? (
                        <>
                            <img src={imagePreview} alt="پیش‌نمایش تصویر" className="max-h-24 mx-auto rounded-md" />
                            <button type="button" onClick={(e) => { e.stopPropagation(); clearImage(); }} className="absolute top-2 right-2 bg-black/50 text-white p-1.5 rounded-full hover:bg-black/70 transition-colors">
                                <X size={14} />
                            </button>
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <UploadCloud size={24} />
                            <span>برای آپلود کلیک کنید</span>
                        </div>
                    )}
                </div>
                 {errors.image && <p className="error-text text-center">{errors.image}</p>}
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>ارسال پیام</Button>
          </form>

          {/* Contact Info */}
          <div className="space-y-6 flex flex-col justify-center glass-panel p-6 rounded-lg border-0">
             <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">راه‌های ارتباطی</h2>
            <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
              <Mail size={20} className="text-slate-500 dark:text-slate-400" />
              <span>info@shicsilver.com</span>
            </div>
            <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
              <Phone size={20} className="text-slate-500 dark:text-slate-400" />
              <span>۰۲۱-۱۲۳۴۵۶۷۸</span>
            </div>
            <div className="flex items-start gap-4 text-slate-600 dark:text-slate-300">
              <MapPin size={20} className="text-slate-500 dark:text-slate-400 mt-1 flex-shrink-0" />
              <span>تهران، خیابان اصلی، کوچه هنر، پلاک ۴۲، گالری نقره بیانی</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
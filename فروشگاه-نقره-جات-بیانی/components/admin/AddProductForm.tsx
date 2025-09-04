import React, { useState, useEffect, useRef } from 'react';
import { useProducts } from '../../context/ProductContext';
import { analyzeProductImage, generateDescription, uploadImage } from '../../services/geminiService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Sparkles, Plus, Edit, UploadCloud } from 'lucide-react';
import { Product } from '../../types';

const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface AddProductFormProps {
    productToEdit: Product | null;
    onFormSubmit: () => void;
    onCancelEdit: () => void;
}

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });


const AddProductForm: React.FC<AddProductFormProps> = ({ productToEdit, onFormSubmit, onCancelEdit }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { addProduct, updateProduct } = useProducts();
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEditMode = productToEdit !== null;

  useEffect(() => {
    if (isEditMode) {
        setName(productToEdit.name);
        setPrice(productToEdit.price.toString());
        setCategory(productToEdit.category);
        setDescription(productToEdit.description);
        setImageUrl(productToEdit.imageUrl);
        setImagePreview(productToEdit.imageUrl);
        setImageFile(null);
        setFeatures(''); // Reset features on edit
    } else {
        resetForm();
    }
    setFormErrors({});
  }, [productToEdit, isEditMode]);

  const resetForm = () => {
    setName('');
    setPrice('');
    setCategory('');
    setDescription('');
    setFeatures('');
    setImageUrl('');
    setImageFile(null);
    setImagePreview(null);
    setFormErrors({});
    if(fileInputRef.current) fileInputRef.current.value = '';
  }

  const validate = () => {
    const errors: { [key: string]: string } = {};
    if (name.trim().length < 3) errors.name = "نام محصول باید حداقل ۳ کاراکتر باشد.";
    if (!price || parseFloat(price) <= 0) errors.price = "قیمت باید یک عدد مثبت باشد.";
    if (category.trim().length < 3) errors.category = "دسته‌بندی باید حداقل ۳ کاراکتر باشد.";
    if (description.trim().length < 10) errors.description = "توضیحات باید حداقل ۱۰ کاراکتر باشد.";
    if (!imageFile && !imageUrl) errors.image = "لطفاً یک تصویر برای محصول انتخاب کنید.";
    return errors;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFormErrors(prev => ({...prev, image: ''}));
    
    if (!file) {
      setImageFile(null);
      setImagePreview(isEditMode ? productToEdit?.imageUrl ?? null : null);
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFormErrors(prev => ({...prev, image: `فرمت فایل نامعتبر است. لطفاً از فرمت‌های ${ALLOWED_MIME_TYPES.map(t => t.split('/')[1]).join(', ')} استفاده کنید.`}));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFormErrors(prev => ({...prev, image: `حجم فایل نباید بیشتر از ${MAX_FILE_SIZE_MB} مگابایت باشد.`}));
      return;
    }
    
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
        return;
    }

    try {
        let finalImageUrl = imageUrl;
        if (imageFile) {
            setIsUploading(true);
            finalImageUrl = await uploadImage(imageFile);
        }

        const productData = { name, price: parseFloat(price), category, description, imageUrl: finalImageUrl };

        if(isEditMode) {
            updateProduct(productToEdit.id, productData);
        } else {
            addProduct(productData);
        }
        resetForm();
        onFormSubmit();
    } catch (uploadError) {
        console.error("Image upload failed:", uploadError);
        alert("آپلود تصویر با خطا مواجه شد. لطفاً دوباره تلاش کنید.");
    } finally {
        setIsUploading(false);
    }
  };

  const handleAnalyzeImage = async () => {
    if (!imageFile || formErrors.image) {
      alert('لطفاً ابتدا یک تصویر معتبر برای تحلیل آپلود کنید.');
      return;
    }
    setIsAnalyzing(true);
    try {
        const base64String = await toBase64(imageFile);
        const result = await analyzeProductImage(base64String, imageFile.type);
        setName(result.name);
        setCategory(result.category);
        setDescription(result.description);
    } catch(e) {
        console.error(e);
        alert("خطا در ارتباط با سرویس هوش مصنوعی.")
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!name || !category) {
        alert('لطفاً ابتدا نام و دسته‌بندی محصول را مشخص کنید.');
        return;
    }
    setIsGeneratingDesc(true);
    try {
        const generatedDesc = await generateDescription(name, category, features);
        setDescription(generatedDesc);
    } catch (e) {
        console.error(e);
        alert("خطا در ارتباط با سرویس هوش مصنوعی برای تولید توضیحات.");
    } finally {
        setIsGeneratingDesc(false);
    }
  };


  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-black/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">{isEditMode ? 'ویرایش محصول' : 'اضافه کردن محصول جدید'}</h3>
      
      <div>
        <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden"
            accept={ALLOWED_MIME_TYPES.join(',')}
            disabled={isUploading}
        />
        <div 
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`cursor-pointer bg-slate-100 dark:bg-slate-800/50 border-2 border-dashed  rounded-lg p-6 text-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500 transition-all ${formErrors.image ? 'border-red-500/70 dark:border-red-500/70' : 'border-slate-300 dark:border-slate-600'} ${isUploading ? 'cursor-not-allowed opacity-70' : ''}`}
        >
            {imagePreview ? (
                <img src={imagePreview} alt="پیش‌نمایش محصول" className="max-h-40 mx-auto rounded-md" />
            ) : (
                <div className="flex flex-col items-center gap-2">
                    <UploadCloud size={32} />
                    <span>برای آپلود، تصویر را اینجا بکشید یا کلیک کنید</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">بهترین راه برای شروع</span>
                </div>
            )}
        </div>
        {formErrors.image && (
            <p className="error-text text-center">{formErrors.image}</p>
        )}
        {imageFile && !formErrors.image && (
             <Button
                type="button"
                variant="ghost"
                onClick={handleAnalyzeImage}
                isLoading={isAnalyzing}
                disabled={isAnalyzing || isUploading}
                className="mt-3 text-sm w-full"
            >
                <Sparkles size={16} className="text-slate-500 dark:text-slate-400" />
                تحلیل تصویر و تکمیل خودکار اطلاعات
            </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <Input label="نام محصول" value={name} onChange={(e) => setName(e.target.value)} placeholder="با تحلیل تصویر پر می‌شود" disabled={isUploading} className={formErrors.name ? 'input-invalid' : ''} />
            {formErrors.name && <p className="error-text">{formErrors.name}</p>}
        </div>
        <div>
            <Input label="دسته بندی" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="با تحلیل تصویر پر می‌شود" disabled={isUploading} className={formErrors.category ? 'input-invalid' : ''} />
            {formErrors.category && <p className="error-text">{formErrors.category}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="features" className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">ویژگی‌های کلیدی (اختیاری)</label>
        <textarea
          id="features"
          rows={2}
          className="luxe-textarea"
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          placeholder="مثال: دست‌ساز، سنگ فیروزه، طراحی مینیمال"
          disabled={isUploading}
        ></textarea>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">این ویژگی‌ها به هوش مصنوعی برای نوشتن توضیحات بهتر کمک می‌کند.</p>
      </div>

      <div>
          <Input label="قیمت (تومان)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} disabled={isUploading} className={formErrors.price ? 'input-invalid' : ''} />
          {formErrors.price && <p className="error-text">{formErrors.price}</p>}
      </div>
      
      <div>
        <div className="flex justify-between items-center mb-2">
           <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-gray-300">توضیحات</label>
           <Button
                type="button"
                variant="ghost"
                onClick={handleGenerateDescription}
                isLoading={isGeneratingDesc}
                disabled={isGeneratingDesc || !name || !category || isUploading}
                className="text-xs px-3 py-1"
            >
                <Sparkles size={14} />
                تولید با AI
            </Button>
        </div>
        <textarea
          id="description"
          rows={4}
          className={`luxe-textarea ${formErrors.description ? 'input-invalid' : ''}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="با تحلیل تصویر یا با کمک AI پر می‌شود"
          disabled={isUploading}
        ></textarea>
        {formErrors.description && <p className="error-text">{formErrors.description}</p>}
      </div>

      <div className="flex gap-3 pt-3 border-t border-slate-200 dark:border-slate-700/60">
        <Button 
            type="submit" 
            variant="primary" 
            className="w-full" 
            isLoading={isUploading}
            disabled={isAnalyzing || isGeneratingDesc || isUploading}
        >
            {isEditMode ? <><Edit size={16} /> بروزرسانی محصول</> : <><Plus size={16} /> افزودن محصول</>}
        </Button>
        {isEditMode && (
            <Button type="button" variant="secondary" onClick={onCancelEdit} className="w-full" disabled={isUploading}>
                لغو ویرایش
            </Button>
        )}
      </div>
    </form>
  );
};

export default AddProductForm;
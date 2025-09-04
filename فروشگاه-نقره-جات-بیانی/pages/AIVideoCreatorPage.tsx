import React, { useState, useEffect, useRef } from 'react';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import { generateJewelryVideo, checkVideoGenerationStatus } from '../services/geminiService';
import { Sparkles, Download, Video } from 'lucide-react';

const loadingMessages = [
    "در حال ارسال ایده شما به استودیوی دیجیتال...",
    "هوش مصنوعی در حال تراشیدن نقره مجازی است...",
    "نورپردازی صحنه برای درخشش بیشتر...",
    "رندرینگ نهایی... تقریباً آماده است!",
];

const AIVideoCreatorPage = (): React.ReactNode => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollingMessage, setPollingMessage] = useState(loadingMessages[0]);
  
  const pollingIntervalRef = useRef<number | null>(null);
  const messageIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
      if (messageIntervalRef.current) clearInterval(messageIntervalRef.current);
    };
  }, []);

  const resetState = () => {
    setError(null);
    setGeneratedVideoUrl(null);
    setIsLoading(true);
  };

  const startLoadingMessages = () => {
    let messageIndex = 0;
    setPollingMessage(loadingMessages[messageIndex]);
    messageIntervalRef.current = window.setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        setPollingMessage(loadingMessages[messageIndex]);
    }, 10000);
  }

  const stopLoadingMessages = () => {
    if (messageIntervalRef.current) {
        clearInterval(messageIntervalRef.current);
        messageIntervalRef.current = null;
    }
  }

  const handleVideoGeneration = async (operation: any) => {
    pollingIntervalRef.current = window.setInterval(async () => {
        try {
            const updatedOp = await checkVideoGenerationStatus(operation);
            if (updatedOp.done) {
                if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
                stopLoadingMessages();
                
                const downloadLink = updatedOp.response?.generatedVideos?.[0]?.video?.uri;
                if(downloadLink) {
                    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                    const videoBlob = await videoResponse.blob();
                    const videoUrl = URL.createObjectURL(videoBlob);
                    setGeneratedVideoUrl(videoUrl);
                } else {
                     setError("ویدیو ساخته شد اما لینک دانلود یافت نشد.");
                }
                setIsLoading(false);
            }
        } catch(err: any) {
             if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
             stopLoadingMessages();
             setError(err.message || "خطا در بررسی وضعیت ساخت ویدیو.");
             setIsLoading(false);
        }
    }, 10000);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim().length < 10) {
      setError('لطفاً ایده خود را با جزئیات بیشتری (حداقل ۱۰ کاراکتر) توصیف کنید.');
      return;
    }
    resetState();

    startLoadingMessages();
    try {
        const initialOperation = await generateJewelryVideo(prompt);
        await handleVideoGeneration(initialOperation);
    } catch (err: any) {
        stopLoadingMessages();
        setError(err.message || 'خطا در شروع فرآیند تولید ویدیو.');
        setIsLoading(false);
    }
  };

  return (
    <div>
        <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-8 md:p-12 shadow-2xl backdrop-blur-lg">
            <div className="max-w-3xl mx-auto text-center">
                 <div className="flex justify-center items-center gap-3 mb-4">
                    <Video size={32} className="text-slate-600 dark:text-slate-300" />
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white text-glow">خالق ویدیوی هوشمند</h1>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-6 max-w-2xl mx-auto">
                    جواهر رویایی خود را توصیف کنید و اجازه دهید هوش مصنوعی ما یک ویدیوی کوتاه و زیبا از آن برای شما بسازد!
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="مثال: یک گردنبند نقره به شکل کهکشان در حال چرخش با نگین‌های الماس به عنوان ستاره..."
                        aria-label="توصیف جواهر برای ویدیو"
                        rows={4}
                        className={`luxe-textarea resize-none ${error ? 'input-invalid' : ''}`}
                    />
                    {error && <p className="error-text">{error}</p>}
                    <Button type="submit" variant="primary" isLoading={isLoading} className="px-10 py-3 text-lg">
                        <Sparkles size={20} />
                        ویدیو را بساز!
                    </Button>
                </form>
            </div>
        </div>

        <div className="mt-12 text-center">
            {isLoading && (
                <Loader text={pollingMessage} />
            )}
            
            {generatedVideoUrl && (
                <div className="fade-in-up">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">ویدیوی شما آماده است!</h2>
                    <div className="max-w-lg mx-auto rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-600 shadow-2xl shadow-black/10 dark:shadow-black/40">
                        <video src={generatedVideoUrl} controls autoPlay loop muted className="w-full h-full object-cover"></video>
                    </div>
                     <a href={generatedVideoUrl} download={`bayani-ai-video-${Date.now()}.mp4`}>
                        <Button variant="secondary" className="mt-6">
                            <Download size={18} />
                            دانلود ویدیو
                        </Button>
                    </a>
                </div>
            )}
        </div>
    </div>
  );
};

export default AIVideoCreatorPage;

import React, { useState, useEffect, useRef } from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Link, useParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import Button from '../components/ui/Button';
import { ArrowRight, Camera, RefreshCw, Download, Move, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';

const VirtualTryOnPage = (): React.ReactNode => {
  const { id } = useParams<{ id: string }>();
  const { getProductById } = useProducts();
  const product = getProductById(id!);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const productImgRef = useRef<HTMLImageElement>(new Image());

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  
  // Transform states
  const [position, setPosition] = useState({ x: 200, y: 200 });
  const [scale, setScale] = useState(0.5);
  const [rotation, setRotation] = useState(0);

  // Dragging states
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const startCamera = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => {
              setIsCameraReady(true);
            };
          }
        } else {
          setCameraError("مرورگر شما از دسترسی به دوربین پشتیبانی نمی‌کند.");
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        setCameraError("دسترسی به دوربین ممکن نیست. لطفاً مجوز لازم را در تنظیمات مرورگر خود بدهید.");
      }
    };
    startCamera();

    return () => {
      // Cleanup: stop camera stream
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  useEffect(() => {
    if (product) {
      productImgRef.current.src = product.imageUrl;
      productImgRef.current.crossOrigin = "anonymous"; // Handle CORS for canvas
      productImgRef.current.onload = () => {
        // Center the image initially
        if(canvasRef.current) {
          setPosition({
            x: canvasRef.current.width / 2,
            y: canvasRef.current.height / 2,
          });
        }
      }
    }
  }, [product]);

  useEffect(() => {
    if (!isCameraReady || !product) return;

    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const productImg = productImgRef.current;
    
    // Match canvas size to video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    let animationFrameId: number;

    const draw = () => {
      // Clear canvas and draw video frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Draw product image with transformations
      if (productImg.complete) {
        ctx.save();
        ctx.translate(position.x, position.y);
        ctx.rotate(rotation * Math.PI / 180);
        ctx.scale(scale, scale);
        ctx.drawImage(productImg, -productImg.width / 2, -productImg.height / 2);
        ctx.restore();
      }
      
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isCameraReady, product, position, scale, rotation]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvasRef.current!.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvasRef.current!.height / rect.height);

    const dx = mouseX - position.x;
    const dy = mouseY - position.y;
    const distance = Math.sqrt(dx*dx + dy*dy);
    
    // Check if click is inside the image bounds
    if (distance < (productImgRef.current.width * scale / 2)) {
       setIsDragging(true);
       setDragStart({ x: mouseX - position.x, y: mouseY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvasRef.current!.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvasRef.current!.height / rect.height);
    setPosition({
      x: mouseX - dragStart.x,
      y: mouseY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  const takeSnapshot = () => {
    const canvas = canvasRef.current!;
    const dataUrl = canvas.toDataURL('image/jpeg');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `bayani-try-on-${product?.name.replace(' ','-')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const resetTransform = () => {
    if (canvasRef.current) {
        setPosition({ x: canvasRef.current.width / 2, y: canvasRef.current.height / 2 });
    }
    setScale(0.5);
    setRotation(0);
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h1 className="text-3xl text-slate-900 dark:text-white">محصول مورد نظر یافت نشد.</h1>
        <Link to="/products" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white mt-6 inline-flex items-center gap-2">
          بازگشت به لیست محصولات <ArrowRight size={18} />
        </Link>
      </div>
    );
  }
  
  return (
    <div className="space-y-8">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white text-glow">پرو مجازی: {product.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">جواهر را حرکت دهید، بچرخانید و اندازه آن را تغییر دهید تا بهترین نما را پیدا کنید.</p>
        </div>
        
        <div className="relative w-full max-w-3xl mx-auto aspect-video bg-black border-2 border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]"></video>
            <canvas 
                ref={canvasRef} 
                className={`absolute inset-0 w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            ></canvas>
             {!isCameraReady && (
                <div className="absolute inset-0 bg-black/80 flex flex-col justify-center items-center text-white p-4">
                    {cameraError ? (
                        <p className="text-red-400 text-center">{cameraError}</p>
                    ) : (
                        <p>در حال آماده‌سازی دوربین...</p>
                    )}
                </div>
             )}
        </div>
        
        <div className="bg-white dark:bg-black/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 max-w-3xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <ZoomOut size={20} className="text-slate-500 dark:text-slate-400"/>
                       <input type="range" min="0.1" max="2" step="0.05" value={scale} onChange={e => setScale(parseFloat(e.target.value))} className="w-full" />
                       <ZoomIn size={20} className="text-slate-500 dark:text-slate-400"/>
                    </div>
                     <div className="flex items-center gap-3">
                       <RotateCw size={20} className="text-slate-500 dark:text-slate-400"/>
                       <input type="range" min="0" max="360" step="1" value={rotation} onChange={e => setRotation(parseFloat(e.target.value))} className="w-full" />
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <Button onClick={resetTransform} variant="secondary" className="w-full"><RefreshCw size={18}/> بازنشانی</Button>
                    <Button onClick={takeSnapshot} variant="primary" className="w-full" disabled={!isCameraReady}><Camera size={18}/> عکس گرفتن</Button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default VirtualTryOnPage;

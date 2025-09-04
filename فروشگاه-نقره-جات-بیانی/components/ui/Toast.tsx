import React, { useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const Toast = (): React.ReactNode => {
  const { toast, hideToast } = useToast();

  useEffect(() => {
    if (toast?.show) {
      const timer = setTimeout(() => {
        hideToast();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast, hideToast]);

  if (!toast) return null;

  const { message, type, show } = toast;

  const typeClasses = {
    success: 'bg-green-600/90 border-green-500',
    error: 'bg-red-600/90 border-red-500',
  };
  
  const Icon = type === 'success' ? CheckCircle : XCircle;

  return (
    <div
      className={`fixed bottom-5 left-5 z-[200] flex items-center gap-3 p-4 rounded-lg border text-white shadow-2xl backdrop-blur-sm transition-all duration-300 ease-in-out
        ${typeClasses[type || 'success']}
        ${show ? 'transform-none opacity-100' : 'translate-y-10 opacity-0'}`}
      role="alert"
      aria-live="assertive"
    >
      <Icon size={20} />
      <span>{message}</span>
    </div>
  );
};

export default Toast;
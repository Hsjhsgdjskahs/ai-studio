import React, { createContext, useState, useContext, useCallback, ReactNode, PropsWithChildren, useMemo } from 'react';

type ToastType = 'success' | 'error';

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  toast: { message: string; type: ToastType; show: boolean } | null;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: PropsWithChildren): React.ReactNode => {
  const [toast, setToast] = useState<{ message: string; type: ToastType; show: boolean } | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    setToast({ message, type, show: true });
  }, []);
  
  const hideToast = useCallback(() => {
     setToast(prev => prev ? { ...prev, show: false } : null);
  }, []);

  const value = useMemo(() => ({ showToast, toast, hideToast }), [showToast, toast, hideToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
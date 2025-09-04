import React, { useState, useEffect } from 'react';
import { Gem } from 'lucide-react';
import AnimatedText from './AnimatedText';

const WelcomeOverlay = (): React.ReactNode => {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<'hidden' | 'entering' | 'leaving'>('hidden');

  useEffect(() => {
    // Only show the welcome overlay once per session
    if (!sessionStorage.getItem('welcomeShown')) {
      setVisible(true);
      sessionStorage.setItem('welcomeShown', 'true');
    }
  }, []);

  useEffect(() => {
    if (visible) {
      setPhase('entering');
      
      const leaveTimer = setTimeout(() => {
        setPhase('leaving');
      }, 3000); // Start fading out after 3 seconds

      const hideTimer = setTimeout(() => {
        setPhase('hidden');
      }, 3500); // Hide completely after fade out animation (0.5s)

      return () => {
        clearTimeout(leaveTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [visible]);

  if (phase === 'hidden') {
    return null;
  }
  
  const overlayClass = phase === 'entering' 
    ? 'animate-fade-in' 
    : (phase === 'leaving' ? 'animate-fade-out' : '');

  return (
    <div
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white/95 dark:bg-black/95 backdrop-blur-md ${overlayClass}`}
      aria-hidden={phase !== 'entering'}
    >
      <div className="text-center">
        <Gem
          size={64}
          className="mx-auto mb-6 text-slate-500 dark:text-slate-400"
          style={{ 
            animation: `gem-entrance 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s forwards, gem-glow 2.5s ease-in-out 1s infinite`,
            opacity: 0 
          }}
        />
        <AnimatedText
          as="h1"
          text="فروشگاه نقره‌جات بیانی"
          className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-white mb-4 hero-title-gradient text-glow"
          delay={0.5}
        />
        <AnimatedText
          as="p"
          text="به دنیای درخشش و زیبایی خوش آمدید"
          className="text-lg text-slate-600 dark:text-slate-300"
          delay={0.8}
        />
      </div>
    </div>
  );
};

export default WelcomeOverlay;
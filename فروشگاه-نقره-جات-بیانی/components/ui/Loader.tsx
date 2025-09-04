import React from 'react';
import { Gem } from 'lucide-react';

interface LoaderProps {
  text?: string;
}

const Loader: React.FC<LoaderProps> = ({ text }) => {
  return (
    <div className="text-center py-16 flex flex-col justify-center items-center gap-4 fade-in-up">
      <style>
        {`
          @keyframes gem-shine-pulse {
            0%, 100% {
              transform: scale(1);
              filter: drop-shadow(0 0 5px rgba(100, 116, 139, 0.2));
            }
            50% {
              transform: scale(1.08);
              filter: drop-shadow(0 0 15px rgba(100, 116, 139, 0.4));
            }
          }
          html.dark @keyframes gem-shine-pulse {
            0%, 100% {
              transform: scale(1);
              filter: drop-shadow(0 0 5px rgba(203, 213, 225, 0.3));
            }
            50% {
              transform: scale(1.08);
              filter: drop-shadow(0 0 15px rgba(203, 213, 225, 0.6));
            }
          }
          .animate-gem-shine-pulse {
            animation: gem-shine-pulse 2.5s ease-in-out infinite;
          }
        `}
      </style>
      <div className="relative">
        <Gem className="h-12 w-12 text-slate-500 dark:text-slate-400 animate-gem-shine-pulse" />
      </div>
      {text && <p className="mt-2 text-slate-500 dark:text-slate-400">{text}</p>}
    </div>
  );
};

export default Loader;

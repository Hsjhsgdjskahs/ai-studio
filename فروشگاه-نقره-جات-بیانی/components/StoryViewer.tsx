import React, { useEffect, useRef } from 'react';
import { Story } from '../types';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface StoryViewerProps {
    stories: Story[];
    activeStoryIndex: number;
    onClose: () => void;
    onNext: () => void;
    onPrev: () => void;
}

const STORY_DURATION = 7000; // 7 seconds

const StoryViewer: React.FC<StoryViewerProps> = ({ stories, activeStoryIndex, onClose, onNext, onPrev }) => {
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
            onNext();
        }, STORY_DURATION);

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [activeStoryIndex, onNext]);
    
    const handleNavigationClick = (e: React.MouseEvent, direction: 'prev' | 'next') => {
        e.stopPropagation(); // Prevent clicks from reaching underlying elements
        if (direction === 'next') {
            onNext();
        } else {
            onPrev();
        }
    }

    const activeStory = stories[activeStoryIndex];

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
            <div className="relative w-full max-w-md h-full max-h-[90vh] bg-slate-900 rounded-lg overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
                
                {/* Progress Bars */}
                <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
                    {stories.map((_, index) => (
                        <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                            {index < activeStoryIndex && <div className="h-full bg-white rounded-full"></div>}
                            {index === activeStoryIndex && <div key={activeStoryIndex} className="h-full bg-white rounded-full story-viewer-progress-bar"><div></div></div>}
                        </div>
                    ))}
                </div>

                {/* Header */}
                <div className="absolute top-6 left-4 right-4 z-20 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xl font-bold" style={{fontFamily: "'DM Serif Display', serif"}}>
                            B
                         </div>
                         <span className="text-white font-semibold text-sm">نقره‌جات بیانی</span>
                    </div>
                    <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
                        <X size={28} />
                    </button>
                </div>

                {/* Content */}
                <img src={activeStory.imageUrl} className="absolute inset-0 w-full h-full object-cover" alt={activeStory.headline} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40"></div>
                <div className="absolute bottom-10 left-4 right-4 text-center z-10">
                    <p className="text-white text-2xl font-bold text-shadow-lg">{activeStory.headline}</p>
                </div>
                
                {/* Navigation */}
                <div className="absolute inset-y-0 left-0 w-1/3 z-30" onClick={(e) => handleNavigationClick(e, 'prev')}></div>
                <div className="absolute inset-y-0 right-0 w-1/3 z-30" onClick={(e) => handleNavigationClick(e, 'next')}></div>

                <button onClick={(e) => handleNavigationClick(e, 'prev')} className="absolute top-1/2 -translate-y-1/2 left-2 z-40 bg-black/40 text-white rounded-full p-2 hover:bg-black/60 transition-colors">
                    <ChevronLeft size={24} />
                </button>
                 <button onClick={(e) => handleNavigationClick(e, 'next')} className="absolute top-1/2 -translate-y-1/2 right-2 z-40 bg-black/40 text-white rounded-full p-2 hover:bg-black/60 transition-colors">
                    <ChevronRight size={24} />
                </button>

            </div>
        </div>
    );
};

export default StoryViewer;

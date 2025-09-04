import React, { useState } from 'react';
import { useProducts } from '../context/ProductContext';
import StoryViewer from './StoryViewer';

const StoryReel = (): React.ReactNode => {
    const { stories } = useProducts();
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [activeStoryIndex, setActiveStoryIndex] = useState(0);

    if (!stories || stories.length === 0) {
        return null;
    }

    const openViewer = (index: number) => {
        setActiveStoryIndex(index);
        setIsViewerOpen(true);
    };
    
    const closeViewer = () => setIsViewerOpen(false);
    
    const goToNextStory = () => {
        setActiveStoryIndex(prev => (prev + 1) % stories.length);
    };
    
    const goToPrevStory = () => {
        setActiveStoryIndex(prev => (prev - 1 + stories.length) % stories.length);
    };

    return (
        <>
            <div className="flex gap-5 overflow-x-auto pb-4 custom-scrollbar">
                {stories.map((story, index) => (
                    <div key={story.id} onClick={() => openViewer(index)} className="cursor-pointer text-center group story-reel-item flex-shrink-0">
                        <div className="relative w-20 h-20 rounded-full story-reel-item-ring">
                            <img 
                                src={story.imageUrl} 
                                alt={`Story by Bayani Silver ${index + 1}`}
                                className="w-full h-full object-cover rounded-full border-2 border-slate-200 dark:border-slate-800"
                            />
                        </div>
                        <p className="text-xs mt-2 text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-white transition-colors truncate w-20">{story.headline}</p>
                    </div>
                ))}
            </div>
            
            {isViewerOpen && (
                <StoryViewer 
                    stories={stories}
                    activeStoryIndex={activeStoryIndex}
                    onClose={closeViewer}
                    onNext={goToNextStory}
                    onPrev={goToPrevStory}
                />
            )}
        </>
    );
};

export default StoryReel;

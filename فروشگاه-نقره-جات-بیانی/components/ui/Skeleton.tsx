
import React from 'react';

const Skeleton = ({ className }: { className?: string }): React.ReactNode => {
  return (
    <div className={`bg-slate-200 dark:bg-slate-700/80 rounded-md animate-pulse ${className}`}></div>
  );
};

export default Skeleton;

import React, { useRef } from 'react';
import useIntersectionObserver from '../hooks/useIntersectionObserver';

interface SectionProps {
  children: React.ReactNode;
  className?: string;
}

const Section: React.FC<SectionProps> = ({ children, className = '' }) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isVisible = useIntersectionObserver(sectionRef, { threshold: 0.15 });

  return (
    <section
      ref={sectionRef}
      className={`py-16 md:py-24 transition-all duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)] reveal-on-scroll ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      <div className="container mx-auto px-4">
        {children}
      </div>
    </section>
  );
};

export default Section;
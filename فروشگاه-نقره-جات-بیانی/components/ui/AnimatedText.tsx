import React from 'react';

interface AnimatedTextProps {
  text: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  delay?: number;
  // FIX: Added style prop to allow custom styling, resolving an error in HomePage.tsx.
  style?: React.CSSProperties;
}

const AnimatedText: React.FC<AnimatedTextProps> = ({ text, as: Component = 'span', className = '', delay = 0, style }) => {
  return (
    <Component className={className} style={style}>
      {text.split(' ').map((word, index) => (
        <span key={index} className="animated-text-wrapper">
          <span className="animated-text-word" style={{ animationDelay: `${delay + index * 0.1}s` }}>
            {word}
          </span>
          &nbsp;
        </span>
      ))}
    </Component>
  );
};

export default AnimatedText;

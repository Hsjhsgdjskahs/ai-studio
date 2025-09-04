import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const InputComponent = React.forwardRef<HTMLInputElement, InputProps>(({ label, id, ...props }, ref) => {
  return (
    <div className="w-full">
      {label && <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-gray-300 mb-2">{label}</label>}
      <input
        id={id}
        ref={ref}
        className="luxe-input"
        {...props}
      />
    </div>
  );
});

InputComponent.displayName = 'Input';
const Input = React.memo(InputComponent);
export default Input;
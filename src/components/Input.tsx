import React, { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  required = false,
  className = '',
  onChange,
  value,
  type = 'text',
  name,
  ...rest
}, ref) => {
  return (
    <div className="form-group">
      <label className={`form-label ${required ? 'required' : ''}`}>
        {label}
      </label>
      <input
        className={`form-input ${error ? 'error' : ''} ${className}`.trim()}
        // Spread other attributes first so core controlled props are applied last
        {...rest}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        ref={ref}
      />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';


export default Input;
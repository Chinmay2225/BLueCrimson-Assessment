import React from 'react';
import type { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  required?: boolean;
  options: { value: string; label: string }[];
}

const Select: React.FC<SelectProps> = ({
  label,
  error,
  required = false,
  options,
  className = '',
  ...props
}) => {
  return (
    <div className="form-group">
      <label className={`form-label ${required ? 'required' : ''}`}>
        {label}
      </label>
      <select
        className={`form-select ${error ? 'error' : ''} ${className}`.trim()}
        {...props}
      >
        <option value="">Select {label}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
};

export default Select;
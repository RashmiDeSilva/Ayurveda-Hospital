import React, { useState } from 'react';
import { Eye, EyeOff, ChevronDown } from 'lucide-react';

const Input = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 3,
  options = [], // for select type
  className = '',
  disabled = false,
  icon: Icon,
  variant = 'default',
  max,
  min,
  readOnly,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordType = type === 'password';
  const effectiveType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

  /* ─── base styles per variant ─────────────────────────────────── */
  const baseInputStyles =
    variant === 'brand'
      ? [
          'w-full px-3.5 py-3 text-sm bg-[#faf8f2] border border-[#d7ceb9] rounded-2xl',
          'text-slate-900 placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-[#c59218] focus:border-[#c59218]',
          'transition duration-150',
          'disabled:bg-[#f1ede4] disabled:text-slate-500',
          readOnly ? 'bg-[#f1ede4] text-slate-500 cursor-default' : '',
        ].join(' ')
      : [
          'w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl',
          'text-slate-900 placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-[#2e7843] focus:border-[#2e7843]',
          'transition duration-150',
          'disabled:bg-slate-50 disabled:text-slate-400',
          readOnly ? 'bg-slate-50 text-slate-500 cursor-default' : '',
        ].join(' ');

  const errorStyles = error ? 'border-rose-400 focus:ring-rose-500 focus:border-rose-400' : '';

  /* ─── select-specific styles ──────────────────────────────────── */
  const selectStyles =
    variant === 'brand'
      ? [
          'w-full pl-3.5 pr-10 py-3 text-sm appearance-none cursor-pointer',
          'bg-[#faf8f2] border border-[#d7ceb9] rounded-2xl',
          'text-slate-900',
          'focus:outline-none focus:ring-2 focus:ring-[#c59218] focus:border-[#c59218]',
          'transition duration-150',
          'disabled:bg-[#f1ede4] disabled:text-slate-500 disabled:cursor-not-allowed',
          error ? 'border-rose-400 focus:ring-rose-500 focus:border-rose-400' : '',
          Icon ? 'pl-10' : '',
        ].join(' ')
      : [
          'w-full pl-3.5 pr-10 py-2 text-sm appearance-none cursor-pointer',
          'bg-white border border-slate-200 rounded-xl',
          'text-slate-900',
          'focus:outline-none focus:ring-2 focus:ring-[#2e7843] focus:border-[#2e7843]',
          'transition duration-150',
          'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
          error ? 'border-rose-400 focus:ring-rose-500 focus:border-rose-400' : '',
          Icon ? 'pl-10' : '',
        ].join(' ');

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 tracking-wide">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div className="relative">
        {/* leading icon */}
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 z-10">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {type === 'textarea' ? (
          <textarea
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            disabled={disabled}
            readOnly={readOnly}
            className={`${baseInputStyles} ${Icon ? 'pl-10' : ''} ${errorStyles}`}
            {...props}
          />
        ) : type === 'select' ? (
          <>
            <select
              name={name}
              value={value}
              onChange={onChange}
              disabled={disabled}
              className={selectStyles}
              {...props}
            >
              {placeholder && (
                <option value="" disabled>
                  {placeholder}
                </option>
              )}
              {options.map((opt) => (
                <option
                  key={typeof opt === 'object' ? opt.value : opt}
                  value={typeof opt === 'object' ? opt.value : opt}
                >
                  {typeof opt === 'object' ? opt.label : opt}
                </option>
              ))}
            </select>
            {/* custom chevron arrow */}
            <div className="pointer-events-none absolute inset-y-0 right-0 pr-3 flex items-center">
              <ChevronDown
                className={`w-4 h-4 transition-colors ${
                  disabled
                    ? 'text-slate-300'
                    : variant === 'brand'
                    ? 'text-[#c59218]'
                    : 'text-[#2e7843]'
                }`}
              />
            </div>
          </>
        ) : (
          <>
            <input
              type={effectiveType}
              name={name}
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              max={max}
              min={min}
              className={`${baseInputStyles} ${Icon ? 'pl-10' : ''} ${
                isPasswordType ? 'pr-10' : ''
              } ${errorStyles}`}
              {...props}
            />
            {isPasswordType && (
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            )}
          </>
        )}
      </div>

      {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
};

export default Input;

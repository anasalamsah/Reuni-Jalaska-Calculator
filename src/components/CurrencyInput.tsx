import React, { useEffect, useState } from 'react';
import { formatNumber, parseNonNegativeInt } from '../utils/formatters';

interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  id?: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
  prefix?: string;
  placeholder?: string;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  id,
  ariaLabel,
  className = '',
  prefix = 'Rp',
  placeholder = '0',
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(value === 0 ? '0' : formatNumber(value));

  useEffect(() => {
    if (!focused) {
      setDraft(formatNumber(value));
    }
  }, [value, focused]);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    setDraft(value === 0 ? '' : String(Math.round(value)));
    requestAnimationFrame(() => e.target.select());
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseNonNegativeInt(draft);
    onChange(parsed);
    setDraft(formatNumber(parsed));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const cleaned = raw.replace(/[^\d]/g, '');
    setDraft(cleaned);
    onChange(cleaned ? parseNonNegativeInt(cleaned) : 0);
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      {prefix && (
        <span className="pointer-events-none absolute left-3 text-xs font-medium text-slate-500 select-none">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={draft}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleChange}
        placeholder={placeholder}
        className={`font-mono-num w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 text-right text-sm font-medium text-slate-900 transition-colors focus:border-[#0B1F3A] focus:ring-2 focus:ring-[#C89B3C]/30 focus:outline-none ${
          prefix ? 'pl-9' : 'pl-3'
        }`}
      />
    </div>
  );
};

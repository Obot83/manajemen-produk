import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  X,
  ChevronDown,
  ChevronUp,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Italic,
  Bold,
  Underline,
  Link2,
  List,
  ListOrdered,
} from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export const DarkCheckbox: React.FC<CheckboxProps> = ({ checked, onChange, label }) => (
  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-[18px] h-[18px] rounded-[5px] flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
        checked
          ? 'bg-[#27272A] border-[#27272A] text-white'
          : 'bg-white border-[#D4D4D8] text-transparent hover:border-[#71717A]'
      }`}
    >
      <Check className="w-3 h-3 stroke-[3]" />
    </button>
    <span className="text-[13px] text-[#27272A] font-normal">{label}</span>
  </label>
);

interface RadioOptionProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export const DarkRadio: React.FC<RadioOptionProps> = ({ checked, onChange, label }) => (
  <label
    onClick={onChange}
    className="inline-flex items-center gap-2 cursor-pointer select-none"
  >
    <span
      className={`w-[16px] h-[16px] rounded-full border flex items-center justify-center transition-colors shrink-0 ${
        checked ? 'border-[#27272A] border-[5px]' : 'border-[#D4D4D8] bg-white'
      }`}
    />
    <span className="text-[13px] text-[#27272A]">{label}</span>
  </label>
);

interface ChipMultiSelectProps<T extends string | number> {
  label?: string;
  selected: T[];
  options: readonly T[];
  onChange: (next: T[]) => void;
  placeholder?: string;
  compact?: boolean;
  hasError?: boolean;
}

export function ChipMultiSelect<T extends string | number>({
  label,
  selected,
  options,
  onChange,
  placeholder = 'Pilih opsi...',
  compact = false,
  hasError = false,
}: ChipMultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const toggleOption = (opt: T) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((item) => item !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  const removeOption = (e: React.MouseEvent, opt: T) => {
    e.stopPropagation();
    onChange(selected.filter((item) => item !== opt));
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        onClick={() => setOpen((o) => !o)}
        className={`w-full rounded-[12px] border bg-white cursor-pointer transition-colors flex items-center justify-between gap-2 ${
          hasError
            ? 'border-[#AD152E]'
            : open
            ? 'border-[#27272A]'
            : 'border-[#E4E4E7] hover:border-[#D4D4D8]'
        } ${compact ? 'min-h-[44px] px-2.5 py-1.5' : label ? 'min-h-[60px] px-3 py-2' : 'min-h-[48px] px-3 py-2'}`}
      >
        <div className="flex-1 min-w-0">
          {label && (
            <div className="text-[11px] text-[#71717A] mb-1 leading-none">
              {label}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 items-center">
            {selected.length === 0 ? (
              <span className="text-[13px] text-[#A1A1AA]">{placeholder}</span>
            ) : (
              selected.map((item) => (
                <span
                  key={String(item)}
                  className="inline-flex items-center gap-1.5 bg-[#E4E4E7] text-[#27272A] text-[12px] font-medium pl-2.5 pr-1.5 py-0.5 rounded-full"
                >
                  <span>{String(item)}</span>
                  <button
                    type="button"
                    onClick={(e) => removeOption(e, item)}
                    className="w-3.5 h-3.5 rounded-full bg-[#3F3F46] text-white inline-flex items-center justify-center hover:bg-[#18181B] cursor-pointer"
                    aria-label={`Hapus ${item}`}
                  >
                    <X className="w-2.5 h-2.5 stroke-[2.5]" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#71717A] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-30 bg-white rounded-[12px] border border-[#E4E4E7] shadow-lg max-h-[210px] overflow-y-auto py-1">
          {options.map((opt) => {
            const isSelected = selected.includes(opt);
            return (
              <button
                key={String(opt)}
                type="button"
                onClick={() => toggleOption(opt)}
                className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between hover:bg-[#F4F4F5] cursor-pointer ${
                  isSelected ? 'text-[#27272A] font-medium bg-[#FAFAFA]' : 'text-[#52525B]'
                }`}
              >
                <span>{String(opt)}</span>
                {isSelected && <Check className="w-4 h-4 text-[#AD152E]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface SelectOption {
  value: string | number;
  label: string;
}

interface CustomSelectProps {
  value: string | number;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  label?: string;
  placeholder?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  triggerClassName?: string;
  menuAlign?: 'left' | 'right';
  dropUp?: boolean;
  hasError?: boolean;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  onChange,
  options,
  label,
  placeholder = 'Pilih...',
  size = 'md',
  className = '',
  triggerClassName = '',
  menuAlign = 'left',
  dropUp = false,
  hasError = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  const sizeClasses = label
    ? 'min-h-[58px] px-3.5 py-2 text-[13px]'
    : size === 'xs'
    ? 'h-[36px] px-2.5 text-[11px]'
    : size === 'sm'
    ? 'h-[34px] px-3 text-[13px]'
    : size === 'lg'
    ? 'h-[48px] px-3.5 text-[13px]'
    : 'h-[44px] px-3.5 text-[13px]';

  const radiusClass = size === 'xs' || size === 'sm' ? 'rounded-[8px]' : 'rounded-[12px]';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full ${radiusClass} border bg-white text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${sizeClasses} ${
          hasError
            ? 'border-[#AD152E]'
            : open
            ? 'border-[#27272A]'
            : 'border-[#E4E4E7] hover:border-[#D4D4D8]'
        } ${triggerClassName}`}
      >
        <div className="min-w-0 flex-1">
          {label && (
            <div className="text-[11px] text-[#71717A] leading-tight mb-0.5 truncate">
              {label}
            </div>
          )}
          <div
            className={`truncate ${
              selectedOption ? 'text-current font-normal' : 'text-[#A1A1AA]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#71717A] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#27272A]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-40 min-w-full w-max max-w-[280px] bg-white rounded-[12px] border border-[#E4E4E7] shadow-[0_10px_28px_rgba(24,24,27,0.1)] py-1.5 max-h-[240px] overflow-y-auto ${
            menuAlign === 'right' ? 'right-0' : 'left-0'
          } ${dropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  onChange(String(opt.value));
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F9EBEE]/70 text-[#AD152E] font-medium'
                    : 'text-[#27272A] hover:bg-[#F4F4F5]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#AD152E] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface NumberStepperInputProps {
  label?: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  placeholder?: string;
  compact?: boolean;
  hasError?: boolean;
}

export const NumberStepperInput: React.FC<NumberStepperInputProps> = ({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  min = 0,
  max,
  placeholder,
  compact = false,
  hasError = false,
}) => {
  const isCurrency = prefix === 'Rp';

  const formatForDisplay = (num: number) => {
    if (isCurrency) {
      return Math.round(num).toLocaleString('id-ID');
    }
    return String(num).replace('.', ',');
  };

  const [textValue, setTextValue] = useState<string>(() => formatForDisplay(value));
  const [isFocused, setIsFocused] = useState(false);

  // Sync external value changes when not actively typing
  useEffect(() => {
    if (!isFocused) {
      setTextValue(formatForDisplay(value));
    }
  }, [value, isFocused, isCurrency]);

  const clampValue = (n: number) => {
    let clamped = Math.max(min, n);
    if (typeof max === 'number') clamped = Math.min(max, clamped);
    return clamped;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    if (isCurrency) {
      // Strip all non-digits so thousand separators (dots) never break parsing
      const digitsOnly = raw.replace(/\D/g, '');
      if (digitsOnly === '') {
        setTextValue('');
        onChange(clampValue(0));
        return;
      }
      const num = clampValue(parseInt(digitsOnly, 10));
      setTextValue(num.toLocaleString('id-ID'));
      onChange(num);
      return;
    }

    // Decimal mode (e.g., percentage): allow digits and one comma or dot while typing
    const cleaned = raw.replace(/[^0-9.,]/g, '');
    const normalized = cleaned.replace('.', ',');
    const parts = normalized.split(',');
    const safeDisplay =
      parts.length > 2 ? `${parts[0]},${parts.slice(1).join('')}` : normalized;

    setTextValue(safeDisplay);

    if (safeDisplay === '' || safeDisplay === ',') {
      onChange(clampValue(0));
      return;
    }

    const parsed = parseFloat(safeDisplay.replace(',', '.'));
    if (!Number.isNaN(parsed)) {
      onChange(clampValue(parsed));
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    setTextValue(formatForDisplay(value));
  };

  const increment = () => {
    const next = clampValue(
      isCurrency ? Math.round(value + step) : Number((value + step).toFixed(2))
    );
    onChange(next);
    setTextValue(formatForDisplay(next));
  };

  const decrement = () => {
    const next = clampValue(
      isCurrency ? Math.round(value - step) : Number((value - step).toFixed(2))
    );
    onChange(next);
    setTextValue(formatForDisplay(next));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      increment();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      decrement();
    }
  };

  return (
    <div
      className={`w-full rounded-[12px] border bg-white transition-colors flex items-center justify-between gap-2 ${
        hasError
          ? 'border-[#AD152E]'
          : 'border-[#E4E4E7] focus-within:border-[#27272A]'
      } ${compact ? 'h-[44px] px-3' : label ? 'min-h-[58px] px-3 py-1.5' : 'h-[48px] px-3'}`}
    >
      <div className="flex-1 min-w-0">
        {label && (
          <div className="text-[11px] text-[#71717A] leading-tight mb-0.5">
            {label}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          {prefix && (
            <span className="text-[13px] font-medium text-[#27272A] select-none">
              {prefix}
            </span>
          )}
          <input
            type="text"
            inputMode={isCurrency ? 'numeric' : 'decimal'}
            value={textValue}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent text-[13px] text-[#27272A] placeholder:text-[#A1A1AA] focus:outline-none tabular-nums"
          />
          {suffix && (
            <span className="text-[13px] font-medium text-[#27272A] select-none">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center shrink-0">
        <button
          type="button"
          onClick={increment}
          className="text-[#52525B] hover:text-[#18181B] p-0.5 cursor-pointer leading-none"
          aria-label="Tambah nilai"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={decrement}
          className="text-[#52525B] hover:text-[#18181B] p-0.5 cursor-pointer leading-none"
          aria-label="Kurangi nilai"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

interface RichTextBoxProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  hasError?: boolean;
}

type AlignType = 'left' | 'center' | 'right' | 'justify';
type TextStyleType = 'normal' | 'h3' | 'small';

export const RichTextBox: React.FC<RichTextBoxProps> = ({
  value,
  onChange,
  placeholder,
  hasError = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [textAlign, setTextAlign] = useState<AlignType>('left');
  const [textStyle, setTextStyle] = useState<TextStyleType>('normal');
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);

  const wrapSelection = (before: string, after = before, fallback = 'teks') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  const prefixLines = (ordered: boolean) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    if (!selected) {
      const prefix = ordered ? '1. ' : '• ';
      const needsNewline = start > 0 && value[start - 1] !== '\n' ? '\n' : '';
      const next = `${value.slice(0, start)}${needsNewline}${prefix}${value.slice(end)}`;
      onChange(next);
      window.requestAnimationFrame(() => {
        el.focus();
        const pos = start + needsNewline.length + prefix.length;
        el.setSelectionRange(pos, pos);
      });
      return;
    }

    const lines = selected.split('\n');
    const formatted = lines
      .map((line, i) => {
        const clean = line.replace(/^(\d+\.\s+|•\s+|-\s+)/, '');
        return ordered ? `${i + 1}. ${clean}` : `• ${clean}`;
      })
      .join('\n');
    const next = `${value.slice(0, start)}${formatted}${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start, start + formatted.length);
    });
  };

  const insertLink = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || 'Tautan';
    const url = window.prompt('Masukkan URL tautan:', 'https://');
    if (!url) return;
    const inserted = `${selected} (${url})`;
    const next = `${value.slice(0, start)}${inserted}${value.slice(end)}`;
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start, start + inserted.length);
    });
  };

  const alignClass: Record<AlignType, string> = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
    justify: 'text-justify',
  };

  const styleClass: Record<TextStyleType, string> = {
    normal: 'text-[13px] font-normal',
    h3: 'text-[15px] font-semibold',
    small: 'text-[12px] font-normal',
  };

  const styleLabels: Record<TextStyleType, string> = {
    normal: 'Normal Text',
    h3: 'Heading',
    small: 'Small Text',
  };

  const btnClass = (active = false) =>
    `w-6 h-6 rounded-[6px] inline-flex items-center justify-center transition-colors cursor-pointer ${
      active
        ? 'bg-[#27272A] text-white'
        : 'text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#18181B]'
    }`;

  return (
    <div
      className={`w-full rounded-[12px] border bg-white overflow-hidden transition-colors ${
        hasError
          ? 'border-[#AD152E]'
          : 'border-[#E4E4E7] focus-within:border-[#27272A]'
      }`}
    >
      {/* Interactive Toolbar */}
      <div className="min-h-[40px] px-3 py-1.5 border-b border-[#E4E4E7] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-2 text-[#52525B]">
        <div className="relative">
          <button
            type="button"
            onClick={() => setStyleMenuOpen((o) => !o)}
            className="flex items-center gap-1.5 text-[12px] text-[#52525B] hover:text-[#18181B] font-medium px-2 py-1 rounded-[6px] hover:bg-[#E4E4E7]/60 cursor-pointer"
          >
            <span>{styleLabels[textStyle]}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {styleMenuOpen && (
            <div className="absolute left-0 mt-1 z-20 w-[132px] bg-white rounded-[10px] border border-[#E4E4E7] shadow-md py-1">
              {(['normal', 'h3', 'small'] as TextStyleType[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setTextStyle(s);
                    setStyleMenuOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left text-[12px] hover:bg-[#F4F4F5] cursor-pointer ${
                    textStyle === s ? 'text-[#AD152E] font-semibold' : 'text-[#27272A]'
                  }`}
                >
                  {styleLabels[s]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 pr-2 border-r border-[#E4E4E7]">
            <button
              type="button"
              title="Rata kiri"
              onClick={() => setTextAlign('left')}
              className={btnClass(textAlign === 'left')}
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata tengah"
              onClick={() => setTextAlign('center')}
              className={btnClass(textAlign === 'center')}
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata kanan"
              onClick={() => setTextAlign('right')}
              className={btnClass(textAlign === 'right')}
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Rata kiri-kanan"
              onClick={() => setTextAlign('justify')}
              className={btnClass(textAlign === 'justify')}
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-0.5 pr-2 border-r border-[#E4E4E7]">
            <button
              type="button"
              title="Miring (Italic)"
              onClick={() => wrapSelection('_')}
              className={btnClass()}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Tebal (Bold)"
              onClick={() => wrapSelection('**')}
              className={btnClass()}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Garis bawah (Underline)"
              onClick={() => wrapSelection('__', '__')}
              className={btnClass()}
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              title="Sisipkan tautan"
              onClick={insertLink}
              className={btnClass()}
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Daftar poin"
              onClick={() => prefixLines(false)}
              className={btnClass()}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Daftar bernomor"
              onClick={() => prefixLines(true)}
              className={btnClass()}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        rows={5}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full p-3.5 text-[#27272A] placeholder:text-[#A1A1AA] focus:outline-none resize-y leading-relaxed ${alignClass[textAlign]} ${styleClass[textStyle]}`}
      />
    </div>
  );
};

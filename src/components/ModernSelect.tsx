import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';
import './ModernSelect.css';

type OptionProps = {
  value?: string | number;
  disabled?: boolean;
  children?: ReactNode;
};

type ModernSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'multiple'> & {
  containerClassName?: string;
};

export default function ModernSelect({
  className = '',
  containerClassName = '',
  children,
  value,
  disabled,
  onChange,
  'aria-label': ariaLabel,
  ...props
}: ModernSelectProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const options = Children.toArray(children)
    .filter((child): child is ReactElement<OptionProps> => isValidElement<OptionProps>(child))
    .map(option => ({
      value: String(option.props.value ?? ''),
      label: option.props.children,
      disabled: Boolean(option.props.disabled),
    }));
  const selectedValue = String(value ?? '');
  const selected = options.find(option => option.value === selectedValue) ?? options[0];
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex(option => option.value === selectedValue))
  );

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  const choose = (optionValue: string, optionDisabled = false) => {
    if (optionDisabled) return;
    onChange?.({ target: { value: optionValue } } as ChangeEvent<HTMLSelectElement>);
    setOpen(false);
  };

  const move = (direction: 1 | -1) => {
    let next = activeIndex;
    do {
      next = (next + direction + options.length) % options.length;
    } while (options[next]?.disabled && next !== activeIndex);
    setActiveIndex(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) {
        const option = options[activeIndex];
        if (option) choose(option.value, option.disabled);
      } else {
        setOpen(true);
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`modern-select ${open ? 'is-open' : ''} ${containerClassName}`.trim()}
    >
      <select
        className="modern-select-native"
        value={selectedValue}
        disabled={disabled}
        onChange={onChange}
        tabIndex={-1}
        aria-hidden="true"
        {...props}
      >
        {Children.map(children, child => isValidElement(child) ? cloneElement(child) : child)}
      </select>
      <button
        type="button"
        className={`modern-select-control ${className}`.trim()}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => setOpen(current => !current)}
        onKeyDown={handleKeyDown}
      >
        <span className={!selectedValue ? 'modern-select-placeholder' : ''}>{selected?.label}</span>
        <ChevronDown className="modern-select-icon" size={18} aria-hidden="true" />
      </button>
      {open && (
        <div id={`${id}-listbox`} className="modern-select-menu" role="listbox">
          {options.map((option, index) => (
            <button
              type="button"
              role="option"
              aria-selected={option.value === selectedValue}
              disabled={option.disabled}
              className={`modern-select-option ${option.value === selectedValue ? 'is-selected' : ''} ${index === activeIndex ? 'is-active' : ''}`}
              key={option.value}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => choose(option.value, option.disabled)}
            >
              <span>{option.label}</span>
              {option.value === selectedValue && <Check size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

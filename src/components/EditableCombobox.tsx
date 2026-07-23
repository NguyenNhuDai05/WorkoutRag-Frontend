import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import './EditableCombobox.css';

type EditableComboboxProps = {
  value: string;
  suggestions: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
};

export default function EditableCombobox({
  value,
  suggestions,
  onChange,
  placeholder,
  required,
}: EditableComboboxProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState('');
  const filteredSuggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const unique = [...new Set(suggestions.filter(Boolean))];
    if (!normalizedQuery) return unique;
    const startsWith = unique.filter(item => item.toLowerCase().startsWith(normalizedQuery));
    const contains = unique.filter(item =>
      !item.toLowerCase().startsWith(normalizedQuery) && item.toLowerCase().includes(normalizedQuery)
    );
    return [...startsWith, ...contains];
  }, [suggestions, query]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  const choose = (nextValue: string) => {
    onChange(nextValue);
    setQuery('');
    setOpen(false);
  };

  const openAllSuggestions = () => {
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (filteredSuggestions.length === 0) return;
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex(current =>
        (current + direction + filteredSuggestions.length) % filteredSuggestions.length
      );
    } else if (event.key === 'Enter' && open && filteredSuggestions[activeIndex]) {
      event.preventDefault();
      choose(filteredSuggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className={`editable-combobox ${open ? 'is-open' : ''}`} ref={rootRef}>
      <input
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={open}
        value={value}
        placeholder={placeholder}
        required={required}
        onFocus={openAllSuggestions}
        onChange={event => {
          onChange(event.target.value);
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="editable-combobox-toggle"
        aria-label="Mở danh sách gợi ý"
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            openAllSuggestions();
          }
        }}
      >
        <ChevronDown size={17} />
      </button>
      {open && filteredSuggestions.length > 0 && (
        <div className="editable-combobox-menu" id={listboxId} role="listbox">
          <div className="editable-combobox-menu-header">
            <span>{query ? 'Kết quả phù hợp' : 'Tất cả lựa chọn'}</span>
            <small>{filteredSuggestions.length}</small>
          </div>
          {filteredSuggestions.map((suggestion, index) => (
            <button
              type="button"
              role="option"
              aria-selected={suggestion === value}
              className={`editable-combobox-option ${index === activeIndex ? 'is-active' : ''} ${suggestion === value ? 'is-selected' : ''}`}
              key={suggestion}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => choose(suggestion)}
            >
              <span>{suggestion}</span>
              {suggestion === value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../context/LanguageContext';
import './EquipmentMultiSelect.css';

type EquipmentMultiSelectProps = {
  value: string[];
  suggestions: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
};

const normalize = (value: string) => value.trim().toLowerCase();

export default function EquipmentMultiSelect({
  value,
  suggestions,
  onChange,
  placeholder,
}: EquipmentMultiSelectProps) {
  const { text } = useLanguage();
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0, maxHeight: 220, openAbove: false });

  const availableSuggestions = useMemo(() => {
    const selected = new Set(value.map(normalize));
    const unique = [...new Map(suggestions.filter(Boolean).map(item => [normalize(item), item.trim()])).values()]
      .filter(item => !selected.has(normalize(item)));
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) return unique;
    return unique
      .filter(item => normalize(item).includes(normalizedQuery))
      .sort((a, b) => {
        const aStarts = normalize(a).startsWith(normalizedQuery);
        const bStarts = normalize(b).startsWith(normalizedQuery);
        return Number(bStarts) - Number(aStarts);
      });
  }, [query, suggestions, value]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const gap = 7;
      const padding = 12;
      const below = window.innerHeight - rect.bottom - padding - gap;
      const above = rect.top - padding - gap;
      const openAbove = below < 150 && above > below;
      setMenuPosition({
        top: openAbove ? rect.top - gap : rect.bottom + gap,
        left: rect.left,
        width: rect.width,
        maxHeight: Math.min(240, Math.max(120, openAbove ? above : below)),
        openAbove,
      });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, value]);

  const addEquipment = (equipment: string) => {
    const next = equipment.trim();
    if (!next || value.some(item => normalize(item) === normalize(next))) return;
    onChange([...value, next]);
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
    inputRef.current?.focus();
  };

  const removeEquipment = (equipment: string) => {
    onChange(value.filter(item => item !== equipment));
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (!availableSuggestions.length) return;
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex(current => (current + direction + availableSuggestions.length) % availableSuggestions.length);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const selectedSuggestion = open ? availableSuggestions[activeIndex] : undefined;
      addEquipment(selectedSuggestion ?? query);
      return;
    }
    if (event.key === 'Backspace' && !query && value.length) {
      removeEquipment(value[value.length - 1]);
      return;
    }
    if (event.key === 'Escape') setOpen(false);
  };

  return (
    <>
      <div
        ref={rootRef}
        className={`equipment-multi-select ${open ? 'is-open' : ''}`}
        onClick={() => inputRef.current?.focus()}
      >
        <div className="equipment-tags">
          {value.map(equipment => (
            <span className="equipment-tag" key={equipment}>
              {equipment}
              <button type="button" onClick={event => { event.stopPropagation(); removeEquipment(equipment); }} aria-label={text(`Xóa ${equipment}`, `Remove ${equipment}`)}>
                <X size={13} />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            role="combobox"
            aria-controls={listboxId}
            aria-expanded={open}
            aria-autocomplete="list"
            value={query}
            placeholder={value.length ? text('Thêm thiết bị...', 'Add equipment...') : placeholder}
            onFocus={() => setOpen(true)}
            onChange={event => { setQuery(event.target.value); setActiveIndex(0); setOpen(true); }}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          type="button"
          className="equipment-select-toggle"
          aria-label={text('Mở danh sách thiết bị', 'Open equipment list')}
          onClick={event => { event.stopPropagation(); setOpen(current => !current); inputRef.current?.focus(); }}
        >
          <ChevronDown size={17} />
        </button>
      </div>

      {open && createPortal(
        <div
          ref={menuRef}
          id={listboxId}
          role="listbox"
          className="equipment-select-menu"
          style={{
            top: menuPosition.top,
            left: menuPosition.left,
            width: menuPosition.width,
            maxHeight: menuPosition.maxHeight,
            transform: menuPosition.openAbove ? 'translateY(-100%)' : undefined,
          }}
        >
          <div className="equipment-select-menu-header">
            <span>{query ? text('Kết quả phù hợp', 'Matching equipment') : text('Thiết bị có sẵn', 'Available equipment')}</span>
            <small>{availableSuggestions.length}</small>
          </div>
          {availableSuggestions.map((equipment, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              className={index === activeIndex ? 'is-active' : ''}
              key={equipment}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => addEquipment(equipment)}
            >
              <span>{equipment}</span>
              {index === activeIndex ? <Check size={16} /> : <Plus size={15} />}
            </button>
          ))}
          {!availableSuggestions.length && query.trim() && (
            <button type="button" className="equipment-custom-option" onClick={() => addEquipment(query)}>
              <span>{text(`Thêm “${query.trim()}”`, `Add “${query.trim()}”`)}</span>
              <Plus size={16} />
            </button>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}

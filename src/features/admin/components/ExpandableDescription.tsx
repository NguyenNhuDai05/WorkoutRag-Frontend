import { useEffect, useRef, useState } from 'react';

import { useLanguage } from '@/context/LanguageContext';

type ExpandableDescriptionProps = {
  description: string;
  expanded: boolean;
  onToggle: () => void;
};

export function ExpandableDescription({
  description,
  expanded,
  onToggle,
}: ExpandableDescriptionProps) {
  const { text } = useLanguage();
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = descriptionRef.current;
    if (!element) return;

    const measure = () => {
      if (!expanded) {
        setIsOverflowing(element.scrollHeight > element.clientHeight + 1);
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [description, expanded]);

  return (
    <>
      <p ref={descriptionRef} className={expanded ? 'is-expanded' : ''}>
        {description}
      </p>
      {(isOverflowing || expanded) && (
        <button
          type="button"
          className="admin-description-toggle"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {expanded
            ? text('Thu gọn', 'Show less')
            : text('Xem thêm', 'Show more')}
        </button>
      )}
    </>
  );
}


import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

// Type and press Enter or comma to add; Backspace on an empty input removes the last chip.
export default function ChipInput({ value, onChange, placeholder, max = 20, exclude = '' }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  const add = (raw) => {
    const items = raw.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    if (!items.length) return;
    const seen = new Set([...value.map((v) => v.toLowerCase()), exclude.trim().toLowerCase()]);
    const next = [...value];
    items.forEach((item) => {
      if (!seen.has(item.toLowerCase()) && next.length < max) {
        seen.add(item.toLowerCase());
        next.push(item);
      }
    });
    onChange(next);
    setText('');
  };

  const onKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && text.trim()) {
      e.preventDefault();
      add(text);
    } else if (e.key === 'Enter') {
      e.preventDefault(); // don't submit the form from an empty chip box
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className="field flex min-h-[46px] cursor-text flex-wrap items-center gap-1.5 py-2"
      onClick={() => inputRef.current?.focus()}
    >
      <AnimatePresence initial={false}>
        {value.map((chip) => (
          <motion.span
            key={chip}
            layout
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            className="inline-flex items-center gap-1 rounded-full border-2 border-edge bg-pop-mint py-0.5 pr-1 pl-2.5 text-[13px] font-bold text-[#17171b]"
          >
            {chip}
            <button
              type="button"
              className="rounded-full p-0.5 transition hover:bg-black/15"
              onClick={(e) => {
                e.stopPropagation();
                onChange(value.filter((v) => v !== chip));
              }}
              aria-label={`Remove ${chip}`}
            >
              <X className="size-3" />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => text.trim() && add(text)}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text');
          if (/[,\n]/.test(pasted)) {
            e.preventDefault();
            add(pasted);
          }
        }}
        placeholder={value.length ? '' : placeholder}
        className="min-w-[8rem] flex-1 bg-transparent py-0.5 text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-faint"
        disabled={value.length >= max}
      />
    </div>
  );
}

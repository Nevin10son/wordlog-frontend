import { wordRegex } from '../../lib/utils';
import { cn } from '../../lib/utils';

// Renders a sentence with every use of `word` struck through in highlighter.
export default function HighlightedText({ text, word, className, markClass }) {
  const rx = wordRegex(word);
  if (!rx) return <span className={className}>{text}</span>;
  const parts = text.split(rx);
  return (
    <span className={className}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className={cn('rounded-[4px] bg-pop-yellow px-0.5 font-extrabold text-[#17171b] not-italic', markClass)}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

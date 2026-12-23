import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { cn } from '../../lib/utils';

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Uses the browser's built-in speech engine — free, no API key.
export default function SpeakButton({ text, className, bare }) {
  const [speaking, setSpeaking] = useState(false);
  if (!supported || !text) return null;

  const speak = (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  return (
    <button
      type="button"
      onClick={speak}
      className={cn(
        bare ? 'inline-flex size-8 items-center justify-center rounded-lg transition hover:bg-current/10' : 'icon-btn-hard size-8',
        speaking && 'bg-pop-yellow text-[#17171b]',
        className
      )}
      aria-label={`Pronounce ${text}`}
      title="Pronounce"
    >
      <Volume2 className={cn('size-4', speaking && 'animate-pulse')} />
    </button>
  );
}

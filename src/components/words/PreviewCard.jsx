import { SOURCE_TYPES, hueOf } from '../../lib/constants';
import { stampNumeric } from '../../lib/dates';
import { cn } from '../../lib/utils';
import HighlightedText from './HighlightedText';

/**
 * The card as it will be filed, drawn live from the form beside it. The colour
 * changes the moment you pick a part of speech, so you see where the word is
 * going before you commit it.
 */
export default function PreviewCard({ draft, number, date, source }) {
  const hue = hueOf(draft.partOfSpeech);
  const filled = Boolean(draft.word.trim());
  const sentence = draft.sentences?.find((s) => s.text.trim())?.text.trim();
  const sourceMeta = SOURCE_TYPES[source?.type];

  return (
    <div
      className={cn(
        'rounded-[26px] border-[3px] p-6 transition-colors duration-300 sm:p-7',
        filled ? cn('border-edge shadow-2xl', hue.fill) : 'border-dashed border-edge/40 text-soft'
      )}
    >
      <div className="stamp flex items-start justify-between gap-3 opacity-70">
        <span>No. {String(number).padStart(2, '0')}</span>
        <span>{stampNumeric(date)}</span>
      </div>

      {filled ? (
        <>
          <h3 className="display mt-4 text-5xl break-words sm:text-6xl">{draft.word.trim()}</h3>

          <div className="mt-3.5 flex flex-wrap items-center gap-3">
            {draft.pronunciation?.trim() && (
              <span className="font-mono text-[15px] opacity-75">{draft.pronunciation.trim()}</span>
            )}
            {draft.partOfSpeech && (
              <span className="rounded-full border-2 border-current/40 px-2.5 py-0.5 text-[13px] font-bold">
                {draft.partOfSpeech}
              </span>
            )}
          </div>

          <hr className="my-4 border-0 border-t-2 border-current/20" />

          <p className="text-xl leading-tight font-extrabold">
            {draft.meaning.trim() || <span className="opacity-45">…and what does it mean?</span>}
          </p>

          {sentence && (
            <p className="mt-4 text-[15px] leading-snug font-medium italic opacity-85">
              “<HighlightedText text={sentence} word={draft.word} markClass="bg-current/20 text-current" />”
            </p>
          )}

          {draft.synonyms?.length > 0 && (
            <p className="mt-3.5 text-[13px] font-bold opacity-70">≈ {draft.synonyms.join(' · ')}</p>
          )}

          {source && (
            <p className="stamp mt-5 text-[10px] opacity-65">
              Met it in — {sourceMeta?.label}, {source.title}
              {draft.sourceDetail?.trim() ? ` · ${draft.sourceDetail.trim()}` : ''}
            </p>
          )}
        </>
      ) : (
        <div className="py-12 text-center">
          <p className="display text-3xl opacity-25">your word</p>
          <p className="mt-3 text-sm font-medium opacity-60">
            Start typing on the left and the card builds itself.
          </p>
        </div>
      )}
    </div>
  );
}

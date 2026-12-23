import { useState } from 'react';
import { SOURCE_TYPES, SOURCE_TYPE_KEYS, sourceHue } from '../../lib/constants';
import { cn } from '../../lib/utils';
import Spinner from '../ui/Spinner';

// Used on the Sources page and inline inside the word form's source picker.
// `compact` = embedded inside another <form>, so it renders a <div> (forms can't
// nest) and handles Enter itself instead of submitting the outer word form.
export default function SourceForm({ initial, onSubmit, onCancel, submitting, submitLabel = 'Save source', compact }) {
  const [type, setType] = useState(initial?.type || 'book');
  const [title, setTitle] = useState(initial?.title || '');
  const [link, setLink] = useState(initial?.link || '');
  const [error, setError] = useState('');

  const Root = compact ? 'div' : 'form';

  const submit = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!title.trim()) return setError('Give the source a name');
    setError('');
    return onSubmit({ type, title: title.trim(), link: link.trim() });
  };

  return (
    <Root onSubmit={compact ? undefined : submit} className="space-y-5">
      <div>
        <span className="stamp mb-2.5 block text-soft">What kind</span>
        <div className={cn('grid gap-2', compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-5')}>
          {SOURCE_TYPE_KEYS.map((key) => {
            const meta = SOURCE_TYPES[key];
            const active = type === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setType(key)}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border-2 border-edge px-2 py-3 text-[11px] font-bold transition',
                  active ? cn(sourceHue(key).fill, 'raised') : 'bg-sheet text-soft hover:bg-ink/5 hover:text-ink'
                )}
              >
                <meta.icon className="size-4" />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="stamp mb-2 block text-soft" htmlFor="source-title">
          Its name
        </label>
        <input
          id="source-title"
          className="field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={type === 'conversation' ? 'e.g. Team standup' : 'e.g. Atomic Habits'}
          maxLength={150}
          autoFocus
          onKeyDown={(e) => {
            if (compact && e.key === 'Enter') submit(e);
          }}
        />
        {error && <p className="mt-2 text-[13px] font-bold text-pop-red">{error}</p>}
      </div>

      {!compact && (
        <div>
          <label className="stamp mb-2 block text-soft" htmlFor="source-link">
            Link <span className="normal-case">(optional)</span>
          </label>
          <input
            id="source-link"
            className="field"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://…"
            type="url"
          />
        </div>
      )}

      <div className="flex justify-end gap-2.5">
        {onCancel && (
          <button type="button" className="btn-plain" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button
          type={compact ? 'button' : 'submit'}
          onClick={compact ? submit : undefined}
          className="btn-ink"
          disabled={submitting}
        >
          {submitting && <Spinner />}
          {submitLabel}
        </button>
      </div>
    </Root>
  );
}

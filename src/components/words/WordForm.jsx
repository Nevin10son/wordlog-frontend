import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useCreateWord, useSources, useUpdateWord } from '../../hooks/queries';
import { SOURCE_TYPES } from '../../lib/constants';
import { cn } from '../../lib/utils';
import Spinner from '../ui/Spinner';
import ChipInput from './ChipInput';
import DuplicateHint from './DuplicateHint';
import PosPicker from './PosPicker';
import SentenceEditor, { withKey } from './SentenceEditor';
import SourcePicker from './SourcePicker';

const LAST_SOURCE_KEY = 'wordlog_last_source';
const readLastSource = () => {
  try {
    return localStorage.getItem(LAST_SOURCE_KEY) || '';
  } catch {
    return '';
  }
};

const blankSentences = () => [withKey({ text: '', kind: 'context' })];

function Field({ label, hint, htmlFor, children, error }) {
  return (
    <div>
      <div className="mb-2.5 flex items-baseline gap-2">
        {htmlFor ? (
          <label className="stamp text-soft" htmlFor={htmlFor}>
            {label}
          </label>
        ) : (
          <span className="stamp text-soft">{label}</span>
        )}
        {hint && <span className="text-[12px] font-medium text-faint">{hint}</span>}
      </div>
      {children}
      {error && <p className="mt-2 text-[13px] font-bold text-pop-red">{error}</p>}
    </div>
  );
}

/**
 * Create mode: pass `dayId` (an existing page) or `date` (the page is created if
 * it's missing). After saving it clears itself and refocuses the word box, so you
 * can log several words in a row. The source is kept — you are usually still
 * reading the same book.
 *
 * `onDraftChange` lets a preview card alongside the form follow what you type.
 */
export default function WordForm({
  mode = 'create', initial, dayId, date, onDone, onNavigate, onCancel, onDraftChange, compact, submitLabel,
}) {
  const isEdit = mode === 'edit';
  const { data: sources = [] } = useSources();
  const createWord = useCreateWord();
  const updateWord = useUpdateWord();
  const wordRef = useRef(null);

  const [word, setWord] = useState(initial?.word || '');
  const [pronunciation, setPronunciation] = useState(initial?.pronunciation || '');
  const [partOfSpeech, setPartOfSpeech] = useState(initial?.partOfSpeech || '');
  const [meaning, setMeaning] = useState(initial?.meaning || '');
  const [synonyms, setSynonyms] = useState(initial?.synonyms || []);
  const [sentences, setSentences] = useState(() =>
    initial?.sentences?.length ? initial.sentences.map(withKey) : blankSentences()
  );
  const [source, setSource] = useState(initial?.source?._id || readLastSource());
  const [sourceDetail, setSourceDetail] = useState(initial?.sourceDetail || '');
  const [errors, setErrors] = useState({});

  // Ignore a remembered source that has since been deleted.
  const sourceId = sources.length && !sources.some((s) => s._id === source) ? '' : source;
  const sourceType = sources.find((s) => s._id === sourceId)?.type;
  const pending = createWord.isPending || updateWord.isPending;

  useEffect(() => {
    onDraftChange?.({ word, pronunciation, partOfSpeech, meaning, synonyms, sentences, sourceDetail, sourceId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word, pronunciation, partOfSpeech, meaning, synonyms, sentences, sourceDetail, sourceId]);

  const validate = () => {
    const e = {};
    if (!word.trim()) e.word = 'Write the word first';
    if (!partOfSpeech) e.partOfSpeech = 'Pick one';
    if (!meaning.trim()) e.meaning = 'What does it mean?';
    if (!sourceId) e.source = 'Where did you meet it?';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const reset = () => {
    setWord('');
    setPronunciation('');
    setPartOfSpeech('');
    setMeaning('');
    setSynonyms([]);
    setSentences(blankSentences());
    setSourceDetail('');
    setErrors({});
    requestAnimationFrame(() => wordRef.current?.focus());
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (pending || !validate()) return;

    const body = {
      word: word.trim(),
      pronunciation: pronunciation.trim(),
      partOfSpeech,
      meaning: meaning.trim(),
      synonyms,
      sentences: sentences.filter((s) => s.text.trim()).map(({ text, kind }) => ({ text: text.trim(), kind })),
      source: sourceId,
      sourceDetail: sourceDetail.trim(),
    };

    try {
      if (isEdit) {
        const { word: saved } = await updateWord.mutateAsync({ id: initial._id, ...body });
        toast.success('Changes saved');
        onDone?.(saved);
      } else {
        const { word: saved } = await createWord.mutateAsync({ ...body, ...(dayId ? { day: dayId } : { date }) });
        try {
          localStorage.setItem(LAST_SOURCE_KEY, sourceId);
        } catch {
          /* storage unavailable */
        }
        toast.success(`“${saved.word}” is in the log`);
        reset();
        onDone?.(saved);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit(e);
      }}
      className="space-y-6"
      noValidate
    >
      {/* The word itself: no box, just a thick rule, so it reads as a headline
          rather than as data entry. */}
      <div>
        <label className="stamp mb-1 block text-soft" htmlFor="wf-word">
          {isEdit ? 'The word' : "Today's word"}
        </label>
        <input
          id="wf-word"
          ref={wordRef}
          autoFocus={!compact}
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="type it here"
          maxLength={80}
          autoComplete="off"
          spellCheck="false"
          className={cn(
            'display w-full border-b-[3px] bg-transparent pb-2 text-5xl outline-none placeholder:font-extrabold placeholder:text-ink/15 sm:text-6xl',
            errors.word ? 'border-pop-red' : 'border-edge'
          )}
        />
        {errors.word && <p className="mt-2 text-[13px] font-bold text-pop-red">{errors.word}</p>}
        <DuplicateHint word={word} excludeId={initial?._id} onNavigate={onNavigate} />
      </div>

      <div className="grid gap-6 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-start">
        <Field label="Sounds like" hint="optional" htmlFor="wf-say">
          <input
            id="wf-say"
            value={pronunciation}
            onChange={(e) => setPronunciation(e.target.value)}
            placeholder="/ˈluː.sɪd/"
            maxLength={80}
            autoComplete="off"
            spellCheck="false"
            className="field font-mono"
          />
        </Field>
        <Field label="Part of speech" error={errors.partOfSpeech}>
          <PosPicker value={partOfSpeech} onChange={setPartOfSpeech} invalid={!!errors.partOfSpeech} />
        </Field>
      </div>

      <Field label="What it means" htmlFor="wf-meaning" error={errors.meaning}>
        <textarea
          id="wf-meaning"
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder="In your own words — that's what makes it stick."
          className={cn('field resize-y', errors.meaning && 'border-pop-red')}
        />
      </Field>

      <Field label="Similar words" hint="optional">
        <ChipInput value={synonyms} onChange={setSynonyms} exclude={word} placeholder="Type one and press Enter" />
      </Field>

      <Field label="Use it in a sentence">
        <SentenceEditor value={sentences} onChange={setSentences} word={word} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Where you met it" error={errors.source}>
          <SourcePicker value={sourceId} onChange={setSource} invalid={!!errors.source} />
        </Field>
        <Field label="Where exactly" hint="optional" htmlFor="wf-detail">
          <input
            id="wf-detail"
            value={sourceDetail}
            onChange={(e) => setSourceDetail(e.target.value)}
            maxLength={150}
            placeholder={SOURCE_TYPES[sourceType]?.detailHint || 'Page, timestamp, who said it…'}
            className="field"
          />
        </Field>
      </div>

      <div className="flex flex-col-reverse items-stretch gap-3 border-t-2 border-edge pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="stamp hidden text-faint sm:block">
          <kbd className="rounded-md border-2 border-edge px-1.5 py-px">Ctrl</kbd>
          {' + '}
          <kbd className="rounded-md border-2 border-edge px-1.5 py-px">↵</kbd> to save
        </p>
        <div className="flex gap-2.5 sm:justify-end">
          <button type="button" className="btn-plain flex-1 sm:flex-none" onClick={onCancel || reset}>
            {onCancel ? 'Cancel' : 'Clear'}
          </button>
          <button type="submit" className="btn-primary flex-1 sm:flex-none" disabled={pending}>
            {pending && <Spinner />}
            {submitLabel || (isEdit ? 'Save changes' : "Log today's word")}
          </button>
        </div>
      </div>
    </form>
  );
}

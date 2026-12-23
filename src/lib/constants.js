import {
  BookOpen, Clapperboard, Tv, Newspaper, Headphones, MessageCircle, Briefcase, Smartphone, Sparkles,
} from 'lucide-react';

/* ---------------------------------------------------------------------------
   Colour means one thing in this app: part of speech.

   Five brights plus two neutrals carry all twelve parts of speech. Each hue is
   written out as whole class strings so Tailwind can see them, and each knows
   its own foreground — ink on the light fills, paper on blue and black.
--------------------------------------------------------------------------- */
export const HUES = {
  blue: {
    name: 'blue',
    fill: 'bg-pop-blue text-[#fbf9f3]',
    dot: 'bg-pop-blue',
    soft: 'bg-pop-blue/12 text-ink',
    onFill: 'light',
  },
  red: {
    name: 'red',
    fill: 'bg-pop-red text-[#17171b]',
    dot: 'bg-pop-red',
    soft: 'bg-pop-red/15 text-ink',
    onFill: 'dark',
  },
  yellow: {
    name: 'yellow',
    fill: 'bg-pop-yellow text-[#17171b]',
    dot: 'bg-pop-yellow',
    soft: 'bg-pop-yellow/25 text-ink',
    onFill: 'dark',
  },
  mint: {
    name: 'mint',
    fill: 'bg-pop-mint text-[#17171b]',
    dot: 'bg-pop-mint',
    soft: 'bg-pop-mint/20 text-ink',
    onFill: 'dark',
  },
  pink: {
    name: 'pink',
    fill: 'bg-pop-pink text-[#17171b]',
    dot: 'bg-pop-pink',
    soft: 'bg-pop-pink/20 text-ink',
    onFill: 'dark',
  },
  ink: {
    name: 'ink',
    fill: 'bg-[#17171b] text-[#fbf9f3]',
    dot: 'bg-[#17171b]',
    soft: 'bg-ink/8 text-ink',
    onFill: 'light',
  },
  chalk: {
    name: 'chalk',
    fill: 'bg-pop-chalk text-ink',
    dot: 'bg-pop-chalk border-2 border-edge',
    soft: 'bg-ink/5 text-ink',
    onFill: 'dark',
  },
};

// Parts of speech, in the order they appear in the picker. The first five are
// the common ones and own the five brights; the rest share them by family.
export const PARTS_OF_SPEECH = [
  'noun', 'verb', 'adjective', 'adverb', 'phrase',
  'phrasal verb', 'idiom', 'preposition', 'conjunction', 'pronoun', 'interjection', 'other',
];

// Shown as the quick row on the word form; the rest live behind "more".
export const PRIMARY_POS = ['noun', 'verb', 'adjective', 'adverb', 'phrase'];

export const POS_HUE = {
  noun: 'blue',
  pronoun: 'blue',
  verb: 'red',
  'phrasal verb': 'red',
  adjective: 'yellow',
  adverb: 'mint',
  interjection: 'mint',
  phrase: 'pink',
  idiom: 'pink',
  preposition: 'ink',
  conjunction: 'ink',
  other: 'chalk',
};

export const hueOf = (pos) => HUES[POS_HUE[pos] || 'chalk'];


/* ---------------------------------------------------------------------------
   Sources borrow the same seven swatches rather than introducing new ones, so
   the Sources page has life without a second colour language. A source is only
   ever shown as a small bordered badge next to a word, never as a full fill —
   that space belongs to the part of speech.
--------------------------------------------------------------------------- */
export const SOURCE_TYPES = {
  book: { label: 'Book', icon: BookOpen, hue: 'yellow', detailHint: 'e.g. page 45' },
  movie: { label: 'Movie', icon: Clapperboard, hue: 'red', detailHint: 'e.g. at 1:12:30' },
  series: { label: 'Series', icon: Tv, hue: 'pink', detailHint: 'e.g. S2E4 at 12:30' },
  article: { label: 'Article', icon: Newspaper, hue: 'blue', detailHint: 'e.g. third paragraph' },
  podcast: { label: 'Podcast', icon: Headphones, hue: 'mint', detailHint: 'e.g. episode 12 at 20:15' },
  conversation: { label: 'Conversation', icon: MessageCircle, hue: 'yellow', detailHint: 'e.g. my manager, in standup' },
  work: { label: 'Work', icon: Briefcase, hue: 'blue', detailHint: 'e.g. a client email' },
  social: { label: 'Social', icon: Smartphone, hue: 'pink', detailHint: 'e.g. a post by @someone' },
  other: { label: 'Other', icon: Sparkles, hue: 'chalk', detailHint: 'Where exactly?' },
};

export const SOURCE_TYPE_KEYS = Object.keys(SOURCE_TYPES);

export const sourceHue = (type) => HUES[SOURCE_TYPES[type]?.hue || 'chalk'];

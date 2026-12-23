# Wordlog — web client

Wordlog is a day-by-day English vocabulary journal. Each **Day** is a page; on it you log the words you met, what they mean, similar words, example sentences, and **where you learned them**.

This repository is the **frontend only**. The API it talks to lives in the companion repository,
`wordlog-server`.

---

## Run it

Needs **Node 20+**, and the API running on port 5000.

```bash
npm install
npm run dev          # http://localhost:5173
```

The Vite dev server proxies `/api` to `localhost:5000`, so there is nothing to configure for local
work. To point the client at a deployed API instead, set `VITE_API_URL`:

```bash
VITE_API_URL=https://your-api.example.com npm run build
```

## Stack

| Layer | Choice |
|---|---|
| UI | React 19, Vite 8, Tailwind CSS 4, React Router 8 |
| Data | TanStack Query 5 (caching, refetching after changes) |
| Interaction | motion (animations), cmdk (Ctrl+K palette), sonner (toasts), lucide-react (icons) |

## Deploying (Vercel)

[`vercel.json`](vercel.json) is already set up: it builds with Vite, serves `dist/`,
rewrites every path to `index.html` so React Router's deep links survive a refresh,
and marks the hashed files in `/assets/` immutable.

Set one environment variable in the Vercel project:

| Variable | Value |
|---|---|
| `VITE_API_URL` | Your API's origin, no trailing slash — `https://wordlog-backend-xxxx.onrender.com` |

**Vite inlines this at build time**, not at run time. Changing it in the Vercel
dashboard does nothing on its own — you must redeploy for a new value to take
effect. Locally you can leave it unset, because the dev server proxies `/api` to
`localhost:5000`.

Deploy the API first: you need its URL here, and once Vercel gives you a URL you
must add it to the API's `CLIENT_URL` so CORS lets the browser through.

## The interface

One rounded sheet of ruled paper on warm linen, with tabs down its right edge — Today, Archive, Days, Sources — the way a physical journal is indexed. Everything on the sheet is drawn with three moves: a 2px ink border, a hard offset shadow with no blur, and a flat colour fill. Nothing is soft, nothing glows, nothing is grey-on-grey.

**Colour means exactly one thing: part of speech.** Five brights (blue, red, yellow, mint, pink) plus two neutrals carry all twelve parts of speech, so a wall of fifty cards is legible at a glance and the palette can never grow. Sources borrow the same seven swatches instead of opening a second colour language, and a source never appears as a full fill — on a word card that space belongs to the part of speech. The rule is enforced in one place, `lib/constants.js`.

Because colour *is* the part of speech, it is also how the archive filters, and how the month calendar paints each date.

| Screen | What it is |
|---|---|
| **Today** (`/`) | The form and, beside it, the card it is about to become — the colour changes the moment you pick a part of speech. Under it, the last seven days as seven tiles. |
| **Archive** (`/words`) | Search, part-of-speech filters with live counts, a black month calendar you can click to filter by date, and the words as a masonry of coloured cards. |
| **One word** (`/words/:id`) | The entry as a full-bleed coloured card, with its sentences, where you met it, and the words logged around the same time. |
| **Days**, **Sources** | The same language applied to the journal's pages and its shelf. |

Type is **Plus Jakarta Sans** for everything that speaks and **JetBrains Mono** for everything that files: dates, entry numbers, pronunciations, and the small uppercase labels. Dark mode keeps the brights and swaps the ink — borders go cream, shadows go black, so the hard edges survive.

Keyboard: `Ctrl/⌘ K` or `/` for search, `N` for a new word, `Ctrl + Enter` to save the form.

The three reference comps the interface was built from are in [`design/`](design/).

## What the API gives this client

```
POST   /api/auth/register | /api/auth/login        GET /api/auth/me
GET    /api/days?from&to         POST /api/days     GET|PATCH|DELETE /api/days/:id
GET    /api/sources              POST /api/sources  PATCH|DELETE /api/sources/:id
GET    /api/words?q&partOfSpeech&source&sourceType&from&to&page&limit
GET    /api/words/index          (light list: id, word, partOfSpeech, date — search,
                                  synonym links, and the archive calendar)
GET    /api/words/check?word&exclude   (earlier entries of the same word)
POST   /api/words                (send `day` OR `date`; a missing day page is created)
GET|PATCH|DELETE /api/words/:id
```

## Phase 2 (next)

Flashcard review with spaced repetition (`mastery`, `nextReviewAt` on Word), quizzes (meaning MCQ, fill-in-the-blank from your own sentences, synonym match), streaks and a heatmap.

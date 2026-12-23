import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export const keys = {
  days: ['days'],
  day: (id) => ['day', id],
  sources: ['sources'],
  words: (filters) => ['words', filters],
  word: (id) => ['word', id],
  wordIndex: ['wordIndex'],
  wordCheck: (word, exclude) => ['wordCheck', word.toLowerCase(), exclude],
};

// Any change to words can affect counts on days, sources, lists and the index.
function useInvalidateVocab() {
  const qc = useQueryClient();
  return () =>
    Promise.all(
      ['days', 'day', 'sources', 'words', 'word', 'wordIndex', 'wordCheck'].map((k) =>
        qc.invalidateQueries({ queryKey: [k] })
      )
    );
}

// ---------- days ----------
export const useDays = () =>
  useQuery({ queryKey: keys.days, queryFn: () => api.days.list().then((r) => r.days) });

export const useDay = (id) =>
  useQuery({ queryKey: keys.day(id), queryFn: () => api.days.get(id), enabled: !!id });

export function useCreateDay() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: api.days.create, onSuccess: invalidate });
}

export function useUpdateDay() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: ({ id, ...body }) => api.days.update(id, body), onSuccess: invalidate });
}

export function useDeleteDay() {
  const qc = useQueryClient();
  const invalidate = useInvalidateVocab();
  return useMutation({
    mutationFn: api.days.remove,
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: keys.day(id) });
      return invalidate();
    },
  });
}

// ---------- sources ----------
export const useSources = () =>
  useQuery({ queryKey: keys.sources, queryFn: () => api.sources.list().then((r) => r.sources) });

export function useCreateSource() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: api.sources.create, onSuccess: invalidate });
}

export function useUpdateSource() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: ({ id, ...body }) => api.sources.update(id, body), onSuccess: invalidate });
}

export function useDeleteSource() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: api.sources.remove, onSuccess: invalidate });
}

// ---------- words ----------
export const useWordList = (filters) =>
  useInfiniteQuery({
    queryKey: keys.words(filters),
    queryFn: ({ pageParam }) => api.words.list({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  });

export const useWord = (id) =>
  useQuery({ queryKey: keys.word(id), queryFn: () => api.words.get(id), enabled: !!id });

export const useWordIndex = () =>
  useQuery({ queryKey: keys.wordIndex, queryFn: () => api.words.index().then((r) => r.words) });

export const useWordCheck = (word, exclude) =>
  useQuery({
    queryKey: keys.wordCheck(word || '', exclude),
    queryFn: () => api.words.check(word, exclude).then((r) => r.matches),
    enabled: !!word && word.trim().length > 1,
    staleTime: 30_000,
  });

export function useCreateWord() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: api.words.create, onSuccess: invalidate });
}

export function useUpdateWord() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: ({ id, ...body }) => api.words.update(id, body), onSuccess: invalidate });
}

export function useDeleteWord() {
  const invalidate = useInvalidateVocab();
  return useMutation({ mutationFn: api.words.remove, onSuccess: invalidate });
}

// lowercase word -> id, used to turn synonyms into links when you already know that word
export function useWordLinkMap() {
  const { data } = useWordIndex();
  const map = new Map();
  (data || []).forEach((w) => {
    const k = w.word.toLowerCase();
    if (!map.has(k)) map.set(k, w._id);
  });
  return map;
}

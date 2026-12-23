const BASE = `${import.meta.env.VITE_API_URL || ''}/api`;
const TOKEN_KEY = 'wordlog_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

async function request(path, { method = 'GET', body, params } = {}) {
  let url = BASE + path;
  if (params) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    const str = qs.toString();
    if (str) url += `?${str}`;
  }

  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the API running?', 0);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(data?.message || 'Something went wrong', res.status, data);
  }
  return data;
}

export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body }),
    login: (body) => request('/auth/login', { method: 'POST', body }),
    me: () => request('/auth/me'),
  },
  days: {
    list: (params) => request('/days', { params }),
    get: (id) => request(`/days/${id}`),
    create: (body) => request('/days', { method: 'POST', body }),
    update: (id, body) => request(`/days/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/days/${id}`, { method: 'DELETE' }),
  },
  sources: {
    list: () => request('/sources'),
    create: (body) => request('/sources', { method: 'POST', body }),
    update: (id, body) => request(`/sources/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/sources/${id}`, { method: 'DELETE' }),
  },
  words: {
    list: (params) => request('/words', { params }),
    index: () => request('/words/index'),
    check: (word, exclude) => request('/words/check', { params: { word, exclude } }),
    get: (id) => request(`/words/${id}`),
    create: (body) => request('/words', { method: 'POST', body }),
    update: (id, body) => request(`/words/${id}`, { method: 'PATCH', body }),
    remove: (id) => request(`/words/${id}`, { method: 'DELETE' }),
  },
};

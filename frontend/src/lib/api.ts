import axios from 'axios';
import type { WordDetail, SearchResult } from '@/types/word';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth token injection
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('deutschlex_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const wordApi = {
  getWord: (word: string): Promise<WordDetail> =>
    api.get(`/api/v1/word/${encodeURIComponent(word)}`).then((r) => r.data),

  getNoun: (word: string): Promise<WordDetail> =>
    api.get(`/api/v1/noun/${encodeURIComponent(word)}`).then((r) => r.data),

  getVerb: (word: string): Promise<WordDetail> =>
    api.get(`/api/v1/verb/${encodeURIComponent(word)}`).then((r) => r.data),

  getAdjective: (word: string): Promise<WordDetail> =>
    api.get(`/api/v1/adjective/${encodeURIComponent(word)}`).then((r) => r.data),

  search: (q: string, limit = 10): Promise<SearchResult[]> =>
    api.get('/api/v1/search', { params: { q, limit } }).then((r) => r.data),
};

export default api;

'use client';

import { createClient } from '@insforge/sdk';

const baseUrl = process.env.NEXT_PUBLIC_INSFORGE_URL;
const anonKey = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY;

export const insforge = createClient({
  baseUrl,
  anonKey,
});

export function restoreStoredAccessToken() {
  if (typeof window === 'undefined') return;
  const token = window.localStorage.getItem('deutschlex_token');
  if (token) {
    insforge.setAccessToken(token);
  }
}

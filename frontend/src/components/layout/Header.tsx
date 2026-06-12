'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import { LogOut, Search, UserCircle } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const { user, signOut } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
    }
  };

  // Hide the inline search bar on the search page itself
  const showSearch = pathname !== '/search';

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link href="/" className="font-playfair text-xl font-bold text-white shrink-0">
          Deutsch<span className="text-blue-400">Lex</span>
        </Link>

        {showSearch && (
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any German word…"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </form>
        )}

        <nav className="ml-auto flex items-center gap-4 text-sm text-slate-400">
          <Link href="/search" className="hover:text-white transition-colors">Search</Link>
          <Link href="/learn" className="hover:text-white transition-colors">Learn</Link>
          {user ? (
            <>
              <Link
                href="/learn"
                className="hidden items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-slate-300 transition-colors hover:border-blue-400 hover:text-white sm:inline-flex"
              >
                <UserCircle className="h-4 w-4" />
                {user.name || user.email}
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="text-slate-500 transition-colors hover:text-white"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="rounded-full bg-blue-500 px-3 py-1 font-medium text-white transition-colors hover:bg-blue-400"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { wordApi } from '@/lib/api';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useState, useEffect, Suspense } from 'react';

const POS_COLOR: Record<string, string> = {
  NOUN:        'text-blue-400',
  VERB:        'text-green-400',
  ADJECTIVE:   'text-yellow-400',
  ADVERB:      'text-purple-400',
  ARTICLE:     'text-slate-400',
  PRONOUN:     'text-slate-400',
  PREPOSITION: 'text-slate-400',
  CONJUNCTION: 'text-slate-400',
};

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(initialQ);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const { data: results, isLoading, isError } = useQuery({
    queryKey: ['search', debouncedQ],
    queryFn: () => wordApi.search(debouncedQ, 20),
    enabled: debouncedQ.length >= 1,
  });

  const handleChange = (val: string) => {
    setQuery(val);
    router.replace(`/search?q=${encodeURIComponent(val)}`, { scroll: false });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Search input */}
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search any German word…"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors text-lg"
        />
      </div>

      {/* Loading skeletons */}
      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-900 rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="text-center py-12">
          <p className="text-red-400 mb-2">Backend not reachable.</p>
          <p className="text-slate-600 text-sm">Start the Spring Boot API server on port 8080.</p>
        </div>
      )}

      {/* No results */}
      {!isLoading && results?.length === 0 && debouncedQ && (
        <p className="text-slate-500 text-center py-12">No results for "{debouncedQ}"</p>
      )}

      {/* Results list */}
      {results && results.length > 0 && (
        <ul className="space-y-2">
          {results.map((r) => (
            <li key={r.lemma}>
              <Link
                href={`/word/${encodeURIComponent(r.lemma)}`}
                className="flex items-center justify-between p-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 rounded-xl transition-colors group"
              >
                <div>
                  <span className="text-white font-semibold text-lg group-hover:text-blue-300 transition-colors">
                    {r.article && (
                      <span className="text-slate-400 font-normal mr-2">{r.article}</span>
                    )}
                    {r.lemma}
                  </span>
                  {r.shortMeaning && (
                    <p className="text-slate-500 text-sm mt-0.5">{r.shortMeaning}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {r.cefrLevel && (
                    <span className={`text-xs px-2 py-0.5 rounded-full border cefr-${r.cefrLevel}`}>
                      {r.cefrLevel}
                    </span>
                  )}
                  <span className={`text-xs font-medium ${POS_COLOR[r.partOfSpeech] ?? 'text-slate-400'}`}>
                    {r.partOfSpeech.toLowerCase()}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Empty state */}
      {!debouncedQ && (
        <p className="text-slate-600 text-center py-12">Type a German word to begin</p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}

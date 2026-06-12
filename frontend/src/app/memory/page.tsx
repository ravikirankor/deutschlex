'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getUserWords } from '@/lib/learning';

export default function MemoryPage() {
  const { user, isLoading } = useAuth();
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const { data: words = [] } = useQuery({
    queryKey: ['memory-words', user?.id],
    queryFn: () => getUserWords(user!.id, 24),
    enabled: !!user,
  });

  if (isLoading) return <div className="mx-auto max-w-5xl px-4 py-10 text-slate-500">Loading...</div>;

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="mb-3 font-playfair text-4xl font-bold text-white">Login for memory play</h1>
        <p className="mb-6 text-slate-400">Your memory cards are built from your saved words.</p>
        <Link href="/auth" className="rounded-lg bg-blue-500 px-5 py-2.5 font-medium text-white">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/learn" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        My Learning
      </Link>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-blue-400">
            Memory play
          </p>
          <h1 className="font-playfair text-4xl font-bold text-white">Flip your saved words.</h1>
        </div>
        <button
          type="button"
          onClick={() => setFlipped({})}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-slate-500"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>

      {words.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {words.map((word) => {
            const isFlipped = flipped[word.id];
            return (
              <button
                key={word.id}
                type="button"
                onClick={() => setFlipped((current) => ({ ...current, [word.id]: !isFlipped }))}
                className="min-h-40 rounded-lg border border-slate-800 bg-slate-900/70 p-5 text-left transition-colors hover:border-blue-400"
              >
                <p className="mb-3 text-xs uppercase tracking-widest text-slate-500">
                  {isFlipped ? 'Answer' : 'Prompt'}
                </p>
                {isFlipped ? (
                  <>
                    <p className="text-3xl font-bold text-white">{word.lemma}</p>
                    <p className="mt-3 text-sm text-slate-400">
                      {word.article ? `${word.article} · ` : ''}
                      {word.part_of_speech.toLowerCase()} · confidence {word.confidence}/5
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-lg text-slate-300">Recall the word and grammar:</p>
                    <p className="mt-3 text-sm text-slate-500">
                      {word.part_of_speech === 'NOUN' ? 'Which article belongs to it?' : 'What kind of word is it?'}
                    </p>
                  </>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6 text-slate-400">
          Save a few words from search before starting memory play.
        </div>
      )}
    </div>
  );
}

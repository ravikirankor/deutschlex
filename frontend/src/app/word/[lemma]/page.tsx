'use client';

import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { wordApi } from '@/lib/api';
import NounTable from '@/components/word/NounTable';
import VerbTable from '@/components/word/VerbTable';
import Link from 'next/link';
import { ArrowLeft, BookMarked } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { saveWordForUser } from '@/lib/learning';

const ARTICLE_CLASS: Record<string, string> = {
  der: 'article-der',
  die: 'article-die',
  das: 'article-das',
};

export default function WordPage() {
  const params = useParams();
  const lemma = decodeURIComponent(params.lemma as string);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: word, isLoading, isError } = useQuery({
    queryKey: ['word', lemma],
    queryFn: () => wordApi.getWord(lemma),
  });

  const saveMutation = useMutation({
    mutationFn: () => saveWordForUser(user!.id, word!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-words', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['learning-stats', user?.id] });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <div className="h-12 w-48 bg-slate-900 rounded-xl animate-pulse" />
        <div className="h-6 w-32 bg-slate-900 rounded-lg animate-pulse" />
        <div className="h-64 bg-slate-900 rounded-xl animate-pulse mt-8" />
      </div>
    );
  }

  if (isError || !word) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-red-400 mb-2">Word not found or backend unreachable.</p>
        <Link href="/search" className="text-blue-400 hover:underline text-sm">
          ← Back to search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link
        href="/search"
        className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Search
      </Link>

      {/* Word header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-3 flex-wrap">
              {word.noun && (
                <span className={`text-3xl ${ARTICLE_CLASS[word.noun.article] ?? 'text-slate-400'}`}>
                  {word.noun.article}
                </span>
              )}
              <h1 className="text-5xl font-bold text-white font-playfair">{word.lemma}</h1>
            </div>
          </div>
          {user ? (
            <button
              type="button"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || saveMutation.isSuccess}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <BookMarked className="h-4 w-4" />
              {saveMutation.isSuccess ? 'Saved' : saveMutation.isPending ? 'Saving...' : 'Save word'}
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-blue-400 hover:text-white"
            >
              <BookMarked className="h-4 w-4" />
              Login to save
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3 mt-3 flex-wrap">
          <span className="text-sm px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
            {word.partOfSpeech.toLowerCase()}
          </span>
          {word.cefrLevel && (
            <span className={`text-sm px-2 py-0.5 rounded-full border cefr-${word.cefrLevel}`}>
              {word.cefrLevel}
            </span>
          )}
          {word.ipaPronunciation && (
            <span className="text-slate-500 text-sm font-mono">[{word.ipaPronunciation}]</span>
          )}
          {word.isCompound && word.compoundParts && word.compoundParts.length > 0 && (
            <span className="text-slate-500 text-sm">
              {word.compoundParts.join(' + ')}
            </span>
          )}
        </div>
        {saveMutation.error && (
          <p className="mt-3 text-sm text-red-300">
            {saveMutation.error instanceof Error ? saveMutation.error.message : 'Could not save word.'}
          </p>
        )}
      </div>

      {/* Noun declension table */}
      {word.noun && <NounTable noun={word.noun} />}

      {/* Verb conjugation table */}
      {word.verb && <VerbTable verb={word.verb} />}

      {/* Adjective comparison */}
      {word.adjective && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-4">
            Comparison
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Positiv', value: word.adjective.positive },
              { label: 'Komparativ', value: word.adjective.comparative },
              { label: 'Superlativ', value: word.adjective.superlative },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-center"
              >
                <p className="text-xs text-slate-500 mb-1">{label}</p>
                <p className="text-white font-semibold">{value ?? '—'}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Meanings */}
      {word.meanings && word.meanings.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-3">
            Meanings
          </h2>
          <ol className="space-y-1.5 list-decimal list-inside">
            {word.meanings.map((m, i) => (
              <li key={i} className="text-slate-300">
                {m}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Example sentences */}
      {word.examples && word.examples.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-3">
            Examples
          </h2>
          <ul className="space-y-4">
            {word.examples.map((ex, i) => (
              <li key={i} className="border-l-2 border-slate-700 pl-4">
                <p className="text-white">{ex.german}</p>
                <p className="text-slate-500 text-sm mt-0.5">{ex.english}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

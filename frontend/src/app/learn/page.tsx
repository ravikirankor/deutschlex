'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Brain, CheckCircle2, ListChecks, Sparkles, Trophy } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getLearningStats, getUserWords } from '@/lib/learning';

const quickWords = ['Haus', 'Mutter', 'Tante', 'Hund', 'König', 'laufen'];

export default function LearnPage() {
  const { user, isLoading } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['learning-stats', user?.id],
    queryFn: () => getLearningStats(user!.id),
    enabled: !!user,
  });

  const { data: words = [] } = useQuery({
    queryKey: ['user-words', user?.id],
    queryFn: () => getUserWords(user!.id, 12),
    enabled: !!user,
  });

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-10 text-slate-500">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <section className="mb-10">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-blue-400">
            Learn German
          </p>
          <h1 className="font-playfair text-4xl font-bold text-white sm:text-5xl">
            Build vocabulary with grammar attached.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">
            Create a free account to save words, track practice, play memory
            cards, and earn points from daily exams.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/auth?mode=signup"
              className="rounded-lg bg-blue-500 px-5 py-2.5 font-medium text-white transition-colors hover:bg-blue-400"
            >
              Create learning space
            </Link>
            <Link
              href="/search"
              className="rounded-lg border border-slate-700 px-5 py-2.5 font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            >
              Search words
            </Link>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            { title: 'Save words', icon: BookOpen },
            { title: 'Memory play', icon: Brain },
            { title: 'Daily exams', icon: Trophy },
          ].map(({ title, icon: Icon }) => (
            <div key={title} className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
              <Icon className="mb-4 h-5 w-5 text-blue-400" />
              <h2 className="text-lg font-semibold text-white">{title}</h2>
            </div>
          ))}
        </section>
      </div>
    );
  }

  const mastered = words.filter((word) => word.status === 'mastered').length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <section className="mb-8">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-blue-400">
          My Learning
        </p>
        <h1 className="font-playfair text-4xl font-bold text-white sm:text-5xl">
          Welcome back{user.name ? `, ${user.name}` : ''}.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-400">
          Your saved words become memory cards and daily exam questions.
        </p>
      </section>

      <section className="mb-8 grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Points', value: stats?.total_points ?? 0, icon: Trophy },
          { label: 'Saved words', value: words.length, icon: BookOpen },
          { label: 'Mastered', value: mastered, icon: CheckCircle2 },
          { label: 'Streak', value: `${stats?.current_streak ?? 0}d`, icon: Sparkles },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
            <Icon className="mb-3 h-5 w-5 text-blue-400" />
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="mb-8 grid gap-4 md:grid-cols-2">
        <Link
          href="/memory"
          className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 transition-colors hover:border-blue-400"
        >
          <Brain className="mb-4 h-6 w-6 text-blue-400" />
          <h2 className="text-xl font-semibold text-white">Memory play</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Flip through your saved words and test recall before the exam.
          </p>
        </Link>
        <Link
          href="/practice"
          className="rounded-lg border border-slate-800 bg-slate-900/70 p-5 transition-colors hover:border-green-400"
        >
          <ListChecks className="mb-4 h-6 w-6 text-green-400" />
          <h2 className="text-xl font-semibold text-white">Daily exam</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Answer a short quiz from your own vocabulary and earn points.
          </p>
        </Link>
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/50 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            Saved words
          </h2>
          <Link href="/search" className="text-sm text-blue-400 hover:underline">
            Add more
          </Link>
        </div>

        {words.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {words.map((word) => (
              <Link
                key={word.id}
                href={`/word/${encodeURIComponent(word.lemma)}`}
                className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 transition-colors hover:border-slate-600"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-white">
                    {word.article && <span className="mr-2 text-slate-500">{word.article}</span>}
                    {word.lemma}
                  </span>
                  <span className="text-xs text-blue-400">{word.status}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {word.part_of_speech.toLowerCase()} · confidence {word.confidence}/5
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div>
            <p className="mb-4 text-sm text-slate-500">
              No words saved yet. Start with one of these:
            </p>
            <div className="flex flex-wrap gap-2">
              {quickWords.map((word) => (
                <Link
                  key={word}
                  href={`/word/${encodeURIComponent(word)}`}
                  className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition-colors hover:border-blue-400 hover:text-white"
                >
                  {word}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

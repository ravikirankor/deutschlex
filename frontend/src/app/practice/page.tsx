'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Trophy, XCircle } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getDueWords, recordPracticeSession, type PracticeAnswerInput, type UserWord } from '@/lib/learning';

interface QuizQuestion {
  word: UserWord;
  prompt: string;
  expected: string;
}

function buildQuestions(words: UserWord[]): QuizQuestion[] {
  return words.slice(0, 10).map((word) => {
    if (word.part_of_speech === 'NOUN' && word.article) {
      return {
        word,
        prompt: `Which article belongs to "${word.lemma}"?`,
        expected: word.article,
      };
    }

    return {
      word,
      prompt: `What part of speech is "${word.lemma}"?`,
      expected: word.part_of_speech.toLowerCase(),
    };
  });
}

function normalizeAnswer(value: string) {
  return value.trim().toLocaleLowerCase('de-DE');
}

export default function PracticePage() {
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PracticeAnswerInput[] | null>(null);

  const { data: dueWords = [], isLoading: wordsLoading } = useQuery({
    queryKey: ['due-words', user?.id],
    queryFn: () => getDueWords(user!.id, 10),
    enabled: !!user,
  });

  const questions = useMemo(() => buildQuestions(dueWords), [dueWords]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!user) return [];

      const checkedAnswers = questions.map((question) => {
        const given = answers[question.word.id] || '';
        const isCorrect = normalizeAnswer(given) === normalizeAnswer(question.expected);

        return {
          user_word_id: question.word.id,
          lemma: question.word.lemma,
          prompt: question.prompt,
          expected_answer: question.expected,
          given_answer: given,
          is_correct: isCorrect,
          points_awarded: isCorrect ? 10 : 0,
        };
      });

      await recordPracticeSession(user.id, 'daily_exam', checkedAnswers);
      return checkedAnswers;
    },
    onSuccess: (checkedAnswers) => {
      setResult(checkedAnswers);
      queryClient.invalidateQueries({ queryKey: ['learning-stats', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['user-words', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['due-words', user?.id] });
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitMutation.mutate();
  };

  if (isLoading) return <div className="mx-auto max-w-3xl px-4 py-10 text-slate-500">Loading...</div>;

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="mb-3 font-playfair text-4xl font-bold text-white">Login for daily exams</h1>
        <p className="mb-6 text-slate-400">Your exam is built from your saved words.</p>
        <Link href="/auth" className="rounded-lg bg-blue-500 px-5 py-2.5 font-medium text-white">
          Login
        </Link>
      </div>
    );
  }

  const totalPoints = result?.reduce((sum, answer) => sum + answer.points_awarded, 0) ?? 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/learn" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        My Learning
      </Link>

      <div className="mb-8">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-green-400">
          Daily exam
        </p>
        <h1 className="font-playfair text-4xl font-bold text-white">Earn points from your words.</h1>
        <p className="mt-3 text-slate-400">
          Nouns ask for articles. Other words ask for part of speech. More question types can be added as the DB gets richer.
        </p>
      </div>

      {wordsLoading ? (
        <p className="text-slate-500">Loading questions...</p>
      ) : questions.length ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {questions.map((question, index) => {
            const checked = result?.find((answer) => answer.user_word_id === question.word.id);
            return (
              <div key={question.word.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                <label>
                  <span className="mb-3 block text-sm text-slate-500">Question {index + 1}</span>
                  <span className="mb-3 block text-lg font-semibold text-white">{question.prompt}</span>
                  <input
                    disabled={!!result}
                    value={answers[question.word.id] || ''}
                    onChange={(event) =>
                      setAnswers((current) => ({
                        ...current,
                        [question.word.id]: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition-colors focus:border-blue-500 disabled:opacity-70"
                    placeholder={question.word.part_of_speech === 'NOUN' ? 'der / die / das' : 'noun / verb / adjective'}
                  />
                </label>
                {checked && (
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    {checked.is_correct ? (
                      <CheckCircle2 className="h-4 w-4 text-green-400" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-400" />
                    )}
                    <span className={checked.is_correct ? 'text-green-300' : 'text-red-300'}>
                      {checked.is_correct ? '+10 points' : `Correct answer: ${checked.expected_answer}`}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {result ? (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-5">
              <div className="flex items-center gap-3">
                <Trophy className="h-6 w-6 text-green-300" />
                <div>
                  <p className="font-semibold text-white">Exam complete</p>
                  <p className="text-sm text-green-200">You earned {totalPoints} points today.</p>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="w-full rounded-lg bg-green-500 px-5 py-3 font-medium text-white transition-colors hover:bg-green-400 disabled:opacity-60"
            >
              {submitMutation.isPending ? 'Saving...' : 'Submit daily exam'}
            </button>
          )}

          {submitMutation.error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {submitMutation.error instanceof Error
                ? submitMutation.error.message
                : 'Could not save exam.'}
            </p>
          )}
        </form>
      ) : (
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6">
          <p className="mb-4 text-slate-400">Save some words before taking your first exam.</p>
          <Link href="/search" className="rounded-lg bg-blue-500 px-4 py-2 font-medium text-white">
            Find words
          </Link>
        </div>
      )}
    </div>
  );
}

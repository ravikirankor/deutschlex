'use client';

import { insforge } from '@/lib/insforge';
import type { PartOfSpeech, WordDetail } from '@/types/word';

export interface LearningStats {
  user_id: string;
  display_name: string | null;
  total_points: number;
  current_streak: number;
  longest_streak: number;
  last_practice_date: string | null;
}

export interface UserWord {
  id: string;
  user_id: string;
  lemma: string;
  normalized_lemma: string;
  part_of_speech: PartOfSpeech;
  article: string | null;
  status: 'saved' | 'learning' | 'reviewing' | 'mastered';
  confidence: number;
  times_seen: number;
  times_correct: number;
  points: number;
  next_review_at: string;
  last_reviewed_at: string | null;
  learned_at: string | null;
  created_at: string;
}

export interface PracticeAnswerInput {
  user_word_id?: string;
  lemma: string;
  prompt: string;
  expected_answer: string;
  given_answer: string;
  is_correct: boolean;
  points_awarded: number;
}

const wordColumns =
  'id, user_id, lemma, normalized_lemma, part_of_speech, article, status, confidence, times_seen, times_correct, points, next_review_at, last_reviewed_at, learned_at, created_at';

export async function ensureLearningStats(userId: string, displayName?: string) {
  const { data: existing, error: readError } = await insforge.database
    .from('user_learning_stats')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (readError) throw new Error(readError.message || 'Could not load learning profile.');
  if (existing) return;

  const { error } = await insforge.database.from('user_learning_stats').insert([{
    user_id: userId,
    display_name: displayName || null,
  }]);

  if (error) throw new Error(error.message || 'Could not create learning profile.');
}

export async function getLearningStats(userId: string): Promise<LearningStats | null> {
  const { data, error } = await insforge.database
    .from('user_learning_stats')
    .select('user_id, display_name, total_points, current_streak, longest_streak, last_practice_date')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message || 'Could not load stats.');
  return data as LearningStats | null;
}

export async function getUserWords(userId: string, limit = 60): Promise<UserWord[]> {
  const { data, error } = await insforge.database
    .from('user_words')
    .select(wordColumns)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message || 'Could not load saved words.');
  return (data || []) as UserWord[];
}

export async function getDueWords(userId: string, limit = 10): Promise<UserWord[]> {
  const { data, error } = await insforge.database
    .from('user_words')
    .select(wordColumns)
    .eq('user_id', userId)
    .order('next_review_at', { ascending: true })
    .limit(limit);

  if (error) throw new Error(error.message || 'Could not load review words.');
  return (data || []) as UserWord[];
}

export async function saveWordForUser(userId: string, word: WordDetail): Promise<UserWord> {
  const normalizedLemma = word.lemma.toLocaleLowerCase('de-DE');

  const { data: existing, error: readError } = await insforge.database
    .from('user_words')
    .select(wordColumns)
    .eq('user_id', userId)
    .eq('normalized_lemma', normalizedLemma)
    .eq('part_of_speech', word.partOfSpeech)
    .maybeSingle();

  if (readError) throw new Error(readError.message || 'Could not check saved word.');
  if (existing) return existing as UserWord;

  const { data, error } = await insforge.database
    .from('user_words')
    .insert([{
      user_id: userId,
      lemma: word.lemma,
      normalized_lemma: normalizedLemma,
      part_of_speech: word.partOfSpeech,
      article: word.noun?.article || null,
      status: 'learning',
    }])
    .select(wordColumns)
    .single();

  if (error) throw new Error(error.message || 'Could not save word.');
  return data as UserWord;
}

export async function recordPracticeSession(
  userId: string,
  mode: 'daily_exam' | 'memory_play' | 'manual_review',
  answers: PracticeAnswerInput[],
) {
  const correctAnswers = answers.filter((answer) => answer.is_correct).length;
  const pointsAwarded = answers.reduce((total, answer) => total + answer.points_awarded, 0);
  const today = new Date().toISOString().slice(0, 10);

  const { data: session, error: sessionError } = await insforge.database
    .from('practice_sessions')
    .insert([{
      user_id: userId,
      mode,
      session_date: today,
      total_questions: answers.length,
      correct_answers: correctAnswers,
      points_awarded: pointsAwarded,
      completed_at: new Date().toISOString(),
    }])
    .select('id')
    .single();

  if (sessionError || !session) {
    throw new Error(sessionError?.message || 'Could not save practice session.');
  }

  if (answers.length) {
    const { error: answersError } = await insforge.database.from('practice_answers').insert(
      answers.map((answer) => ({
        ...answer,
        user_id: userId,
        session_id: session.id,
      })),
    );

    if (answersError) throw new Error(answersError.message || 'Could not save answers.');
  }

  await Promise.all(
    answers
      .filter((answer) => answer.user_word_id)
      .map((answer) => updateWordAfterAnswer(answer.user_word_id!, answer.is_correct)),
  );

  await updateStatsAfterPractice(userId, pointsAwarded, today);
}

async function updateWordAfterAnswer(wordId: string, isCorrect: boolean) {
  const { data: word, error } = await insforge.database
    .from('user_words')
    .select('times_seen, times_correct, confidence, points')
    .eq('id', wordId)
    .single();

  if (error || !word) return;

  const confidence = Math.max(0, Math.min(5, (word.confidence || 0) + (isCorrect ? 1 : -1)));
  const status = confidence >= 5 ? 'mastered' : confidence >= 3 ? 'reviewing' : 'learning';
  const nextReviewDays = isCorrect ? Math.max(1, confidence) : 1;
  const nextReviewAt = new Date(Date.now() + nextReviewDays * 24 * 60 * 60 * 1000).toISOString();

  await insforge.database
    .from('user_words')
    .update({
      times_seen: (word.times_seen || 0) + 1,
      times_correct: (word.times_correct || 0) + (isCorrect ? 1 : 0),
      confidence,
      status,
      points: (word.points || 0) + (isCorrect ? 10 : 0),
      next_review_at: nextReviewAt,
      last_reviewed_at: new Date().toISOString(),
      learned_at: status === 'mastered' ? new Date().toISOString() : null,
    })
    .eq('id', wordId);
}

async function updateStatsAfterPractice(userId: string, pointsAwarded: number, today: string) {
  const stats = await getLearningStats(userId);
  if (!stats) return;

  const lastDate = stats.last_practice_date;
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const sameDay = lastDate === today;
  const nextStreak = sameDay
    ? stats.current_streak
    : lastDate === yesterday
      ? stats.current_streak + 1
      : 1;

  await insforge.database
    .from('user_learning_stats')
    .update({
      total_points: stats.total_points + pointsAwarded,
      current_streak: nextStreak,
      longest_streak: Math.max(stats.longest_streak, nextStreak),
      last_practice_date: today,
    })
    .eq('user_id', userId);
}

CREATE TABLE public.user_learning_stats (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  total_points integer NOT NULL DEFAULT 0 CHECK (total_points >= 0),
  current_streak integer NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak integer NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_practice_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dictionary_word_id uuid REFERENCES public.dictionary_words(id) ON DELETE SET NULL,
  lemma text NOT NULL,
  normalized_lemma text NOT NULL,
  part_of_speech text NOT NULL,
  article text,
  status text NOT NULL DEFAULT 'learning',
  confidence integer NOT NULL DEFAULT 0 CHECK (confidence BETWEEN 0 AND 5),
  times_seen integer NOT NULL DEFAULT 0 CHECK (times_seen >= 0),
  times_correct integer NOT NULL DEFAULT 0 CHECK (times_correct >= 0),
  points integer NOT NULL DEFAULT 0 CHECK (points >= 0),
  next_review_at timestamptz NOT NULL DEFAULT now(),
  last_reviewed_at timestamptz,
  learned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_words_status_check CHECK (
    status IN ('saved', 'learning', 'reviewing', 'mastered')
  ),
  CONSTRAINT user_words_pos_check CHECK (
    part_of_speech IN (
      'NOUN',
      'VERB',
      'ADJECTIVE',
      'ADVERB',
      'ARTICLE',
      'PRONOUN',
      'PREPOSITION',
      'CONJUNCTION',
      'INTERJECTION',
      'NUMERAL'
    )
  ),
  CONSTRAINT user_words_unique_user_word UNIQUE (user_id, normalized_lemma, part_of_speech)
);

CREATE INDEX user_words_user_status_idx
  ON public.user_words (user_id, status, next_review_at);

CREATE INDEX user_words_user_created_idx
  ON public.user_words (user_id, created_at DESC);

CREATE TABLE public.practice_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode text NOT NULL,
  session_date date NOT NULL DEFAULT current_date,
  total_questions integer NOT NULL DEFAULT 0 CHECK (total_questions >= 0),
  correct_answers integer NOT NULL DEFAULT 0 CHECK (correct_answers >= 0),
  points_awarded integer NOT NULL DEFAULT 0 CHECK (points_awarded >= 0),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT practice_sessions_mode_check CHECK (
    mode IN ('daily_exam', 'memory_play', 'manual_review')
  )
);

CREATE INDEX practice_sessions_user_date_idx
  ON public.practice_sessions (user_id, session_date DESC, created_at DESC);

CREATE TABLE public.practice_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.practice_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_word_id uuid REFERENCES public.user_words(id) ON DELETE SET NULL,
  lemma text NOT NULL,
  prompt text NOT NULL,
  expected_answer text NOT NULL,
  given_answer text,
  is_correct boolean NOT NULL DEFAULT false,
  points_awarded integer NOT NULL DEFAULT 0 CHECK (points_awarded >= 0),
  answered_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX practice_answers_user_session_idx
  ON public.practice_answers (user_id, session_id, answered_at);

CREATE TRIGGER user_learning_stats_updated_at
  BEFORE UPDATE ON public.user_learning_stats
  FOR EACH ROW
  EXECUTE FUNCTION system.update_updated_at();

CREATE TRIGGER user_words_updated_at
  BEFORE UPDATE ON public.user_words
  FOR EACH ROW
  EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.user_learning_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_learning_stats_owner_select
  ON public.user_learning_stats
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY user_learning_stats_owner_insert
  ON public.user_learning_stats
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY user_learning_stats_owner_update
  ON public.user_learning_stats
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY user_words_owner_select
  ON public.user_words
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY user_words_owner_insert
  ON public.user_words
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY user_words_owner_update
  ON public.user_words
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY user_words_owner_delete
  ON public.user_words
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY practice_sessions_owner_select
  ON public.practice_sessions
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY practice_sessions_owner_insert
  ON public.practice_sessions
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY practice_sessions_owner_update
  ON public.practice_sessions
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY practice_answers_owner_select
  ON public.practice_answers
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY practice_answers_owner_insert
  ON public.practice_answers
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_learning_stats TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_words TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.practice_sessions TO authenticated;
GRANT SELECT, INSERT ON public.practice_answers TO authenticated;

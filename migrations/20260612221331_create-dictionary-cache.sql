CREATE TABLE public.dictionary_words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lemma text NOT NULL,
  normalized_lemma text NOT NULL,
  part_of_speech text NOT NULL,
  article text,
  gender text,
  plural_form text,
  ipa_pronunciation text,
  cefr_level text,
  source text NOT NULL DEFAULT 'wiktionary',
  source_page_id integer,
  source_url text,
  raw_extract text,
  last_imported_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dictionary_words_pos_check CHECK (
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
  CONSTRAINT dictionary_words_article_check CHECK (
    article IS NULL OR article IN ('der', 'die', 'das')
  ),
  CONSTRAINT dictionary_words_gender_check CHECK (
    gender IS NULL OR gender IN ('MASCULINE', 'FEMININE', 'NEUTER')
  ),
  CONSTRAINT dictionary_words_cefr_check CHECK (
    cefr_level IS NULL OR cefr_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')
  ),
  CONSTRAINT dictionary_words_unique_lemma_pos UNIQUE (normalized_lemma, part_of_speech)
);

CREATE INDEX dictionary_words_normalized_idx
  ON public.dictionary_words (normalized_lemma);

CREATE INDEX dictionary_words_pos_normalized_idx
  ON public.dictionary_words (part_of_speech, normalized_lemma);

CREATE TABLE public.dictionary_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id uuid NOT NULL REFERENCES public.dictionary_words(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  meaning text NOT NULL,
  language text NOT NULL DEFAULT 'de',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX dictionary_definitions_word_id_idx
  ON public.dictionary_definitions (word_id, sort_order);

CREATE TABLE public.dictionary_examples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id uuid NOT NULL REFERENCES public.dictionary_words(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  german text NOT NULL,
  english text,
  source text NOT NULL DEFAULT 'wiktionary',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX dictionary_examples_word_id_idx
  ON public.dictionary_examples (word_id, sort_order);

CREATE TABLE public.dictionary_verb_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id uuid NOT NULL REFERENCES public.dictionary_words(id) ON DELETE CASCADE,
  tense text NOT NULL,
  person text,
  grammatical_number text,
  form text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT dictionary_verb_forms_unique_form UNIQUE (
    word_id,
    tense,
    person,
    grammatical_number,
    form
  )
);

CREATE INDEX dictionary_verb_forms_word_id_idx
  ON public.dictionary_verb_forms (word_id, tense);

CREATE TRIGGER dictionary_words_updated_at
  BEFORE UPDATE ON public.dictionary_words
  FOR EACH ROW
  EXECUTE FUNCTION system.update_updated_at();

ALTER TABLE public.dictionary_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dictionary_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dictionary_examples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dictionary_verb_forms ENABLE ROW LEVEL SECURITY;

CREATE POLICY dictionary_words_public_read
  ON public.dictionary_words
  FOR SELECT
  USING (true);

CREATE POLICY dictionary_definitions_public_read
  ON public.dictionary_definitions
  FOR SELECT
  USING (true);

CREATE POLICY dictionary_examples_public_read
  ON public.dictionary_examples
  FOR SELECT
  USING (true);

CREATE POLICY dictionary_verb_forms_public_read
  ON public.dictionary_verb_forms
  FOR SELECT
  USING (true);

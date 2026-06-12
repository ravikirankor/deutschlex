ALTER TABLE public.dictionary_words
  ADD COLUMN past_participle text,
  ADD COLUMN simple_past text,
  ADD COLUMN auxiliary text,
  ADD COLUMN is_regular boolean,
  ADD COLUMN is_separable boolean DEFAULT false;

ALTER TABLE public.dictionary_words
  ADD CONSTRAINT dictionary_words_auxiliary_check CHECK (
    auxiliary IS NULL OR auxiliary IN ('haben', 'sein', 'haben_sein')
  );

ALTER TABLE public.dictionary_verb_forms
  ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

CREATE INDEX dictionary_verb_forms_word_tense_sort_idx
  ON public.dictionary_verb_forms (word_id, tense, sort_order);

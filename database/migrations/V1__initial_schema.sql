-- DeutschLex Database Schema
-- Migration: V1__initial_schema.sql

-- ──────────────────────────────────────────
-- WORDS (core table for all word types)
-- ──────────────────────────────────────────
CREATE TABLE words (
    id              BIGSERIAL PRIMARY KEY,
    lemma           VARCHAR(255) NOT NULL UNIQUE,
    normalized_word VARCHAR(255) NOT NULL,
    part_of_speech  VARCHAR(50)  NOT NULL,
    frequency_rank  INTEGER,
    cefr_level      VARCHAR(2),
    is_compound     BOOLEAN      DEFAULT FALSE,
    compound_parts  TEXT,
    ipa_pronunciation VARCHAR(255),
    audio_url       VARCHAR(500),
    created_at      TIMESTAMP    DEFAULT NOW(),
    updated_at      TIMESTAMP    DEFAULT NOW(),
    CONSTRAINT chk_pos CHECK (part_of_speech IN (
        'NOUN','VERB','ADJECTIVE','ADVERB','ARTICLE',
        'PRONOUN','PREPOSITION','CONJUNCTION','INTERJECTION','NUMERAL'
    )),
    CONSTRAINT chk_cefr CHECK (cefr_level IN ('A1','A2','B1','B2','C1','C2') OR cefr_level IS NULL)
);

CREATE INDEX idx_words_normalized   ON words (normalized_word);
CREATE INDEX idx_words_pos          ON words (part_of_speech);
CREATE INDEX idx_words_cefr         ON words (cefr_level);
CREATE INDEX idx_words_frequency    ON words (frequency_rank);

-- ──────────────────────────────────────────
-- NOUNS
-- ──────────────────────────────────────────
CREATE TABLE nouns (
    id               BIGSERIAL PRIMARY KEY,
    word_id          BIGINT       NOT NULL UNIQUE REFERENCES words(id) ON DELETE CASCADE,
    gender           VARCHAR(20)  NOT NULL,
    article          VARCHAR(3)   NOT NULL,
    plural_form      VARCHAR(255),
    genitive_singular VARCHAR(255),
    dative_plural    VARCHAR(255),
    plural_rule      VARCHAR(50),
    CONSTRAINT chk_gender  CHECK (gender  IN ('MASCULINE','FEMININE','NEUTER')),
    CONSTRAINT chk_article CHECK (article IN ('DER','DIE','DAS'))
);

-- ──────────────────────────────────────────
-- NOUN CASES (full declension table rows)
-- ──────────────────────────────────────────
CREATE TABLE noun_cases (
    id           BIGSERIAL PRIMARY KEY,
    word_id      BIGINT      NOT NULL REFERENCES words(id) ON DELETE CASCADE,
    number       VARCHAR(10) NOT NULL,
    gram_case    VARCHAR(20) NOT NULL,
    article_form VARCHAR(20),
    noun_form    VARCHAR(255),
    CONSTRAINT chk_number CHECK (number   IN ('SINGULAR','PLURAL')),
    CONSTRAINT chk_case   CHECK (gram_case IN ('NOMINATIVE','ACCUSATIVE','DATIVE','GENITIVE'))
);

-- ──────────────────────────────────────────
-- VERBS
-- ──────────────────────────────────────────
CREATE TABLE verbs (
    id              BIGSERIAL PRIMARY KEY,
    word_id         BIGINT      NOT NULL UNIQUE REFERENCES words(id) ON DELETE CASCADE,
    infinitive      VARCHAR(255) NOT NULL,
    past_participle VARCHAR(255),
    simple_past     VARCHAR(255),
    auxiliary       VARCHAR(20)  NOT NULL DEFAULT 'HABEN',
    regularity      VARCHAR(10)  NOT NULL DEFAULT 'REGULAR',
    is_separable    BOOLEAN      DEFAULT FALSE,
    separable_prefix VARCHAR(20),
    stem_vowel_change VARCHAR(100),
    CONSTRAINT chk_auxiliary   CHECK (auxiliary   IN ('HABEN','SEIN','HABEN_SEIN')),
    CONSTRAINT chk_regularity  CHECK (regularity  IN ('REGULAR','IRREGULAR','MIXED'))
);

-- ──────────────────────────────────────────
-- VERB FORMS (conjugation table rows)
-- ──────────────────────────────────────────
CREATE TABLE verb_forms (
    id      BIGSERIAL PRIMARY KEY,
    word_id BIGINT      NOT NULL REFERENCES words(id) ON DELETE CASCADE,
    tense   VARCHAR(30) NOT NULL,
    person  VARCHAR(20) NOT NULL,
    number  VARCHAR(10) NOT NULL,
    form    VARCHAR(255),
    CONSTRAINT chk_tense  CHECK (tense IN (
        'PRESENT','SIMPLE_PAST','PERFECT','FUTURE',
        'KONJUNKTIV_I','KONJUNKTIV_II','IMPERATIVE'
    )),
    CONSTRAINT chk_person CHECK (person IN ('FIRST','SECOND','THIRD')),
    CONSTRAINT chk_vf_number CHECK (number IN ('SINGULAR','PLURAL'))
);

-- ──────────────────────────────────────────
-- ADJECTIVES
-- ──────────────────────────────────────────
CREATE TABLE adjectives (
    id          BIGSERIAL PRIMARY KEY,
    word_id     BIGINT      NOT NULL UNIQUE REFERENCES words(id) ON DELETE CASCADE,
    positive    VARCHAR(255) NOT NULL,
    comparative VARCHAR(255),
    superlative VARCHAR(255),
    is_irregular BOOLEAN DEFAULT FALSE
);

-- ──────────────────────────────────────────
-- DEFINITIONS
-- ──────────────────────────────────────────
CREATE TABLE definitions (
    id       BIGSERIAL PRIMARY KEY,
    word_id  BIGINT      NOT NULL REFERENCES words(id) ON DELETE CASCADE,
    meaning  TEXT        NOT NULL,
    language VARCHAR(5)  NOT NULL DEFAULT 'en',
    sort_order INTEGER   DEFAULT 0
);

-- ──────────────────────────────────────────
-- EXAMPLES
-- ──────────────────────────────────────────
CREATE TABLE examples (
    id          BIGSERIAL PRIMARY KEY,
    word_id     BIGINT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
    sentence    TEXT   NOT NULL,
    translation TEXT,
    source      VARCHAR(100)
);

-- ──────────────────────────────────────────
-- USERS
-- ──────────────────────────────────────────
CREATE TABLE users (
    id           BIGSERIAL PRIMARY KEY,
    email        VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(100),
    password_hash VARCHAR(255),
    provider     VARCHAR(20) DEFAULT 'EMAIL',
    created_at   TIMESTAMP DEFAULT NOW(),
    CONSTRAINT chk_provider CHECK (provider IN ('EMAIL','GOOGLE','APPLE'))
);

-- ──────────────────────────────────────────
-- FAVORITES
-- ──────────────────────────────────────────
CREATE TABLE favorites (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    word_id    BIGINT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (user_id, word_id)
);

-- ──────────────────────────────────────────
-- LEARNING LISTS
-- ──────────────────────────────────────────
CREATE TABLE learning_lists (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE learning_list_words (
    list_id    BIGINT NOT NULL REFERENCES learning_lists(id) ON DELETE CASCADE,
    word_id    BIGINT NOT NULL REFERENCES words(id)          ON DELETE CASCADE,
    added_at   TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (list_id, word_id)
);

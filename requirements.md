# DeutschLex Requirements

## Product Goal

DeutschLex is a German learning dictionary for web and Android users. It should let users search German words, inspect grammar details, save vocabulary into a personal learning space, review saved words with memory practice, and earn points through daily exams.

## Deployment Direction

- The frontend is a Next.js web app and should remain deployable through Netlify.
- Backend API routes should be deployable as Netlify Functions where possible.
- InsForge is the primary backend for authentication and database storage.
- The same backend should support both a website and a future Android app.
- Secrets and admin keys must stay server-side only.

## Dictionary Data

- The app should use InsForge as the shared dictionary cache/database.
- Dictionary data should be seeded from German Wiktionary.
- Dictionary grammar fields must prefer missing data over wrong data.
- The app must not invent noun articles or genders when the source does not explicitly provide them.
- German noun detail lookups should use the German Wiktionary section and canonical capitalization where possible.
- If a cached dictionary row lacks verified noun article/gender, the app should fetch a live verified detail before showing or saving article data.
- Current imported dictionary index target:
  - German verbs from Wiktionary category data.
  - German nouns from Wiktionary category data.
- Current database state after import:
  - About 14.5k verbs.
  - About 50k nouns.
- Search should prefer InsForge results.
- If a word is missing or incomplete, the app may call Wiktionary at runtime and cache useful results back into InsForge.
- Verb details should store generated conjugation data in InsForge so future users benefit from previous lookups.
- Dictionary detail data should grow over time as users search and open words.

## Search Requirements

- Users can search for any German word.
- Search should return matching lemmas, part of speech, article when available, CEFR when available, and a short description when available.
- Search ranking should prioritize exact matches and relevant part-of-speech results.
- Verb infinitives such as `laufen` and `rennen` should appear as verbs before less useful variants.
- Search should work without login.

## Word Detail Requirements

- Word pages should show:
  - Lemma.
  - Part of speech.
  - Article and gender for nouns when available.
  - Plural for nouns when available.
  - Verb conjugation tables for verbs when available.
  - Meanings and examples when available.
- Logged-in users should be able to save a word from the word detail page.
- Saved words should be tied to the user account.

## Authentication Requirements

- Users should be able to create an account and log in.
- Authentication should use InsForge auth.
- Email/password login is required for the first version.
- The app should keep a user session available to the frontend.
- The frontend should use only the public InsForge anon key.
- Admin/service keys must not be exposed to browser code.

## Personalized Learning Space

- Logged-in users should have a personal learning dashboard.
- The dashboard should show:
  - Total points.
  - Saved word count.
  - Mastered word count.
  - Current practice streak.
  - Recently saved words.
- Saved words should track:
  - Lemma.
  - Part of speech.
  - Article when applicable.
  - Status: saved, learning, reviewing, mastered.
  - Confidence score.
  - Times seen.
  - Times correct.
  - Points earned from that word.
  - Next review time.
  - Last reviewed time.

## Memory Play Requirements

- Logged-in users should be able to open a memory play screen.
- Memory play should use the user’s saved words.
- The first version should support simple flip cards.
- Cards should help users recall article or part of speech.
- Later versions may add richer prompts such as plural, conjugation, translation, and example completion.

## Daily Exam Requirements

- Logged-in users should be able to take a daily exam.
- Exam questions should be generated from the user’s saved words.
- The first version should ask:
  - Noun article questions for saved nouns.
  - Part-of-speech questions for other words.
- Correct answers should award points.
- Practice sessions should be stored in InsForge.
- Individual practice answers should be stored in InsForge.
- User word confidence and status should update after answers.
- User streak and total points should update after practice.

## Database Requirements

InsForge should contain shared dictionary tables:

- `dictionary_words`
- `dictionary_definitions`
- `dictionary_examples`
- `dictionary_verb_forms`

InsForge should contain user-owned learning tables:

- `user_learning_stats`
- `user_words`
- `practice_sessions`
- `practice_answers`

All user-owned learning tables must use row-level security so users can only access their own data.

## Security Requirements

- Public dictionary data can be readable without login.
- User learning data must be private to each user.
- InsForge admin API keys must remain server-only.
- Browser code may use only `NEXT_PUBLIC_INSFORGE_URL` and `NEXT_PUBLIC_INSFORGE_ANON_KEY`.
- Netlify deployment must configure required environment variables.

## Runtime AI Requirements

- AI is not required for the current runtime dictionary/search flow.
- Current runtime behavior should rely on:
  - InsForge database reads/writes.
  - Wiktionary public API fallback.
  - Local JavaScript grammar/conjugation helpers.
- AI may be added later for:
  - Grammar explanations.
  - Personalized examples.
  - Adaptive quizzes.
  - Translations or explanations.

## Current Implemented Routes

- `/` home page.
- `/search` dictionary search.
- `/word/[lemma]` word detail.
- `/auth` login/signup.
- `/learn` personalized learning dashboard.
- `/memory` memory card practice.
- `/practice` daily exam.

## Current API Routes

- `/api/v1/search`
- `/api/v1/word/[lemma]`

## Future Enhancements

- Add Google OAuth.
- Add password reset and email verification UI.
- Add Android packaging with Capacitor.
- Add richer spaced repetition scheduling.
- Add translation and example-based questions.
- Add audio/pronunciation practice.
- Add admin/import jobs for deeper Wiktionary detail extraction.
- Add AI-generated grammar explanations after cost and provider choices are confirmed.

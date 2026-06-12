const { hasDatabaseConfig, query } = require('./lib/db');
const { json, options } = require('./lib/http');
const { buildWordDetail } = require('./lib/word-mapper');
const { findFallbackWord } = require('./lib/fallback-data');
const { cacheDictionaryDetail, getDictionaryWord } = require('./lib/insforge');
const { getWiktionaryWord } = require('./lib/wiktionary');

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return options(event);
  }

  if (event.httpMethod !== 'GET') {
    return json(event, 405, {
      title: 'Method Not Allowed',
      detail: 'Only GET is supported.',
    });
  }

  const wordParam = event.queryStringParameters?.word;
  const requestedType = event.queryStringParameters?.type?.toUpperCase();
  const normalizedWord = decodeURIComponent(wordParam || '').trim().toLowerCase();

  if (!normalizedWord) {
    return json(event, 400, {
      title: 'Bad Request',
      detail: 'Missing word parameter.',
    });
  }

  if (!hasDatabaseConfig()) {
    return fallbackOrLiveOrNotFound(event, normalizedWord, requestedType, wordParam);
  }

  try {
    const wordResult = await query(
      `SELECT id, lemma, normalized_word, part_of_speech, cefr_level,
              is_compound, compound_parts, ipa_pronunciation, audio_url
         FROM words
        WHERE normalized_word = $1 OR lower(lemma) = $1
        LIMIT 1`,
      [normalizedWord],
    );

    const word = wordResult.rows[0];
    if (!word || (requestedType && word.part_of_speech !== requestedType)) {
      return fallbackOrLiveOrNotFound(event, normalizedWord, requestedType, wordParam);
    }

    const [nounResult, verbResult, adjectiveResult, verbFormsResult, definitionsResult, examplesResult] =
      await Promise.all([
        query('SELECT *, $2::text AS lemma FROM nouns WHERE word_id = $1 LIMIT 1', [word.id, word.lemma]),
        query('SELECT * FROM verbs WHERE word_id = $1 LIMIT 1', [word.id]),
        query('SELECT * FROM adjectives WHERE word_id = $1 LIMIT 1', [word.id]),
        query(
          `SELECT tense, person, number, form
             FROM verb_forms
            WHERE word_id = $1
            ORDER BY tense, number, person`,
          [word.id],
        ),
        query(
          `SELECT meaning
             FROM definitions
            WHERE word_id = $1
            ORDER BY sort_order ASC, id ASC`,
          [word.id],
        ),
        query(
          `SELECT sentence, translation
             FROM examples
            WHERE word_id = $1
            ORDER BY id ASC`,
          [word.id],
        ),
      ]);

    return json(
      event,
      200,
      buildWordDetail({
        word,
        noun: nounResult.rows[0],
        verb: verbResult.rows[0],
        adjective: adjectiveResult.rows[0],
        verbForms: verbFormsResult.rows,
        definitions: definitionsResult.rows,
        examples: examplesResult.rows,
      }),
    );
  } catch (error) {
    console.error('Failed to load word detail', error);
    return fallbackOrLiveOrNotFound(event, normalizedWord, requestedType, wordParam);
  }
};

async function fallbackOrLiveOrNotFound(event, normalizedWord, requestedType, originalWord) {
  const fallbackWord = findFallbackWord(normalizedWord, requestedType);
  if (fallbackWord) {
    return json(event, 200, fallbackWord);
  }

  const dictionaryWord = await getDictionaryWord(normalizedWord, requestedType);
  if (dictionaryWord && !needsVerifiedNounDetail(dictionaryWord)) {
    return json(event, 200, dictionaryWord);
  }

  const liveWord = await getWiktionaryWord(originalWord);
  if (liveWord && (!requestedType || liveWord.partOfSpeech === requestedType)) {
    await cacheDictionaryDetail(liveWord);
    return json(event, 200, liveWord);
  }

  if (dictionaryWord) {
    return json(event, 200, dictionaryWord);
  }

  return json(event, 404, {
    title: 'Word Not Found',
    detail: `Word not found: ${originalWord}`,
    type: 'https://deutschlex.com/errors/word-not-found',
  });
}

function needsVerifiedNounDetail(word) {
  return word.partOfSpeech === 'NOUN' && !word.noun;
}

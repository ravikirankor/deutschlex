const { hasDatabaseConfig, query } = require('./lib/db');
const { json, options } = require('./lib/http');
const { searchFallbackWords } = require('./lib/fallback-data');
const { cacheDictionaryIndexResults, searchDictionaryWords } = require('./lib/insforge');
const { searchWiktionary, searchWiktionaryVerbs } = require('./lib/wiktionary');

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

  const q = event.queryStringParameters?.q?.trim().toLowerCase() || '';
  const limit = Math.min(Number(event.queryStringParameters?.limit || 10), 25);

  if (!q) {
    return json(event, 200, []);
  }

  if (!hasDatabaseConfig()) {
    return json(event, 200, await searchWithFallbacks(q, limit));
  }

  try {
    const result = await query(
      `SELECT w.lemma,
              w.part_of_speech,
              w.cefr_level,
              lower(n.article) AS article,
              d.meaning AS short_meaning
         FROM words w
         LEFT JOIN nouns n ON n.word_id = w.id
         LEFT JOIN LATERAL (
           SELECT meaning
             FROM definitions
            WHERE word_id = w.id
            ORDER BY sort_order ASC, id ASC
            LIMIT 1
         ) d ON true
        WHERE w.normalized_word LIKE $1
        ORDER BY w.frequency_rank ASC NULLS LAST, w.lemma ASC
        LIMIT $2`,
      [`${q}%`, limit],
    );

    return json(
      event,
      200,
      result.rows.map((row) => ({
        lemma: row.lemma,
        partOfSpeech: row.part_of_speech,
        cefrLevel: row.cefr_level,
        article: row.article || undefined,
        shortMeaning: row.short_meaning || undefined,
      })),
    );
  } catch (error) {
    console.error('Failed to search words', error);
    return json(event, 200, await searchWithFallbacks(q, limit));
  }
};

async function searchWithFallbacks(q, limit) {
  const [insForgeResults, verbResults, liveResults] = await Promise.all([
    searchDictionaryWords(q, limit),
    searchWiktionaryVerbs(q, limit),
    searchWiktionary(q, limit),
  ]);
  const localResults = searchFallbackWords(q, limit);
  const byLemma = new Map();

  for (const result of [...localResults, ...insForgeResults, ...verbResults, ...liveResults]) {
    const key = result.lemma.toLocaleLowerCase('de-DE');
    if (!byLemma.has(key)) {
      byLemma.set(key, result);
    }
  }

  const results = [...byLemma.values()]
    .sort((a, b) => scoreResult(b, q) - scoreResult(a, q))
    .slice(0, limit);

  await cacheDictionaryIndexResults(results);
  return results;
}

function scoreResult(result, q) {
  const lemma = result.lemma.toLocaleLowerCase('de-DE');
  const query = q.toLocaleLowerCase('de-DE');
  let score = 0;

  if (lemma === query) score += 100;
  if (lemma.startsWith(query)) score += 25;
  if (!/\s|-/.test(lemma)) score += 10;
  if (result.partOfSpeech === 'VERB' && query.endsWith('en')) score += 15;
  if (result.sourceRank === 'insforge') score += 30;
  if (result.sourceRank === 'verb-index') score += 20;
  if (result.cefrLevel) score += 5;

  return score;
}

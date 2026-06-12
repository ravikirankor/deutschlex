const API_URL = 'https://de.wiktionary.org/w/api.php';
const verbPrefixCache = new Map();
const { buildGeneratedVerbInfo } = require('./german-verb');

const POS_MAP = [
  ['Substantiv', 'NOUN'],
  ['Verb', 'VERB'],
  ['Adjektiv', 'ADJECTIVE'],
  ['Adverb', 'ADVERB'],
  ['Artikel', 'ARTICLE'],
  ['Pronomen', 'PRONOUN'],
  ['Präposition', 'PREPOSITION'],
  ['Konjunktion', 'CONJUNCTION'],
  ['Interjektion', 'INTERJECTION'],
  ['Numerale', 'NUMERAL'],
];

async function searchWiktionary(query, limit = 10) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    list: 'search',
    srsearch: query,
    srnamespace: '0',
    srlimit: String(limit),
  }).toString();

  const response = await fetch(url, {
    headers: { 'User-Agent': 'DeutschLex prototype (local development)' },
  });

  if (!response.ok) return [];

  const data = await response.json();
  return (data.query?.search || [])
    .filter((entry) => entry.title && !entry.title.includes(':'))
    .map((entry) => ({
      lemma: entry.title,
      partOfSpeech: inferPartOfSpeech(stripHtml(entry.snippet)),
      cefrLevel: null,
      shortMeaning: cleanSnippet(entry.snippet),
    }));
}

async function searchWiktionaryVerbs(query, limit = 10) {
  const normalizedQuery = query.toLocaleLowerCase('de-DE');
  const cacheKey = `${normalizedQuery}:${limit}`;
  if (verbPrefixCache.has(cacheKey)) {
    return verbPrefixCache.get(cacheKey);
  }

  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    list: 'categorymembers',
    cmtitle: 'Kategorie:Verb_(Deutsch)',
    cmnamespace: '0',
    cmlimit: String(limit),
    cmstartsortkeyprefix: normalizedQuery,
  }).toString();

  const response = await fetch(url, {
    headers: { 'User-Agent': 'DeutschLex prototype (local development)' },
  });

  if (!response.ok) return [];

  const data = await response.json();
  const results = (data.query?.categorymembers || [])
    .filter((entry) => entry.title && !entry.title.includes(':'))
    .map((entry) => ({
      lemma: entry.title,
      partOfSpeech: 'VERB',
      cefrLevel: null,
      shortMeaning: 'German verb from Wiktionary verb index',
      sourceRank: 'verb-index',
    }));

  verbPrefixCache.set(cacheKey, results);
  return results;
}

async function getWiktionaryWord(word) {
  const exact = await getWiktionaryPage(word);
  if (exact) return exact;

  const capitalized = capitalizeGermanNounCandidate(word);
  if (capitalized && capitalized !== word) {
    return getWiktionaryPage(capitalized);
  }

  return null;
}

async function getWiktionaryPage(word) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    prop: 'extracts',
    explaintext: '1',
    titles: word,
  }).toString();

  const response = await fetch(url, {
    headers: { 'User-Agent': 'DeutschLex prototype (local development)' },
  });

  if (!response.ok) return null;

  const data = await response.json();
  const page = Object.values(data.query?.pages || {})[0];
  if (!page || page.missing || !page.extract) return null;

  return parseExtract(page.title, page.extract);
}

function parseExtract(title, extract) {
  const germanSection = extract.split(/\n== .*?\(Deutsch\) ==\n/)[1];
  if (!germanSection) return null;

  const heading = germanSection.match(/===\s*([^=\n]+?)\s*===/)?.[1] || '';
  const partOfSpeech = inferPartOfSpeech(heading || germanSection);
  const gender = parseGender(heading);
  const article = genderToArticle(gender);
  const pluralForm = parsePlural(germanSection) || title;
  const meanings = parseNumberedBlock(germanSection, 'Bedeutungen').slice(0, 5);
  const examples = parseExamples(germanSection).slice(0, 3);
  const ipaPronunciation = germanSection.match(/IPA:\s*\[([^\]]+)\]/)?.[1] || null;

  const detail = {
    lemma: title,
    partOfSpeech,
    cefrLevel: null,
    ipaPronunciation,
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    meanings: meanings.length ? meanings : ['Wiktionary entry found.'],
    examples,
  };

  if (partOfSpeech === 'NOUN' && gender && article) {
    detail.noun = buildNounInfo(title, gender, article, pluralForm);
  }

  if (partOfSpeech === 'VERB') {
    detail.verb = buildGeneratedVerbInfo(title, parseVerbOverrides(germanSection));
  }

  if (partOfSpeech === 'ADJECTIVE') {
    detail.adjective = {
      positive: title,
      comparative: '',
      superlative: '',
    };
  }

  return detail;
}

function inferPartOfSpeech(text) {
  if (/\b(Verb|Verbs|veraltet: Verb|Präteritum|Partizip|Infinitiv|Imperativ|Konjunktiv)\b/i.test(text)) {
    return 'VERB';
  }
  if (/\b(Adjektiv|Adjektivs)\b/i.test(text)) return 'ADJECTIVE';
  if (/\b(Substantiv|Substantivs|Nominativ|Genitiv|Dativ|Akkusativ|Plural)\b/i.test(text)) {
    return 'NOUN';
  }

  for (const [needle, pos] of POS_MAP) {
    if (text.includes(needle)) return pos;
  }

  return 'NOUN';
}

function parseGender(heading) {
  if (/(^|,\s*)m(\s|$)/.test(heading)) return 'MASCULINE';
  if (/(^|,\s*)f(\s|$)/.test(heading)) return 'FEMININE';
  if (/(^|,\s*)n(\s|$)/.test(heading)) return 'NEUTER';
  return null;
}

function genderToArticle(gender) {
  return {
    MASCULINE: 'der',
    FEMININE: 'die',
    NEUTER: 'das',
  }[gender];
}

function parsePlural(text) {
  return text.match(/Plural:\s*([^\n,]+)/)?.[1]?.replace(/[·]/g, '').trim() || null;
}

function parseVerbOverrides(text) {
  const simplePast = text.match(/Präteritum:\s*([^\n,]+)/)?.[1]?.replace(/[·]/g, '').trim();
  const pastParticiple = text.match(/Partizip II:\s*([^\n,]+)/)?.[1]?.replace(/[·]/g, '').trim();

  return {
    ...(simplePast ? { simplePast: seedSimplePast(simplePast) } : {}),
    ...(pastParticiple ? { pastParticiple } : {}),
  };
}

function seedSimplePast(ichForm) {
  if (!ichForm) return undefined;
  if (ichForm.endsWith('te')) {
    const stem = ichForm.slice(0, -2);
    return [ichForm, `${stem}test`, ichForm, `${stem}ten`, `${stem}tet`, `${stem}ten`];
  }

  return [ichForm, '', ichForm, '', '', ''];
}

function parseNumberedBlock(text, label) {
  const block = text.split(`${label}:\n`)[1]?.split(/\n[A-ZÄÖÜ][^\n:]{1,80}:\n/)[0] || '';
  return block
    .split('\n')
    .map((line) => line.match(/^\[\d+[^\]]*\]\s*(.+)$/)?.[1])
    .filter(Boolean)
    .map(cleanText);
}

function parseExamples(text) {
  return parseNumberedBlock(text, 'Beispiele').map((sentence) => ({
    german: sentence.replace(/^„|“$/g, ''),
    english: '',
  }));
}

function buildNounInfo(lemma, gender, article, pluralForm) {
  const accusativeArticle = {
    MASCULINE: 'den',
    FEMININE: 'die',
    NEUTER: 'das',
  }[gender];

  const dativeArticle = {
    MASCULINE: 'dem',
    FEMININE: 'der',
    NEUTER: 'dem',
  }[gender];

  const genitiveArticle = {
    MASCULINE: 'des',
    FEMININE: 'der',
    NEUTER: 'des',
  }[gender];

  const genitiveSingular = gender === 'FEMININE' ? lemma : `${lemma}s`;
  const dativePlural = pluralForm.endsWith('n') || pluralForm.endsWith('s') ? pluralForm : `${pluralForm}n`;

  return {
    article,
    gender,
    pluralForm,
    caseTable: {
      nominative: { singular: `${article} ${lemma}`, plural: `die ${pluralForm}` },
      accusative: { singular: `${accusativeArticle} ${lemma}`, plural: `die ${pluralForm}` },
      dative: { singular: `${dativeArticle} ${lemma}`, plural: `den ${dativePlural}` },
      genitive: { singular: `${genitiveArticle} ${genitiveSingular}`, plural: `der ${pluralForm}` },
    },
  };
}

function cleanSnippet(value) {
  return cleanText(stripHtml(value)).slice(0, 180);
}

function stripHtml(value = '') {
  return value.replace(/<[^>]*>/g, '');
}

function capitalizeGermanNounCandidate(value = '') {
  const trimmed = decodeURIComponent(value).trim();
  if (!trimmed || trimmed[0] !== trimmed[0].toLocaleLowerCase('de-DE')) return null;
  return trimmed[0].toLocaleUpperCase('de-DE') + trimmed.slice(1);
}

function cleanText(value = '') {
  return value
    .replace(/\s+/g, ' ')
    .replace(/→\s*\w+/g, '')
    .trim();
}

module.exports = {
  getWiktionaryWord,
  searchWiktionary,
  searchWiktionaryVerbs,
};

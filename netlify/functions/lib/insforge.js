const fs = require('fs');
const path = require('path');
const { PERSONS, buildGeneratedVerbInfo } = require('./german-verb');

let adminClientPromise;

function getInsForgeConfig() {
  const baseUrl = process.env.INSFORGE_URL || process.env.INSFORGE_BASE_URL;
  const apiKey = process.env.INSFORGE_API_KEY;

  if (baseUrl && apiKey) {
    return { baseUrl, apiKey };
  }

  const projectPath = path.join(process.cwd(), '.insforge', 'project.json');
  if (!fs.existsSync(projectPath)) return null;

  const project = JSON.parse(fs.readFileSync(projectPath, 'utf8'));
  if (!project.oss_host || !project.api_key) return null;

  return {
    baseUrl: project.oss_host,
    apiKey: project.api_key,
  };
}

async function getAdminClient() {
  const config = getInsForgeConfig();
  if (!config) return null;

  if (!adminClientPromise) {
    adminClientPromise = import('@insforge/sdk').then(({ createAdminClient }) =>
      createAdminClient(config),
    );
  }

  return adminClientPromise;
}

async function searchDictionaryWords(query, limit) {
  const admin = await getAdminClient();
  if (!admin) return [];

  const { data, error } = await admin.database
    .from('dictionary_words')
    .select('lemma, part_of_speech, article, cefr_level')
    .ilike('normalized_lemma', `${query.toLocaleLowerCase('de-DE')}%`)
    .order('normalized_lemma', { ascending: true })
    .limit(limit);

  if (error) {
    console.error('InsForge dictionary search failed', error);
    return [];
  }

  return (data || []).map((row) => ({
    lemma: row.lemma,
    partOfSpeech: row.part_of_speech,
    article: row.article || undefined,
    cefrLevel: row.cefr_level || undefined,
    shortMeaning: row.part_of_speech === 'VERB' ? 'German verb from InsForge dictionary' : 'German noun from InsForge dictionary',
    sourceRank: 'insforge',
  }));
}

async function cacheDictionaryIndexResults(results) {
  const admin = await getAdminClient();
  if (!admin || !results.length) return;

  const candidates = results
    .filter((result) => result.lemma && result.partOfSpeech)
    .map((result) => ({
      lemma: result.lemma,
      normalized_lemma: result.lemma.toLocaleLowerCase('de-DE'),
      part_of_speech: result.partOfSpeech,
      article: result.article || null,
      cefr_level: result.cefrLevel || null,
      source: result.sourceRank === 'verb-index' ? 'wiktionary-verb-index' : 'wiktionary-search',
      source_url: `https://de.wiktionary.org/wiki/${encodeURIComponent(result.lemma)}`,
      last_imported_at: new Date().toISOString(),
    }));

  if (!candidates.length) return;

  const normalizedLemmas = [...new Set(candidates.map((row) => row.normalized_lemma))];
  const { data: existing, error: readError } = await admin.database
    .from('dictionary_words')
    .select('normalized_lemma, part_of_speech')
    .in('normalized_lemma', normalizedLemmas);

  if (readError) {
    console.error('InsForge dictionary cache read failed', readError);
    return;
  }

  const existingKeys = new Set(
    (existing || []).map((row) => `${row.normalized_lemma}:${row.part_of_speech}`),
  );
  const missing = candidates.filter(
    (row) => !existingKeys.has(`${row.normalized_lemma}:${row.part_of_speech}`),
  );

  if (!missing.length) return;

  const { error: insertError } = await admin.database.from('dictionary_words').insert(missing);
  if (insertError) {
    console.error('InsForge dictionary cache insert failed', insertError);
  }
}

async function getDictionaryWord(word, requestedType) {
  const admin = await getAdminClient();
  if (!admin) return null;

  let query = admin.database
    .from('dictionary_words')
    .select('id, lemma, normalized_lemma, part_of_speech, article, gender, plural_form, ipa_pronunciation, cefr_level, raw_extract, source_url, past_participle, simple_past, auxiliary, is_regular, is_separable')
    .eq('normalized_lemma', word.toLocaleLowerCase('de-DE'))
    .limit(1);

  if (requestedType) {
    query = query.eq('part_of_speech', requestedType);
  }

  const { data, error } = await query;
  if (error) {
    console.error('InsForge dictionary detail failed', error);
    return null;
  }

  const row = data?.[0];
  if (!row) return null;

  let [definitions, examples, verbForms] = await Promise.all([
    selectChildRows(admin, 'dictionary_definitions', row.id, 'sort_order, meaning', 'sort_order'),
    selectChildRows(admin, 'dictionary_examples', row.id, 'sort_order, german, english', 'sort_order'),
    selectChildRows(admin, 'dictionary_verb_forms', row.id, 'tense, person, grammatical_number, form, sort_order', 'sort_order'),
  ]);

  if (row.part_of_speech === 'VERB' && !verbForms.length) {
    const hydrated = await hydrateGeneratedVerb(admin, row);
    if (hydrated) {
      row.past_participle = hydrated.pastParticiple;
      row.simple_past = hydrated.simplePast;
      row.auxiliary = hydrated.auxiliary;
      row.is_regular = hydrated.isRegular;
      row.is_separable = hydrated.isSeparable;
      verbForms = hydrated.rows;
    }
  }

  return mapDictionaryWord(row, definitions, examples, verbForms);
}

async function cacheDictionaryDetail(detail) {
  const admin = await getAdminClient();
  if (!admin || !detail?.lemma || !detail.partOfSpeech) return;

  const normalizedLemma = detail.lemma.toLocaleLowerCase('de-DE');
  const update = {
    lemma: detail.lemma,
    normalized_lemma: normalizedLemma,
    part_of_speech: detail.partOfSpeech,
    cefr_level: detail.cefrLevel || null,
    ipa_pronunciation: detail.ipaPronunciation || null,
    source: 'wiktionary-detail',
    source_url: `https://de.wiktionary.org/wiki/${encodeURIComponent(detail.lemma)}`,
    last_imported_at: new Date().toISOString(),
  };

  if (detail.noun) {
    update.article = detail.noun.article;
    update.gender = detail.noun.gender;
    update.plural_form = detail.noun.pluralForm;
  }

  const { data: existing, error: readError } = await admin.database
    .from('dictionary_words')
    .select('id')
    .eq('normalized_lemma', normalizedLemma)
    .eq('part_of_speech', detail.partOfSpeech)
    .maybeSingle();

  if (readError) {
    console.error('InsForge dictionary detail cache read failed', readError);
    return;
  }

  let wordId = existing?.id;
  if (wordId) {
    const { error } = await admin.database
      .from('dictionary_words')
      .update(update)
      .eq('id', wordId);
    if (error) {
      console.error('InsForge dictionary detail cache update failed', error);
      return;
    }
  } else {
    const { data, error } = await admin.database
      .from('dictionary_words')
      .insert([update])
      .select('id')
      .single();
    if (error) {
      console.error('InsForge dictionary detail cache insert failed', error);
      return;
    }
    wordId = data.id;
  }

  await cacheChildText(admin, 'dictionary_definitions', wordId, 'meaning', detail.meanings || []);
  await cacheChildText(admin, 'dictionary_examples', wordId, 'german', (detail.examples || []).map((example) => example.german));
}

async function hydrateGeneratedVerb(admin, row) {
  const generated = buildGeneratedVerbInfo(row.lemma);
  const rows = verbInfoToRows(row.id, generated);

  const [{ error: updateError }, { error: insertError }] = await Promise.all([
    admin.database
      .from('dictionary_words')
      .update({
        past_participle: generated.pastParticiple,
        simple_past: generated.simplePast,
        auxiliary: generated.auxiliary,
        is_regular: generated.isRegular,
        is_separable: generated.isSeparable,
      })
      .eq('id', row.id),
    admin.database.from('dictionary_verb_forms').insert(rows),
  ]);

  if (updateError) {
    console.error('InsForge verb metadata hydrate failed', updateError);
  }

  if (insertError) {
    console.error('InsForge verb forms hydrate failed', insertError);
    return null;
  }

  return {
    ...generated,
    rows,
  };
}

function verbInfoToRows(wordId, verb) {
  const rows = [];
  const tenseMap = {
    present: 'PRESENT',
    simple_past: 'SIMPLE_PAST',
    perfect: 'PERFECT',
    future: 'FUTURE',
    konjunktiv_ii: 'KONJUNKTIV_II',
  };

  for (const [tableKey, tense] of Object.entries(tenseMap)) {
    const forms = verb.conjugationTable[tableKey] || {};
    PERSONS.forEach((person, index) => {
      const form = forms[person];
      if (!form) return;

      rows.push({
        word_id: wordId,
        tense,
        person,
        grammatical_number: index < 3 ? 'SINGULAR' : 'PLURAL',
        form,
        sort_order: Object.keys(tenseMap).indexOf(tableKey) * 10 + index,
      });
    });
  }

  return rows;
}

async function selectChildRows(admin, table, wordId, columns, orderColumn) {
  let query = admin.database
    .from(table)
    .select(columns)
    .eq('word_id', wordId);

  if (orderColumn) {
    query = query.order(orderColumn, { ascending: true });
  }

  const { data, error } = await query;

  if (error) {
    console.error(`InsForge ${table} read failed`, error);
    return [];
  }

  return data || [];
}

function mapDictionaryWord(row, definitions, examples, verbForms) {
  const detail = {
    lemma: row.lemma,
    partOfSpeech: row.part_of_speech,
    cefrLevel: row.cefr_level,
    ipaPronunciation: row.ipa_pronunciation,
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    meanings: definitions.map((definition) => definition.meaning),
    examples: examples.map((example) => ({
      german: example.german,
      english: example.english || '',
    })),
  };

  if (row.part_of_speech === 'NOUN') {
    const nounInfo = buildNounInfo(row);
    if (nounInfo) detail.noun = nounInfo;
  }

  if (row.part_of_speech === 'VERB') {
    detail.verb = buildVerbInfo(row, verbForms);
  }

  return detail;
}

function buildNounInfo(row) {
  const gender = row.gender || articleToGender(row.article);
  const article = row.article || genderToArticle(gender);
  if (!gender || !article) return null;

  const plural = row.plural_form || row.lemma;

  return {
    article,
    gender,
    pluralForm: plural,
    caseTable: {
      nominative: { singular: `${article} ${row.lemma}`, plural: `die ${plural}` },
      accusative: {
        singular: `${gender === 'MASCULINE' ? 'den' : article} ${row.lemma}`,
        plural: `die ${plural}`,
      },
      dative: {
        singular: `${gender === 'FEMININE' ? 'der' : 'dem'} ${row.lemma}`,
        plural: `den ${plural.endsWith('n') || plural.endsWith('s') ? plural : `${plural}n`}`,
      },
      genitive: {
        singular: `${gender === 'FEMININE' ? 'der' : 'des'} ${gender === 'FEMININE' ? row.lemma : `${row.lemma}s`}`,
        plural: `der ${plural}`,
      },
    },
  };
}

async function cacheChildText(admin, table, wordId, column, values) {
  const cleanValues = [...new Set(values.map((value) => value?.trim()).filter(Boolean))].slice(0, 5);
  if (!cleanValues.length) return;

  const { data: existing, error: readError } = await admin.database
    .from(table)
    .select(column)
    .eq('word_id', wordId);

  if (readError) {
    console.error(`InsForge ${table} cache read failed`, readError);
    return;
  }

  const existingValues = new Set((existing || []).map((row) => row[column]));
  const rows = cleanValues
    .filter((value) => !existingValues.has(value))
    .map((value, index) => ({
      word_id: wordId,
      sort_order: index,
      [column]: value,
    }));

  if (!rows.length) return;

  const { error } = await admin.database.from(table).insert(rows);
  if (error) {
    console.error(`InsForge ${table} cache insert failed`, error);
  }
}

function buildVerbInfo(row, forms) {
  if (!forms.length) {
    return buildGeneratedVerbInfo(row.lemma);
  }

  const table = {
    present: { ich: '', du: '', 'er/sie/es': '', wir: '', ihr: '', 'sie/Sie': '' },
    simple_past: {},
    perfect: {},
    future: {},
    konjunktiv_ii: {},
  };

  for (const form of forms) {
    const key = form.tense === 'SIMPLE_PAST' ? 'simple_past' : form.tense.toLowerCase();
    if (!table[key]) table[key] = {};
    table[key][form.person || form.grammatical_number || form.form] = form.form;
  }

  const generated = buildGeneratedVerbInfo(row.lemma);
  return {
    infinitive: row.lemma,
    pastParticiple: row.past_participle || generated.pastParticiple,
    simplePast: row.simple_past || generated.simplePast,
    auxiliary: row.auxiliary || generated.auxiliary,
    isSeparable: row.is_separable ?? generated.isSeparable,
    isRegular: row.is_regular ?? generated.isRegular,
    conjugationTable: mergeTables(generated.conjugationTable, table),
  };
}

function mergeTables(base, override) {
  return Object.fromEntries(
    Object.entries(base).map(([tense, forms]) => [
      tense,
      {
        ...forms,
        ...(override[tense] || {}),
      },
    ]),
  );
}

function articleToGender(article) {
  return {
    der: 'MASCULINE',
    die: 'FEMININE',
    das: 'NEUTER',
  }[article];
}

function genderToArticle(gender) {
  return {
    MASCULINE: 'der',
    FEMININE: 'die',
    NEUTER: 'das',
  }[gender];
}

module.exports = {
  cacheDictionaryIndexResults,
  cacheDictionaryDetail,
  getDictionaryWord,
  searchDictionaryWords,
};

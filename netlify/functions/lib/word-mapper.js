function splitCompoundParts(value) {
  if (!value) return null;

  return value
    .split(/[,+]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function lower(value) {
  return value ? value.toLowerCase() : value;
}

function buildNounInfo(noun) {
  if (!noun) return undefined;

  const article = lower(noun.article);
  const lemma = noun.lemma;
  const plural = noun.plural_form || lemma;
  const genitive = noun.genitive_singular || lemma;
  const dativePlural = noun.dative_plural || plural;

  const accusativeArticle = {
    MASCULINE: 'den',
    FEMININE: 'die',
    NEUTER: 'das',
  }[noun.gender];

  const dativeArticle = {
    MASCULINE: 'dem',
    FEMININE: 'der',
    NEUTER: 'dem',
  }[noun.gender];

  const genitiveArticle = {
    MASCULINE: 'des',
    FEMININE: 'der',
    NEUTER: 'des',
  }[noun.gender];

  return {
    article,
    gender: noun.gender,
    pluralForm: plural,
    caseTable: {
      nominative: {
        singular: `${article} ${lemma}`,
        plural: `die ${plural}`,
      },
      accusative: {
        singular: `${accusativeArticle} ${lemma}`,
        plural: `die ${plural}`,
      },
      dative: {
        singular: `${dativeArticle} ${lemma}`,
        plural: `den ${dativePlural}`,
      },
      genitive: {
        singular: `${genitiveArticle} ${genitive}`,
        plural: `der ${plural}`,
      },
    },
  };
}

function buildVerbInfo(verb, forms) {
  if (!verb) return undefined;

  const table = {
    present: {
      ich: '',
      du: '',
      'er/sie/es': '',
      wir: '',
      ihr: '',
      'sie/Sie': '',
    },
    simple_past: {},
    perfect: {},
    future: {},
    konjunktiv_ii: {},
  };

  for (const form of forms || []) {
    const tense = lower(form.tense);
    const tableKey = tense === 'simple_past' ? 'simple_past' : tense;
    if (!table[tableKey]) continue;

    const personKey = personLabel(form.person, form.number);
    table[tableKey][personKey] = form.form || '';
  }

  return {
    infinitive: verb.infinitive,
    pastParticiple: verb.past_participle,
    simplePast: verb.simple_past,
    auxiliary: lower(verb.auxiliary),
    isSeparable: Boolean(verb.is_separable),
    isRegular: verb.regularity === 'REGULAR',
    conjugationTable: table,
  };
}

function personLabel(person, number) {
  const singular = number === 'SINGULAR';

  if (person === 'FIRST') return singular ? 'ich' : 'wir';
  if (person === 'SECOND') return singular ? 'du' : 'ihr';
  return singular ? 'er/sie/es' : 'sie/Sie';
}

function buildAdjectiveInfo(adjective) {
  if (!adjective) return undefined;

  return {
    positive: adjective.positive,
    comparative: adjective.comparative,
    superlative: adjective.superlative,
  };
}

function buildWordDetail({ word, noun, verb, adjective, verbForms, definitions, examples }) {
  return {
    lemma: word.lemma,
    partOfSpeech: word.part_of_speech,
    cefrLevel: word.cefr_level,
    ipaPronunciation: word.ipa_pronunciation,
    audioUrl: word.audio_url,
    isCompound: Boolean(word.is_compound),
    compoundParts: splitCompoundParts(word.compound_parts),
    noun: buildNounInfo(noun),
    verb: buildVerbInfo(verb, verbForms),
    adjective: buildAdjectiveInfo(adjective),
    meanings: (definitions || []).map((definition) => definition.meaning),
    examples: (examples || []).map((example) => ({
      german: example.sentence,
      english: example.translation,
    })),
  };
}

module.exports = {
  buildWordDetail,
};

const words = [
  {
    lemma: 'Haus',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'haʊ̯s',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'das',
      gender: 'NEUTER',
      pluralForm: 'Häuser',
      caseTable: {
        nominative: { singular: 'das Haus', plural: 'die Häuser' },
        accusative: { singular: 'das Haus', plural: 'die Häuser' },
        dative: { singular: 'dem Haus', plural: 'den Häusern' },
        genitive: { singular: 'des Hauses', plural: 'der Häuser' },
      },
    },
    meanings: ['house', 'home', 'building'],
    examples: [
      {
        german: 'Das Haus ist groß.',
        english: 'The house is big.',
      },
    ],
  },
  {
    lemma: 'Mutter',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈmʊtɐ',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'die',
      gender: 'FEMININE',
      pluralForm: 'Mütter',
      caseTable: {
        nominative: { singular: 'die Mutter', plural: 'die Mütter' },
        accusative: { singular: 'die Mutter', plural: 'die Mütter' },
        dative: { singular: 'der Mutter', plural: 'den Müttern' },
        genitive: { singular: 'der Mutter', plural: 'der Mütter' },
      },
    },
    meanings: ['mother'],
    examples: [
      {
        german: 'Meine Mutter kommt aus Berlin.',
        english: 'My mother comes from Berlin.',
      },
    ],
  },
  {
    lemma: 'Vater',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈfaːtɐ',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'der',
      gender: 'MASCULINE',
      pluralForm: 'Väter',
      caseTable: {
        nominative: { singular: 'der Vater', plural: 'die Väter' },
        accusative: { singular: 'den Vater', plural: 'die Väter' },
        dative: { singular: 'dem Vater', plural: 'den Vätern' },
        genitive: { singular: 'des Vaters', plural: 'der Väter' },
      },
    },
    meanings: ['father'],
    examples: [
      {
        german: 'Mein Vater liest ein Buch.',
        english: 'My father is reading a book.',
      },
    ],
  },
  {
    lemma: 'Tante',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈtantə',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'die',
      gender: 'FEMININE',
      pluralForm: 'Tanten',
      caseTable: {
        nominative: { singular: 'die Tante', plural: 'die Tanten' },
        accusative: { singular: 'die Tante', plural: 'die Tanten' },
        dative: { singular: 'der Tante', plural: 'den Tanten' },
        genitive: { singular: 'der Tante', plural: 'der Tanten' },
      },
    },
    meanings: ['aunt'],
    examples: [
      {
        german: 'Meine Tante wohnt in Hamburg.',
        english: 'My aunt lives in Hamburg.',
      },
    ],
  },
  {
    lemma: 'Onkel',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈɔŋkl̩',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'der',
      gender: 'MASCULINE',
      pluralForm: 'Onkel',
      caseTable: {
        nominative: { singular: 'der Onkel', plural: 'die Onkel' },
        accusative: { singular: 'den Onkel', plural: 'die Onkel' },
        dative: { singular: 'dem Onkel', plural: 'den Onkeln' },
        genitive: { singular: 'des Onkels', plural: 'der Onkel' },
      },
    },
    meanings: ['uncle'],
    examples: [
      {
        german: 'Mein Onkel ist Lehrer.',
        english: 'My uncle is a teacher.',
      },
    ],
  },
  {
    lemma: 'Schwester',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈʃvɛstɐ',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'die',
      gender: 'FEMININE',
      pluralForm: 'Schwestern',
      caseTable: {
        nominative: { singular: 'die Schwester', plural: 'die Schwestern' },
        accusative: { singular: 'die Schwester', plural: 'die Schwestern' },
        dative: { singular: 'der Schwester', plural: 'den Schwestern' },
        genitive: { singular: 'der Schwester', plural: 'der Schwestern' },
      },
    },
    meanings: ['sister'],
    examples: [
      {
        german: 'Meine Schwester studiert Deutsch.',
        english: 'My sister studies German.',
      },
    ],
  },
  {
    lemma: 'Bruder',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈbruːdɐ',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'der',
      gender: 'MASCULINE',
      pluralForm: 'Brüder',
      caseTable: {
        nominative: { singular: 'der Bruder', plural: 'die Brüder' },
        accusative: { singular: 'den Bruder', plural: 'die Brüder' },
        dative: { singular: 'dem Bruder', plural: 'den Brüdern' },
        genitive: { singular: 'des Bruders', plural: 'der Brüder' },
      },
    },
    meanings: ['brother'],
    examples: [
      {
        german: 'Mein Bruder spielt Fußball.',
        english: 'My brother plays football.',
      },
    ],
  },
  {
    lemma: 'Kind',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'kɪnt',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'das',
      gender: 'NEUTER',
      pluralForm: 'Kinder',
      caseTable: {
        nominative: { singular: 'das Kind', plural: 'die Kinder' },
        accusative: { singular: 'das Kind', plural: 'die Kinder' },
        dative: { singular: 'dem Kind', plural: 'den Kindern' },
        genitive: { singular: 'des Kindes', plural: 'der Kinder' },
      },
    },
    meanings: ['child'],
    examples: [
      {
        german: 'Das Kind lacht.',
        english: 'The child is laughing.',
      },
    ],
  },
  {
    lemma: 'Katze',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈkatsə',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'die',
      gender: 'FEMININE',
      pluralForm: 'Katzen',
      caseTable: {
        nominative: { singular: 'die Katze', plural: 'die Katzen' },
        accusative: { singular: 'die Katze', plural: 'die Katzen' },
        dative: { singular: 'der Katze', plural: 'den Katzen' },
        genitive: { singular: 'der Katze', plural: 'der Katzen' },
      },
    },
    meanings: ['cat'],
    examples: [
      {
        german: 'Die Katze schläft auf dem Sofa.',
        english: 'The cat is sleeping on the sofa.',
      },
    ],
  },
  {
    lemma: 'Sonne',
    partOfSpeech: 'NOUN',
    cefrLevel: 'A2',
    ipaPronunciation: 'ˈzɔnə',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    noun: {
      article: 'die',
      gender: 'FEMININE',
      pluralForm: 'Sonnen',
      caseTable: {
        nominative: { singular: 'die Sonne', plural: 'die Sonnen' },
        accusative: { singular: 'die Sonne', plural: 'die Sonnen' },
        dative: { singular: 'der Sonne', plural: 'den Sonnen' },
        genitive: { singular: 'der Sonne', plural: 'der Sonnen' },
      },
    },
    meanings: ['sun'],
    examples: [
      {
        german: 'Die Sonne scheint.',
        english: 'The sun is shining.',
      },
    ],
  },
  {
    lemma: 'spielen',
    partOfSpeech: 'VERB',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈʃpiːlən',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    verb: {
      infinitive: 'spielen',
      pastParticiple: 'gespielt',
      simplePast: 'spielte',
      auxiliary: 'haben',
      isSeparable: false,
      isRegular: true,
      conjugationTable: {
        present: {
          ich: 'spiele',
          du: 'spielst',
          'er/sie/es': 'spielt',
          wir: 'spielen',
          ihr: 'spielt',
          'sie/Sie': 'spielen',
        },
        simple_past: {
          ich: 'spielte',
          du: 'spieltest',
          'er/sie/es': 'spielte',
          wir: 'spielten',
          ihr: 'spieltet',
          'sie/Sie': 'spielten',
        },
        perfect: {},
        future: {},
        konjunktiv_ii: {},
      },
    },
    meanings: ['to play'],
    examples: [
      {
        german: 'Wir spielen heute Fußball.',
        english: 'We are playing football today.',
      },
    ],
  },
  {
    lemma: 'laufen',
    partOfSpeech: 'VERB',
    cefrLevel: 'A1',
    ipaPronunciation: 'ˈlaʊ̯fən',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    verb: {
      infinitive: 'laufen',
      pastParticiple: 'gelaufen',
      simplePast: 'lief',
      auxiliary: 'sein',
      isSeparable: false,
      isRegular: false,
      conjugationTable: {
        present: {
          ich: 'laufe',
          du: 'läufst',
          'er/sie/es': 'läuft',
          wir: 'laufen',
          ihr: 'lauft',
          'sie/Sie': 'laufen',
        },
        simple_past: {
          ich: 'lief',
          du: 'liefst',
          'er/sie/es': 'lief',
          wir: 'liefen',
          ihr: 'lieft',
          'sie/Sie': 'liefen',
        },
        perfect: {},
        future: {},
        konjunktiv_ii: {},
      },
    },
    meanings: ['to run', 'to walk'],
    examples: [
      {
        german: 'Ich laufe jeden Morgen.',
        english: 'I run every morning.',
      },
    ],
  },
  {
    lemma: 'schön',
    partOfSpeech: 'ADJECTIVE',
    cefrLevel: 'A1',
    ipaPronunciation: 'ʃøːn',
    audioUrl: null,
    isCompound: false,
    compoundParts: null,
    adjective: {
      positive: 'schön',
      comparative: 'schöner',
      superlative: 'am schönsten',
    },
    meanings: ['beautiful', 'nice'],
    examples: [
      {
        german: 'Das ist ein schönes Bild.',
        english: 'That is a beautiful picture.',
      },
    ],
  },
];

function normalize(value) {
  return value.toLocaleLowerCase('de-DE');
}

function findFallbackWord(word, requestedType) {
  const normalizedWord = normalize(word);
  return words.find((entry) => {
    const matchesWord = normalize(entry.lemma) === normalizedWord;
    const matchesType = !requestedType || entry.partOfSpeech === requestedType;
    return matchesWord && matchesType;
  });
}

function searchFallbackWords(query, limit) {
  const normalizedQuery = normalize(query);
  return words
    .filter((entry) => normalize(entry.lemma).startsWith(normalizedQuery))
    .slice(0, limit)
    .map((entry) => ({
      lemma: entry.lemma,
      partOfSpeech: entry.partOfSpeech,
      cefrLevel: entry.cefrLevel,
      article: entry.noun?.article,
      shortMeaning: entry.meanings[0],
    }));
}

module.exports = {
  findFallbackWord,
  searchFallbackWords,
};

const PERSONS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];

const IRREGULARS = {
  rennen: {
    present: ['renne', 'rennst', 'rennt', 'rennen', 'rennt', 'rennen'],
    simplePast: ['rannte', 'ranntest', 'rannte', 'rannten', 'ranntet', 'rannten'],
    pastParticiple: 'gerannt',
    auxiliary: 'sein',
  },
  laufen: {
    present: ['laufe', 'läufst', 'läuft', 'laufen', 'lauft', 'laufen'],
    simplePast: ['lief', 'liefst', 'lief', 'liefen', 'lieft', 'liefen'],
    pastParticiple: 'gelaufen',
    auxiliary: 'sein',
  },
  sein: {
    present: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'],
    simplePast: ['war', 'warst', 'war', 'waren', 'wart', 'waren'],
    pastParticiple: 'gewesen',
    auxiliary: 'sein',
  },
  haben: {
    present: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'],
    simplePast: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'],
    pastParticiple: 'gehabt',
    auxiliary: 'haben',
  },
  werden: {
    present: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'],
    simplePast: ['wurde', 'wurdest', 'wurde', 'wurden', 'wurdet', 'wurden'],
    pastParticiple: 'geworden',
    auxiliary: 'sein',
  },
};

function buildGeneratedVerbInfo(infinitive, overrides = {}) {
  const normalized = infinitive.toLocaleLowerCase('de-DE');
  const irregular = IRREGULARS[normalized];
  const present = overrides.present || irregular?.present || regularPresent(normalized);
  const simplePast = overrides.simplePast || irregular?.simplePast || regularSimplePast(normalized);
  const pastParticiple =
    overrides.pastParticiple || irregular?.pastParticiple || regularPastParticiple(normalized);
  const auxiliary = overrides.auxiliary || irregular?.auxiliary || 'haben';

  return {
    infinitive,
    pastParticiple,
    simplePast: simplePast[0] || '',
    auxiliary,
    isSeparable: false,
    isRegular: !irregular && !overrides.simplePast && !overrides.pastParticiple,
    conjugationTable: {
      present: toPersonMap(present),
      simple_past: toPersonMap(simplePast),
      perfect: toPersonMap(PERSONS.map((person) => `${perfectAuxiliary(auxiliary, person)} ${pastParticiple}`)),
      future: toPersonMap(futureForms(normalized)),
      konjunktiv_ii: {},
    },
  };
}

function regularPresent(infinitive) {
  const stem = verbStem(infinitive);
  const duEnding = stem.endsWith('s') || stem.endsWith('ß') || stem.endsWith('z') || stem.endsWith('x') ? 't' : 'st';
  const needsE = /[td]$/.test(stem);

  return [
    `${stem}e`,
    `${stem}${needsE ? 'e' : ''}${duEnding}`,
    `${stem}${needsE ? 'e' : ''}t`,
    infinitive,
    `${stem}${needsE ? 'e' : ''}t`,
    infinitive,
  ];
}

function regularSimplePast(infinitive) {
  const stem = verbStem(infinitive);
  const join = /[td]$/.test(stem) ? 'e' : '';

  return [
    `${stem}${join}te`,
    `${stem}${join}test`,
    `${stem}${join}te`,
    `${stem}${join}ten`,
    `${stem}${join}tet`,
    `${stem}${join}ten`,
  ];
}

function regularPastParticiple(infinitive) {
  if (infinitive.endsWith('ieren')) return infinitive.slice(0, -2) + 't';
  return `ge${verbStem(infinitive)}t`;
}

function futureForms(infinitive) {
  return ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'].map(
    (werden) => `${werden} ${infinitive}`,
  );
}

function perfectAuxiliary(auxiliary, person) {
  const haben = {
    ich: 'habe',
    du: 'hast',
    'er/sie/es': 'hat',
    wir: 'haben',
    ihr: 'habt',
    'sie/Sie': 'haben',
  };
  const sein = {
    ich: 'bin',
    du: 'bist',
    'er/sie/es': 'ist',
    wir: 'sind',
    ihr: 'seid',
    'sie/Sie': 'sind',
  };

  return auxiliary === 'sein' ? sein[person] : haben[person];
}

function verbStem(infinitive) {
  if (infinitive.endsWith('eln')) return infinitive.slice(0, -1);
  if (infinitive.endsWith('ern')) return infinitive.slice(0, -1);
  if (infinitive.endsWith('en')) return infinitive.slice(0, -2);
  if (infinitive.endsWith('n')) return infinitive.slice(0, -1);
  return infinitive;
}

function toPersonMap(forms) {
  return Object.fromEntries(PERSONS.map((person, index) => [person, forms[index] || '']));
}

module.exports = {
  buildGeneratedVerbInfo,
  PERSONS,
};

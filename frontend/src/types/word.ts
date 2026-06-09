export type PartOfSpeech =
  | 'NOUN' | 'VERB' | 'ADJECTIVE' | 'ADVERB' | 'ARTICLE'
  | 'PRONOUN' | 'PREPOSITION' | 'CONJUNCTION' | 'INTERJECTION' | 'NUMERAL';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type GrammaticalCase = 'nominative' | 'accusative' | 'dative' | 'genitive';
export type GrammaticalNumber = 'singular' | 'plural';

export interface NounInfo {
  article: 'der' | 'die' | 'das';
  gender: 'MASCULINE' | 'FEMININE' | 'NEUTER';
  pluralForm: string;
  caseTable: Record<GrammaticalCase, Record<GrammaticalNumber, string>>;
}

export interface VerbConjugationTable {
  present: Record<string, string>;
  simple_past: Record<string, string>;
  perfect: Record<string, string>;
  future: Record<string, string>;
  konjunktiv_ii: Record<string, string>;
}

export interface VerbInfo {
  infinitive: string;
  pastParticiple: string;
  simplePast: string;
  auxiliary: 'haben' | 'sein' | 'haben_sein';
  isSeparable: boolean;
  isRegular: boolean;
  conjugationTable: VerbConjugationTable;
}

export interface AdjectiveInfo {
  positive: string;
  comparative: string;
  superlative: string;
}

export interface ExampleSentence {
  german: string;
  english: string;
}

export interface WordDetail {
  lemma: string;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel | null;
  ipaPronunciation: string | null;
  audioUrl: string | null;
  isCompound: boolean;
  compoundParts: string[] | null;
  noun?: NounInfo;
  verb?: VerbInfo;
  adjective?: AdjectiveInfo;
  meanings: string[];
  examples: ExampleSentence[];
}

export interface SearchResult {
  lemma: string;
  partOfSpeech: PartOfSpeech;
  article?: string;
  cefrLevel?: CefrLevel;
  shortMeaning?: string;
}

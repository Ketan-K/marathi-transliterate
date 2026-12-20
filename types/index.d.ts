export type MarathiGender = 'पुल्लिंग' | 'स्त्रीलिंग' | 'नपुंसकलिंग' | 'उभयलिंग';
export type GenderKey = 'masculine' | 'feminine' | 'neuter' | 'common';
export type GenderPronoun = 'तो' | 'ती' | 'ते' | 'तो/ती';
export type GenderConfidence = 'dictionary' | 'pair' | 'rule' | 'default';

export interface GenderAnalysis {
  word: string;
  devanagari: string;
  gender: MarathiGender;
  genderKey: GenderKey;
  pronoun: GenderPronoun;
  label: string;
  confidence: GenderConfidence;
  isDual: boolean;
  oppositeGender: string | null;
  formatted: string;
}

export interface SuggestionOptions {
  maxSuggestions?: number;
  includeOriginal?: boolean;
}

export interface AttachDevanagariOptions {
  defaultEnabled?: boolean;
  showSuggestions?: boolean;
  enableShortcut?: boolean;
  maxSuggestions?: number;
  onToggle?: (enabled: boolean) => void;
  onTransliterate?: (payload: { original: string; transliterated: string }) => void;
}

export interface AttachDevanagariHandle {
  detach: () => void;
  setEnabled: (enabled: boolean) => void;
  isEnabled: () => boolean;
  toggle: () => boolean;
}

export interface SearchVariantOptions {
  maxSuggestions?: number;
}

export interface MatchOptions {
  prefix?: boolean;
  multiWord?: 'all' | 'any';
}

export interface SearchOptions extends MatchOptions {
  keys?: string[];
  limit?: number;
}

export const MARATHI_DICTIONARY: Record<string, string>;
export const MARATHI_GENDER_DICTIONARY: Record<string, MarathiGender>;
export const OPPOSITE_GENDER_PAIRS: Record<string, string>;

export const GENDERS: Readonly<{
  PULLINGA: 'पुल्लिंग';
  STREELINGA: 'स्त्रीलिंग';
  NAPUNSAKLINGA: 'नपुंसकलिंग';
  UBHAYLINGA: 'उभयलिंग';
}>;

export const GENDER_KEYS: Readonly<{
  MASCULINE: 'masculine';
  FEMININE: 'feminine';
  NEUTER: 'neuter';
  COMMON: 'common';
}>;

export const PRONOUNS: Readonly<Record<string, GenderPronoun>>;

export function transliterateWord(word: string): string;
export function transliterate(text: string): string;
export const toDevanagari: typeof transliterate;
export function getSuggestions(word: string, options?: SuggestionOptions): string[];
export function extendDictionary(customWords: Record<string, string>): void;
export function normalizeMarathi(str: string): string;
export function fetchOnlineMarathi(word: string, numOptions?: number): Promise<string[]>;

export function attachDevanagari(
  target: string | HTMLInputElement | HTMLTextAreaElement,
  options?: AttachDevanagariOptions
): AttachDevanagariHandle;

export function getGender(word: string): GenderAnalysis;
export function getPronoun(word: string): GenderPronoun;
export function formatWithPronoun(word: string): string;
export function getOppositeGender(word: string): string | null;
export function changeGender(word: string): string;
export function isMasculine(word: string): boolean;
export const isPullinga: typeof isMasculine;
export function isFeminine(word: string): boolean;
export const isStreelinga: typeof isFeminine;
export function isNeuter(word: string): boolean;
export const isNapunsaklinga: typeof isNeuter;
export function isDualGender(word: string): boolean;
export const isUbhaya: typeof isDualGender;
export function extendGenderDictionary(map: Record<string, MarathiGender>): void;

export function normalizePhonetics(text: string): string;
export function expandSearchVariants(query: string, options?: SearchVariantOptions): string[];
export function matchMarathi(target: string, query: string, options?: MatchOptions): boolean;
export function scoreMarathiMatch(target: string, query: string): number;
export function searchMarathi<T>(items: T[], query: string, options?: SearchOptions): T[];

declare const _default: {
  transliterate: typeof transliterate;
  transliterateWord: typeof transliterateWord;
  toDevanagari: typeof toDevanagari;
  getSuggestions: typeof getSuggestions;
  attachDevanagari: typeof attachDevanagari;
  extendDictionary: typeof extendDictionary;
  normalizeMarathi: typeof normalizeMarathi;
  MARATHI_DICTIONARY: typeof MARATHI_DICTIONARY;
  fetchOnlineMarathi: typeof fetchOnlineMarathi;
  GENDERS: typeof GENDERS;
  GENDER_KEYS: typeof GENDER_KEYS;
  PRONOUNS: typeof PRONOUNS;
  OPPOSITE_GENDER_PAIRS: typeof OPPOSITE_GENDER_PAIRS;
  MARATHI_GENDER_DICTIONARY: typeof MARATHI_GENDER_DICTIONARY;
  getGender: typeof getGender;
  getPronoun: typeof getPronoun;
  formatWithPronoun: typeof formatWithPronoun;
  getOppositeGender: typeof getOppositeGender;
  changeGender: typeof changeGender;
  isMasculine: typeof isMasculine;
  isPullinga: typeof isPullinga;
  isFeminine: typeof isFeminine;
  isStreelinga: typeof isStreelinga;
  isNeuter: typeof isNeuter;
  isNapunsaklinga: typeof isNapunsaklinga;
  isDualGender: typeof isDualGender;
  isUbhaya: typeof isUbhaya;
  extendGenderDictionary: typeof extendGenderDictionary;
  matchMarathi: typeof matchMarathi;
  scoreMarathiMatch: typeof scoreMarathiMatch;
  searchMarathi: typeof searchMarathi;
  expandSearchVariants: typeof expandSearchVariants;
  normalizePhonetics: typeof normalizePhonetics;
};

export default _default;

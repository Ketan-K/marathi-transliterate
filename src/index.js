/**
 * marathi-transliterate
 * Zero-dependency, offline-first Plain JavaScript phonetic transliteration library
 * for Marathi (Devanagari) script with live smart suggestions.
 */

import { MARATHI_DICTIONARY } from "./dictionary.js";
import { fetchOnlineMarathi } from "./cache.js";
import { attachDevanagari } from "./dom.js";
import {
  extendDictionary,
  normalizeMarathi,
  transliterateWord,
  transliterate,
  toDevanagari,
  getSuggestions
} from "./core.js";
import {
  GENDERS,
  GENDER_KEYS,
  PRONOUNS,
  OPPOSITE_GENDER_PAIRS,
  MARATHI_GENDER_DICTIONARY,
  getGender,
  getPronoun,
  formatWithPronoun,
  getOppositeGender,
  changeGender,
  isMasculine,
  isPullinga,
  isFeminine,
  isStreelinga,
  isNeuter,
  isNapunsaklinga,
  isDualGender,
  isUbhaya,
  extendGenderDictionary
} from "./gender.js";
import {
  matchMarathi,
  scoreMarathiMatch,
  searchMarathi,
  expandSearchVariants,
  normalizePhonetics
} from "./search.js";

export {
  MARATHI_DICTIONARY,
  fetchOnlineMarathi,
  attachDevanagari,
  extendDictionary,
  normalizeMarathi,
  transliterateWord,
  transliterate,
  toDevanagari,
  getSuggestions,
  GENDERS,
  GENDER_KEYS,
  PRONOUNS,
  OPPOSITE_GENDER_PAIRS,
  MARATHI_GENDER_DICTIONARY,
  getGender,
  getPronoun,
  formatWithPronoun,
  getOppositeGender,
  changeGender,
  isMasculine,
  isPullinga,
  isFeminine,
  isStreelinga,
  isNeuter,
  isNapunsaklinga,
  isDualGender,
  isUbhaya,
  extendGenderDictionary,
  matchMarathi,
  scoreMarathiMatch,
  searchMarathi,
  expandSearchVariants,
  normalizePhonetics
};

export default {
  transliterate,
  transliterateWord,
  toDevanagari,
  getSuggestions,
  attachDevanagari,
  extendDictionary,
  normalizeMarathi,
  MARATHI_DICTIONARY,
  fetchOnlineMarathi,
  GENDERS,
  GENDER_KEYS,
  PRONOUNS,
  OPPOSITE_GENDER_PAIRS,
  MARATHI_GENDER_DICTIONARY,
  getGender,
  getPronoun,
  formatWithPronoun,
  getOppositeGender,
  changeGender,
  isMasculine,
  isPullinga,
  isFeminine,
  isStreelinga,
  isNeuter,
  isNapunsaklinga,
  isDualGender,
  isUbhaya,
  extendGenderDictionary,
  matchMarathi,
  scoreMarathiMatch,
  searchMarathi,
  expandSearchVariants,
  normalizePhonetics
};

import test from "node:test";
import assert from "node:assert/strict";
import {
  GENDERS,
  GENDER_KEYS,
  PRONOUNS,
  OPPOSITE_GENDER_PAIRS,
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
  extendGenderDictionary
} from "../src/index.js";

test("Accurately identifies gender for Marathi grocery and kirana items", () => {
  // पुल्लिंग (तो)
  assert.equal(getGender("तांदूळ").gender, GENDERS.PULLINGA);
  assert.equal(getGender("कम्फर्ट").gender, GENDERS.PULLINGA);
  assert.equal(getGender("खान्देशी मसाला").gender, GENDERS.PULLINGA);
  assert.equal(getGender("फॅब्रिक कंडिशनर").gender, GENDERS.PULLINGA);
  assert.equal(getGender("फिनाईल").gender, GENDERS.PULLINGA);
  assert.equal(getGender("झुणका").gender, GENDERS.PULLINGA);
  assert.equal(getGender("तांबडा रस्सा").gender, GENDERS.PULLINGA);
  assert.equal(getGender("कोल्हापुरी मसाला").gender, GENDERS.PULLINGA);

  // नपुंसकलिंग (ते)
  assert.equal(getGender("लिक्विड").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("कम्फर्ट लिक्विड").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("फिनाईल लिक्विड").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("डिटर्जंट लिक्विड").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("थालीपीठ").gender, GENDERS.NAPUNSAKLINGA);

  // स्त्रीलिंग (ती)
  assert.equal(getGender("खान्देशी शेवभाजी").gender, GENDERS.STREELINGA);
  assert.equal(getGender("पाटवडी").gender, GENDERS.STREELINGA);
  assert.equal(getGender("भाजणी").gender, GENDERS.STREELINGA);
  assert.equal(getGender("शेंगदाणा चटणी").gender, GENDERS.STREELINGA);
  assert.equal(getGender("कांदा").gender, GENDERS.PULLINGA);
  assert.equal(getGender("बटाटा").gender, GENDERS.PULLINGA);
  assert.equal(getGender("गूळ").gender, GENDERS.PULLINGA);
  assert.equal(getGender("चहा").gender, GENDERS.PULLINGA);
  assert.equal(getGender("मसाला").gender, GENDERS.PULLINGA);
  assert.equal(getGender("लसूण").gender, GENDERS.PULLINGA);

  // स्त्रीलिंग (ती)
  assert.equal(getGender("साखर").gender, GENDERS.STREELINGA);
  assert.equal(getGender("हळद").gender, GENDERS.STREELINGA);
  assert.equal(getGender("डाळ").gender, GENDERS.STREELINGA);
  assert.equal(getGender("तूरडाळ").gender, GENDERS.STREELINGA);
  assert.equal(getGender("मिरची").gender, GENDERS.STREELINGA);
  assert.equal(getGender("कोथिंबीर").gender, GENDERS.STREELINGA);
  assert.equal(getGender("भाजी").gender, GENDERS.STREELINGA);
  assert.equal(getGender("बाटली").gender, GENDERS.STREELINGA);

  // नपुंसकलिंग (ते)
  assert.equal(getGender("तेल").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("तूप").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("मीठ").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("दूध").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("पाणी").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("ताक").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("केळे").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("सफरचंद").gender, GENDERS.NAPUNSAKLINGA);
});

test("Auto-transliterates Latin English phonetic input seamlessly", () => {
  assert.equal(getGender("sakhar").gender, GENDERS.STREELINGA);
  assert.equal(getGender("sakhar").pronoun, "ती");

  assert.equal(getGender("kanda").gender, GENDERS.PULLINGA);
  assert.equal(getGender("kanda").pronoun, "तो");

  assert.equal(getGender("tel").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("tel").pronoun, "ते");

  assert.equal(getGender("mulga").gender, GENDERS.PULLINGA);
  assert.equal(getGender("mulgi").gender, GENDERS.STREELINGA);
  assert.equal(getGender("pustak").gender, GENDERS.NAPUNSAKLINGA);
});

test("Resolves correct Marathi demonstrative pronouns (तो, ती, ते) and format strings", () => {
  assert.equal(getPronoun("कांदा"), "तो");
  assert.equal(getPronoun("साखर"), "ती");
  assert.equal(getPronoun("तेल"), "ते");

  assert.equal(formatWithPronoun("कांदा"), "तो कांदा");
  assert.equal(formatWithPronoun("साखर"), "ती साखर");
  assert.equal(formatWithPronoun("तेल"), "ते तेल");
  assert.equal(formatWithPronoun("पुस्तक"), "ते पुस्तक");
});

test("Provides accurate opposite gender pairs and inflection", () => {
  assert.equal(getOppositeGender("मुलगा"), "मुलगी");
  assert.equal(getOppositeGender("मुलगी"), "मुलगा");

  assert.equal(getOppositeGender("घोडा"), "घोडी");
  assert.equal(getOppositeGender("घोडी"), "घोडा");

  assert.equal(getOppositeGender("बैल"), "गाय");
  assert.equal(getOppositeGender("गाय"), "बैल");

  assert.equal(getOppositeGender("शिक्षक"), "शिक्षिका");
  assert.equal(getOppositeGender("शिक्षिका"), "शिक्षक");

  assert.equal(getOppositeGender("मालक"), "मालकीण");
  assert.equal(getOppositeGender("मालकीण"), "मालक");

  assert.equal(getOppositeGender("वाघ"), "वाघीण");
  assert.equal(getOppositeGender("सिंह"), "सिंहीण");

  assert.equal(getOppositeGender("राजा"), "राणी");
  assert.equal(getOppositeGender("राणी"), "राजा");

  assert.equal(changeGender("मुलगा"), "मुलगी");
  assert.equal(changeGender("घोडी"), "घोडा");
});

test("Recognizes dual/common gender words (उभयलिंग)", () => {
  assert.equal(isDualGender("बाग"), true);
  assert.equal(isDualGender("वेळ"), true);
  assert.equal(isMasculine("बाग"), true);
  assert.equal(isFeminine("बाग"), true);
});

test("Helper boolean predicates work reliably", () => {
  assert.equal(isMasculine("सूर्य"), true);
  assert.equal(isPullinga("डोंगर"), true);
  assert.equal(isFeminine("नदी"), true);
  assert.equal(isStreelinga("शाळा"), true);
  assert.equal(isNeuter("शहर"), true);
  assert.equal(isNapunsaklinga("गाव"), true);
});

test("Morphological rules correctly infer unlisted nouns", () => {
  // Feminine agentive suffix -ीण
  assert.equal(getGender("लोहारीण").gender, GENDERS.STREELINGA);
  // Feminine agentive suffix -िका
  assert.equal(getGender("संपादिका").gender, GENDERS.STREELINGA);
  // Neuter collective suffix -मंडळ, -त्व
  assert.equal(getGender("कार्यकारिणी मंडळ").gender, GENDERS.NAPUNSAKLINGA);
  assert.equal(getGender("मित्रत्व").gender, GENDERS.NAPUNSAKLINGA);
  // -ा vowel ending -> पुल्लिंग
  assert.equal(getGender("भोवरा").gender, GENDERS.PULLINGA);
});

test("Allows extending the gender dictionary at runtime", () => {
  extendGenderDictionary({
    "अनोखीवस्तू": GENDERS.STREELINGA
  });
  assert.equal(getGender("अनोखीवस्तू").gender, GENDERS.STREELINGA);
  assert.equal(getPronoun("अनोखीवस्तू"), "ती");
});

test("Opposite gender pairs are symmetric and multi-word Latin input transliterates cleanly", () => {
  assert.equal(getOppositeGender("व्यापारी"), "व्यापारीण");
  assert.equal(getOppositeGender("व्यापारीण"), "व्यापारी");
  assert.equal(getOppositeGender("वकील"), "वकीलीण");
  assert.equal(getOppositeGender("वकीलीण"), "वकील");

  const multi = getGender("toor dal");
  assert.equal(multi.devanagari, "तूर डाळ");
});

test("Every opposite gender pair has a valid inverse and empty inputs fail gracefully", () => {
  // Known many-to-one Marathi kinship mapping: आत्या -> मामा (while मामा <-> मामी)
  const allowedAsymmetric = new Set(["आत्या"]);
  for (const [word, opposite] of Object.entries(OPPOSITE_GENDER_PAIRS)) {
    assert.ok(
      Object.hasOwn(OPPOSITE_GENDER_PAIRS, opposite),
      `Missing inverse entry for "${word}" -> "${opposite}"`
    );
    if (!allowedAsymmetric.has(word)) {
      assert.equal(
        OPPOSITE_GENDER_PAIRS[opposite],
        word,
        `Expected symmetric pair for "${word}" <-> "${opposite}"`
      );
    }
  }
  assert.equal(getGender("").confidence, "default");
  assert.equal(getGender("").formatted, "");
  assert.equal(getGender("   ").confidence, "default");
  assert.equal(getGender("   ").formatted, "");
  assert.equal(getOppositeGender("साखर"), null);
  assert.equal(changeGender("साखर"), "साखर");
  assert.equal(changeGender("मुलगा"), "मुलगी");

  // Prototype keys must never throw TypeError
  for (const key of ["constructor", "__proto__", "toString", "valueOf"]) {
    const res = getGender(key);
    assert.equal(typeof res.gender, "string");
    assert.equal(typeof res.formatted, "string");
  }
});

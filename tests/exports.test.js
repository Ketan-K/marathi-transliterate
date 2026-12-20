import test from "node:test";
import assert from "node:assert/strict";

test("All package subpath exports load cleanly without circular/TDZ errors", async () => {
  const root = await import("marathi-transliterate");
  const gender = await import("marathi-transliterate/gender");
  const ling = await import("marathi-transliterate/ling");
  const search = await import("marathi-transliterate/search");
  const dom = await import("marathi-transliterate/dom");
  const dict = await import("marathi-transliterate/dictionary");

  assert.equal(typeof root.transliterate, "function");
  assert.equal(typeof root.transliterateWord, "function");
  assert.equal(typeof root.toDevanagari, "function");
  assert.equal(typeof root.default.transliterate, "function");

  assert.equal(typeof gender.getGender, "function");
  assert.equal(gender.getGender("sakhar").formatted, "ती साखर");
  assert.equal(ling.getPronoun("कांदा"), "तो");
  assert.equal(ling.GENDERS.PULLINGA, "पुल्लिंग");

  assert.equal(typeof search.searchMarathi, "function");
  assert.equal(search.matchMarathi("काजू", "kaju"), true);

  assert.equal(typeof dom.attachDevanagari, "function");
  assert.equal(typeof dict.MARATHI_DICTIONARY, "object");
  assert.ok(Object.keys(dict.MARATHI_DICTIONARY).length >= 2000);
});

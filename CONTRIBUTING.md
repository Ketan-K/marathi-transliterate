# Contributing to `marathi-transliterate`

Thank you for helping make everyday Marathi phonetic typing better!
Whether you are a native Marathi speaker who noticed one missing word or a JavaScript developer improving the phonetic engine, **every contribution is welcome**.

---

## Ways to Contribute (No JS Required!)

You do not need to be a JavaScript expert to contribute meaningfully:

1. **Report a missing or wrong word** — Open a [Word Request / Fix issue](https://github.com/Ketan-K/marathi-transliterate/issues/new?template=word-request.yml).
2. **Contribute regional dialect words** — Khandeshi (खानदेशी), Ahirani (अहिराणी), Varhadi (वऱ्हाडी), Kokani (कोकणी), Malvani (मालवणी), Marathwada (मराठवाडी), and everyday local vocabulary.
3. **Improve grammatical gender (लिंग व्यवस्था)** — Report incorrect pronouns (`तो` / `ती` / `ते`), missing dual-gender (`उभयलिंग`) nouns, or opposite-gender pairs via the [Gender Fix issue template](https://github.com/Ketan-K/marathi-transliterate/issues/new?template=gender-fix.yml).
4. **Fix bugs, improve docs, or add TypeScript types** — Check issues labeled [`good first issue`](https://github.com/Ketan-K/marathi-transliterate/labels/good%20first%20issue) or [`help wanted`](https://github.com/Ketan-K/marathi-transliterate/labels/help%20wanted).

---

## Add or Fix a Marathi Word in 3 Steps

### 1. Edit `src/dictionary.js`
Add your lowercase Romanized key mapped to the authentic Devanagari Marathi word (following मराठी शुद्धलेखन where applicable):

```js
'khandeshi': 'खान्देशी',
'thecha': 'ठेचा',
```

Before adding a key, check if it already exists:
```bash
npm run check:dict
```

> **Tip:** Avoid overwriting an existing key with a different meaning (for example, `and` could mean `आणि` or `अंडे`). Mention any ambiguity in your PR description!

### 2. Add a test in `tests/transliterate.test.js`
Add an assertion confirming the expected output:

```js
assert.strictEqual(transliterateWord('thecha'), 'ठेचा');
```

### 3. Run tests and build
```bash
npm test
npm run build
```

Then open a Pull Request!

---

## Local Development Setup

Prerequisites: **Node.js 18+** (uses the built-in `node --test` runner).

```bash
git clone https://github.com/Ketan-K/marathi-transliterate.git
cd marathi-transliterate
npm install
npm test
```

### Useful Scripts

| Command | Description |
| :--- | :--- |
| `npm test` | Runs all unit tests in `tests/*.test.js` |
| `npm run check:dict` | Reports duplicate and conflicting keys in `src/dictionary.js` |
| `npm run build` | Builds minified browser & ESM bundles in `dist/` via `esbuild` |

### Project Structure

```text
src/
  index.js       # Main API: transliterate, transliterateWord, getSuggestions, extendDictionary
  dictionary.js  # Curated phonetic -> Marathi dictionary
  phonetics.js   # Rule-based fallback transliteration engine
  gender.js      # Grammatical gender (लिंग व्यवस्था) & inflection engine
  search.js      # Phonetic search, scoring & normalization engine
  dom.js         # attachDevanagari() browser input handler & suggestion popup
  cache.js       # Memoization & optional online fallback helpers
tests/
  transliterate.test.js
  gender.test.js
  search.test.js
scripts/
  build.js       # esbuild bundler
  check-dict.js  # Duplicate/conflicting dictionary key checker
docs/
  index.html     # Zero-build interactive browser playground
```

---

## Code & Pull Request Guidelines

- **Zero runtime dependencies:** Do not add packages to `dependencies` in `package.json`. This library must stay offline-first and lightweight.
- **Keep PRs focused:** One logical change or vocabulary group per PR makes reviews fast.
- **Test coverage:** Add or update tests in `tests/` for every new word, dialect set, gender rule, or bug fix.
- **Wait on version bumps:** Do not edit `version` in `package.json` unless asked—maintainers handle releases.
- **Commit style:** Short conventional prefixes are appreciated (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).

### Commit Example

```text
feat: add Malvani seafood and coastal vocabulary
```

---

## Review Process

Maintainers aim to review PRs promptly. If a PR changes existing behavior (for example, changing a dictionary mapping or phonetic rule), please explain why the new output is preferred for everyday Marathi typing.

Thank you for contributing! 🙏

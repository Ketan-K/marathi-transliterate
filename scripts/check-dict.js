import fs from 'node:fs';
import path from 'node:path';

const dictPath = path.resolve('src/dictionary.js');
const strict = process.argv.includes('--strict');
const lines = fs.readFileSync(dictPath, 'utf8').split('\n');

const seen = new Map();
const exactDuplicates = [];
const conflictingDuplicates = [];

for (let i = 0; i < lines.length; i++) {
  const match = lines[i].match(/^\s*["']([^"']+)["']\s*:\s*["']([^"']*)["']/);
  if (!match) continue;

  const [, key, value] = match;
  const lineNumber = i + 1;

  if (seen.has(key)) {
    const prev = seen.get(key);
    const entry = { key, firstLine: prev.line, firstValue: prev.value, dupLine: lineNumber, dupValue: value };
    if (prev.value === value) {
      exactDuplicates.push(entry);
    } else {
      conflictingDuplicates.push(entry);
    }
  } else {
    seen.set(key, { line: lineNumber, value });
  }
}

console.log(`Dictionary check: ${seen.size} unique keys`);
console.log(`  Exact duplicates:       ${exactDuplicates.length}`);
console.log(`  Conflicting duplicates: ${conflictingDuplicates.length}`);

if (conflictingDuplicates.length > 0) {
  console.log('\nConflicting keys (later definition silently wins):');
  for (const d of conflictingDuplicates) {
    console.log(`  - "${d.key}": line ${d.firstLine} ("${d.firstValue}") vs line ${d.dupLine} ("${d.dupValue}")`);
  }
}

if (exactDuplicates.length > 0 && process.argv.includes('--verbose')) {
  console.log('\nExact duplicate keys:');
  for (const d of exactDuplicates) {
    console.log(`  - "${d.key}": line ${d.firstLine} and line ${d.dupLine} ("${d.firstValue}")`);
  }
} else if (exactDuplicates.length > 0) {
  console.log('\nTip: run `node scripts/check-dict.js --verbose` to list all exact duplicates.');
}

if (strict && (exactDuplicates.length > 0 || conflictingDuplicates.length > 0)) {
  process.exit(1);
}

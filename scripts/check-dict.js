import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.resolve('src');
const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();

let totalKeys = 0;
let totalExact = 0;
let totalConflicts = 0;
const findings = [];

for (const file of files) {
  const filePath = path.join(srcDir, file);
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');

  let objName = null;
  let depth = 0;
  let seen = new Map();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const startMatch = line.match(/export const (\w+)\s*=\s*\{/);

    if (startMatch) {
      objName = startMatch[1];
      seen = new Map();
      depth = 1;
      continue;
    }

    if (!objName) continue;

    if (depth === 1) {
      const entryMatch = line.match(/^\s*["']([^"']+)["']\s*:\s*([^,\n]+?)\s*,?\s*(?:\/\/.*)?$/);
      if (entryMatch) {
        const [, key, rawValue] = entryMatch;
        const normalizedValue = rawValue.replace(/^["']|["']$/g, '');
        const lineNumber = i + 1;

        if (seen.has(key)) {
          const prev = seen.get(key);
          const isConflict = prev.value !== normalizedValue;
          if (isConflict) totalConflicts++;
          else totalExact++;

          findings.push({
            file: `src/${file}`,
            objName,
            key,
            firstLine: prev.line,
            firstValue: prev.rawValue,
            dupLine: lineNumber,
            dupValue: rawValue,
            isConflict,
          });
        } else {
          seen.set(key, { line: lineNumber, value: normalizedValue, rawValue });
          totalKeys++;
        }
      }
    }

    for (const ch of line) {
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
    }

    if (depth <= 0) {
      objName = null;
    }
  }
}

console.log(`Duplicate key check: ${totalKeys} unique keys scanned across src/*.js`);
console.log(`  Exact duplicates:       ${totalExact}`);
console.log(`  Conflicting duplicates: ${totalConflicts}`);

if (findings.length > 0) {
  console.error('\nDuplicate keys found:');
  for (const d of findings) {
    const tag = d.isConflict ? 'CONFLICT' : 'DUPLICATE';
    console.error(
      `  [${tag}] ${d.file} (${d.objName}) "${d.key}": line ${d.firstLine} (${d.firstValue}) vs line ${d.dupLine} (${d.dupValue})`
    );
  }
  process.exit(1);
}

console.log('✓ No duplicate keys found.');

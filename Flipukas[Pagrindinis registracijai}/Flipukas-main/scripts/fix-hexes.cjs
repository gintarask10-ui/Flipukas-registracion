#!/usr/bin/env node
/* Pass 3: replace hardcoded dark background hexes with light equivalents,
 * and dim gold-on-light text with darker gold for contrast. */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'src');
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(tsx|ts)$/.test(entry.name)) files.push(p);
  }
})(ROOT);

// dark hex -> light hex (case-insensitive)
const hexMap = {
  '#0c0c10': '#faf8f3',
  '#0b0b0f': '#f6f3ea',
  '#0e0e13': '#f2eee3',
  '#101015': '#f0ece1',
  '#111116': '#efebe0',
  '#121218': '#f1ede2',
  '#131318': '#ffffff',
  '#13131a': '#fdfbf5',
  '#14141c': '#efebe0',
  '#15151c': '#ffffff',
  '#161618': '#efede6',
  '#181820': '#fdfbf5',
  '#181822': '#f7f4ea',
  '#1c1917': '#f5f1e6',
  '#27272a': '#e7e5e4',
  '#18181b': '#e7e5e4',
  '#f5e6b8': '#8a6d1c', // pale gold text -> dark gold text
};

let total = 0;
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  let changed = 0;
  for (const [from, to] of Object.entries(hexMap)) {
    const re = new RegExp(from.replace('#', '#') + '(?![0-9a-fA-F])', 'gi');
    src = src.replace(re, () => { changed++; return to; });
  }
  if (changed > 0) {
    fs.writeFileSync(file, src);
    total += changed;
    console.log(`${file}: ${changed}`);
  }
}
console.log('Total:', total);

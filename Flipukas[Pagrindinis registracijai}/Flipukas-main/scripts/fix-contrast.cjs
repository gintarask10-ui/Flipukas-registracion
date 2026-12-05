#!/usr/bin/env node
/* Pass 2: fix contrast issues left by the mechanical dark->light flip.
 * - text on gold buttons: text-stone-100/200/300 -> white
 * - hover:text-white on light backgrounds -> hover dark text
 */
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

let total = 0;
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  let changed = 0;
  const sub = (re, rep) => {
    src = src.replace(re, (...a) => {
      changed++;
      return typeof rep === 'function' ? rep(...a) : rep;
    });
  };

  // 1. Text on gold backgrounds: use dark brown for readability on gold.
  // gold bg with text-stone-100/200/300 or text-white or text-black -> text-[#3d2f08]
  sub(/(bg-\[?#[a-f0-9]+\]?\s+|from-amber-\d+[^"']*?)text-(stone-100|stone-200|stone-300|white|black)\b/g, (m, pre, t) => `${pre}text-[#3d2f08]`);
  // when text- comes right after bg-[#d4af37] variants within same string handled above.

  // 2. hover:text-white on light bg -> hover:text-neutral-900
  sub(/hover:text-white\b/g, 'hover:text-neutral-900');
  // group-hover:text-white
  sub(/group-hover:text-white\b/g, 'group-hover:text-neutral-900');

  // 3. text-white that directly follows a light bg utility in same class string (bg-white text-white etc.)
  src.split('\n').forEach(() => {}); // noop placeholder

  if (changed > 0) {
    fs.writeFileSync(file, src);
    total += changed;
    console.log(`${file}: ${changed}`);
  }
}
console.log('Total:', total);

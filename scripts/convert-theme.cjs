#!/usr/bin/env node
/* Convert dark luxury theme to light theme across src */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'src');

const tailwindShade = (n) => {
  const v = parseInt(n, 10);
  if (Number.isNaN(v)) return 0;
  return Math.round((11 - Math.round(v / 100)) * 0.1 * 100) / 10; // map 100..950
};

// Simple mapping tables: dark shade -> light shade for the same hue.
// For neutral/stone/zinc: dark backgrounds/forests flip to light.
const shadeMap = {
  // neutral: dark -> light equivalents
  'neutral-950': 'neutral-100',
  'neutral-900': 'neutral-200',
  'neutral-850': 'neutral-300',
  'neutral-800': 'neutral-300',
  'neutral-750': 'neutral-300',
  'neutral-700': 'neutral-400',
  'neutral-600': 'neutral-500',
  'neutral-500': 'neutral-400',
  'neutral-400': 'neutral-600',
  'neutral-300': 'neutral-800',
  'neutral-200': 'neutral-900',
  'neutral-100': 'neutral-700',
  'neutral-50': 'neutral-700',
  // stone
  'stone-950': 'stone-100',
  'stone-900': 'stone-200',
  'stone-800': 'stone-300',
  'stone-700': 'stone-400',
  'stone-600': 'stone-500',
  'stone-500': 'stone-600',
  'stone-400': 'stone-600',
  'stone-300': 'stone-800',
  'stone-200': 'stone-900',
  'stone-100': 'stone-700',
  // slate
  'slate-900': 'slate-200',
  'slate-800': 'slate-300',
  'slate-600': 'slate-500',
  'slate-400': 'slate-600',
  'slate-300': 'slate-800',
  'slate-200': 'slate-900',
  'slate-100': 'slate-700',
  'slate-50': 'slate-700',
  // zinc
  'zinc-950': 'zinc-200',
  'zinc-900': 'zinc-200',
  'zinc-800': 'zinc-300',
};

// Utilities whose values are flips (bg/border/text etc. all mapped via shadeMap)
const utilPrefixes = ['bg', 'text', 'border', 'from', 'to', 'via', 'ring', 'divide', 'placeholder', 'accent', 'fill', 'stroke', 'shadow', 'outline', 'caret', 'decoration'];

const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(tsx|ts)$/.test(entry.name)) files.push(p);
  }
})(ROOT);

// Build a big regex that matches any util-hue-shade with optional variant prefixes (hover:, focus:, md:, etc.)
const variantRe = '(?:[a-z-]+:)*/**';
const shadeKeys = Object.keys(shadeMap);
const hueRe = '(?:neutral|stone|slate|zinc)';
const classRe = new RegExp(`((?:[a-z-]+:)*[-a-z]+(?:-[a-z]+)*)-(${hueRe})-(${shadeKeys.flatMap(k => k.split('-')[1]).sort((a,b)=>b-a).join('|')})\\b`, 'g');

// Simpler: match `\b(?:[a-z-]+:)*[-a-z]+-(neutral|stone|slate|zinc)-(50|100|...|950)\b`
const shades = ['950','900','850','800','750','700','600','500','400','300','200','100','50'];
const re = new RegExp(`((?:[a-z-]+:)*[-a-z]+)-(${hueRe})-(${shades.join('|')})\\b`, 'g');

let totalChanges = 0;
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  let changed = 0;
  src = src.replace(re, (m, util, hue, shade) => {
    const key = `${hue}-${shade}`;
    const mapped = shadeMap[key];
    if (!mapped) return m;
    const newShade = mapped.split('-')[1];
    // Skip if the util is not a color util we want to map (avoid odd ones)
    const baseUtil = util.split(':').pop();
    if (!utilPrefixes.includes(baseUtil)) return m;
    changed++;
    return `${util}-${hue}-${newShade}`;
  });

  // black/white swaps in color utilities
  src = src.replace(/((?:[a-z-]+:)*[-a-z]+)-(black|white)\b/g, (m, util, val) => {
    const baseUtil = util.split(':').pop();
    if (!utilPrefixes.includes(baseUtil)) return m;
    changed++;
    return `${util}-${val === 'black' ? 'white' : 'black'}`;
  });

  if (changed > 0) {
    fs.writeFileSync(file, src);
    totalChanges += changed;
    console.log(`${file}: ${changed} changes`);
  }
}
console.log(`Total: ${totalChanges}`);

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '_site');
const problems = [];
const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.name.endsWith('.html')) htmlFiles.push(absolute);
  }
}
if (!fs.existsSync(path.join(root, 'index.html'))) throw new Error('Missing built homepage');
walk(root);
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(root, file);
  if (/spencer@|caltech\.edu|bryngelson-research\.com|UA-167467135-1/.test(html)) problems.push(`${relative}: inherited profile content`);
  if (/\{%|\{\{/.test(html)) problems.push(`${relative}: unrendered template markup`);
  for (const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
    const target = match[1];
    if (!target.startsWith('/') || target.startsWith('//')) continue;
    const pathname = decodeURIComponent(target.split(/[?#]/)[0]);
    const local = path.join(root, pathname);
    if (!fs.existsSync(local)) problems.push(`${relative}: missing local target ${pathname}`);
  }
}
for (const route of ['about/index.html', 'research/index.html', 'publications/index.html', 'talks/index.html', 'contact/index.html']) {
  if (!fs.existsSync(path.join(root, route))) problems.push(`Missing page: ${route}`);
}
for (const route of ['software/index.html', 'team/index.html', 'openings/index.html', 'teaching/index.html', 'CNAME']) {
  if (fs.existsSync(path.join(root, route))) problems.push(`Inherited output should be excluded: ${route}`);
}
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!home.includes('Minza Haider')) problems.push('Homepage missing owner name');
if (!home.includes('overleaf.com/project/6b0f5c73d013cd855cb37364/share#')) problems.push('Homepage missing live résumé link');
if (!home.includes('Résumé')) problems.push('Homepage missing Résumé label');
if (problems.length) throw new Error(problems.join('\n'));
console.log(`Checked ${htmlFiles.length} HTML pages, local links, owner identity, and live résumé navigation.`);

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
  if (!/<html\b[^>]*lang="en"/.test(html)) problems.push(`${relative}: missing document language`);
  for (const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
    const target = match[1];
    if (!target.startsWith('/') || target.startsWith('//')) continue;
    const pathname = decodeURIComponent(target.split(/[?#]/)[0]);
    const local = path.join(root, pathname);
    if (!fs.existsSync(local)) problems.push(`${relative}: missing local target ${pathname}`);
  }
}
for (const route of ['about/index.html', 'research/index.html', 'publications/index.html', 'talks/index.html', 'teaching/index.html', 'consulting/index.html', 'contact/index.html']) {
  if (!fs.existsSync(path.join(root, route))) problems.push(`Missing page: ${route}`);
}
for (const route of ['software/index.html', 'team/index.html', 'openings/index.html', 'CNAME']) {
  if (fs.existsSync(path.join(root, route))) problems.push(`Inherited output should be excluded: ${route}`);
}
if (fs.existsSync(path.join(root, 'academic-service/index.html'))) problems.push('Academic Service should remain unpublished');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const route of ['index.html', 'research/index.html', 'publications/index.html', 'teaching/index.html', 'consulting/index.html', 'contact/index.html']) {
  const html = fs.readFileSync(path.join(root, route), 'utf8');
  if ((html.match(/<main\b/g) || []).length !== 1 || !html.includes('id="main-content"')) problems.push(`${route}: missing unique main content landmark`);
  if (!html.includes('class="skip-link"')) problems.push(`${route}: missing skip navigation link`);
  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  for (const match of html.matchAll(/href=["']#([^"']+)["']/g)) {
    if (!ids.has(match[1])) problems.push(`${route}: missing section target #${match[1]}`);
  }
}
if (!home.includes('Minza Haider')) problems.push('Homepage missing owner name');
if (!home.includes('overleaf.com/project/6b0f5c73d013cd855cb37364/share#')) problems.push('Homepage missing live résumé link');
if (!home.includes('Résumé')) problems.push('Homepage missing Résumé label');
if ((home.match(/<img\b[^>]*class="media-slide-image"/g) || []).length !== 2) problems.push('Homepage media slideshow images were not rendered');
const publications = fs.readFileSync(path.join(root, 'publications/index.html'), 'utf8');
for (const heading of ['Paper publications', 'Other publications', 'Conferences and presentations', 'Technical reports', 'Innovation']) {
  if (!publications.includes(heading)) problems.push(`Publications missing section: ${heading}`);
}
const highlightCount = (publications.match(/class="[^"]*\bpublication-highlight\b[^"]*"/g) || []).length;
if (highlightCount !== 4) problems.push(`Expected four paper blocks, found ${highlightCount}`);
for (const title of ['Neglected atmospheric microplastic pollution', 'How climate change affects parasites', 'A review of medicinal plants', 'On-road emissions of CO']) {
  if (!publications.includes(title)) problems.push(`Missing coauthored publication: ${title}`);
}
const research = fs.readFileSync(path.join(root, 'research/index.html'), 'utf8');
for (const heading of ['How my research has evolved', 'Who I work with']) {
  if (!research.includes(heading)) problems.push(`Research missing visualization: ${heading}`);
}
for (const [id, expected] of [['network-data',21], ['stream-data',6]]) {
  const embedded = research.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)<\\/script>`));
  if (!embedded) { problems.push(`Missing graph data: ${id}`); continue; }
  try {
    const data = JSON.parse(embedded[1]);
    if (id === 'network-data' && (data.nodes.length !== expected || data.edges.length !== 72 || data.works.length !== 16)) problems.push('Research network counts changed');
    if (id === 'stream-data' && (data.totalPublications !== expected || data.raw.reduce((sum,row)=>sum+row.total,0) !== 6)) problems.push('Research publication stream counts changed');
  } catch (error) { problems.push(`Invalid graph JSON: ${id}: ${error.message}`); }
}
if ((research.match(/class="nw-node\b/g)||[]).length !== 21) problems.push('Research static network preview did not render');
if ((research.match(/class="layer stream-layer\b/g)||[]).length !== 4) problems.push('Research static stream preview did not render');
for (const asset of ['d3.v7.min.js','research-visuals.js','research-visuals.css']) {
  if (!research.includes(`/assets/research-visuals/${asset}`)) problems.push(`Research missing visualization asset: ${asset}`);
}
const figureCaptions = [...research.matchAll(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/g)];
if (figureCaptions.length !== 5) problems.push(`Expected five complete research figure captions, found ${figureCaptions.length}`);
for (const [index, caption] of figureCaptions.entries()) {
  if (/&lt;\/?(?:figure|figcaption|a|p)\b/.test(caption[1])) problems.push(`Research figure ${index + 1}: visible HTML in caption`);
  if (!caption[1].includes('Read paper') || !caption[1].includes('View full size')) problems.push(`Research figure ${index + 1}: missing paper or full-size link`);
}
const teaching = fs.readFileSync(path.join(root, 'teaching/index.html'), 'utf8');
for (const course of ['ENGM 530', 'MECE 371', 'MECE 420', 'MECE 390', 'NEN 100']) {
  if (!teaching.includes(course)) problems.push(`Missing teaching course: ${course}`);
}
if (problems.length) throw new Error(problems.join('\n'));
console.log(`Checked ${htmlFiles.length} HTML pages, local links, owner identity, and live résumé navigation.`);
const { checkHomeLayout } = await import('./check-home-layout.mjs');
await checkHomeLayout(root);

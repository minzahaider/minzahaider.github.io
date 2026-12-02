/* Interactive research graphs; independently implemented to match the approved draft. */
(()=>{'use strict';
const widget=document.querySelector('[data-research-visuals]');
if(!widget||!window.d3)return;
const d3=window.d3;
// network.mjs
/* Organic coauthor graph. Data is immutable; coordinates have no analytical scale. */
const TAU = Math.PI * 2;
const endpoint = value => typeof value === 'object' ? value.id : value;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function randomSource(seed) {
  let s = typeof seed === 'number' ? seed >>> 0 : [...String(seed)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => {
    s += 0x6D2B79F5;
    let v = s;
    v = Math.imul(v ^ v >>> 15, v | 1);
    v ^= v + Math.imul(v ^ v >>> 7, v | 61);
    return ((v ^ v >>> 14) >>> 0) / 4294967296;
  };
}

function textWidth(text, fontSize) {
  // Conservative Arial metrics; the stroke halo is included in rectangle padding.
  return [...text].reduce((s, c) => s + (/[ilIjtfr.,' ]/.test(c) ? 0.31 : /[MW@]/.test(c) ? 0.88 : /[A-Z]/.test(c) ? 0.65 : 0.55), 0) * fontSize;
}

function intersection(a, b) {
  return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
    Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
}

function circleHitsRect(node, rect, pad = 0) {
  const x = clamp(node.x, rect.left, rect.right);
  const y = clamp(node.y, rect.top, rect.bottom);
  return Math.hypot(x - node.x, y - node.y) < node.r + pad;
}

function placeLabels(nodes, width, height, compact) {
  const placed = [];
  const ordered = [...nodes].filter(n => n.showLabel).sort((a, b) => Number(b.center) - Number(a.center) || b.count - a.count || a.id.localeCompare(b.id));
  for (const node of ordered) {
    const fontSize = node.center ? (compact ? 12.5 : 13.5) : (compact ? 12 : 12.5);
    const tw = textWidth(node.displayLabel, fontSize);
    const th = fontSize + 4;
    let best;
    // The first two positions match the reference's beside-the-circle labels.
    const outward = node.x < width / 2 ? Math.PI : 0;
    const angles = [0, Math.PI, -Math.PI / 2, Math.PI / 2, -Math.PI / 4, Math.PI / 4, -3 * Math.PI / 4, 3 * Math.PI / 4];
    for (const gap of [5, 10, 17, 25]) {
      for (const [angleIndex, angle] of angles.entries()) {
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const anchor = dx > 0.3 ? 'start' : dx < -0.3 ? 'end' : 'middle';
        const x = node.x + dx * (node.r + gap);
        const y = node.y + dy * (node.r + gap + th / 2);
        const left = x - (anchor === 'end' ? tw : anchor === 'middle' ? tw / 2 : 0);
        const rect = {left: left - 2, right: left + tw + 2, top: y - th / 2, bottom: y + th / 2};
        const clipped = Math.max(0, 6 - rect.left) + Math.max(0, rect.right - width + 6) + Math.max(0, 6 - rect.top) + Math.max(0, rect.bottom - height + 6);
        let score = clipped * 10000 + gap * 0.5 + angleIndex * 0.08;
        for (const other of placed) score += intersection(rect, other) * 70;
        for (const other of nodes) if (other.id !== node.id && circleHitsRect(other, rect, 3)) score += 6000;
        if (angle === outward) score -= 0.02;
        if (!best || score < best.score) best = {x, y, anchor, rect, fontSize, score};
      }
    }
    Object.assign(node, {labelX: best.x, labelY: best.y, labelDx: best.x - node.x, labelDy: best.y - node.y, labelAnchor: best.anchor, fontSize, labelBounds: best.rect});
    placed.push(best.rect);
  }
}

/**
 * Deterministic force layout for browser and offline SVG rendering.
 * Returns copied nodes with x,y,r,showLabel,labelDx,labelDy, plus original-ID edges.
 * Default label policy mirrors Okan's center + largest collaborators; every node
 * remains focusable and keeps its complete accessible name, including on mobile.
 */
function layoutNetwork(data, width = 736, height = 560, seed = 17) {
  width = Math.max(280, Number(width) || 736);
  height = Math.max(320, Number(height) || 560);
  const compact = width < 480;
  const random = randomSource(seed);
  const cx = width / 2, cy = height / 2;
  const focalId = data.focalId || 'minza-haider';
  const nodes = data.nodes.map(n => ({...n, center: n.id === focalId,
    count: Math.max(0, Number(n.workCount ?? n.count ?? 0)), displayLabel: n.label || n.name || n.id,
    vx: 0, vy: 0}));
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const edges = data.edges.map(e => ({...e, source: endpoint(e.source), target: endpoint(e.target), weight: Math.max(1, Number(e.weight ?? e.count ?? 1))})).filter(e => byId[e.source] && byId[e.target]);
  const degree = Object.fromEntries(nodes.map(n => [n.id, 0]));
  edges.forEach(e => { degree[e.source]++; degree[e.target]++; });
  // Same square-root radius grammar as the reference. The focal circle is fixed.
  nodes.forEach((node, i) => {
    node.r = node.center ? 16 : 3.5 + 2.6 * Math.sqrt(node.count);
    node.radius = node.r;
    node.showLabel = node.center || node.count >= (compact ? 3 : 2);
    const angle = i * 2.399963229728653 + random() * 0.15;
    const radius = 72 + Math.sqrt(i + 1) * (compact ? 20 : 29);
    node.x = node.center ? cx : cx + Math.cos(angle) * radius;
    node.y = node.center ? cy : cy + Math.sin(angle) * radius;
  });
  const iterations = 1200;
  for (let tick = 0; tick < iterations; tick++) {
    const alpha = Math.max(0.018, Math.pow(1 - tick / iterations, 1.25));
    const forces = nodes.map(() => ({x: 0, y: 0}));
    const index = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
    // Pair repulsion plus soft collision; no rows, columns or semantic anchors.
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = b.x - a.x, dy = b.y - a.y;
      let d = Math.hypot(dx, dy);
      if (d < 0.1) { dx = random() - 0.5; dy = random() - 0.5; d = Math.hypot(dx, dy); }
      const charge = (a.center || b.center ? 1250 : 740) * (compact ? 0.75 : 1);
      const minimum = a.r + b.r + (compact ? 13 : 20);
      const repel = charge / Math.max(12, d) + Math.max(0, minimum - d) * 0.7;
      const fx = dx / d * repel, fy = dy / d * repel;
      forces[i].x -= fx; forces[i].y -= fy;
      forces[j].x += fx; forces[j].y += fy;
    }
    for (const edge of edges) {
      const a = byId[edge.source], b = byId[edge.target];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy));
      const centerEdge = a.center || b.center;
      const distance = centerEdge ? 85 + 145 / Math.sqrt(edge.weight + 1) : 57;
      const strength = centerEdge ? 0.10 : Math.min(0.20, 0.045 * edge.weight);
      const spring = (d - distance) * strength;
      const fx = dx / d * spring, fy = dy / d * spring;
      const ai = index[a.id], bi = index[b.id];
      // Bias a high-degree node less; this helps peripheral cliques settle as clusters.
      const bias = degree[a.id] / Math.max(1, degree[a.id] + degree[b.id]);
      forces[ai].x += fx * (1 - bias); forces[ai].y += fy * (1 - bias);
      forces[bi].x -= fx * bias; forces[bi].y -= fy * bias;
    }
    nodes.forEach((node, i) => {
      if (node.center) { node.x = cx; node.y = cy; node.vx = node.vy = 0; return; }
      forces[i].x += (cx - node.x) * (compact ? 0.16 : 0.045);
      forces[i].y += (cy - node.y) * 0.055;
      node.vx = (node.vx + forces[i].x * alpha * 0.12) * 0.74;
      node.vy = (node.vy + forces[i].y * alpha * 0.12) * 0.74;
      node.x += node.vx; node.y += node.vy;
    });
  }
  // Fit the settled cloud isotropically, retaining its organic cluster geometry.
  const extentX = Math.max(...nodes.map(n => Math.abs(n.x - cx) + n.r));
  const extentY = Math.max(...nodes.map(n => Math.abs(n.y - cy) + n.r));
  const fit = Math.min((width / 2 - (compact ? 22 : 80)) / extentX, (height / 2 - 44) / extentY, 1.22);
  for (const node of nodes) { node.x = cx + (node.x - cx) * fit; node.y = cy + (node.y - cy) * fit; }
  // Hard final circle collision prevents overlaps after an unusually narrow fit.
  for (let iteration = 0; iteration < 140; iteration++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(0.01, Math.hypot(dx, dy));
      const min = a.r + b.r + 8;
      if (d >= min) continue;
      const shift = (min - d) * 0.52, ux = dx / d, uy = dy / d;
      if (!a.center) { a.x -= ux * shift * (b.center ? 2 : 1); a.y -= uy * shift * (b.center ? 2 : 1); }
      if (!b.center) { b.x += ux * shift * (a.center ? 2 : 1); b.y += uy * shift * (a.center ? 2 : 1); }
      moved = true;
    }
    nodes.forEach(n => { n.x = clamp(n.x, n.r + 12, width - n.r - 12); n.y = clamp(n.y, n.r + 12, height - n.r - 12); });
    if (!moved) break;
  }
  placeLabels(nodes, width, height, compact);
  // Treat visible labels as collision obstacles for the smaller unlabeled marks.
  // This is a geometric adjustment, not a semantic grouping or row assignment.
  for (let iteration = 0; iteration < 36; iteration++) {
    let changed = false;
    for (const label of nodes.filter(n => n.showLabel)) for (const node of nodes.filter(n => !n.showLabel)) {
      const rect = label.labelBounds;
      const px = clamp(node.x, rect.left, rect.right), py = clamp(node.y, rect.top, rect.bottom);
      let dx = node.x - px, dy = node.y - py, distance = Math.hypot(dx, dy);
      if (distance >= node.r + 4) continue;
      if (distance < 0.01) {
        const choices = [{d: node.x - rect.left, x: -1, y: 0}, {d: rect.right - node.x, x: 1, y: 0}, {d: node.y - rect.top, x: 0, y: -1}, {d: rect.bottom - node.y, x: 0, y: 1}].sort((a, b) => a.d - b.d);
        dx = choices[0].x; dy = choices[0].y; distance = 1;
      }
      const push = node.r + 4 - distance;
      node.x += dx / distance * push; node.y += dy / distance * push;
      node.x = clamp(node.x, node.r + 12, width - node.r - 12);
      node.y = clamp(node.y, node.r + 12, height - node.r - 12);
      changed = true;
    }
    if (!changed) break;
  }
  placeLabels(nodes, width, height, compact);
  let nodeOverlapCount = 0, minNodeGap = Infinity, labelOverlapCount = 0, labelNodeOverlapCount = 0;
  const labelled = nodes.filter(n => n.showLabel);
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const gap = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) - nodes[i].r - nodes[j].r;
    minNodeGap = Math.min(minNodeGap, gap);
    if (gap < 0) nodeOverlapCount++;
  }
  for (let i = 0; i < labelled.length; i++) {
    for (let j = i + 1; j < labelled.length; j++) if (intersection(labelled[i].labelBounds, labelled[j].labelBounds) > 0.5) labelOverlapCount++;
    for (const node of nodes) if (node.id !== labelled[i].id && circleHitsRect(node, labelled[i].labelBounds, 1)) labelNodeOverlapCount++;
  }
  const labelClippedCount = labelled.filter(n => n.labelBounds.left < 0 || n.labelBounds.right > width || n.labelBounds.top < 0 || n.labelBounds.bottom > height).length;
  return {nodes, edges, links: edges, byId, width, height, compact,
    metrics: {seed, iterations, nodeCount: nodes.length, edgeCount: edges.length, labelCount: labelled.length,
      nodeOverlapCount, minNodeGap: Number(minNodeGap.toFixed(2)), labelOverlapCount, labelNodeOverlapCount, labelClippedCount}};
}

/** Complete SVG; listeners/drag/zoom can target data-node-id and .nw-links/.nw-nodes. */
function renderNetworkSvg(data, layout, selectedId = null, width = layout.width, height = layout.height, palette = {}) {
  const p = {bg: '#ffffff', ink: '#20362e', muted: '#78808d', collaborator: '#78808d', green: '#007c41', gold: '#c8a24e', edge: '#c5cbd0', ...palette};
  const nodes = layout.nodes.map(n => ({...n}));
  if (selectedId) {
    const selected = nodes.find(n => n.id === selectedId);
    if (selected && !selected.showLabel) {
      selected.showLabel = true;
      placeLabels(nodes, width, height, layout.compact);
    }
  }
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const edges = layout.edges || layout.links;
  const active = new Set(selectedId ? [selectedId] : nodes.map(n => n.id));
  if (selectedId) for (const e of edges) {
    if (endpoint(e.source) === selectedId) active.add(endpoint(e.target));
    if (endpoint(e.target) === selectedId) active.add(endpoint(e.source));
  }
  const lines = edges.map(e => {
    const a = byId[endpoint(e.source)], b = byId[endpoint(e.target)];
    const connected = !selectedId || a.id === selectedId || b.id === selectedId;
    const centerEdge = a.center || b.center;
    return `<line class="nw-link${centerEdge ? ' nw-link-center' : ''}${selectedId && connected ? ' is-active' : ''}" data-source="${escape(a.id)}" data-target="${escape(b.id)}" x1="${a.x.toFixed(2)}" y1="${a.y.toFixed(2)}" x2="${b.x.toFixed(2)}" y2="${b.y.toFixed(2)}" stroke="${selectedId && connected ? p.green : p.edge}" stroke-width="${(0.5 + Math.sqrt(e.weight) * 0.45).toFixed(2)}" stroke-opacity="${selectedId ? connected ? 0.8 : 0.09 : centerEdge ? 0.32 : 0.58}"/>`;
  }).join('');
  const marks = nodes.map(n => {
    const selected = n.id === selectedId;
    const opacity = active.has(n.id) ? 1 : 0.20;
    const fill = selected ? p.gold : n.center ? p.ink : p.collaborator;
    const name = n.name || n.label || n.id;
    const countLabel = `${n.count} ${n.center ? '' : 'joint '}work${n.count === 1 ? '' : 's'}`;
    const labelVisible = n.showLabel || selected;
    const label = n.showLabel ? n : {...n, labelDx: n.r + 5, labelDy: 0, labelAnchor: 'start', fontSize: 12.5};
    return `<g class="nw-node${n.center ? ' nw-center' : ' nw-collaborator'}${labelVisible ? ' has-label' : ''}${selected ? ' is-selected' : ''}${active.has(n.id) ? ' is-active' : ''}" data-node-id="${escape(n.id)}" tabindex="0" role="button" aria-label="${escape(name + ', ' + countLabel)}" aria-pressed="${selected}" transform="translate(${n.x.toFixed(2)},${n.y.toFixed(2)})" opacity="${opacity}"><title>${escape(name + ' · ' + countLabel)}</title><circle r="${n.r.toFixed(2)}" fill="${fill}" fill-opacity="${n.center || selected ? 1 : 0.8}" stroke="${n.center ? p.green : selected ? p.ink : p.bg}" stroke-width="${n.center ? 3 : selected ? 2.5 : 1.5}"/><text x="${label.labelDx.toFixed(2)}" y="${label.labelDy.toFixed(2)}" dominant-baseline="central" text-anchor="${label.labelAnchor}" font-family="Arial, Helvetica, sans-serif" font-size="${label.fontSize}" font-weight="${n.center ? 700 : 500}" fill="${p.ink}" stroke="${p.bg}" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke" pointer-events="none"${labelVisible ? '' : ' style="display:none"'}>${escape(n.displayLabel)}</text></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="nw-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-label="Coauthor network of Minza Haider: ${Math.max(0, nodes.length - 1)} collaborators. Circle size reflects listed joint work counts; lines connect coauthors. Select a person to see their works." role="group"><rect width="100%" height="100%" fill="${p.bg}"/><g class="nw-viewport"><g class="nw-links" fill="none">${lines}</g><g class="nw-nodes">${marks}</g></g></svg>`;
}

// stream.mjs

/**
 * Reference-matched flowing stream, for a draft preview only.
 * Geometry follows Okan Bulut's research-stream.js: three-year weighted average,
 * fixed 0.15 visual floor, D3 stackOffsetWiggle and D3 curveBasis.
 * IMPORTANT: ribbon width is a smoothed layout value, never the raw paper count.
 * The host must display method.note beside the chart and use raw for tooltips.
 */

function streamV2Escape(value) {
  return String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
}

function streamV2Luminance(color) {
  const match = /^#([0-9a-f]{6})$/i.exec(color || '');
  if (!match) return null;
  const rgb = match[1].match(/../g).map(part => parseInt(part,16)/255).map(value => value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);
  return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
}

function streamGeometry(data,width,height=340,selectedTheme='',palette={}) {
  width = Math.round(Number(width));
  height = Math.round(Number(height));
  if (!Number.isFinite(width) || width<280 || !Number.isFinite(height) || height<200) throw new RangeError('Use the actual preview width (at least 280px) and height (at least 200px).');
  if (!data || data.raw?.length!==11 || data.smoothed?.length!==11 || data.themes?.length!==4) throw new Error('Expected buildStreamData(network) data with four themes and every year from 2016 to 2026.');
  if (data.raw.reduce((sum,row) => sum+row.total,0)!==6) throw new Error('Raw publication total must remain six.');
  const color = {ink:'#182d24',muted:'#637368',rule:'#dce5de',field:'#ffffff',...palette};
  const dark = palette.mode==='dark' || palette.dark===true || (streamV2Luminance(color.field) ?? 1)<0.3;
  const margin = {top:10,right:8,bottom:30,left:8};
  const x = d3.scaleLinear().domain([data.firstYear,data.lastYear]).range([margin.left,width-margin.right]);
  const series = d3.stack().keys(data.themes.map(theme => theme.id)).offset(d3.stackOffsetWiggle).order(d3.stackOrderNone)(data.smoothed);
  const lower = d3.min(series,layer => d3.min(layer,point => point[0]));
  const upper = d3.max(series,layer => d3.max(layer,point => point[1]));
  const y = d3.scaleLinear().domain([lower,upper]).range([height-margin.bottom,margin.top]);
  const area = d3.area().curve(d3.curveBasis).x(point => x(point.data.year)).y0(point => y(point[0])).y1(point => y(point[1]));
  const active = data.themes.some(theme => theme.id===selectedTheme)?selectedTheme:'';
  const paths = series.map(layer => {
    const theme = data.themes.find(item => item.id===layer.key);
    const fill = palette.themeColors?.[theme.id] || palette.colors?.[theme.id] || (dark?theme.darkColor:theme.color);
    return {
      id:theme.id,key:theme.id,label:theme.label,shortLabel:theme.shortLabel,
      d:area(layer),fill,opacity:active&&active!==theme.id?0.25:1,
      rawCounts:data.raw.map(row => row[theme.id]),
      points:layer.map(point => ({year:point.data.year,lower:point[0],upper:point[1],x:x(point.data.year),y0:y(point[0]),y1:y(point[1])}))
    };
  });
  const font = 14, labels = [], bounds = [];
  const overlap = (a,b) => a.x<b.x+b.width+8 && a.x+a.width+8>b.x && a.y<b.y+b.height+5 && a.y+a.height+5>b.y;
  if (width>=620) {
    paths.forEach(path => {
      const labelWidth = path.shortLabel.length*font*0.57;
      const candidates = path.points.slice(1,-1).map(point => ({...point,thickness:point.y0-point.y1})).sort((a,b) => b.thickness-a.thickness);
      for (const point of candidates) {
        const label = {kind:'label',themeId:path.id,text:path.shortLabel,x:point.x-labelWidth/2,y:(point.y0+point.y1)/2-font/2,width:labelWidth,height:font+3};
        if (point.thickness<font+14 || label.x<margin.left+4 || label.x+label.width>width-margin.right-4 || label.y<margin.top || label.y+label.height>height-margin.bottom || labels.some(previous => overlap(label,previous))) continue;
        const luminance = streamV2Luminance(path.fill);
        const whiteContrast = luminance==null?0:1.05/(luminance+0.05);
        const darkContrast = luminance==null?1:(luminance+0.05)/(streamV2Luminance('#111111')+0.05);
        label.fill = whiteContrast>=darkContrast?'#ffffff':'#111111';
        label.opacity = active&&active!==path.id?0.4:1;
        labels.push(label);bounds.push(label);break;
      }
    });
  }
  let ticks = data.raw.filter(row => width>=620 || (row.year-data.firstYear)%3===0 || row.year===data.lastYear).map(row => row.year);
  if (width<620 && ticks.length>2 && x(ticks.at(-1))-x(ticks.at(-2))<font*4) ticks.splice(-2,1);
  const axis = ticks.map(year => {
    const estimate = String(year).length*font*0.57;
    const anchor = year===data.firstYear?'start':year===data.lastYear?'end':'middle';
    bounds.push({kind:'label',text:String(year),x:x(year)-(anchor==='middle'?estimate/2:anchor==='end'?estimate:0),y:height-22,width:estimate,height:font+2});
    return `<text x="${x(year)}" y="${height-8}" text-anchor="${anchor}" fill="${streamV2Escape(color.muted)}">${year}</text>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="stream-svg publication-theme-stream" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="publication-stream-v2-title publication-stream-v2-desc" font-family="Arial,Helvetica,sans-serif" font-size="${font}"><title id="publication-stream-v2-title">How my research has evolved: publication themes</title><desc id="publication-stream-v2-desc">Four flowing themes derived from six listed publications between 2016 and 2026. Ribbon widths use a three-year weighted average plus a fixed 0.15 visual minimum, with D3 wiggle stacking and basis curves. Ribbon widths are smoothed layout values, not raw publication counts or research periods. Exact annual counts, including zeros, remain in the details.</desc><g class="stream-layers">${paths.map(path => `<path class="layer stream-layer layer-${streamV2Escape(path.id)}" data-theme="${streamV2Escape(path.id)}" data-key="${streamV2Escape(path.id)}" data-raw-counts="${path.rawCounts.join(',')}" d="${path.d}" fill="${streamV2Escape(path.fill)}" opacity="${path.opacity}"><title>${streamV2Escape(path.label)}. Exact annual counts 2016–2026: ${path.rawCounts.join(', ')}. Ribbon width is a smoothed layout value.</title></path>`).join('')}${labels.map(label => `<text class="s-label" data-theme="${streamV2Escape(label.themeId)}" x="${label.x+label.width/2}" y="${label.y+font}" text-anchor="middle" font-weight="600" fill="${label.fill}" opacity="${label.opacity}" pointer-events="none">${streamV2Escape(label.text)}</text>`).join('')}</g><g class="stream-axis axis">${axis}</g></svg>`;
  return {svg,width,height,paths,labels,bounds,xDomain:[data.firstYear,data.lastYear],yDomain:[lower,upper],method:data.method};
}

function renderStreamSvg(data,width,height=340,selectedTheme='',palette={}) {
  return streamGeometry(data,width,height,selectedTheme,palette).svg;
}

// core.mjs
function filterNetwork(source, options={}) {
  const {from=2015,to=2025,min=1,publications=true,presentations=true}=options;
  const works=source.works.filter(w=>w.year>=Math.min(from,to)&&w.year<=Math.max(from,to)&&(w.kind==='publication'?publications:presentations));
  const nodes=source.nodes.map(n=>{
    const joint=works.filter(w=>w.authorIds.includes(n.id));
    return {...n,workIds:joint.map(w=>w.id),workCount:joint.length,publicationCount:joint.filter(w=>w.kind==='publication').length,presentationCount:joint.filter(w=>w.kind==='presentation').length};
  }).filter(n=>n.id===source.focalId||n.workCount>=min);
  const allowed=new Set(nodes.map(n=>n.id)), pairs=new Map();
  for(const work of works){
    const authors=work.authorIds.filter(id=>allowed.has(id));
    for(let i=0;i<authors.length;i++)for(let j=i+1;j<authors.length;j++){
      const [a,b]=[authors[i],authors[j]].sort(), key=a+'|'+b;
      if(!pairs.has(key))pairs.set(key,{source:a,target:b,weight:0});
      pairs.get(key).weight++;
    }
  }
  return {focalId:source.focalId,nodes,edges:[...pairs.values()],works};
}

function annualTheme(data,themeId,year){
  const row=data.raw.find(r=>r.year===Number(year));
  return {year:Number(year),count:row?.[themeId]??0,total:row?.total??0,works:data.publications.filter(w=>w.themeId===themeId&&w.year===Number(year))};
}

(()=>{
  const source=JSON.parse(widget.querySelector('#network-data').textContent);
  const stream=JSON.parse(widget.querySelector('#stream-data').textContent);
  const $=s=>widget.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const workItem=w=>`<li><a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title)}</a><span>${esc([w.kind==='publication'?'Publication':'Presentation',w.venue,w.date||w.year].filter(Boolean).join(' · '))}</span></li>`;
  let selectedTheme='', selectedYear=2025, layout, current=source, selectedPerson=null, zoomState=d3.zoomIdentity, graphZoom;
  function streamDetails(themeId,year){
    selectedYear=Number(year);$('#stream-year').value=selectedYear;$('#stream-year-value').textContent=selectedYear;
    const theme=stream.themes.find(t=>t.id===themeId), row=stream.raw.find(r=>r.year===selectedYear);
    const works=stream.publications.filter(w=>w.year===selectedYear&&(!theme||w.themeId===theme.id));
    $('#stream-detail').innerHTML=`<h3>${esc(theme?theme.label:'All publication themes')} · ${selectedYear}</h3><p>${theme?row[theme.id]:row.total} of ${row.total} listed publication${row.total===1?'':'s'} in this year.</p>${works.length?`<ul class="work-list">${works.map(workItem).join('')}</ul>`:'<p class="quiet">No listed publication for this selection.</p>'}`;
  }
  function emphasizeTheme(id){
    $('#stream-chart').querySelectorAll('path[data-theme]').forEach(p=>p.style.opacity=(id&&p.dataset.theme!==id) ? .22 : 1);
    $('#stream-chart').querySelectorAll('text[data-theme]').forEach(p=>p.style.opacity=(id&&p.dataset.theme!==id) ? .35 : 1);
    widget.querySelectorAll('.stream-legend button').forEach(b=>{b.classList.toggle('on',b.dataset.theme===id);b.setAttribute('aria-pressed',String(b.dataset.theme===id));});
  }
  function chooseTheme(id){selectedTheme=id;emphasizeTheme(id);streamDetails(id,selectedYear);}
  function renderStream(){
    const width=Math.max(280,Math.round($('#stream-chart').getBoundingClientRect().width));
    $('#stream-chart').innerHTML=renderStreamSvg(stream,width,width<500?280:340,selectedTheme);
    $('#stream-chart').querySelectorAll('path[data-theme]').forEach(p=>{
      p.addEventListener('pointermove',e=>{
        const svg=p.ownerSVGElement, box=svg.getBoundingClientRect();
        const fraction=Math.max(0,Math.min(1,(e.clientX-box.left-8)/(box.width-16)));
        const year=Math.round(stream.firstYear+fraction*(stream.lastYear-stream.firstYear));
        const theme=stream.themes.find(t=>t.id===p.dataset.theme), row=stream.raw.find(r=>r.year===year);
        const tip=$('#stream-tip');tip.innerHTML=`<b>${esc(theme.shortLabel)} · ${year}</b><span>${row[theme.id]} of ${row.total} listed publications</span>`;
        tip.hidden=false;tip.style.left=Math.min(Math.max(8,e.clientX-box.left+12),Math.max(8,box.width-240))+'px';tip.style.top=Math.max(8,e.clientY-box.top-62)+'px';
        emphasizeTheme(p.dataset.theme);
      });
      p.addEventListener('pointerleave',()=>{$('#stream-tip').hidden=true;emphasizeTheme(selectedTheme);});
      p.addEventListener('click',()=>chooseTheme(p.dataset.theme));
    });
    emphasizeTheme(selectedTheme);
  }
  widget.querySelectorAll('.stream-legend button').forEach(button=>{
    button.addEventListener('click',()=>chooseTheme(button.dataset.theme===selectedTheme?'':button.dataset.theme));
    button.addEventListener('pointerenter',()=>emphasizeTheme(button.dataset.theme));
    button.addEventListener('pointerleave',()=>emphasizeTheme(selectedTheme));
  });
  $('#stream-year').addEventListener('input',e=>streamDetails(selectedTheme,e.target.value));
  $('#stream-reset').addEventListener('click',()=>chooseTheme(''));

  const controls=()=>({from:+$('#from-year').value,to:+$('#to-year').value,min:+$('#min-works').value,publications:$('#include-publications').checked,presentations:$('#include-presentations').checked});
  function networkDetails(id){
    const node=current.nodes.find(n=>n.id===id), panel=$('#network-panel');
    if(!node){selectedPerson=null;panel.hidden=true;return;}
    panel.hidden=false;
    const works=current.works.filter(w=>w.authorIds.includes(id)).sort((a,b)=>b.year-a.year||a.id.localeCompare(b.id));
    panel.innerHTML=`<div class="panel-head"><h3>${esc(node.name||node.label)}</h3><button type="button" id="close-person" aria-label="Close person details">×</button></div><p>${node.workCount} ${id===source.focalId?'listed':'joint'} works · ${node.publicationCount} publications · ${node.presentationCount} presentations</p><ul class="work-list">${works.map(workItem).join('')}</ul>`;
    $('#close-person').addEventListener('click',()=>{const previous=selectedPerson;selectPerson(null);focusPerson(previous);});
  }
  function focusPerson(id){
    const target=id ? $(`#network-chart [data-node-id="${id}"]`) : null;
    (target||$('#person-select')).focus({preventScroll:true});
  }
  function selectPerson(id){
    const focusedId=document.activeElement?.dataset?.nodeId;
    selectedPerson=id;$('#person-select').value=id||'';drawNetwork();networkDetails(id);
    if(focusedId)focusPerson(focusedId);
  }
  function drawNetwork(){
    $('#network-chart').innerHTML=renderNetworkSvg(current,layout,selectedPerson,layout.width,layout.height);
    const svg=d3.select($('#network-chart svg')), viewport=svg.select('.nw-viewport');
    const zoom=d3.zoom().scaleExtent([.55,4]).filter(e=>!e.button&&(e.type!=='wheel'||e.ctrlKey||e.metaKey)).on('zoom',e=>{zoomState=e.transform;viewport.attr('transform',e.transform);});
    svg.call(zoom).call(zoom.transform,zoomState).on('dblclick.zoom',null);
    graphZoom={svg,zoom};
    svg.selectAll('.nw-node').each(function(){
      const group=this,node=layout.nodes.find(n=>n.id===group.dataset.nodeId);
      group.addEventListener('click',e=>{if(!e.defaultPrevented)selectPerson(node.id);});
      group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPerson(node.id);}if(e.key==='Escape')selectPerson(null);});
      group.addEventListener('pointerenter',()=>{if(!node.showLabel)group.querySelector('text').style.display='block';});
      group.addEventListener('pointerleave',()=>{if(!node.showLabel&&node.id!==selectedPerson)group.querySelector('text').style.display='none';});
      group.addEventListener('focus',()=>{if(!node.showLabel)group.querySelector('text').style.display='block';});
      group.addEventListener('blur',()=>{if(!node.showLabel&&node.id!==selectedPerson)group.querySelector('text').style.display='none';});
      d3.select(group).call(d3.drag().container(()=>viewport.node()).on('start',e=>e.sourceEvent.stopPropagation()).on('drag',e=>{
        node.x=Math.max(node.r,Math.min(layout.width-node.r,e.x));node.y=Math.max(node.r,Math.min(layout.height-node.r,e.y));
        group.setAttribute('transform',`translate(${node.x},${node.y})`);
        svg.selectAll('.nw-link').each(function(){const a=layout.byId[this.dataset.source],b=layout.byId[this.dataset.target];this.setAttribute('x1',a.x);this.setAttribute('y1',a.y);this.setAttribute('x2',b.x);this.setAttribute('y2',b.y);});
      }));
    });
  }
  function renderNetwork(reset=true){
    const c=controls();current=filterNetwork(source,c);
    const width=Math.max(280,Math.round($('#network-chart').getBoundingClientRect().width)),height=width<500?500:560;
    layout=layoutNetwork(current,width,height,17);
    if(reset)zoomState=d3.zoomIdentity;
    if(!current.nodes.some(n=>n.id===selectedPerson))selectedPerson=null;
    drawNetwork();networkDetails(selectedPerson);
    $('#years-value').textContent=Math.min(c.from,c.to)+'–'+Math.max(c.from,c.to);$('#min-value').textContent=c.min;
    $('#network-stats').textContent=`${Math.max(0,current.nodes.length-1)} collaborators · ${current.works.length} listed works · ${current.edges.length} coauthor links`;
    $('#person-select').innerHTML='<option value="">Choose a collaborator</option>'+current.nodes.filter(n=>n.id!==source.focalId).sort((a,b)=>(a.name||a.label).localeCompare(b.name||b.label)).map(n=>`<option value="${esc(n.id)}">${esc(n.name||n.label)}</option>`).join('');
    $('#person-select').value=selectedPerson||'';
  }
  ['from-year','to-year','min-works','include-publications','include-presentations'].forEach(id=>widget.querySelector('#'+id).addEventListener('input',()=>renderNetwork()));
  $('#person-select').addEventListener('change',e=>selectPerson(e.target.value||null));
  widget.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{const {svg,zoom}=graphZoom;if(b.dataset.zoom==='reset')svg.call(zoom.transform,d3.zoomIdentity);else svg.call(zoom.scaleBy,b.dataset.zoom==='in'?1.25:.8);}));
  $('#network-reset').addEventListener('click',()=>{$('#from-year').value=2015;$('#to-year').value=2025;$('#min-works').value=1;$('#include-publications').checked=true;$('#include-presentations').checked=true;selectedPerson=null;renderNetwork();});
  let oldWidth=0;
  const resize=new ResizeObserver(()=>{const width=Math.round($('#stream-chart').getBoundingClientRect().width);if(Math.abs(width-oldWidth)>2){oldWidth=width;renderStream();renderNetwork();}});
  renderStream();streamDetails('',2025);renderNetwork();resize.observe(widget);
})();

})();

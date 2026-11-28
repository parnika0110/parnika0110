/* Builds the SVG artwork for the profile README (../assets).
   Run from this folder: npm install && npm run build

   Text is converted to vector outlines (Space Grotesk, Inter, IBM Plex Mono — all SIL OFL), so the images
   look the same on every device without loading fonts. Brand icons come from Simple Icons (CC0).
   Every image carries its own background, so it reads well in GitHub's light and dark themes.
   Animations are CSS inside each SVG and switch off for viewers who prefer reduced motion.
   All facts are the ones published on https://parnika-sm.vercel.app/ — edit DATA below to update them. */
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const si = require('simple-icons');

const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(path.join(OUT, 'cards'), { recursive: true });

/* ------------------------------------------------------------------ data (all from the portfolio) */
const DATA = {
  projects: [
    { n: '01', slug: 'oppy', title: 'OPPY', eyebrow: 'AI opportunity discovery platform', tag: 'LIVE', glyph: 'OP', face: 'lilac',
      text: 'Helps students and early-career users discover, save and track internships, jobs, hackathons and more, with AI natural-language and voice search and “Recommended for you” matching.',
      stack: ['Next.js 15', 'React 19', 'TypeScript', 'MongoDB', 'AWS Lambda', 'Sarvam AI', 'OpenAI'], mark: 'BLR TECH WEEK 2026' },
    { n: '02', slug: 'mediassist', title: 'MediAssist', eyebrow: 'AI healthcare platform', tag: 'BUILDING', glyph: 'MA', face: 'sage',
      text: 'My final-year major project: prescriptions, medication reminders, symptom checks and appointments in one app, with a prescription-OCR service being connected.',
      stack: ['Flutter', 'Firebase', 'Python', 'FastAPI', 'PaddleOCR', 'OpenCV'], mark: 'BENGALURU' },
    { n: '03', slug: 'gesture', title: 'Gesture Infotainment', eyebrow: 'Computer vision dashboard', tag: 'TEAM', glyph: 'GC', face: 'ink',
      text: 'A dashboard you drive with your hand: the index fingertip moves the pointer and a thumb–index pinch clicks and drags.',
      stack: ['Python', 'MediaPipe', 'OpenCV', 'JavaScript', 'Leaflet'], mark: 'BENGALURU' },
    { n: '04', slug: 'imperial-wheels', title: 'Imperial Wheels', eyebrow: 'Full-stack rental platform', tag: 'TEAM', glyph: 'IW', face: 'tan',
      text: 'A MERN car and bike rental platform with JWT sign-in, admin-approved bookings and automated status emails.',
      stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'JWT', 'Resend'], mark: 'MAR 2026' },
    { n: '05', slug: 'metro', title: 'Metro Fare Calculator', eyebrow: 'Transportation system', tag: '', glyph: 'MF', face: 'lilac',
      text: 'A Bengaluru Metro planner: graph-based routes and fares by time, holiday and ticket type, with Smart Card and NCMC discounts.',
      stack: ['JavaScript', 'Node.js', 'Express.js', 'MongoDB'], mark: 'APR 2026' },
    { n: '06', slug: 'campusportal', title: 'CampusPortal', eyebrow: 'Campus management platform', tag: '', glyph: 'CP', face: 'sage',
      text: 'A campus portal with role-based dashboards for courses, grades, attendance and assignments.',
      stack: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'], mark: 'JUL 2026' },
    { n: '07', slug: 'khana-kreation', title: 'Khana Kreation', eyebrow: 'AI recipe app', tag: 'LIVE', glyph: 'KK', face: 'tan',
      text: 'Turns the ingredients you already have into personalised recipes with Google Gemini — then save, rate and comment.',
      stack: ['Next.js 16', 'React 19', 'Prisma', 'PostgreSQL', 'NextAuth', 'Gemini'], mark: 'NOV 2025' },
  ],
  toolkit: [
    ['Languages', [['Python', 'siPython'], ['Java', 'siOpenjdk'], ['JavaScript', 'siJavascript'], ['C', 'siC'], ['C++', 'siCplusplus'], ['Dart', 'siDart'], ['SQL', null]]],
    ['Frontend', [['React', 'siReact'], ['Next.js', 'siNextdotjs'], ['HTML', 'siHtml5'], ['CSS', 'siCss'], ['Tailwind CSS', 'siTailwindcss'], ['Flutter', 'siFlutter']]],
    ['Backend', [['Node.js', 'siNodedotjs'], ['Express.js', 'siExpress'], ['REST APIs', null], ['JWT auth', 'siJsonwebtokens']]],
    ['Databases & cloud', [['MongoDB', 'siMongodb'], ['MySQL', 'siMysql'], ['Firebase', 'siFirebase'], ['Cloud Firestore', 'siFirebase'], ['AWS Amplify', 'siAwsamplify'], ['AWS Lambda', 'siAwslambda']]],
    ['AI / ML & vision', [['Machine learning', null], ['Neural networks', null], ['Sarvam AI', null], ['OCR', null], ['MediaPipe', null], ['OpenCV', 'siOpencv']]],
    ['Developer tools', [['Git', 'siGit'], ['GitHub', 'siGithub'], ['VS Code', null], ['Postman', 'siPostman'], ['Docker', 'siDocker'], ['Vercel', 'siVercel'], ['GitHub Pages', 'siGithubpages']]],
  ],
};

/* ------------------------------------------------------------------ design tokens (portfolio palette) */
const C = {
  paper: '#F5F0E7', paper2: '#EDE5D6', paper3: '#FBF8F2', ink: '#211D2B', ink2: '#4A4458', ink3: '#615B70',
  lilac: '#6250C8', lilac7: '#4F3FAF', lilac1: '#E7E2F7', tan: '#E78B48', tan7: '#9A4E16', tan1: '#F7E0CC',
  sage: '#82977A', sage7: '#4B5F44', sage1: '#DFE6D8',
  night: '#15131C', night2: '#1B1824', night3: '#221E2C', nInk: '#F1EBDF', nInk2: '#D2CABF', nInk3: '#A8A0B3', nLilac: '#8E7EEB', nLilac7: '#B8ACF8', nSage: '#AEC5A4',
};
const FACES = {
  lilac: { bg: C.lilac, fg: C.paper3, soft: 'rgba(251,248,242,.72)' },
  tan: { bg: C.tan, fg: C.ink, soft: 'rgba(33,29,43,.7)' },
  sage: { bg: C.sage, fg: C.ink, soft: 'rgba(33,29,43,.72)' },
  ink: { bg: C.ink, fg: C.paper3, soft: 'rgba(251,248,242,.7)' },
  paper: { bg: C.paper3, fg: C.ink, soft: C.ink3 },
};

/* ------------------------------------------------------------------ fonts → outlines */
const font = (pkg, file) => { const b = fs.readFileSync(require.resolve(`${pkg}/files/${file}`)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const F = {
  display: font('@fontsource/space-grotesk', 'space-grotesk-latin-700-normal.woff'),
  display6: font('@fontsource/space-grotesk', 'space-grotesk-latin-600-normal.woff'),
  display5: font('@fontsource/space-grotesk', 'space-grotesk-latin-500-normal.woff'),
  body: font('@fontsource/inter', 'inter-latin-400-normal.woff'),
  body5: font('@fontsource/inter', 'inter-latin-500-normal.woff'),
  mono: font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff'),
  mono5: font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff'),
};
F.display.n = 'd7'; F.display6.n = 'd6'; F.display5.n = 'd5'; F.body.n = 'b4'; F.body5.n = 'b5'; F.mono.n = 'm4'; F.mono5.n = 'm5';
let DEFS = new Map();
const glyphRef = (f, g, size) => { const key = `${f.n}.${g.index}.${size}`; if (!DEFS.has(key)) DEFS.set(key, { id: `g${DEFS.size.toString(36)}`, d: g.getPath(0, 0, size).toPathData(1) }); return DEFS.get(key).id; };
function check(f, s) { for (const ch of s) if (f.charToGlyphIndex(ch) === 0 && ch !== ' ') throw new Error(`glyph missing: "${ch}" in "${s}"`); }
const width = (f, s, size, ls = 0) => f.getAdvanceWidth(s, size, { letterSpacing: ls }) ;
/** text as a <path>. anchor: start | middle | end. ls: letter spacing in em */
function T(s, { f = F.body, size = 16, x = 0, y = 0, fill = C.ink, anchor = 'start', ls = 0, cls = '', op } = {}) {
  check(f, s);
  const w = width(f, s, size, ls); let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  const glyphs = f.stringToGlyphs(s); const k = size / f.unitsPerEm; let out = '';
  glyphs.forEach((g, i) => {
    if (g.path && g.path.commands && g.path.commands.length) out += `<use href="#${glyphRef(f, g, size)}" x="${cx.toFixed(1)}" y="${y.toFixed(1)}"/>`;
    cx += g.advanceWidth * k + ls * size + (glyphs[i + 1] ? f.getKerningValue(g, glyphs[i + 1]) * k : 0);
  });
  return `<g${cls ? ` class="${cls}"` : ''} fill="${fill}"${op != null ? ` opacity="${op}"` : ''}>${out}</g>`;
}
function wrapItems(f, items, size, max, sep = ' · ') {
  const out = []; let line = '';
  for (const it of items) { const t = line ? line + sep + it : it; if (line && width(f, t, size) > max) { out.push(line); line = it; } else line = t; }
  if (line) out.push(line); return out;
}
function wrap(f, s, size, max) {
  const out = []; let line = '';
  for (const word of s.split(' ')) { const t = line ? `${line} ${word}` : word; if (line && width(f, t, size) > max) { out.push(line); line = word; } else line = t; }
  if (line) out.push(line); return out;
}
/** text along a circle (postmark ring), centred at cx,cy */
function ring(s, { f = F.mono5, size = 11, cx, cy, r, fill, start = -90, ls = 0.18 }) {
  check(f, s); let out = ''; const chars = [...s];
  const fit = (sz) => chars.reduce((a, ch) => a + width(f, ch, sz, ls), 0);
  const circ = 2 * Math.PI * r; if (fit(size) > circ * 0.94) size = +(size * (circ * 0.94) / fit(size)).toFixed(2);
  const total = fit(size);
  let ang = start - (total / (2 * Math.PI * r)) * 180;   // centre the string around `start`
  for (const ch of chars) {
    const w = width(f, ch, size, ls); const mid = ang + (w / 2 / (2 * Math.PI * r)) * 360;
    const rad = (mid * Math.PI) / 180; const x = cx + r * Math.cos(rad); const y = cy + r * Math.sin(rad);
    if (ch !== ' ') out += `<use href="#${glyphRef(f, f.charToGlyph(ch), size)}" fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(mid + 90).toFixed(1)}) translate(${(-w / 2 + (ls * size) / 2).toFixed(1)} ${(size * 0.35).toFixed(1)})"/>`;
    ang += (w / (2 * Math.PI * r)) * 360;
  }
  return out;
}

/* ------------------------------------------------------------------ shared pieces */
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/* Every animation only adds motion: the resting style is the finished, fully visible picture, and entrance
   effects use fill-mode "backwards". Renderers without CSS animation, and reduced-motion viewers, see it all. */
const svg = (w, h, body, { title, css = '' } = {}) => { const defs = [...DEFS.values()].map((g) => `<path id="${g.id}" d="${g.d}"/>`).join(''); DEFS = new Map();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>
${title ? `<title>${esc(title)}</title>` : ''}<style>${css}
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; } }</style>
<defs>${defs}</defs>
${body}
</svg>
`; };
let uid = 0;
/** postage stamp: perforated edge cut out with a mask; content drawn by `inner(x0,y0,w,h)` */
function stamp({ x, y, w, h, rot = 0, face = 'lilac', r = 6, inner = () => '', shadow = true }) {
  const id = `perf${++uid}`; const fid = `shd${uid}`; const fc = FACES[face];
  let holes = '';
  for (let i = r * 1.6; i < w - r; i += r * 2.6) holes += `<circle cx="${i.toFixed(1)}" cy="0" r="${r}"/><circle cx="${i.toFixed(1)}" cy="${h}" r="${r}"/>`;
  for (let j = r * 1.6; j < h - r; j += r * 2.6) holes += `<circle cx="0" cy="${j.toFixed(1)}" r="${r}"/><circle cx="${w}" cy="${j.toFixed(1)}" r="${r}"/>`;
  const pad = 11;
  return `<g transform="translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})">
<defs><mask id="${id}"><rect width="${w}" height="${h}" fill="#fff"/><g fill="#000">${holes}</g></mask>
<filter id="${fid}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1" stdDeviation=".6" flood-color="#211D2B" flood-opacity="${shadow ? '.35' : '.28'}"/><feDropShadow dx="0" dy="${shadow ? 6 : 3}" stdDeviation="${shadow ? 6 : 3}" flood-color="#0A0810" flood-opacity="${shadow ? '.3' : '.14'}"/></filter></defs>
<g filter="url(#${fid})"><rect width="${w}" height="${h}" fill="#FBF8F2" mask="url(#${id})"/></g>
<rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" fill="${fc.bg}"/>
<rect x="${pad + 5}" y="${pad + 5}" width="${w - pad * 2 - 10}" height="${h - pad * 2 - 10}" fill="none" stroke="${fc.fg}" stroke-opacity=".35" stroke-width="1"/>
${inner(pad, pad, w - pad * 2, h - pad * 2, fc)}
</g>`;
}
/** circular postmark with ring text, centre text and wavy cancellation lines */
function postmark({ cx, cy, r = 44, ringText, centre, color, waves = 0, waveLen = 200, op = 0.75 }) {
  let w = '';
  for (let i = 0; i < waves; i++) { const yy = cy - 14 + i * 14; let d = `M${cx + r + 6} ${yy}`; for (let k = 0; k < waveLen; k += 20) d += ` q5 -6 10 0 t10 0`; w += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`; }
  return `<g opacity="${op}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="2.2"/><circle cx="${cx}" cy="${cy}" r="${r - 15}" fill="none" stroke="${color}" stroke-width="1.2"/>
${ring(ringText, { cx, cy, r: r - 8, fill: color, size: 9.5 })}${centre ? T(centre, { f: F.mono5, size: 13, x: cx, y: cy + 4.5, anchor: 'middle', fill: color, ls: 0.08 }) : ''}${w}</g>`;
}
/** arrow glyphs the fonts don't have: '↗' or '→' */
const arrow = (x, y, s, color, dir = 'ne') => dir === 'ne'
  ? `<path d="M${x} ${y} l${s} ${-s} M${x + s * 0.25} ${y - s} h${s * 0.75} v${s * 0.75}" fill="none" stroke="${color}" stroke-width="${Math.max(1.5, s / 6)}" stroke-linecap="round" stroke-linejoin="round"/>`
  : `<path d="M${x} ${y} h${s} M${x + s * 0.6} ${y - s * 0.4} l${s * 0.4} ${s * 0.4} l${-s * 0.4} ${s * 0.4}" fill="none" stroke="${color}" stroke-width="${Math.max(1.5, s / 6)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const icon = (key, x, y, s, color) => { const ic = key && si[key]; if (!ic) return `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * 0.22}" fill="${C.lilac}"/>`; return `<path transform="translate(${x} ${y}) scale(${s / 24})" fill="${color || '#' + ic.hex}" d="${ic.path}"/>`; };
const write = (name, s) => { fs.writeFileSync(path.join(OUT, name), s); console.log(`${name.padEnd(34)} ${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`); };

/* ================================================================== header (night desk) */
{
  const W = 1200; const H = 430;
  const css = `
.sq { stroke-dasharray: 520; animation: draw 1.4s .4s cubic-bezier(.16,1,.3,1) backwards; }
@keyframes draw { from { stroke-dashoffset: 520; } to { stroke-dashoffset: 0; } }
.pulse { transform-origin: 76px 366px; animation: pulse 2.4s ease-in-out infinite; }
@keyframes pulse { 0%,100% { opacity: .9; transform: scale(1); } 50% { opacity: .25; transform: scale(2.2); } }
.rise { animation: rise .9s cubic-bezier(.16,1,.3,1) backwards; }
.d1 { animation-delay: .05s } .d2 { animation-delay: .2s } .d3 { animation-delay: .35s } .d4 { animation-delay: .5s } .d5 { animation-delay: .7s }
@keyframes rise { from { transform: translateY(12px); } to { transform: none; } }
.stamp-in { transform-box: fill-box; transform-origin: center; animation: press .7s .55s cubic-bezier(.2,1.4,.4,1) backwards; }
@keyframes press { from { transform: scale(1.16) rotate(-6deg); } to { transform: none; } }
.ink-in { animation: inkin .5s 1.05s ease-out backwards; } @keyframes inkin { from { opacity: 0; } }
.sat { offset-path: path('M24 66 C 72 18, 112 22, 150 42 S 236 96, 276 50'); offset-rotate: 0deg; animation: orbit 7s cubic-bezier(.45,0,.55,1) infinite alternate; }
@keyframes orbit { from { offset-distance: 0%; } to { offset-distance: 100%; } }
`;
  // dot grid + lilac glow
  let dots = ''; for (let yy = 18; yy < H; yy += 26) for (let xx = 18; xx < W; xx += 26) dots += `<circle cx="${xx}" cy="${yy}" r="1.1"/>`;
  const curiousX = 64 + width(F.display, 'I make ', 70);
  const curiousW = width(F.display, 'curious', 70);
  const ideasW = width(F.display, 'ideas ', 70);
  const body = `
<defs><radialGradient id="glow" cx="78%" cy="20%" r="60%"><stop offset="0" stop-color="${C.lilac}" stop-opacity=".35"/><stop offset="1" stop-color="${C.lilac}" stop-opacity="0"/></radialGradient>
<clipPath id="card"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${C.night}"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
<g fill="${C.nInk}" opacity=".07">${dots}</g>
<g class="rise d1">${T("Hello, I'm Parnika.", { f: F.display5, size: 26, x: 64, y: 96, fill: C.nInk2 })}</g>
<g class="rise d2">
<path class="sq" d="M${curiousX - 6} 176 C ${curiousX + curiousW * 0.2} 162, ${curiousX + curiousW * 0.42} 184, ${curiousX + curiousW * 0.62} 172 S ${curiousX + curiousW * 0.92} 164, ${curiousX + curiousW + 8} 172" fill="none" stroke="#9C4F1A" stroke-width="26" stroke-linecap="round" opacity=".95"/>
${T('I make curious', { f: F.display, size: 70, x: 64, y: 176, fill: C.nInk })}
${T('ideas ', { f: F.display, size: 70, x: 64, y: 254, fill: C.nInk })}${T('work.', { f: F.display, size: 70, x: 64 + ideasW, y: 254, fill: C.nLilac })}
</g>
<g class="rise d3">${T('SOFTWARE ENGINEERING  ·  FULL-STACK DEVELOPMENT  ·  PRACTICAL AI', { f: F.mono5, size: 14, x: 64, y: 312, fill: C.nLilac7, ls: 0.06 })}</g>
<g class="rise d4"><circle cx="76" cy="366" r="5" fill="${C.nSage}" class="pulse"/><circle cx="76" cy="366" r="5" fill="${C.nSage}"/>
${T('Open to software engineering internships and entry-level roles', { f: F.body5, size: 16, x: 94, y: 371.5, fill: C.nSage })}</g>
<g class="rise d5">${T('parnika-sm.vercel.app', { f: F.mono, size: 13, x: 64, y: 404, fill: C.nInk3, ls: 0.04 })}${arrow(64 + width(F.mono, 'parnika-sm.vercel.app', 13, 0.04) + 8, 404, 8, C.nInk3)}</g>

<!-- orbit: IDEA → BUILD → PEOPLE -->
<g transform="translate(792 292)" opacity=".95">
<ellipse cx="150" cy="58" rx="132" ry="40" fill="none" stroke="${C.nInk}" stroke-opacity=".18" stroke-dasharray="3 6"/>
<ellipse cx="150" cy="58" rx="74" ry="21" fill="none" stroke="${C.nInk}" stroke-opacity=".12" stroke-dasharray="2 5"/>
<path id="orbitlink" d="M24 66 C 72 18, 112 22, 150 42 S 236 96, 276 50" fill="none" stroke="${C.nLilac}" stroke-width="1.6"/>
<circle class="sat" r="3.6" fill="${C.nInk}"/>
<circle cx="24" cy="66" r="6" fill="${C.nLilac}"/><circle cx="150" cy="42" r="8" fill="${C.tan}"/><circle cx="276" cy="50" r="6" fill="${C.nSage}"/>
${T('IDEA', { f: F.mono5, size: 11, x: 24, y: 92, anchor: 'middle', fill: C.nInk3, ls: 0.14 })}${T('BUILD', { f: F.mono5, size: 11, x: 150, y: 22, anchor: 'middle', fill: C.nInk3, ls: 0.14 })}${T('PEOPLE', { f: F.mono5, size: 11, x: 276, y: 76, anchor: 'middle', fill: C.nInk3, ls: 0.14 })}
</g>

<!-- PSM stamp + postmark -->
<g class="stamp-in">${stamp({ x: 930, y: 46, w: 176, h: 206, rot: 5, face: 'lilac', r: 6.5, inner: (x0, y0, w, h, fc) =>
    T('PSM', { f: F.display, size: 64, x: x0 + w / 2, y: y0 + h / 2 + 18, anchor: 'middle', fill: fc.fg })
    + T('FIELD JOURNAL', { f: F.mono5, size: 11, x: x0 + w / 2, y: y0 + 26, anchor: 'middle', fill: fc.soft, ls: 0.16 })
    + T('VOL. 02', { f: F.mono5, size: 11, x: x0 + w / 2, y: y0 + 46, anchor: 'middle', fill: fc.soft, ls: 0.16 }) })}</g>
<g class="ink-in">${postmark({ cx: 884, cy: 252, r: 48, ringText: 'BENGALURU · CURIOUS BUILDER ·', centre: '2026', color: C.nInk, waves: 3, waveLen: 120, op: 0.5 })}</g>
</g>`;
  write('header.svg', svg(W, H, body, { title: "Parnika S M — I make curious ideas work. Software engineering, full-stack development, practical AI. Open to software engineering internships and entry-level roles.", css }));
}

/* ================================================================== proof stamps */
{
  const W = 1200; const H = 250;
  const items = [
    { face: 'tan', rot: -3, top: 'DEMOED OPPY AT', big: 'D-DAY', bottom: 'BENGALURU TECH WEEK 2026' },
    { face: 'lilac', rot: 2, top: 'SELECTED', big: '1 of 52', bottom: 'BUILDERS · 300+ APPLIED' },
    { face: 'sage', rot: -2, top: 'B.E. CSE · 2023–27', big: '9.32', bottom: 'CGPA' },
    { face: 'paper', rot: 3, top: 'LEETCODE', big: '200+', bottom: 'PROBLEMS SOLVED' },
  ];
  const sw = 262; const sh = 196; const gap = (W - sw * 4) / 5;
  const css = `.s { transform-box: fill-box; transform-origin: center; animation: press .6s cubic-bezier(.2,1.4,.4,1) backwards; }
.s1 { animation-delay: .05s } .s2 { animation-delay: .2s } .s3 { animation-delay: .35s } .s4 { animation-delay: .5s }
@keyframes press { from { transform: scale(1.12) rotate(-5deg); } to { transform: none; } }`;
  let body = '';
  items.forEach((it, i) => {
    const x = gap + i * (sw + gap); const y = 26;
    body += `<g class="s s${i + 1}">${stamp({ x, y, w: sw, h: sh, rot: it.rot, face: it.face, r: 6, inner: (x0, y0, w, h, fc) => {
      const bigF = it.big.length > 5 ? 50 : 60;
      return (it.face === 'paper' ? `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${C.ink}" stroke-width="1.5"/>` : '')
        + T(it.top, { f: F.mono5, size: 12, x: x0 + w / 2, y: y0 + 32, anchor: 'middle', fill: fc.soft, ls: 0.14 })
        + T(it.big, { f: F.display, size: bigF, x: x0 + w / 2, y: y0 + h / 2 + bigF * 0.34, anchor: 'middle', fill: fc.fg })
        + T(it.bottom, { f: F.mono5, size: 11, x: x0 + w / 2, y: y0 + h - 20, anchor: 'middle', fill: fc.soft, ls: 0.1 });
    } })}</g>`;
  });
  write('proof.svg', svg(W, H, body, { title: 'Highlights: demoed OPPY at D-Day, Bengaluru Tech Week 2026; selected as 1 of 52 builders from 300+ applicants; B.E. CSE 2023–27 with CGPA 9.32; 200+ LeetCode problems solved.', css }));
}

/* ================================================================== project postcards */
function card(p, { W, H, wide }) {
  const fc = FACES[p.face]; const band = 10; const id = `air${++uid}`;
  const css = '';   // cards are static, so they are crisp in every renderer
  // airmail border: diagonal lilac / tan stripes around the edge
  const stripes = `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="44" height="44" fill="${C.paper3}"/><rect width="12" height="44" fill="${C.lilac}"/><rect x="22" width="12" height="44" fill="${C.tan}"/></pattern>`;
  const pad = 36; const stampW = wide ? 150 : 118; const stampH = wide ? 176 : 140;
  const pmR = wide ? 40 : 32; const textMax = W - pad * 2 - stampW - 28 - pmR - 14;
  const titleSize = wide ? 52 : 34; const bodySize = wide ? 18 : 15.5; const monoSize = wide ? 14 : 12.5;
  const lines = wrap(F.body, p.text, bodySize, textMax).slice(0, wide ? 3 : 4);
  const stackLines = wrapItems(F.mono, p.stack, monoSize, textMax).slice(0, 2);
  let y = pad + 34;
  let inner = T(`${p.n} / 07`, { f: F.mono5, size: monoSize + 1, x: pad + band, y, fill: C.lilac7, ls: 0.04 });
  const ebX = pad + band + width(F.mono5, `${p.n} / 07`, monoSize + 1, 0.04) + 16;
  if (width(F.mono5, p.eyebrow.toUpperCase(), monoSize - 0.5, 0.12) > textMax - (ebX - pad - band)) throw new Error(`eyebrow too long for ${p.title}`);
  inner += T(p.eyebrow.toUpperCase(), { f: F.mono5, size: monoSize - 0.5, x: ebX, y, fill: C.ink3, ls: 0.12 });
  y += titleSize + (wide ? 14 : 10);
  inner += T(p.title, { f: F.display, size: titleSize, x: pad + band - 2, y, fill: C.ink });
  y += wide ? 34 : 28;
  lines.forEach((l) => { inner += T(l, { f: F.body, size: bodySize, x: pad + band, y, fill: C.ink2 }); y += bodySize * 1.5; });
  const stackY = H - pad - band - (stackLines.length - 1) * (monoSize * 1.55) - 4;
  stackLines.forEach((l, i) => { inner += T(l, { f: F.mono, size: monoSize, x: pad + band, y: stackY + i * monoSize * 1.55, fill: C.ink3 }); });
  // stamp with initials + status, postmark overlapping it
  const sx = W - pad - band - stampW + 4; const sy = pad + band - 4;
  inner += stamp({ x: sx, y: sy, w: stampW, h: stampH, rot: 4, face: p.face, r: 5, shadow: false, inner: (x0, y0, w, h, f2) =>
    T(p.glyph, { f: F.display, size: wide ? 50 : 40, x: x0 + w / 2, y: y0 + h / 2 + (wide ? 14 : 11), anchor: 'middle', fill: f2.fg })
    + (p.tag ? T(p.tag, { f: F.mono5, size: wide ? 11.5 : 10, x: x0 + w / 2, y: y0 + h - 14, anchor: 'middle', fill: f2.soft, ls: 0.16 }) : '')
    + T(p.n, { f: F.mono5, size: wide ? 11.5 : 10, x: x0 + w / 2, y: y0 + 22, anchor: 'middle', fill: f2.soft, ls: 0.12 }) });
  inner += postmark({ cx: sx - 6, cy: sy + stampH - 18, r: pmR, ringText: p.mark === 'BENGALURU' ? 'BENGALURU · FIELD JOURNAL · ' : `${p.mark} · BENGALURU · `, color: C.ink, op: 0.5 });
  // "open" hint bottom-right
  const hint = 'view code'; const hw = width(F.mono5, hint, monoSize, 0.06);
  inner += T(hint, { f: F.mono5, size: monoSize, x: W - pad - band - 14 - hw, y: H - pad - band - 4, fill: C.lilac7, ls: 0.06 }) + arrow(W - pad - band - 11, H - pad - band - 4, 8, C.lilac7);
  const body = `<defs>${stripes}<clipPath id="c${id}"><rect width="${W}" height="${H}" rx="12"/></clipPath></defs>
<g clip-path="url(#c${id})"><rect width="${W}" height="${H}" fill="url(#${id})"/><rect x="${band}" y="${band}" width="${W - band * 2}" height="${H - band * 2}" rx="4" fill="${C.paper3}"/>
<rect x="${band}" y="${band}" width="${W - band * 2}" height="${H - band * 2}" rx="4" fill="none" stroke="rgba(33,29,43,.12)"/>${inner}</g>`;
  return svg(W, H, body, { title: `${p.title} — ${p.eyebrow}. ${p.text} Built with ${p.stack.join(', ')}.`, css });
}
DATA.projects.forEach((p, i) => write(`cards/${p.n}-${p.slug}.svg`, i === 0 ? card(p, { W: 1200, H: 330, wide: true }) : card(p, { W: 600, H: 330, wide: false })));

/* ================================================================== toolkit sheet */
{
  const W = 1200; const cols = 3; const colW = (W - 80 - 40) / cols; const chipH = 34; const top = 118;
  let body = ''; let maxY = 0; let rowTop = top; let rowBottom = top;
  DATA.toolkit.forEach(([group, items], gi) => {
    const col = gi % cols; if (gi && col === 0) { rowTop = rowBottom + 46; } const x0 = 40 + col * (colW + 20); let y = rowTop;
    body += T(group, { f: F.display6, size: 20, x: x0, y, fill: C.ink }); y += 18;
    let cx = x0; let cy = y;
    items.forEach(([label, key]) => {
      const lw = width(F.body5, label, 14); const w = 16 + 18 + 8 + lw + 14;
      if (cx + w > x0 + colW) { cx = x0; cy += chipH + 10; }
      body += `<rect x="${cx}" y="${cy}" width="${w}" height="${chipH}" rx="17" fill="${C.paper2}" stroke="rgba(33,29,43,.14)"/>`
        + icon(key, cx + 13, cy + 8, 18) + T(label, { f: F.body5, size: 14, x: cx + 13 + 18 + 8, y: cy + 22, fill: C.ink2 });
      cx += w + 8;
    });
    maxY = Math.max(maxY, cy + chipH); rowBottom = Math.max(rowBottom, cy + chipH);
  });
  const H = maxY + 44;
  const head = T('My toolkit, ', { f: F.display, size: 34, x: 40, y: 68, fill: C.ink }) + T('collected.', { f: F.display, size: 34, x: 40 + width(F.display, 'My toolkit, ', 34), y: 68, fill: C.lilac })
    + T('TOOLS I REACH FOR — PROJECTS, COURSEWORK, EXPERIMENTS', { f: F.mono5, size: 12, x: W - 40, y: 66, anchor: 'end', fill: C.ink3, ls: 0.12 });
  const frame = `<rect width="${W}" height="${H}" rx="16" fill="${C.paper3}"/><rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="15.5" fill="none" stroke="${C.ink}" stroke-opacity=".9" stroke-width="1.5"/>
<path d="M40 88 H${W - 40}" stroke="${C.ink}" stroke-opacity=".18"/>`;
  write('toolkit.svg', svg(W, H, frame + head + body, { title: `Toolkit — ${DATA.toolkit.map(([g, it]) => `${g}: ${it.map(([l]) => l).join(', ')}`).join('; ')}.` }));
}

/* ================================================================== "now" terminal */
{
  const W = 1200; const H = 258;
  const lines = [
    ['now --building', 'MediAssist · connecting its prescription-OCR service to the app'],
    ['now --practising', 'data structures & algorithms · 200+ LeetCode problems'],
    ['now --looking-for', 'software engineering internships & entry-level roles'],
  ];
  let css = '.cursor { animation: blink 1s steps(1) infinite; } @keyframes blink { 50% { opacity: 0; } }';   // the three lines are static text
  let body = `<rect width="${W}" height="${H}" rx="14" fill="${C.night}"/><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="13.5" fill="none" stroke="${C.nInk}" stroke-opacity=".14"/>
<path d="M0 44 H${W}" stroke="${C.nInk}" stroke-opacity=".1"/>
<circle cx="26" cy="22" r="6" fill="#E5675C"/><circle cx="46" cy="22" r="6" fill="#E7B448"/><circle cx="66" cy="22" r="6" fill="#62B25F"/>
${T('parnika@field-journal: ~/now', { f: F.mono, size: 13, x: W / 2, y: 27, anchor: 'middle', fill: C.nInk3 })}`;
  const size = 16; const lh = 46; let lastEnd = 0;
  lines.forEach(([cmd, out], i) => {
    const y = 86 + i * lh; const t0 = 0.4 + i * 1.6;
    const prompt = '$ '; const pw = width(F.mono5, prompt, size); const cw = width(F.mono5, cmd, size); const ow = width(F.mono, out, size);
    body += T(prompt, { f: F.mono5, size, x: 40, y, fill: C.nSage });
    body += T(cmd, { f: F.mono5, size, x: 40 + pw, y, fill: C.nInk });
    body += arrow(40 + pw + cw + 18, y - 5.5, 12, C.nLilac, 'e') + T(out, { f: F.mono, size, x: 40 + pw + cw + 42, y, fill: C.nInk2 });
    void t0; void ow; lastEnd = 0;
  });
  // last prompt types a command on a loop; with animation off it simply shows the whole command
  const cy = 86 + lines.length * lh; const typed = 'open parnika-sm.vercel.app'; const pw2 = width(F.mono5, '$ ', size); const tw = width(F.mono, typed, size);
  css += `.typed { animation: type 9s steps(${typed.length}, end) 1s infinite; }
@keyframes type { 0% { clip-path: inset(0 100% 0 0); } 30%, 88% { clip-path: inset(0 0 0 0); } 100% { clip-path: inset(0 100% 0 0); } }`;
  body += T('$ ', { f: F.mono5, size, x: 40, y: cy, fill: C.nSage }) + `<g class="typed">${T(typed, { f: F.mono, size, x: 40 + pw2, y: cy, fill: C.nLilac7 })}</g>`
    + `<rect class="cursor" x="${40 + pw2 + tw + 4}" y="${cy - 15}" width="10" height="19" fill="${C.nLilac}"/>`;
  write('now.svg', svg(W, H, body, { title: `Now: building MediAssist and connecting its prescription-OCR service to the app; practising data structures and algorithms (200+ LeetCode problems); looking for software engineering internships and entry-level roles.`, css }));
}

/* ================================================================== connect buttons */
{
  const btns = [
    ['portfolio', 'Portfolio', 'psm'], ['linkedin', 'LinkedIn', 'in'], ['leetcode', 'LeetCode', 'siLeetcode'], ['postcrossing', 'Postcrossing', 'pm'],
  ];
  btns.forEach(([slug, label, ic]) => {
    const H = 56; const lw = width(F.display6, label, 19); const W = Math.round(20 + 28 + 12 + lw + 14 + 14 + 20);
    let g = '';
    if (ic === 'psm') g = `<rect x="20" y="14" width="28" height="28" rx="3" fill="${C.lilac}"/>${T('P', { f: F.display, size: 18, x: 34, y: 34.5, anchor: 'middle', fill: C.paper3 })}`;
    else if (ic === 'in') g = `<rect x="20" y="14" width="28" height="28" rx="5" fill="#0A66C2"/>${T('in', { f: F.display, size: 18, x: 34, y: 34, anchor: 'middle', fill: '#fff' })}`;
    else if (ic === 'pm') g = `<circle cx="34" cy="28" r="12.5" fill="none" stroke="${C.tan7}" stroke-width="2"/><circle cx="34" cy="28" r="6.5" fill="none" stroke="${C.tan7}" stroke-width="1.4"/><path d="M48 23 q3 -3 6 0 t6 0 M48 28 q3 -3 6 0 t6 0 M48 33 q3 -3 6 0 t6 0" fill="none" stroke="${C.tan7}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
    else g = icon(ic, 20, 14, 28);
    const lx = ic === 'pm' ? 20 + 28 + 26 : 20 + 28 + 12;
    const Wb = ic === 'pm' ? W + 14 : W;
    const body = `<rect x=".75" y=".75" width="${Wb - 1.5}" height="${H - 1.5}" rx="${H / 2}" fill="${C.paper3}" stroke="${C.ink}" stroke-width="1.5"/>${g}
${T(label, { f: F.display6, size: 19, x: lx, y: 35, fill: C.ink })}${arrow(lx + lw + 12, 34, 9, C.lilac7)}`;
    write(`btn-${slug}.svg`, svg(Wb, H, body, { title: label }));
  });
}
console.log('done');

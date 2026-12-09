// House style for 2D clips — measured from the genhaha "จะเกิดอะไรขึ้นถ้า (SVG)" reference (11-29).
// RULES (keep every new prop inside them, that is what makes a clip look drawn by one hand):
//  - NO black outlines on objects. Edges = a darker tone of the fill (EDGE), rounded corners everywhere.
//  - Muted pastel fills from PAL only; one soft highlight + one soft shade per object, no gradients beyond that.
//  - Black is only for the character's glasses/limbs/eyes. Hands = white circles with a thin dark ring.
//  - Every prop draws in a 200x200 box (viewBox "0 0 200 200") standing on y≈190, so sizes match.
//  - Moving parts are parameters (door 0..1, fill 0..1, on 0/1 ...) so the stage can animate them.
export const PAL = {
  ink: '#22232b', white: '#fbfcfd', cream: '#f3ecdc', grey: '#dfe7ee', greyD: '#aebdc9', greyDD: '#8796a3',
  blue: '#5aa9e6', blueL: '#cfe7f7', red: '#f0505a', redD: '#c83c46', orange: '#f2a03d', yellow: '#f8c93a', yellowD: '#e0ae22',
  green: '#8cc152', greenD: '#6a9a3a', teal: '#2fae9e', brown: '#c0714f', brownD: '#8f5238', olive: '#c8bb4a', pink: '#f6a3b5', purple: '#9b8fd6',
  shadow: 'rgba(40,60,90,.16)'
};
const P = PAL;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = h(c1), b = h(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); };
const ground = (w = 120, y = 192) => `<ellipse cx="100" cy="${y}" rx="${w / 2}" ry="7" fill="${P.shadow}"/>`;
const svg = (body, vb = '0 0 200 200') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

export const PROPS = {
  // fridge: door 0 closed .. 1 open; rot 0 fresh .. 1 spoiled (food browns, stink is an fx)
  fridge: ({ door = 0, rot = 0 } = {}) => {
    const food = [[64, 44, 11, P.orange], [88, 44, 0, ''], [62, 78, 9, P.brown], [82, 78, 9, P.green], [64, 120, 7, P.olive], [78, 120, 7, P.olive], [92, 120, 7, P.olive]]
      .filter(f => f[2]).map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mix(c, '#7d7a4a', rot * .75)}"/>`).join('');
    const inside = `<rect x="48" y="22" width="78" height="152" rx="6" fill="${P.white}"/>
      ${[56, 96, 136].map(y => `<rect x="48" y="${y}" width="78" height="5" fill="${P.grey}"/>`).join('')}
      <rect x="56" y="30" width="14" height="7" fill="${P.blue}"/><ellipse cx="104" cy="80" rx="12" ry="4" fill="${P.blueL}"/>${food}`;
    const dw = 86 * (1 - door * .6);               // door seen in perspective: narrows but stays visible (ref)
    const dx = door > .02 ? -dw * .55 : 0;          // open door swings out to the left of the body
    const doorEl = `<path d="M42 18 L${42 + dx + (door > .02 ? 0 : dw)} ${18 + door * 10} L${42 + dx + (door > .02 ? 0 : dw)} ${182 - door * 10} L42 182 Z" fill="${door > .05 ? mix(P.grey, '#ffffff', .3) : P.grey}" stroke="${P.greyD}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="${door > .02 ? 42 + dx * .8 : 42 + dw * .85}" y="70" width="5" height="34" rx="2" fill="${P.greyDD}"/>`;
    return svg(`${ground(110)}<rect x="40" y="14" width="94" height="172" rx="10" fill="${P.grey}" stroke="${P.greyD}" stroke-width="6"/>
      ${door > .02 ? inside : ''}${doorEl}`);
  },
  // phone: screen 0 off/black, 1 lit; cross = no-signal badge drawn by fx instead
  phone: ({ screen = 0, battery = null } = {}) => svg(`${ground(70)}
    <rect x="62" y="20" width="76" height="160" rx="16" fill="#2b2d3a" stroke="#454859" stroke-width="5"/>
    <rect x="69" y="32" width="62" height="136" rx="9" fill="${screen ? P.blueL : '#16171f'}"/>
    ${screen ? `<rect x="78" y="48" width="44" height="8" rx="4" fill="${P.white}"/><rect x="78" y="64" width="30" height="8" rx="4" fill="${P.white}"/>` : `<path d="M74 40 L96 40 L74 70 Z" fill="rgba(255,255,255,.06)"/>`}
    ${battery != null ? `<rect x="82" y="128" width="32" height="16" rx="3" fill="none" stroke="${P.white}" stroke-width="3"/><rect x="85" y="131" width="${26 * battery}" height="10" rx="2" fill="${battery < .2 ? P.red : P.green}"/>` : ''}
    <rect x="88" y="24" width="24" height="5" rx="2.5" fill="#16171f"/>`),
  thermometer: ({ level = .3 } = {}) => svg(`
    <rect x="88" y="14" width="24" height="140" rx="12" fill="${P.white}" stroke="${P.greyD}" stroke-width="4"/>
    <rect x="95" y="${30 + 118 * (1 - level)}" width="10" height="${118 * level + 14}" rx="5" fill="${P.red}"/>
    <circle cx="100" cy="166" r="20" fill="${P.red}" stroke="${P.white}" stroke-width="4"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="118" y="${40 + i * 22}" width="10" height="3" rx="1.5" fill="${P.greyD}"/>`).join('')}`),
  // faucet: flow 0 none .. 1 running (drops are animated by time t)
  faucet: ({ flow = 0, t = 0 } = {}) => svg(`
    <rect x="20" y="50" width="70" height="22" rx="8" fill="${P.grey}" stroke="${P.greyD}" stroke-width="4"/>
    <rect x="84" y="40" width="40" height="60" rx="12" fill="${P.greyD}"/>
    <rect x="96" y="26" width="16" height="18" rx="4" fill="${P.greyDD}"/><rect x="84" y="18" width="40" height="12" rx="6" fill="${P.red}"/>
    <rect x="96" y="98" width="16" height="16" rx="4" fill="${P.greyDD}"/>
    ${flow > 0 ? `<rect x="100" y="114" width="8" height="${80 * flow}" rx="4" fill="${P.blue}" opacity=".8"/>`
               : [0, 1].map(i => { const ph = (t * .8 + i * .5) % 1; return `<path d="M104 ${118 + ph * 70} q7 10 0 15 q-7 -5 0 -15z" fill="${P.blue}" opacity="${(1 - ph) * .9}"/>`; }).join('')}`),
  bucket: ({ fill = 0 } = {}) => svg(`${ground(100)}
    <path d="M52 92 L148 92 L136 186 L64 186 Z" fill="${P.orange}"/><path d="M52 92 L148 92 L146 106 L54 106 Z" fill="${mix(P.orange, '#000000', .18)}"/>
    ${fill > 0 ? `<path d="M${56 + 4} ${180 - 80 * fill} L${144 - 4} ${180 - 80 * fill} L138 180 L62 180 Z" fill="${P.blue}" opacity=".85"/>` : ''}
    <path d="M58 94 Q100 30 142 94" fill="none" stroke="${P.greyDD}" stroke-width="5"/>`),
  flashlight: ({ on = 0 } = {}) => svg(`
    ${on ? `<path d="M128 70 L198 20 L198 150 L128 110 Z" fill="${P.yellow}" opacity=".35"/>` : ''}
    <rect x="30" y="76" width="74" height="40" rx="12" fill="${P.purple}"/><rect x="30" y="76" width="74" height="12" rx="6" fill="${mix(P.purple, '#ffffff', .3)}"/>
    <path d="M102 66 L132 58 L132 134 L102 126 Z" fill="${P.greyD}"/><rect x="126" y="56" width="10" height="80" rx="4" fill="${on ? P.yellow : P.white}"/>
    <rect x="58" y="90" width="18" height="12" rx="4" fill="${P.ink}" opacity=".6"/>`),
  fan: ({ t = 0, speed = 0 } = {}) => { const a = t * speed * 720;
    return svg(`${ground(80)}<rect x="94" y="110" width="12" height="70" rx="5" fill="${P.greyD}"/><ellipse cx="100" cy="184" rx="38" ry="9" fill="${P.grey}"/>
    <circle cx="100" cy="74" r="58" fill="${P.blueL}" stroke="${P.greyD}" stroke-width="5"/>
    <g transform="rotate(${a} 100 74)">${[0, 120, 240].map(r => `<ellipse cx="100" cy="46" rx="15" ry="26" fill="${P.blue}" transform="rotate(${r} 100 74)"/>`).join('')}</g>
    <circle cx="100" cy="74" r="9" fill="${P.greyDD}"/>`); },
  battery: ({ level = 1 } = {}) => svg(`
    <rect x="30" y="64" width="128" height="72" rx="14" fill="${P.white}" stroke="${P.greyD}" stroke-width="6"/><rect x="158" y="86" width="14" height="28" rx="5" fill="${P.greyD}"/>
    <rect x="40" y="74" width="${Math.max(4, 108 * level)}" height="52" rx="8" fill="${level < .2 ? P.red : level < .5 ? P.yellow : P.green}"/>`),
  wifi: ({ off = 0 } = {}) => svg(`${[60, 42, 24].map((r, i) => `<path d="M${100 - r * 1.3} ${120 - r * .2} Q100 ${120 - r * 1.6} ${100 + r * 1.3} ${120 - r * .2}" fill="none" stroke="${off ? P.white : P.blue}" stroke-width="13" stroke-linecap="round" opacity="${off ? .9 : 1}"/>`).join('')}
    <circle cx="100" cy="130" r="9" fill="${off ? P.white : P.blue}"/>`),
  box: ({ open = 0 } = {}) => svg(`${ground(130)}
    <path d="M40 80 L160 80 L160 186 L40 186 Z" fill="#d9a066"/><path d="M40 80 L160 80 L160 96 L40 96 Z" fill="#c48a52"/>
    <rect x="92" y="80" width="16" height="106" fill="#e8c08e"/>
    <path d="M40 80 L${100 - 60 * Math.cos(open * 2)} ${80 - 50 * Math.sin(open * 2)} L100 80 Z" fill="#e3b27a"/>
    <path d="M160 80 L${100 + 60 * Math.cos(open * 2)} ${80 - 50 * Math.sin(open * 2)} L100 80 Z" fill="#e3b27a"/>`),
  bag: ({} = {}) => svg(`${ground(120)}<path d="M48 70 L152 70 L160 186 L40 186 Z" fill="${P.pink}"/><path d="M48 70 L152 70 L153 84 L47 84 Z" fill="${mix(P.pink, '#000000', .12)}"/>
    <path d="M74 72 Q74 30 100 30 Q126 30 126 72" fill="none" stroke="${mix(P.pink, '#000000', .25)}" stroke-width="7"/>`),
  bottle: ({ color = P.teal, label = P.white } = {}) => svg(`${ground(70)}
    <rect x="84" y="14" width="32" height="26" rx="6" fill="${P.ink}" opacity=".8"/><path d="M78 40 L122 40 L132 62 L132 180 Q132 188 124 188 L76 188 Q68 188 68 180 L68 62 Z" fill="${color}"/>
    <rect x="72" y="92" width="56" height="54" rx="6" fill="${label}"/><rect x="72" y="62" width="14" height="110" rx="7" fill="#ffffff" opacity=".18"/>`),
  plant: ({ wilt = 0 } = {}) => svg(`${ground(80)}
    <path d="M70 140 L130 140 L122 188 L78 188 Z" fill="${P.brown}"/><rect x="66" y="132" width="68" height="14" rx="4" fill="${P.brownD}"/>
    ${[[-1, 0], [1, 0], [0, 1]].map(([s, top]) => { const c = mix(P.green, '#a89a52', wilt); const droop = wilt * 50;
      return `<path d="M100 134 Q${100 + s * 30} ${100 - top * 30 + droop * .3} ${100 + s * 48} ${top ? 50 + droop : 84 + droop}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="${100 + s * 48}" cy="${top ? 46 + droop : 80 + droop}" rx="16" ry="10" fill="${c}" transform="rotate(${s * 30 + wilt * s * 50} ${100 + s * 48} ${top ? 46 + droop : 80 + droop})"/>`; }).join('')}`),
  clock: ({ h = 3, m = 0 } = {}) => svg(`<circle cx="100" cy="100" r="80" fill="${P.white}" stroke="${P.greyD}" stroke-width="8"/>
    ${[...Array(12)].map((_, i) => `<rect x="97" y="28" width="6" height="12" rx="3" fill="${P.greyD}" transform="rotate(${i * 30} 100 100)"/>`).join('')}
    <rect x="96" y="56" width="8" height="48" rx="4" fill="${P.ink}" transform="rotate(${(h % 12) * 30 + m * .5} 100 100)"/>
    <rect x="98" y="36" width="4" height="68" rx="2" fill="${P.red}" transform="rotate(${m * 6} 100 100)"/><circle cx="100" cy="100" r="7" fill="${P.ink}"/>`),
  bulb: ({ on = 0 } = {}) => svg(`${on ? `<circle cx="100" cy="80" r="74" fill="${P.yellow}" opacity=".22"/>` : ''}
    <circle cx="100" cy="80" r="46" fill="${on ? P.yellow : P.white}" stroke="${on ? P.yellowD : P.greyD}" stroke-width="5"/>
    <rect x="80" y="120" width="40" height="30" rx="6" fill="${P.greyD}"/><rect x="86" y="150" width="28" height="12" rx="5" fill="${P.greyDD}"/>
    <path d="M88 96 Q100 70 112 96" fill="none" stroke="${on ? P.orange : P.greyD}" stroke-width="5" stroke-linecap="round"/>`),
  bed: ({} = {}) => svg(`${ground(170)}<rect x="16" y="110" width="168" height="50" rx="10" fill="${P.blueL}"/><rect x="16" y="96" width="60" height="30" rx="12" fill="${P.white}"/>
    <rect x="70" y="100" width="114" height="40" rx="12" fill="${P.purple}"/><rect x="10" y="70" width="14" height="118" rx="6" fill="${P.brown}"/><rect x="176" y="110" width="14" height="78" rx="6" fill="${P.brown}"/>`),
  // old clip-on step counter (pedometer); n = number shown on its little screen
  pedometer: ({ n = '' } = {}) => svg(`${ground(110)}<rect x="88" y="22" width="24" height="30" rx="6" fill="${P.greyDD}"/>
    <rect x="40" y="40" width="120" height="146" rx="34" fill="${P.orange}"/><path d="M128 44 Q160 48 160 80 L160 150 Q160 184 128 186 Z" fill="${mix(P.orange, '#000000', .12)}"/>
    <rect x="58" y="66" width="84" height="50" rx="12" fill="${P.blueL}"/><rect x="58" y="66" width="84" height="14" rx="7" fill="${P.white}" opacity=".55"/>
    <text x="100" y="104" text-anchor="middle" font-family="Kanit" font-weight="700" font-size="${String(n).length > 4 ? 24 : 30}" fill="${P.ink}">${n}</text>
    <circle cx="78" cy="148" r="12" fill="${P.white}"/><circle cx="122" cy="148" r="12" fill="${P.white}"/>`),
  // sneaker, side view
  shoe: ({ color = P.blue } = {}) => svg(`${ground(170, 186)}<path d="M22 150 Q20 112 52 104 L86 98 Q100 120 128 122 L160 130 Q186 138 182 160 L182 168 L22 168 Z" fill="${color}"/>
    <path d="M22 158 L182 158 L182 176 Q100 182 22 176 Z" fill="${P.white}"/><path d="M22 176 Q100 182 182 176 L182 168 L22 168Z" fill="${P.greyD}"/>
    <path d="M60 112 l14 14 M74 108 l14 14 M88 106 l12 12" stroke="${P.white}" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 120 Q34 106 52 104 L60 140 L26 146 Z" fill="${mix(color, '#000000', .14)}"/>`),
  // product photo in a soft card (user's real product image) — keeps photos inside the drawn world
  photo: ({ src = '' } = {}) => svg(`<rect x="14" y="14" width="172" height="172" rx="22" fill="${P.white}"/>
    <image href="${src}" x="24" y="24" width="152" height="152" preserveAspectRatio="xMidYMid meet"/>`)
};

// ---------- character: same rules (no black outline on body/head; black glasses + limbs; white hands) ----------
export function guy({ face = 'neutral', pose = 'stand', blink = false, talk = false, shirt = P.yellow, look = 0 } = {}) {
  const ink = P.ink, skin = P.cream;
  // arm targets (hand position) per pose, relative to shoulders (L = viewer-left arm)
  const POSES = { stand: [[-30, 92], [30, 92]], point: [[-30, 92], [82, 18]], armsup: [[-46, -40], [46, -40]], shrug: [[-58, 20], [58, 20]],
    think: [[-30, 92], [12, -2]], cheer: [[-40, -52], [50, -30]], hold: [[-36, 40], [36, 40]], wave: [[-30, 92], [70, -34]] };
  const [hl, hr] = POSES[pose] || POSES.stand;
  const shL = [128, 208], shR = [172, 208];
  const arm = (sh, h) => { const ex = sh[0] + h[0] * .5 + (h[0] < 0 ? -8 : 8), ey = sh[1] + h[1] * .5; const hx = sh[0] + h[0], hy = sh[1] + h[1];
    return `<path d="M${sh[0]} ${sh[1]} Q${ex} ${ey} ${hx} ${hy}" stroke="${ink}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="${hx}" cy="${hy}" r="11" fill="${P.white}" stroke="${ink}" stroke-width="3.5"/>`; };
  const ex = look * 5;
  const eyes = blink ? `<path d="M${120 + ex} 122 h16 M${164 + ex} 122 h16" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`
    : face === 'happy' ? `<path d="M${118 + ex} 124 q10 -12 20 0 M${162 + ex} 124 q10 -12 20 0" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${128 + ex}" cy="${122}" r="${face === 'shock' ? 7 : 5.5}" fill="${ink}"/><circle cx="${172 + ex}" cy="122" r="${face === 'shock' ? 7 : 5.5}" fill="${ink}"/>`;
  const mouth = { neutral: talk ? `<ellipse cx="150" cy="166" rx="8" ry="6" fill="#8a2f36"/>` : `<path d="M140 165 q10 5 20 0" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    happy: `<path d="M134 158 q16 ${talk ? 26 : 20} 32 0 z" fill="#8a2f36"/>`,
    shock: `<ellipse cx="150" cy="168" rx="9" ry="${talk ? 15 : 12}" fill="#8a2f36"/><ellipse cx="150" cy="174" rx="5" ry="4" fill="#e0707a"/>`,
    worried: `<path d="M138 170 q12 -9 24 0" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    sad: `<path d="M138 172 q12 -11 24 0" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` }[face] || '';
  const brows = { worried: `<path d="M116 96 l22 -6 M184 96 l-22 -6"/>`, sad: `<path d="M116 92 l22 6 M184 92 l-22 6"/>`, shock: `<path d="M116 92 q12 -10 24 0 M160 92 q12 -10 24 0"/>` }[face] || '';
  return `<svg viewBox="0 0 300 470" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="150" cy="456" rx="62" ry="10" fill="${P.shadow}"/>
    <path d="M138 318 L136 432 M162 318 L164 432" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <path d="M118 436 q0 -14 18 -14 q12 0 14 14 z M150 436 q2 -14 14 -14 q18 0 18 14 z" fill="${P.teal}"/>
    <path d="M122 204 Q150 190 178 204 L188 318 Q150 330 112 318 Z" fill="${shirt}"/>
    <path d="M160 200 Q174 206 178 210 L188 318 Q176 322 166 323 Z" fill="${mix(shirt, '#000000', .1)}"/>
    ${arm(shL, hl)}${arm(shR, hr)}
    <circle cx="150" cy="128" r="64" fill="${skin}"/><path d="M190 80 A64 64 0 0 1 196 172 A70 70 0 0 0 190 80" fill="${mix(skin, '#000000', .06)}"/>
    <ellipse cx="114" cy="150" rx="11" ry="7" fill="${P.pink}" opacity=".7"/><ellipse cx="186" cy="150" rx="11" ry="7" fill="${P.pink}" opacity=".7"/>
    <g fill="none" stroke="${ink}" stroke-width="7"><circle cx="128" cy="122" r="20"/><circle cx="172" cy="122" r="20"/><path d="M148 122 h4 M108 120 l-16 -4 M192 120 l16 -4"/></g>
    <g stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none">${brows}</g>
    ${eyes}${mouth}
  </svg>`;
}

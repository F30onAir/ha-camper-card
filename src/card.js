/* Camper Card: die Karte selbst. Zeichnet die Seitenansicht und die Ansicht zum Ausrichten. */
import { STRINGS, langOf } from './i18n.js';
import { V, TYPE_NAME } from './vehicles.js';
import { DEG, calcLeveling, round5, nearestStep, toDegrees, correctTilt } from './leveling.js';
import { chargeSources, batteryHours, solarTotal, toW, inW, powerW, unitFits, toKWh, numState, decimalsOf, limitOf } from './sources.js';
import { climateInfo } from './climate.js';
import { AL_MODES, alarmModes, alarmKind, alarmNeedsCode, openSensors, isAlarmo, alarmRemaining, forceMode, alarmCall } from './alarm.js';
import { depCheck, pruneTicks, TICK_MS } from './departure.js';
import { normalizeConfig, ENTITY_KEYS, CFG_OF, BOOL_KEYS } from './config.js';

const VERSION = '__VERSION__';
const EX = 2.5, MAXA = 7, BUB = 20, HOLD_MS = 900;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Kontext des laufenden Zeichnens. Wird nur während _render() gesetzt, damit die Zeichenfunktionen kurz bleiben. */
let C = null;
const t = (k) => (STRINGS[C.lang] && STRINGS[C.lang][k]) ?? STRINGS.en[k] ?? k;
const nf = (v, d = 0) => new Intl.NumberFormat(C.locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
const sgn = (v, d = 1) => { const r = +v.toFixed(d); return (r > 0 ? '+' : r < 0 ? '−' : '') + nf(Math.abs(r), d); };
const cm = (v) => { const r = round5(v); return nf(r, Number.isInteger(r) ? 0 : 1) + ' cm'; };
const st = (k) => { let r = C.raw[k] || 'none'; if (r === 'off' && C.cfg.offline === 'hide') r = 'none'; if (k === 'grey' && C.cfg.vehicle === 'caravan') r = 'none'; return r; };
const val = (k) => C.v[k];
const unitOf = (k, d) => C.unit[k] || d;
const pct = (k) => clamp(val(k), 0, 100);
const visA = () => clamp(-C.anim.p * EX, -MAXA, MAXA);
const miniP = () => clamp(-C.anim.p * EX, -14, 14);
const miniR = () => clamp(-C.anim.r * EX, -14, 14);
const isOff = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
/* Beschriftung einer Kachel oder eines Schalters: eigener Name, sonst Standardtext. Bei zwei Gasflaschen „Gas 1“ und „Gas 2“. */
const twoGas = () => !!(C.cfg.entities.gas && C.cfg.entities.gas2);
const twoSolar = () => !!(C.cfg.entities.solar && C.cfg.entities.solar2);
function nameOf(k, def) {
  const own = C.cfg.names && C.cfg.names[k];
  if (own) return esc(own);
  if (k === 'gas2') return twoGas() ? `${t('gas')} 2` : t('gas');
  if (k === 'gas' && twoGas()) return `${t('gas')} 1`;
  if (k === 'solar2') return twoSolar() ? `${t('solar')} 2` : t('solar');
  if (k === 'solar' && twoSolar()) return `${t('solar')} 1`;
  return def !== undefined ? def : t(k);
}
/* Kurzname im Tank der Seitenansicht: eigener Name nur, wenn er kurz genug ist. */
const shortOf = (k, def) => { const own = C.cfg.names && C.cfg.names[k]; return own ? (own.length <= 10 ? esc(own) : '') : def; };
/* Temperatur in °C, auch wenn der Sensor in °F misst. */
const degC = (k) => (/F/.test(unitOf(k, '°C')) ? (val(k) - 32) * 5 / 9 : val(k));
/* Frostgefahr für einen Tank mit Wasser. Für Tanks im Aufbau zählt zuerst die Innentemperatur, für Tanks unter dem Boden
   zuerst die Außentemperatur. Ergebnis: Schlüssel der maßgeblichen Temperatur oder null. */
function frostOf(k) {
  const b = C.d[k];
  if (!C.cfg.frost_warning || !b || st(k) !== 'ok' || val(k) <= 2) return null;
  for (const tk of b.under ? ['tempOut', 'tempIn'] : ['tempIn', 'tempOut']) if (st(tk) === 'ok') return degC(tk) < C.cfg.frost_temp ? tk : null;
  return null;
}
/* Zahl und Einheit mit festem Leerzeichen, damit die Einheit nicht allein in die nächste Zeile rutscht. */
const NB = '\u00a0';
const frostTxt = (tk) => `${t('frost')} · ${nf(val(tk), 1)}${NB}${esc(unitOf(tk, '°C'))}`;
/* Dauer kurz und lesbar: Minuten, halbe Stunden, Stunden, Tage. */
function dur(h) {
  if (h < 0.95) return `${Math.min(55, Math.max(5, Math.round(h * 12) * 5))}${NB}${t('uMin')}`;
  if (h < 10) { const r = Math.max(1, Math.round(h * 2) / 2); return `${nf(r, Number.isInteger(r) ? 0 : 1)}${NB}${t('uH')}`; }
  if (h < 48) return `${nf(Math.round(h))}${NB}${t('uH')}`;
  const d = Math.round(h / 24);
  return d > 30 ? t('over30') : `${nf(d)}${NB}${t('uDays')}`;
}
/* Restlaufzeit der Batterie als Text, leer ohne Kapazität, in Ruhe oder wenn ein Wert fehlt. */
function runTxt() {
  if (st('battery') !== 'ok' || st('power') !== 'ok') return '';
  const r = batteryHours(val('battery'), val('power'), unitOf('power', 'W'), C.cfg.battery_capacity, C.cfg.battery_voltage);
  return r ? t(r.charging ? 'runFull' : 'runLeft').replace('{}', dur(r.hours)) : '';
}

/** Liest die zugewiesenen Entitäten: Zustand je Schlüssel ('none', 'off', 'ok', 'bad' bei unpassender Einheit), Werte und Einheiten. */
function readStates(hass, cfg) {
  const out = { st: {}, v: {}, unit: {}, al: null };
  for (const [ck, k] of Object.entries(ENTITY_KEYS)) {
    const id = cfg.entities[ck];
    if (!id) { out.st[k] = 'none'; continue; }
    const s = hass.states[id];
    if (isOff(s)) { out.st[k] = 'off'; continue; }
    if (k === 'alarm') { out.st[k] = 'ok'; out.v[k] = s.state; out.al = { a: s.attributes || {}, lc: s.last_changed }; continue; }
    if (BOOL_KEYS.has(k)) { out.st[k] = 'ok'; out.v[k] = s.state === 'on'; continue; }
    const n = parseFloat(s.state);
    if (!Number.isFinite(n)) { out.st[k] = 'off'; continue; }
    const u = s.attributes && s.attributes.unit_of_measurement;
    if (!unitFits(k, u)) { out.st[k] = 'bad'; out.unit[k] = u; continue; }
    out.st[k] = 'ok'; [out.v[k], out.unit[k]] = inW(k, n, u);
  }
  for (const [k, ak] of [['gas', 'gas_availability'], ['gas2', 'gas2_availability']]) {
    const ga = cfg.entities[ak];
    if (ga && out.st[k] === 'ok' && isOff(hass.states[ga])) out.st[k] = 'off';
  }
  return out;
}

/* ---------- Symbole (Linien-Icons, damit die Karte ohne Internet und ohne Icon-Paket auskommt) ---------- */
const IC = {
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21.5 10.5v3"/><path d="M6.5 10.5v3M10 10.5v3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  grey: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9 14c1-1 2-1 3 0s2 1 3 0"/>',
  gas: '<path d="M9.5 3h5M10.5 3v3M13.5 3v3"/><rect x="6.5" y="6" width="11" height="15" rx="3.5"/>',
  temp: '<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/>',
  fridge: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>',
  pump: '<path d="M4 9h9a4 4 0 0 1 4 4v1"/><path d="M9 9V5M6 5h6"/><path d="M17 17s1.6 1.8 1.6 3a1.6 1.6 0 0 1-3.2 0c0-1.2 1.6-3 1.6-3z"/>',
  bulb: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  lamp: '<path d="M5 21h14M12 21V10"/><path d="M8 10h8l-1.5-6h-5z"/>',
  plug: '<path d="M9 3v5M15 3v5"/><path d="M6.5 8h11v3a5.5 5.5 0 0 1-11 0z"/><path d="M12 16.5V21"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.4v.1"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  hum: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9.6 16.6l4.8-5.2"/><circle cx="9.9" cy="12.4" r=".8"/><circle cx="14.1" cy="15.8" r=".8"/>',
  power: '<path d="M12 3.5v8"/><path d="M7 6.8a7 7 0 1 0 10 0"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.2 2.9 7.9 7 9.5 4.1-1.6 7-5.3 7-9.5V6z"/>',
};
IC.flame = '<path d="M12 3c.6 3.4 5.5 5.6 5.5 10.6A5.5 5.5 0 0 1 12 19.5a5.5 5.5 0 0 1-5.5-5.9c0-2 .9-3.4 2-4.6.3 1.4 1 2.2 1.8 2.6C10 8.6 10.4 5.4 12 3z"/>';
IC.gauge = '<path d="M4.5 18a9 9 0 1 1 15 0"/><path d="M12 14l4-4.5"/><circle cx="12" cy="14" r="1.4"/>';
IC.door = '<path d="M7 21V4h10v17M4 21h16"/><path d="M14 12.5v.1"/>';
IC.shieldOk = IC.shield + '<path d="M9 12l2.2 2.2L15.5 10"/>';
IC.shieldAl = IC.shield + '<path d="M12 8v4.5M12 15.6v.1"/>';
const ic = (n, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- Seitenansicht ---------- */
const rr = (x, y, w, h, r, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" ${a}/>`;
function windowEl(w, on, i) {
  const r = w.r || 6;
  const glow = on ? rr(w.x - 3, w.y - 3, w.w + 6, w.h + 6, r + 3, 'fill="var(--c-light)" opacity=".42" filter="url(#fGlow)"') : '';
  const glass = on ? `${rr(w.x, w.y, w.w, w.h, r, 'fill="url(#gWarm)"')}${rr(w.x, w.y, w.w, w.h, r, 'fill="url(#gTint)" opacity=".2"')}
      ${rr(w.x + 3, w.y + 3, w.w - 6, Math.max(4, w.h * 0.16), Math.max(2, r - 3), 'fill="#8a4f14" opacity=".2"')}`
    : rr(w.x, w.y, w.w, w.h, r, 'fill="url(#gGlass)"');
  const refl = `<path d="M${w.x + w.w * 0.12} ${w.y + w.h} L${w.x + w.w * 0.38} ${w.y} L${w.x + w.w * 0.5} ${w.y} L${w.x + w.w * 0.24} ${w.y + w.h} Z" fill="#fff" opacity=".1"/>`;
  return `${glow}<clipPath id="cw${i}">${rr(w.x, w.y, w.w, w.h, r)}</clipPath>${glass}<g clip-path="url(#cw${i})">${refl}</g>${rr(w.x, w.y, w.w, w.h, r, 'fill="none" stroke="var(--frame)" stroke-width="3"')}`;
}
function doorEl(D, on, i) {
  return `${rr(D.x, D.y, D.w, D.h, D.r, `fill="${D.slide ? 'none' : 'url(#gBody)'}" stroke="var(--body-line)" stroke-width="1.3"`)}
    ${windowEl(D.win, on, i)}
    ${D.slide ? rr(D.x + 8, D.y + D.h * 0.52, 16, 4, 2, 'fill="var(--frame)" opacity=".8"') : rr(D.x + D.w - 11, D.y + D.h * 0.52, 4, 16, 2, 'fill="var(--frame)" opacity=".8"')}
    ${D.slide ? '' : rr(D.x + 5, D.y + D.h + 6, D.w - 10, 5, 2, 'fill="var(--plastic)"')}`;
}
function hatchEl(h) {
  return rr(h.x, h.y, h.w, h.h, h.r, 'fill="none" stroke="var(--body-line)" stroke-width="1.1"')
    + (h.lock ? rr(h.x + h.w - 14, h.y + h.h / 2 - 3, 8, 6, 2, 'fill="var(--frame)" opacity=".7"') : rr(h.x + h.w / 2 - 4, h.y + 4, 8, 4, 2, 'fill="var(--frame)" opacity=".6"'));
}
/* Lüftungsgitter (zum Beispiel Kühlschrank) und Markisenkassette an der Dachkante */
function ventEl(g) {
  let l = ''; for (let y = g.y + 4; y < g.y + g.h - 2; y += 4) l += `<line x1="${g.x + 4}" y1="${y}" x2="${g.x + g.w - 4}" y2="${y}"/>`;
  return `${rr(g.x, g.y, g.w, g.h, 3, 'fill="var(--plastic)"')}<g stroke="var(--body-line)" stroke-width="1.2" opacity=".8">${l}</g>`;
}
function awningEl(A) {
  return `${rr(A.x, A.y, A.w, A.h, A.h / 2, 'fill="var(--metal)" stroke="var(--body-line)" stroke-width="1.1"')}
    ${rr(A.x + 6, A.y + 2.5, A.w - 12, 2, 1, 'fill="#fff" opacity=".35"')}${rr(A.x + A.w - 8, A.y - 1, 8, A.h + 2, 3, 'fill="var(--plastic)"')}`;
}
function skylightEl(k, y) {
  return `<path d="M${k.x} ${y + 1} Q${k.x + 2} ${y - 7} ${k.x + 9} ${y - 7} L${k.x + k.w - 9} ${y - 7} Q${k.x + k.w - 2} ${y - 7} ${k.x + k.w} ${y + 1} Z" fill="var(--cut-a)" stroke="var(--body-line)" stroke-width="1.2"/>
  <path d="M${k.x + 8} ${y - 4} L${k.x + k.w * 0.45} ${y - 4}" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`;
}
function wheelEl(x, cy, r) {
  const rim = r * 0.6; let sp = '';
  for (let k = 0; k < 5; k++) { const a = k * 72 * DEG - Math.PI / 2; sp += `<line x1="${x}" y1="${cy}" x2="${(x + Math.cos(a) * rim * 0.84).toFixed(1)}" y2="${(cy + Math.sin(a) * rim * 0.84).toFixed(1)}"/>`; }
  return `<circle cx="${x}" cy="${cy}" r="${r}" fill="url(#gTire)"/>
    <circle cx="${x}" cy="${cy}" r="${r - 3.5}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1"/>
    <circle cx="${x}" cy="${cy}" r="${rim}" fill="url(#gRim)" stroke="var(--frame)" stroke-width="1"/>
    <g stroke="var(--rim-2)" stroke-width="${(r * 0.12).toFixed(1)}" stroke-linecap="round">${sp}</g>
    <circle cx="${x}" cy="${cy}" r="${(r * 0.17).toFixed(1)}" fill="var(--metal)" stroke="var(--frame)" stroke-width=".8"/>`;
}
function towEl(d) {
  const T = d.tow, y = T.y, j = T.jockey, h = T.hitch;
  return `<path d="${T.beam}" fill="var(--metal)"/>
    ${rr(j - 4, y - 6, 8, 270 - y + 6, 2, 'fill="var(--metal)"')}${rr(j - 7, y - 4, 14, 10, 2, 'fill="var(--plastic)"')}${rr(j - 6, 266, 12, 9, 2, 'fill="var(--plastic)"')}
    <circle cx="${j}" cy="275" r="11" fill="url(#gTire)"/><circle cx="${j}" cy="275" r="4.5" fill="var(--rim)"/>
    <path d="M${h - 12} ${y - 6} L${h + 8} ${y - 6} Q${h + 18} ${y - 6} ${h + 18} ${y + 2} L${h + 18} ${y + 5} Q${h + 18} ${y + 9} ${h + 14} ${y + 9} L${h - 12} ${y + 9} Z" fill="var(--plastic)"/>
    <path d="M${h - 8} ${y - 6} L${h - 26} ${y - 15}" stroke="var(--plastic)" stroke-width="4" stroke-linecap="round"/>
    <path d="${T.cover}" fill="url(#gBody)" stroke="var(--body-line)" stroke-width="1.2"/>
    ${d.steadies.map((x) => `<path d="M${x} ${d.bottom} L${x + 20} ${d.bottom} L${x + 26} ${d.bottom + 7} L${x + 6} ${d.bottom + 7} Z" fill="var(--plastic)"/>`).join('')}`;
}
function popupEl(P) {
  let pl = ''; const k = (P.fy - P.hy) / (P.fx - P.hx);
  for (let x = P.hx + 34; x < P.fx; x += 36) pl += `<line x1="${x}" y1="${P.hy + 1}" x2="${x}" y2="${(P.hy + (x - P.hx) * k + 3).toFixed(1)}"/>`;
  return `<path d="${P.fabric}" fill="var(--tent)" stroke="var(--tent-line)" stroke-width="1"/>
    <g stroke="var(--tent-line)" stroke-width="1" opacity=".55">${pl}</g>
    ${rr(P.win.x, P.win.y, P.win.w, P.win.h, 4, 'fill="var(--glass-b)" opacity=".7" stroke="var(--tent-line)"')}
    <path d="${P.shell}" stroke="var(--body-line)" stroke-width="10" stroke-linecap="round"/>
    <path d="${P.shell}" stroke="var(--body)" stroke-width="8" stroke-linecap="round"/>`;
}
function cutEl(c, i) {
  return `<clipPath id="cc${i}">${rr(c.x, c.y, c.w, c.h, c.r)}</clipPath>${rr(c.x, c.y, c.w, c.h, c.r, 'fill="url(#gCut)"')}
    <g clip-path="url(#cc${i})">${rr(c.x, c.y, c.w, 14, 0, 'fill="url(#gCutShade)"')}${rr(c.x, c.y + c.h - 6, c.w, 6, 0, 'fill="var(--cut-line)" opacity=".55"')}</g>
    ${rr(c.x, c.y, c.w, c.h, c.r, 'fill="none" stroke="var(--body-hi)" stroke-width="3.5"')}
    ${rr(c.x - 1.5, c.y - 1.5, c.w + 3, c.h + 3, c.r + 1.5, 'fill="none" stroke="var(--body-line)" stroke-width="1"')}`;
}
function tankEl(id, b, color, p, state, shortName, warn) {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, a = visA(), r = b.under ? 6 : 9;
  let inner = '';
  if (state === 'ok' && p > 0) {
    const ly = b.y + b.h * (1 - p / 100);
    inner = `<g clip-path="url(#ct${id})"><g class="counter" data-cx="${cx}" data-cy="${cy}" transform="rotate(${-a} ${cx} ${cy})">
      ${rr(b.x - 80, ly, b.w + 160, b.h + 80, 0, `fill="${color}"`)}${rr(b.x - 80, ly, b.w + 160, b.h + 80, 0, 'fill="url(#gLiquid)"')}
      <line x1="${b.x - 80}" y1="${ly + 0.8}" x2="${b.x + b.w + 80}" y2="${ly + 0.8}" stroke="#fff" stroke-opacity=".65" stroke-width="1.6"/></g></g>`;
  }
  if (state === 'off') inner = `<g clip-path="url(#ct${id})">${rr(b.x, b.y, b.w, b.h, 0, 'fill="url(#pHatch)"')}</g>`;
  const fit = b.under ? `<path d="M${b.x + 12} ${b.y - 6} L${b.x + 12} ${b.y + b.h} M${b.x + b.w - 12} ${b.y - 6} L${b.x + b.w - 12} ${b.y + b.h}" stroke="var(--metal)" stroke-width="3"/>`
    : rr(b.x + b.w * 0.7, b.y - 5, 12, 6, 2, 'fill="var(--tank-line)"');
  const line = warn ? 'var(--c-warn)' : 'var(--tank-line)';
  const label = state === 'off' ? `<text class="pct${b.under ? ' not-small' : ''}" x="${cx}" y="${cy}" style="font-weight:500">${t('offline')}</text>`
    : `<text class="pct not-small" x="${cx}" y="${cy}">${b.w >= 76 && shortName ? shortName + ' ' : ''}${nf(p)} %</text>${b.under ? '' : `<text class="pct only-small" x="${cx}" y="${cy}">${nf(p)} %</text>`}`;
  return `<clipPath id="ct${id}">${rr(b.x, b.y, b.w, b.h, r)}</clipPath>${b.under ? '' : fit}${rr(b.x, b.y, b.w, b.h, r, 'fill="var(--tank)"')}${inner}
    ${rr(b.x + 5, b.y + 4, Math.max(5, b.w * 0.07), b.h - 8, 2.5, 'fill="#fff" opacity=".28"')}${b.under ? fit : ''}
    ${rr(b.x, b.y, b.w, b.h, r, `fill="none" stroke="${line}" stroke-width="${warn ? 2.2 : 1.3}"`)}${label}`;
}
function gasEl(id, b, p, state, warn) {
  const x = b.x, y = b.y, w = b.w, h = b.h, top = y + 13, bot = y + h - 5, cx = x + w / 2, cyb = (top + bot) / 2, a = visA();
  const body = `M${x} ${top + 9} Q${x} ${top} ${x + 9} ${top} L${x + w - 9} ${top} Q${x + w} ${top} ${x + w} ${top + 9} L${x + w} ${bot - 3} Q${x + w} ${bot} ${x + w - 3} ${bot} L${x + 3} ${bot} Q${x} ${bot} ${x} ${bot - 3} Z`;
  let inner = '';
  if (state === 'ok' && p > 0) {
    const ly = top + (bot - top) * (1 - p / 100);
    inner = `<g clip-path="url(#ctGas${id})"><g class="counter" data-cx="${cx}" data-cy="${cyb}" transform="rotate(${-a} ${cx} ${cyb})">${rr(x - 40, ly, w + 80, h + 40, 0, 'fill="var(--c-gas)"')}${rr(x - 40, ly, w + 80, h + 40, 0, 'fill="url(#gLiquid)"')}</g></g>`;
  }
  if (state === 'off') inner = `<g clip-path="url(#ctGas${id})">${rr(x, top, w, bot - top, 0, 'fill="url(#pHatch)"')}</g>`;
  const line = warn ? 'var(--c-warn)' : 'var(--tank-line)';
  const txt = state === 'ok' ? `<text class="pct not-small" x="${cx}" y="${cyb + 2}">${nf(p)}</text>` : '';
  return `<clipPath id="ctGas${id}"><path d="${body}"/></clipPath>
    <path d="M${x + 5} ${top} L${x + 5} ${y + 5} Q${x + 5} ${y + 2} ${x + 8} ${y + 2} L${x + w - 8} ${y + 2} Q${x + w - 5} ${y + 2} ${x + w - 5} ${y + 5} L${x + w - 5} ${top}" fill="none" stroke="var(--metal)" stroke-width="2.4"/>
    ${rr(cx - 3, y + 5, 6, top - y - 4, 1.5, 'fill="var(--plastic)"')}<path d="${body}" fill="var(--tank)"/>${inner}
    ${rr(x + 4, top + 5, 4, bot - top - 10, 2, 'fill="#fff" opacity=".28"')}<path d="${body}" fill="none" stroke="${line}" stroke-width="${warn ? 2.2 : 1.3}"/>
    ${rr(x + 3, bot, w - 6, 5, 1.5, 'fill="var(--metal)"')}${txt}`;
}
const batColor = (p) => p < 20 ? 'var(--c-bat-low)' : p < 40 ? 'var(--c-bat-mid)' : 'var(--c-bat)';
function batEl(b, p, state, charging) {
  const bx = b.x, by = b.y + 4, bw = b.w, bh = b.h - 4, wx = bx + 5, wy = by + 9, ww = bw - 10, wh = bh - 14, cx = bx + bw / 2, cy = wy + wh / 2;
  const fill = state === 'ok' ? rr(wx, wy, ww * clamp(p, 0, 100) / 100, wh, 3, `fill="${batColor(p)}"`) : rr(wx, wy, ww, wh, 3, 'fill="url(#pHatch)"');
  const bolt = (state === 'ok' && charging) ? `<path class="not-small" d="M${wx + 7} ${cy - 7} l-4.5 8 h3.6 l-1.3 6 l5.4 -8.6 h-3.6 l1.3 -5.4 z" fill="var(--frame)"/>` : '';
  const lbl = state === 'ok' ? `<text class="pct not-small" x="${cx + (charging ? 6 : 0)}" y="${cy}">${nf(p)} %</text><text class="pct only-small" x="${cx}" y="${cy}">${nf(p)}</text>`
    : `<text class="pct not-small" x="${cx}" y="${cy}" style="font-weight:500">${t('offline')}</text><text class="pct only-small" x="${cx}" y="${cy}">–</text>`;
  return `${rr(bx + 7, b.y, 9, 6, 2, 'fill="#d4443a"')}${rr(bx + bw - 16, b.y, 9, 6, 2, 'fill="#2a2f35"')}
    ${rr(bx, by, bw, bh, 5, 'fill="url(#gBat)" stroke="var(--frame)" stroke-width="1"')}${rr(bx + 5, by + 3, bw - 10, 2, 1, 'fill="#fff" opacity=".18"')}
    ${rr(wx, wy, ww, wh, 3, 'fill="var(--tank)"')}${fill}${bolt}${lbl}`;
}
function solarEl(d, state, w, unit, bad) {
  const s = d.solar, x = s.x, y = s.y, wd = s.w, on = state === 'ok' && toW(w, unit) > 5, dx = 14, hg = 12;
  let cells = ''; for (let i = 1; i < 6; i++) { const px = x + wd * i / 6; cells += `<line x1="${px}" y1="${y - 2}" x2="${px - dx}" y2="${y - 2 - hg}"/>`; }
  const rot = s.rot ? `transform="rotate(${s.rot} ${x} ${y})"` : '';
  const lbl = state === 'off' ? (bad ? '–' : t('offline')) : `${nf(w)} ${esc(unit)}`;
  return `<g ${rot}><path d="M${x + 6} ${y} L${x + 6} ${y - 3} M${x + wd - 8} ${y} L${x + wd - 8} ${y - 3}" stroke="var(--metal)" stroke-width="3"/>
    <path d="M${x} ${y - 2} L${x + wd} ${y - 2} L${x + wd - dx} ${y - 2 - hg} L${x - dx} ${y - 2 - hg} Z" fill="${state === 'off' ? 'var(--cut-line)' : 'url(#gSolar)'}" stroke="var(--rim-2)" stroke-width="1.6" stroke-linejoin="round"/>
    <g stroke="rgba(255,255,255,.28)" stroke-width=".9">${cells}<line x1="${x - dx / 2}" y1="${y - 2 - hg / 2}" x2="${x + wd - dx / 2}" y2="${y - 2 - hg / 2}"/></g>
    ${on ? `<path d="M${x + wd * 0.16} ${y - 2} L${x + wd * 0.3} ${y - 2} L${x + wd * 0.3 - dx} ${y - 2 - hg} L${x + wd * 0.16 - dx} ${y - 2 - hg} Z" fill="#fff" opacity=".2"/>` : ''}
    <text class="scene-val" x="${x + wd / 2 - dx / 2}" y="${y - 2 - hg - 9}">${lbl}</text></g>`;
}
/* Solar: eine Quelle wie bisher, zwei Quellen (z. B. Dach und Solartasche) als Summe in W.
   ks: zugewiesene Quellen, w: Summe in W, show/unit: Wert und Einheit für die Anzeige. */
function solarSum() {
  const ks = ['solar', 'solar2'].filter((k) => st(k) !== 'none');
  const r = solarTotal(ks.map((k) => ({ st: st(k), v: val(k), unit: unitOf(k, 'W') })));
  const one = ks.length === 1 && r.st === 'ok', bad = ks.filter((k) => st(k) === 'bad');
  return { ...r, ks, bad, show: one ? val(ks[0]) : r.w, unit: one ? unitOf(ks[0], 'W') : 'W' };
}
/* Solarertrag heute als „heute 1,2 kWh“, bei zwei Quellen die Summe. Offline-Quellen zählen nicht mit. Ergebnis { txt, val, unit, st }. */
function solarToday() {
  const ks = ['solarE', 'solar2E'].filter((k) => st(k) !== 'none'), ok = ks.filter((k) => st(k) === 'ok'), bad = ks.find((k) => st(k) === 'bad');
  if (!ks.length) return { st: 'none', txt: '' };
  if (bad) return { st: 'bad', k: bad, txt: t('badEnergy').replace('{}', esc(unitOf(bad, ''))) };
  if (!ok.length) return { st: 'off', k: ks[0], txt: t('today').replace('{}', t('offline')) };
  const e = ok.reduce((s, k) => s + toKWh(val(k), unitOf(k, '')), 0), wh = Math.abs(e) < 1;
  const v = wh ? nf(e * 1000) : nf(e, 1), unit = wh ? 'Wh' : 'kWh';
  return { st: 'ok', k: ok[0], val: v, unit, txt: t('today').replace('{}', `${v}${NB}${unit}`) };
}
/* Batterieleistung in W für Schwellen und Ladeerkennung. Die Anzeige bleibt in der Einheit des Sensors (etwa A). */
const batW = () => powerW(val('power'), unitOf('power', 'W'), C.cfg.battery_voltage);
function sources() {
  // Ausgeblendete Offline-Sensoren bleiben für die Erkennung zugewiesen.
  const solar = solarTotal(['solar', 'solar2'].map((k) => ({ st: C.raw[k], v: val(k), unit: unitOf(k, 'W') })));
  const src = chargeSources({ ...C.raw, solar: solar.st },
    { ...C.v, power: batW(), solar: solar.w }, C.cfg.charger_min_power);
  if (src.charger === 'off' && C.cfg.offline === 'hide') src.charger = 'none';
  return src;
}
function srcText(src) {
  if (!src.batCharging) return '';
  if (src.solarActive && src.chargerActive) return t('viaBoth');
  if (src.solarActive) return t('viaSolar');
  if (src.chargerActive) return t('viaCharger');
  return src.unknown ? t('srcUnknown') : '';
}
/* Alarmanlage: Farbe je Zustand und kleines Schild an der Tür der Seitenansicht. */
const AL_COLOR = { armed: 'var(--c-ok)', arming: 'var(--c-bat-mid)', pending: 'var(--c-bat-mid)', disarming: 'var(--c-bat-mid)', triggered: 'var(--c-bat-low)' };
const alKind = () => (st('alarm') === 'ok' ? alarmKind(val('alarm')) : 'off');
function shieldEl(D) {
  const k = alKind(), c = AL_COLOR[k], x = D.x + D.w / 2 - 14, y = D.win.y + D.win.h + 10;
  const mark = k === 'armed' ? 'M9 12l2.2 2.2L15.5 10' : k === 'triggered' ? 'M12 8v4.5M12 15.6v.1' : '';
  return `<g class="${k === 'triggered' ? 'al-pulse' : ''}" transform="translate(${x} ${y}) scale(1.18)"><path d="${IC.shield.slice(9, -3)}" fill="${c || 'var(--body)'}" stroke="${c ? 'var(--body)' : 'var(--metal)'}" stroke-width="${c ? 1.6 : 2}" stroke-linejoin="round"/>${mark ? `<path d="${mark}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`;
}
function inletEl(d, active) {
  const { x, y } = d.inlet;
  return `${active ? `<path d="${d.cable}" fill="none" stroke="var(--tire)" stroke-width="3.5" stroke-linecap="round"/>` : ''}
    <circle cx="${x}" cy="${y}" r="8" fill="var(--body-shade)" stroke="var(--body-line)" stroke-width="1.2"/>
    <circle cx="${x}" cy="${y}" r="4.5" fill="${active ? 'var(--c-grid)' : 'var(--metal)'}"/>`;
}
function vehicleEl(d) {
  const fresh = st('fresh'), grey = st('grey'), bat = st('battery'), SO = solarSum(), sol = SO.st;
  const liOn = st('lightIn') === 'ok' && val('lightIn'), loOn = st('lightOut') === 'ok' && val('lightOut');
  const W = d.wheel, cy = 286 - W.r, src = sources();
  let s = `<ellipse cx="${(d.ext[0] + d.ext[1]) / 2}" cy="287" rx="${(d.ext[1] - d.ext[0]) / 2 + 8}" ry="6" fill="#000" opacity=".25" filter="url(#fSoft)"/>`;
  if (d.tow) s += towEl(d);
  if (d.popup) s += popupEl(d.popup);
  s += `<clipPath id="cBody"><path d="${d.body}"/></clipPath><path d="${d.body}" fill="url(#gBody)"/>
    <g clip-path="url(#cBody)">${rr(0, d.roofY, 900, 44, 0, 'fill="url(#gHi)"')}
      ${d.skirt ? `<path d="${d.skirt}" fill="url(#gSkirt)"/>` : ''}
      ${d.accent ? `<path d="${d.accent}" fill="none" stroke="var(--body-hi)" stroke-width="1.6"/>` : ''}
      ${d.rocker ? `<path d="${d.rocker}" fill="var(--plastic)"/>` : ''}
      ${d.molding ? `<path d="${d.molding}" fill="var(--plastic)" opacity=".85"/>` : ''}
      ${W.xs.map((x) => `<circle cx="${x}" cy="${cy}" r="${W.r + 6}" fill="var(--under)"/>`).join('')}
      ${d.cab && d.cab.seam ? `<path d="${d.cab.seam}" fill="none" stroke="var(--body-line)" stroke-width="1.1"/>` : ''}
    </g><path d="${d.body}" fill="none" stroke="var(--body-line)" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (d.rail) s += `<path d="${d.rail}" fill="none" stroke="var(--body-line)" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`;
  if (d.seams) s += `<path d="${d.seams}" fill="none" stroke="var(--body-line)" stroke-width="1.1" opacity=".75"/>`;
  (d.hatches || []).forEach((h) => { s += hatchEl(h); });
  (d.vents || []).forEach((g) => { s += ventEl(g); });
  (d.handles || []).forEach((g) => { s += rr(g.x, g.y, 16, 4, 2, 'fill="var(--frame)" opacity=".8"'); });
  if (d.awning) s += awningEl(d.awning);
  if (d.filler) s += `<circle cx="${d.filler.x}" cy="${d.filler.y}" r="6.5" fill="var(--body-shade)" stroke="var(--body-line)"/><circle cx="${d.filler.x}" cy="${d.filler.y}" r="3" fill="var(--c-water)" opacity=".75"/>`;
  if (d.frontWin) s += `<path d="${d.frontWin}" fill="url(#gGlass)" stroke="var(--frame)" stroke-width="2.5" stroke-linejoin="round"/>`;
  let i = 0; d.windows.forEach((w) => { s += windowEl(w, liOn, i++); });
  s += doorEl(d.door, liOn, i++);
  if (st('alarm') !== 'none') s += shieldEl(d.door);
  if (d.cab) {
    const K = d.cab;
    s += `<path d="${K.win}" fill="url(#gGlass)" stroke="var(--frame)" stroke-width="2.5" stroke-linejoin="round"/>`;
    if (K.wind) s += `<path d="${K.wind}" fill="url(#gGlass)" stroke="var(--frame)" stroke-width="2" stroke-linejoin="round"/>`;
    if (K.mirror) s += `<path d="${K.mirror}" fill="var(--plastic)"/>`;
    if (K.bumper) s += `<path d="${K.bumper}" fill="var(--plastic)"/>`;
    if (K.head) s += rr(K.head.x, K.head.y, K.head.w, K.head.h, 4, 'fill="#fff7dc" stroke="var(--frame)" stroke-width="1"');
    if (K.headPath) s += `<path d="${K.headPath}" fill="#fff7dc" stroke="var(--frame)" stroke-width="1" stroke-linejoin="round"/>`;
    if (K.ind) s += `<circle cx="${K.ind.x}" cy="${K.ind.y}" r="2.6" fill="#f0a63a"/>`;
  }
  if (d.rearBumper) s += `<path d="${d.rearBumper}" fill="var(--plastic)"/>`;
  (d.skylights || []).forEach((k) => { s += skylightEl(k, d.roofY); });
  const T = d.tail; s += rr(T.x, T.y, T.w, T.h, 2.5, 'fill="#d4443a"') + rr(T.x, T.y + 3, T.w, T.h * 0.3, 2, 'fill="#fff" opacity=".35"');
  if (d.marker) s += `<circle cx="${d.marker.x}" cy="${d.marker.y}" r="3" fill="#f0a63a"/>`;
  if (st('lightOut') !== 'none') {
    const L = d.lamp;
    if (loOn) s += `<path d="M${L.x - 4} ${L.y + 5} L${L.x + 4} ${L.y + 5} L${L.x + 96} 286 L${L.x - 96} 286 Z" fill="url(#gCone)"/><ellipse cx="${L.x}" cy="286" rx="100" ry="6" fill="var(--c-light)" opacity=".45"/>`;
    s += rr(L.x - 8, L.y, 16, 6, 3, `fill="${loOn ? '#ffe2a0' : 'var(--plastic)'}"`);
  }
  (d.cut || []).forEach((c, j) => { s += cutEl(c, j); });
  (d.wheelhouse || []).forEach((w) => { const yb = w.y + w.h; s += `<path d="M${w.x} ${yb} L${w.x} ${yb - 14} Q${w.x} ${w.y} ${w.x + w.w / 2} ${w.y} Q${w.x + w.w} ${w.y} ${w.x + w.w} ${yb - 14} L${w.x + w.w} ${yb} Z" fill="var(--cut-line)" opacity=".5"/>`; });
  // Frostgefahr: Rand in Warnfarbe und eine kleine Schneeflocke oben rechts im Tank.
  const snow = (b) => `<g class="not-small" transform="translate(${b.x + b.w - 18} ${b.y + 3}) scale(.6)" fill="none" stroke="var(--c-cold)" stroke-width="2.6" stroke-linecap="round">${IC.snow}</g>`;
  if (fresh !== 'none') s += tankEl('Fresh', d.fresh, 'var(--c-water)', fresh === 'ok' ? pct('fresh') : 0, fresh, shortOf('fresh', t('shortFresh')), fresh === 'ok' && (val('fresh') <= 10 || !!frostOf('fresh'))) + (frostOf('fresh') ? snow(d.fresh) : '');
  if (d.grey && grey !== 'none') s += tankEl('Grey', d.grey, 'var(--c-grey)', grey === 'ok' ? pct('grey') : 0, grey, shortOf('grey', t('shortGrey')), grey === 'ok' && (val('grey') >= 85 || !!frostOf('grey'))) + (frostOf('grey') ? snow(d.grey) : '');
  // Gas: eine Flasche an ihrem Platz, zwei schmalere nebeneinander im selben Fach.
  const bottles = ['gas', 'gas2'].filter((k) => st(k) !== 'none');
  const gcx = d.gas.x + d.gas.w / 2, gw = 19;
  const gbox = bottles.length === 2 ? [{ ...d.gas, x: gcx - gw - 1.5, w: gw }, { ...d.gas, x: gcx + 1.5, w: gw }] : [d.gas];
  bottles.forEach((k, j) => { const g = st(k); s += gasEl(j + 1, gbox[j], g === 'ok' ? pct(k) : 0, g, g === 'ok' && val(k) <= 15); });
  if (src.charger !== 'none') s += inletEl(d, src.chargerActive);
  if (bat !== 'none') s += batEl(d.bat, bat === 'ok' ? pct('battery') : 0, bat, src.batCharging);
  if (sol !== 'none') s += solarEl(d, sol, sol === 'ok' ? SO.show : 0, SO.unit, SO.bad.length > 0);
  if (bat !== 'none' && src.batCharging) {
    if (src.solarActive) s += `<path class="flow" data-flow="solar" d="${d.flow}"/>`;
    if (src.chargerActive) s += `<path class="flow c" data-flow="charger" d="${d.cflow}"/>`;
  }
  W.xs.forEach((x) => { s += wheelEl(x, cy, W.r); });
  for (const fx of [d.flare, d.flareRear]) {
    if (fx) s += `<path d="M${fx - W.r - 8} ${cy + 1} A${W.r + 8} ${W.r + 8} 0 0 1 ${fx + W.r + 8} ${cy + 1}" fill="none" stroke="var(--plastic)" stroke-width="6" stroke-linecap="round"/>`;
  }
  return s;
}
function sceneSVG(hasTilt) {
  const d = C.d, a = visA();
  const [x0, y0, x1] = d.vb, vw = x1 - x0, vh = 345 - y0;
  const sc = (c, o) => `style="stop-color:${c}${o !== undefined ? `;stop-opacity:${o}` : ''}"`;
  return `<svg class="scene" data-vb="${vw}" viewBox="${x0} ${y0} ${vw} ${vh}" role="img" aria-label="${esc(t('sideView') + ': ' + d.name[C.lang])}"><defs>
    <linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--body)')}/><stop offset=".6" ${sc('var(--body)')}/><stop offset="1" ${sc('var(--body-shade)')}/></linearGradient>
    <linearGradient id="gHi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--body-hi)', 0.9)}/><stop offset="1" ${sc('var(--body-hi)', 0)}/></linearGradient>
    <linearGradient id="gSkirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--skirt)')}/><stop offset="1" ${sc('var(--skirt-2)')}/></linearGradient>
    <linearGradient id="gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--glass-a)')}/><stop offset="1" ${sc('var(--glass-b)')}/></linearGradient>
    <linearGradient id="gWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6ad"/><stop offset="1" stop-color="#f3a243"/></linearGradient>
    <linearGradient id="gTint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--glass-b)')}/><stop offset="1" ${sc('var(--glass-b)', 0.4)}/></linearGradient>
    <linearGradient id="gCut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--cut-a)')}/><stop offset="1" ${sc('var(--cut-b)')}/></linearGradient>
    <linearGradient id="gCutShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="gLiquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="gBat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5560"/><stop offset="1" stop-color="#2b3239"/></linearGradient>
    <radialGradient id="gTire" cx=".5" cy=".5" r=".5"><stop offset=".62" ${sc('var(--tire-2)')}/><stop offset="1" ${sc('var(--tire)')}/></radialGradient>
    <radialGradient id="gRim" cx=".42" cy=".38" r=".7"><stop offset="0" ${sc('var(--rim)')}/><stop offset="1" ${sc('var(--rim-2)')}/></radialGradient>
    <linearGradient id="gSolar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5688"/><stop offset="1" stop-color="#142c49"/></linearGradient>
    <linearGradient id="gCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--c-light)', 0.5)}/><stop offset="1" ${sc('var(--c-light)', 0.04)}/></linearGradient>
    <linearGradient id="gGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" ${sc('var(--ground)')}/><stop offset="1" ${sc('var(--ground)', 0)}/></linearGradient>
    <pattern id="pHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="8" style="fill:var(--tank-line)" opacity=".5"/></pattern>
    <filter id="fGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="fSoft" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="4"/></filter>
   </defs>
   ${hasTilt ? `<line x1="${x0}" y1="286" x2="${x1}" y2="286" stroke="var(--secondary-text-color)" stroke-width="1" stroke-dasharray="3 6" opacity=".55"/>` : ''}
   <g class="tilt" data-px="${d.pivot}" transform="rotate(${a} ${d.pivot} 286)">
     ${rr(x0 - 300, 286, vw + 600, 70, 0, 'fill="url(#gGround)"')}
     <line x1="${x0 - 300}" y1="286" x2="${x1 + 300}" y2="286" stroke="var(--ground-line)" stroke-width="2"/>
     ${vehicleEl(d)}
   </g></svg>`;
}
function rearSVG() {
  const k = C.cfg.vehicle;
  const body = k === 'caravan' ? '<rect x="28" y="16" width="64" height="50" rx="11" fill="var(--body)" stroke="var(--body-line)" stroke-width="2"/><rect x="40" y="26" width="40" height="15" rx="4" fill="var(--glass-b)"/>'
    : k === 'motorhome' ? '<rect x="28" y="8" width="64" height="58" rx="9" fill="var(--body)" stroke="var(--body-line)" stroke-width="2"/><rect x="40" y="20" width="40" height="15" rx="4" fill="var(--glass-b)"/>'
      : '<path d="M32 66 L32 26 Q33 12 48 12 L72 12 Q87 12 88 26 L88 66 Z" fill="var(--body)" stroke="var(--body-line)" stroke-width="2"/><rect x="42" y="22" width="36" height="15" rx="4" fill="var(--glass-b)"/>';
  return `<svg viewBox="0 0 120 90" aria-hidden="true"><line x1="0" y1="80" x2="120" y2="80" stroke="var(--secondary-text-color)" stroke-width="1.5" stroke-dasharray="3 5" opacity=".6"/>
    <g data-mini="roll" transform="rotate(${miniR()} 60 80)">${body}<rect x="34" y="64" width="11" height="16" rx="3" fill="var(--tire)"/><rect x="75" y="64" width="11" height="16" rx="3" fill="var(--tire)"/></g></svg>`;
}
function sideMiniSVG() {
  const d = C.d;
  return `<svg viewBox="0 0 800 330" aria-hidden="true"><line x1="0" y1="286" x2="800" y2="286" stroke="var(--secondary-text-color)" stroke-width="8" stroke-dasharray="14 24" opacity=".6"/>
   <g data-mini="pitch" data-px="${d.pivot}" transform="rotate(${miniP()} ${d.pivot} 286)"><path d="${d.body}" fill="var(--body)" stroke="var(--body-line)" stroke-width="10"/>
   ${d.tow ? `<path d="M${d.tow.from} ${d.bottom} L${d.tow.hitch} ${d.bottom}" stroke="var(--metal)" stroke-width="12"/><circle cx="${d.tow.jockey}" cy="270" r="16" fill="var(--tire)"/>` : ''}
   ${d.wheel.xs.map((x) => `<circle cx="${x}" cy="${286 - d.wheel.r}" r="${d.wheel.r + 4}" fill="var(--tire)"/>`).join('')}</g></svg>`;
}

/* ---------- Übersicht ---------- */
const barOf = (p, c) => `<div class="t-b"><i style="width:${clamp(p, 0, 100)}%;background:${c}"></i></div>`;
/* Eigene Sensoren haben die Kachel-Schlüssel own0, own1 …, Heizungen und Klimageräte clim0, clim1 … */
const ownOf = (k) => { const m = /^(own|clim)(\d)$/.exec(k); return m ? C.cfg[m[1] === 'own' ? 'sensors' : 'climate'][+m[2]] : null; };
const miOf = (k) => { const o = ownOf(k), id = o ? o.entity : C.cfg.entities[CFG_OF[k]]; return id ? ` data-mi="${esc(id)}" role="button" tabindex="0"` : ''; };
/* icon ist ein Name aus IC oder fertiges Markup (ha-icon). */
const tIcon = (i) => (i[0] === '<' ? i : ic(i, 19));
function tile(k, icon, color, label, v, unit, bar, sub, subWarn) {
  return `<div class="tile" style="--c:${color}" data-tile="${k}"${miOf(k)}><span class="t-i">${tIcon(icon)}</span><span class="t-l">${label}</span><span class="t-v">${v}${unit ? `<small>${esc(unit)}</small>` : ''}</span>${sub ? `<span class="t-s${subWarn ? ' warn' : ''}" data-sub="${k}">${sub}</span>` : ''}${bar || ''}</div>`;
}
const offTile = (k, icon, label, sub) => `<div class="tile off" data-tile="${k}"${miOf(k)}><span class="t-i">${tIcon(icon)}</span><span class="t-l">${label}</span><span class="t-v">${t('offline')}</span>${sub ? `<span class="t-s" data-sub="${k}">${sub}</span>` : ''}</div>`;
/* Unpassender Sensor zugewiesen, zum Beispiel ein Energiezähler als Leistung. Wird auch bei offline: hide gezeigt, denn das muss man korrigieren. */
const badTile = (k, icon, label, hint) => `<div class="tile off" data-tile="${k}"${miOf(k)}><span class="t-i">${tIcon(icon)}</span><span class="t-l">${label}</span><span class="t-v">${t('chkSensor')}</span><span class="t-s warn" data-sub="${k}">${hint}</span></div>`;
const badTxt = (k) => t('badPower').replace('{}', esc(unitOf(k, '')));
const signed = (v, d = 0) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d);
function tilesHTML() {
  const out = [];
  const b = st('battery'), p = st('power'), src = sources(), sTxt = srcText(src);
  if (b === 'none' && p === 'bad') out.push(badTile('power', 'battery', nameOf('battery'), badTxt('power')));
  else if (b === 'off' || (b === 'none' && p === 'off')) out.push(offTile(b === 'off' ? 'battery' : 'power', 'battery', nameOf('battery')));
  else if (b === 'ok') {
    const pw = p === 'ok' ? val('power') : null;
    const pu = unitOf('power', 'W'), unit = pw === null ? '%' : `% · ${signed(pw, /A/.test(pu) && Math.abs(pw) < 100 ? 1 : 0)} ${pu}`, w = pw === null ? 0 : batW();
    const sub = p === 'bad' ? badTxt('power') : [runTxt(), sTxt].filter(Boolean).join(' · ');
    out.push(tile('battery', 'battery', batColor(val('battery')), nameOf('battery') + (pw === null ? '' : ` · ${w > 5 ? t('charging') : w < -5 ? t('discharging') : t('idle')}`), nf(val('battery')), unit, barOf(val('battery'), batColor(val('battery'))), sub, src.unknown || p === 'bad'));
  } else if (p === 'ok') out.push(tile('power', 'battery', 'var(--c-bat)', nameOf('battery', t('power')), signed(val('power')), unitOf('power', 'W'), '', sTxt, src.unknown));
  // Solar: bei zwei Quellen eine Kachel mit der Summe und beiden Werten darunter.
  // Der Ertrag von heute steht in derselben Kachel, ohne Leistungssensor bekommt er eine eigene.
  const SO = solarSum(), SE = solarToday(), day = SE.txt ? `<span class="nw">${SE.txt}</span>` : '', dayBad = SE.st === 'bad',
    SN = twoSolar() ? t('solar') : nameOf(SE.k === 'solar2E' ? 'solar2' : 'solar');
  if (SO.st === 'off' && SO.bad.length) out.push(badTile(SO.bad[0], 'sun', SO.ks.length === 2 ? t('solar') : nameOf(SO.bad[0]), badTxt(SO.bad[0])));
  else if (SO.ks.length === 2) {
    const part = (k) => `<span class="nw">${nameOf(k)} ${st(k) === 'ok' ? `${nf(toW(val(k), unitOf(k, 'W')))}${NB}W` : st(k) === 'bad' ? t('badShort').replace('{}', esc(unitOf(k, ''))) : t('offline')}</span>`;
    if (SO.st === 'off') out.push(offTile('solar', 'sun', t('solar'), SE.st === 'ok' ? day : ''));
    else out.push(tile('solar', 'sun', 'var(--c-sun)', t('solar'), nf(SO.w), 'W', '', [...SO.ks.map(part), dayBad ? SE.txt : day].filter(Boolean).join(' · '), SO.bad.length > 0 || dayBad));
  } else if (SO.ks.length === 1) {
    const k = SO.ks[0];
    if (SO.st === 'off') out.push(offTile(k, 'sun', nameOf(k), SE.st === 'ok' ? day : ''));
    else out.push(tile(k, 'sun', 'var(--c-sun)', nameOf(k), nf(val(k)), unitOf(k, 'W'), '', dayBad ? SE.txt : day, dayBad));
  } else if (SE.st === 'ok') out.push(tile(SE.k, 'sun', 'var(--c-sun)', `${SN} ${t('today').replace('{}', '').trim()}`, SE.val, SE.unit));
  else if (dayBad) out.push(badTile(SE.k, 'sun', SN, SE.txt));
  else if (SE.st === 'off') out.push(offTile(SE.k, 'sun', SN));
  const cpBad = st('chargerPower') === 'bad';
  if (cpBad && st('charger') !== 'ok') out.push(badTile('chargerPower', 'plug', nameOf('charger'), badTxt('chargerPower')));
  else if (src.charger === 'off') out.push(offTile(C.cfg.entities.charger ? 'charger' : 'chargerPower', 'plug', nameOf('charger')));
  else if (src.charger === 'ok') {
    const cpOk = st('chargerPower') === 'ok', swOk = st('charger') === 'ok';
    const v = cpOk ? nf(val('chargerPower')) : (val('charger') ? t('on') : t('off'));
    const sub = cpBad ? badTxt('chargerPower') : src.chargerActive ? t('chCharging') : (swOk && val('charger') ? t(st('chargerPower') === 'off' ? 'chPowerOff' : 'chOnIdle') : (swOk ? t('off') : ''));
    out.push(tile(cpOk ? 'chargerPower' : 'charger', 'plug', 'var(--c-grid)', nameOf('charger'), v, cpOk ? unitOf('chargerPower', 'W') : '', '', sub, cpBad).replace(`data-tile="${cpOk ? 'chargerPower' : 'charger'}"`, 'data-tile="charger"'));
  }
  const f = st('fresh'), ff = frostOf('fresh');
  if (f === 'off') out.push(offTile('fresh', 'drop', nameOf('fresh')));
  else if (f === 'ok') { const c = val('fresh') <= 10 ? 'var(--c-warn)' : 'var(--c-water)'; out.push(tile('fresh', 'drop', c, nameOf('fresh'), nf(val('fresh')), '%', barOf(val('fresh'), c), ff ? frostTxt(ff) : '', true)); }
  const g = st('grey'), gf = frostOf('grey');
  if (g === 'off') out.push(offTile('grey', 'grey', nameOf('grey')));
  else if (g === 'ok') { const c = val('grey') >= 85 ? 'var(--c-warn)' : 'var(--c-grey)'; out.push(tile('grey', 'grey', c, nameOf('grey'), nf(val('grey')), '%', barOf(val('grey'), c), gf ? frostTxt(gf) : '', true)); }
  for (const k of ['gas', 'gas2']) {
    const ga = st(k);
    if (ga === 'off') out.push(offTile(k, 'gas', nameOf(k)));
    else if (ga === 'ok') { const c = val(k) <= 15 ? 'var(--c-warn)' : 'var(--c-gas)'; out.push(tile(k, 'gas', c, nameOf(k), nf(val(k)), '%', barOf(val(k), c))); }
  }
  // Innen: Temperatur mit der Luftfeuchte als zweiter Zeile. Ohne Innentemperatur bekommt die Luftfeuchte eine eigene Kachel.
  const ti = st('tempIn'), hu = st('humIn'), humHigh = hu === 'ok' && val('humIn') >= C.cfg.humidity_max;
  const humVal = () => `${nf(val('humIn'))}${NB}${esc(unitOf('humIn', '%'))}`;
  if (ti === 'off') out.push(offTile('tempIn', 'temp', nameOf('tempIn')));
  else if (ti === 'ok') {
    const sub = hu === 'ok' ? (humHigh ? `${humVal()} · ${t('humHigh')}` : `${humVal()} ${nameOf('humIn')}`) : hu === 'off' ? `${nameOf('humIn')} ${t('offline')}` : '';
    out.push(tile('tempIn', 'temp', 'var(--c-temp)', nameOf('tempIn'), nf(val('tempIn'), 1), unitOf('tempIn', '°C'), '', sub, humHigh));
  }
  if (ti !== 'ok' && hu === 'off') out.push(offTile('humIn', 'hum', nameOf('humIn')));
  else if (ti !== 'ok' && hu === 'ok') out.push(tile('humIn', 'hum', humHigh ? 'var(--c-warn)' : 'var(--c-out)', nameOf('humIn'), nf(val('humIn')), unitOf('humIn', '%'), '', humHigh ? `${t('humHigh')}, ${t('airOut')}` : '', true));
  C.cfg.climate.forEach((w, i) => { const h = climateTile(w, i); if (h) out.push(h); });
  for (const [k, icon, c] of [['tempOut', 'temp', 'var(--c-out)'], ['tempFridge', 'fridge', 'var(--c-cold)'], ['tempFreezer', 'snow', 'var(--c-cold)']]) {
    const s = st(k);
    // „zu warm“ nur, wenn im Editor eine Grenze steht (fridge_max, freezer_max in °C).
    const lim = k === 'tempFridge' ? C.cfg.fridge_max : k === 'tempFreezer' ? C.cfg.freezer_max : null;
    const warm = s === 'ok' && lim !== null && degC(k) > lim;
    if (s === 'off') out.push(offTile(k, icon, nameOf(k)));
    else if (s === 'ok') out.push(tile(k, icon, warm ? 'var(--c-warn)' : c, nameOf(k), nf(val(k), 1), unitOf(k, '°C'), '', warm ? t('tooWarm') : '', warm));
  }
  C.cfg.sensors.forEach((w, i) => { const h = ownTile(w, i); if (h) out.push(h); });
  return out;
}
/* Eigener Sensor: Zahl mit Einheit und Warnschwellen, sonst der Text aus Home Assistant (zum Beispiel „Offen“ bei einem Türkontakt).
   Name und Symbol aus der Konfiguration, sonst aus Home Assistant, sonst ein passendes eigenes Symbol. */
const OWN_ICON = { temperature: 'temp', humidity: 'hum', moisture: 'hum', battery: 'battery', voltage: 'battery', water: 'drop', volume_storage: 'drop', power: 'plug', current: 'plug', energy: 'plug', gas: 'gas',
  door: 'door', window: 'door', opening: 'door', garage_door: 'door' };
/* „zu niedrig (unter 12,2 V)“, leer, solange der Wert im erlaubten Bereich liegt. */
function limTxt(lim, w, unit) {
  if (!lim) return '';
  const low = lim === 'low', v = low ? w.min : w.max;
  return `${t(low ? 'tooLow' : 'tooHigh')} <span class="nw">(${t(low ? 'below' : 'above').replace('{}', `${nf(v, decimalsOf(v))}${unit ? NB + esc(unit) : ''}`)})</span>`;
}
function ownTile(w, i) {
  const k = 'own' + i, s = C.hass.states[w.entity], a = (s && s.attributes) || {};
  const icon = w.icon || a.icon, own = OWN_ICON[a.device_class] || 'gauge';
  const ico = icon && hasHaIcon() ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : own;
  const label = esc(w.name || a.friendly_name || w.entity);
  if (isOff(s)) return C.cfg.offline === 'hide' ? '' : offTile(k, ico, label);
  const n = numState(s.state);
  if (n === null) return tile(k, ico, 'var(--c-sw)', label, `<span class="tx">${esc(C.hass.formatEntityState ? C.hass.formatEntityState(s) : s.state)}</span>`, '');
  const reg = C.hass.entities && C.hass.entities[w.entity], d = decimalsOf(s.state, reg && reg.display_precision), unit = a.unit_of_measurement || '';
  const lim = limitOf(n, w.min, w.max), sub = limTxt(lim, w, unit);
  const c = lim ? 'var(--c-warn)' : 'var(--c-sw)';
  return tile(k, ico, c, label, nf(n, d), unit, unit === '%' && a.device_class !== 'humidity' ? barOf(n, c) : '', sub, true);
}
/* Heizung, Warmwasser oder Klimaanlage: groß die Ist-Temperatur, darunter Soll und Zustand. Antippen öffnet den Dialog von Home Assistant,
   die Karte selbst schaltet hier nichts. „heizt“ steht nur da, wenn das Gerät es meldet, sonst der eingestellte Modus. */
const CL_COLOR = { heat: 'var(--c-temp)', cool: 'var(--c-cold)', air: 'var(--c-sw)', off: 'var(--secondary-text-color)' };
function climateTile(w, i) {
  const k = 'clim' + i, s = C.hass.states[w.entity], a = (s && s.attributes) || {}, icon = w.icon || a.icon;
  const ico = (own) => (icon && hasHaIcon() ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : own), label = esc(w.name || a.friendly_name || w.entity);
  if (isOff(s)) return C.cfg.offline === 'hide' ? '' : offTile(k, ico('flame'), label);
  const I = climateInfo(s.state, a), us = C.hass.config && C.hass.config.unit_system, unit = (us && us.temperature) || '°C';
  const deg = (v) => nf(v, Math.min(1, decimalsOf(v))), want = I.lo === null ? '' : I.lo === I.hi ? deg(I.lo) : `${deg(I.lo)}–${deg(I.hi)}`;
  const mode = !I.on ? t('off') : I.act ? t('clA_' + I.act) : I.mode ? t('clM_' + I.mode) : esc(C.hass.formatEntityState ? C.hass.formatEntityState(s) : s.state);
  const look = [k, ico(I.tone === 'cool' ? 'snow' : 'flame'), CL_COLOR[I.tone], label];
  // Ohne Ist-Temperatur steht der Sollwert groß da, ohne beides nur der Zustand.
  if (I.cur !== null) return tile(...look, nf(I.cur, 1), unit, '', [want && `<span class="nw">${t('clSet').replace('{}', want + NB + esc(unit))}</span>`, mode].filter(Boolean).join(' · '));
  return want ? tile(...look, want, unit, '', `${t('clSet').replace('{}', '').trim()} · ${mode}`) : tile(...look, `<span class="tx">${mode}</span>`, '');
}
const hasHaIcon = () => typeof customElements !== 'undefined' && !!customElements.get('ha-icon');
const actBtn = (attrs, c, on, dis, ico, label, sub, cls = '') => `<button class="act ${on ? 'on' : ''} ${dis ? 'dis' : ''}" style="--c:${c}" data-a="toggle" ${attrs} ${dis ? 'disabled' : ''} aria-pressed="${!!on}"><span class="a-i">${ico}</span><span class="a-t">${label}<small class="${cls}">${sub}</small></span></button>`;
function actsHTML() {
  const defs = [['pump', 'pump', 'var(--c-pump)'], ['lightIn', 'bulb', 'var(--c-light)'], ['lightOut', 'lamp', 'var(--c-light)'], ['charger', 'plug', 'var(--c-grid)']];
  const fixed = defs.map(([k, icon, c]) => {
    const s = st(k);
    if (s === 'none' || (k === 'charger' && !C.cfg.charger_toggle)) return '';
    const on = s === 'ok' && val(k);
    let sub = s === 'off' ? t('offline') : (on ? t('on') : t('off')), cls = '';
    if (k === 'pump' && s === 'ok' && st('fresh') === 'ok' && val('fresh') <= 5) { sub = t('tankLow'); cls = 'warn'; }
    return actBtn(`data-k="${k}" data-fid="act-${k}"`, c, on, s === 'off', ic(icon, 17), nameOf(k), sub, cls);
  }).join('');
  // Frei belegbare Schalter: Name aus der Konfiguration, sonst aus Home Assistant. Symbol über ha-icon, sonst ein eigenes.
  const haIcon = hasHaIcon();
  return fixed + C.cfg.switches.map((w, i) => {
    const s = C.hass.states[w.entity], off = isOff(s), a = (s && s.attributes) || {};
    if (off && C.cfg.offline === 'hide') return '';
    const on = !off && s.state === 'on', icon = w.icon || a.icon;
    const ico = icon && haIcon ? `<ha-icon icon="${esc(icon)}"></ha-icon>` : ic('power', 17);
    return actBtn(`data-sw="${i}" data-fid="act-sw${i}"`, 'var(--c-sw)', on, off, ico, esc(w.name || a.friendly_name || w.entity), off ? t('offline') : on ? t('on') : t('off'));
  }).join('');
}
/* Alarmanlage: Zustand, Restzeit, wer geschaltet hat, offene Sensoren und Tasten. Den Code liest die Karte nur beim Tippen aus dem Feld. */
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const fname = (id) => { const s = C.hass.states[id]; return esc((s && s.attributes && s.attributes.friendly_name) || id); };
const alModeTxt = (m) => (AL_MODES.some((x) => x[0] === m) ? t('alM_' + m) : esc(m));
function alarmText(s) {
  const k = alarmKind(s);
  if (k === 'armed') return `${t('alArmed')} · ${alModeTxt(s.slice(6))}`;
  return k === 'other' ? esc(s) : t('alS_' + k);
}
/* Offene oder auslösende Sensoren als Text, zum Beispiel „Dachluke vorne offen, Tür offen“. */
const sensTxt = (a) => openSensors(a).map(([e, v]) => `${fname(e)} ${t(v === 'unavailable' ? 'alUnav' : 'alOpen')}`).join(', ');
const alBtn = (act, m, label, cls = '') => `<button class="ab ${cls}" data-a="al" data-act="${act}" data-m="${m}" data-fid="al-${act}-${m}">${label}</button>`;
function alarmHTML() {
  const s = st('alarm');
  if (s === 'none') return '';
  const head = (icon, main, sub) => `<div class="al-h"${miOf('alarm')}><span class="t-i">${ic(icon, 19)}</span><span class="al-t"><span class="t-l">${nameOf('alarm')}</span><b>${main}</b>${sub ? `<small>${sub}</small>` : ''}</span></div>`;
  if (s === 'off') return `<div class="al off">${head('shield', t('offline'))}</div>`;
  const a = C.al.a, sv = val('alarm'), k = alarmKind(sv), sens = openSensors(a), failed = k === 'disarmed' && sens.length > 0;
  const rem = k === 'arming' || k === 'pending' ? alarmRemaining(a.delay, C.al.lc, Date.now()) : null;
  const byp = k === 'armed' && Array.isArray(a.bypassed_sensors) ? a.bypassed_sensors.map(fname).join(', ') : '';
  const sub = [rem !== null ? t('alLeft').replace('{}', `<span data-cd>${mmss(rem)}</span>`) : '', a.changed_by ? t('alBy').replace('{}', esc(a.changed_by)) : '',
    byp ? t('alBypass').replace('{}', byp) : ''].filter(Boolean).join(' · ');
  const warn = failed ? `${t('alFailed')}: ${sensTxt(a)}` : (k === 'triggered' || k === 'pending') && sens.length ? t('alCause').replace('{}', sensTxt(a)) : '';
  let btns = '';
  if (C.cfg.alarm_controls) {
    const code = alarmNeedsCode(sv, a), modes = alarmModes(a.supported_features), b = [];
    if (k === 'disarmed') {
      modes.forEach((m) => b.push(alBtn('arm', m, t('alM_' + m))));
      // Trotzdem scharf schalten gibt es nur bei Alarmo (Dienst alarmo.arm mit force).
      const fm = failed && isAlarmo(a) && C.hass.services && C.hass.services.alarmo ? forceMode(C.alMode, modes) : null;
      if (fm) b.push(alBtn('force', fm, `${t('alForce')} · ${t('alM_' + fm)}`, 'warn'));
    } else if (k !== 'other' && k !== 'disarming') {
      // Unscharf ohne Code nur durch Gedrückthalten, damit es nicht versehentlich passiert.
      b.push(code ? alBtn('disarm', '', t('alDisarm')) : `<button class="ab hold" data-hold="disarm" data-fid="al-hold">${t('alDisarm')}<small>${t('alHold')}</small></button>`);
    }
    if (b.length) btns = `<div class="al-b">${code ? `<input class="al-c" data-code type="password" ${a.code_format === 'number' ? 'inputmode="numeric" ' : ''}autocomplete="off" placeholder="${t('alCode')}" aria-label="${t('alCode')}" data-fid="al-code">` : ''}${b.join('')}</div>`;
  }
  const err = C.alErr ? `<div class="al-w">${t('alErr')}: ${esc(C.alErr)}</div>` : '';
  return `<div class="al k-${k}" style="--c:${AL_COLOR[k] || 'var(--secondary-text-color)'}">${head(k === 'armed' ? 'shieldOk' : k === 'triggered' ? 'shieldAl' : 'shield', alarmText(sv), sub)}${warn ? `<div class="al-w">${warn}</div>` : ''}${err}${btns}</div>`;
}
/* Beim Ausrichten nur ein roter Hinweis, falls der Alarm ausgelöst ist. */
function alarmBanner() {
  if (alKind() !== 'triggered') return '';
  const by = openSensors(C.al.a).length ? t('alCause').replace('{}', sensTxt(C.al.a)) : '';
  return `<div class="lv-st" style="--pc:var(--c-bat-low)">${ic('shieldAl', 22)}<div>${t('alS_triggered')}${by ? `<small>${by}</small>` : ''}</div></div>`;
}
function overviewHTML(T, canSwitch) {
  const res = T.state === 'ok' ? calcNow(T) : null;
  const top = T.state === 'ok' ? `<div class="hero-top"><div class="ht-l">
      ${T.hasR ? `<div class="ht-v">${rearSVG()}<div><b>${sgn(T.roll)}°</b><small>${t('side')}</small></div></div>` : ''}
      ${T.hasP ? `<div class="ht-v"><div><b>${sgn(T.pitch)}°</b><small>${t('long')}</small></div></div>` : ''}
    </div>${canSwitch ? `<button class="pill" style="--pc:${res.level ? 'var(--c-ok)' : 'var(--c-warn)'}" data-a="view" data-v="level" data-fid="pill">${res.level ? t('pillOk') : t('pillNo')}</button>` : `<span class="pill" style="--pc:${res.level ? 'var(--c-ok)' : 'var(--c-warn)'};cursor:default">${res.level ? t('pillOk') : t('pillNo')}</span>`}</div>`
    : T.state === 'off' ? `<div class="hero-top"><div class="ht-l"></div><span class="pill" style="--pc:var(--secondary-text-color);cursor:default">${t('tiltOff')}</span></div>` : '';
  const tiles = tilesHTML(), acts = actsHTML(), al = alarmHTML();
  const note = t('approx') + (T.state === 'ok' ? ` · ${t('exag')}` : '');
  // Im DOM stehen die Kacheln vor den Schaltern, das gilt hochkant. Im Querformat legt das Raster Alarm und Schalter unter das Fahrzeug.
  // lean: unter dem Fahrzeug steht wenig, dann bekommt es mehr Breite. few: wenige Kacheln, eine Spalte reicht. many: viele Kacheln, drei Spalten.
  const lean = !al && (acts.match(/class="act /g) || []).length <= 5, n = tiles.length;
  const ov = `ov${n ? '' : ' solo'}${lean ? ' lean' : ''}${lean && n <= 7 ? ' few' : ''}${n > 12 ? ' many' : ''}`;
  return `<div class="${ov}"><div class="hero">${top}${sceneSVG(T.state === 'ok')}<div class="hero-note">${note}</div></div>${al}
    ${tiles.length ? `<div class="tiles">${tiles.join('')}</div>` : ''}
    ${acts ? `<div class="acts">${acts}</div>` : '<div class="cc-foot"></div>'}</div>
    ${(!tiles.length && !acts && !al && T.state === 'none') ? `<div class="cc-empty">${t('empty')}</div>` : ''}`;
}

/* ---------- Ausrichten ---------- */
function tilt() {
  const lv = C.cfg.leveling;
  let a = 'pitch', b = 'roll';
  if (lv.swap_axes) [a, b] = [b, a];
  const ra = C.raw[a] || 'none', rb = C.raw[b] || 'none';
  let state = 'none';
  if (ra === 'off' || rb === 'off') state = C.cfg.offline === 'hide' ? 'none' : 'off';
  else if (ra === 'ok' || rb === 'ok') state = 'ok';
  const raw = { pitch: C.raw.pitch === 'ok' ? toDegrees(C.v.pitch, C.unit.pitch) : 0, roll: C.raw.roll === 'ok' ? toDegrees(C.v.roll, C.unit.roll) : 0 };
  const cor = correctTilt(raw, lv);
  return { state, pitch: state === 'ok' && ra === 'ok' ? cor.pitch : 0, roll: state === 'ok' && rb === 'ok' ? cor.roll : 0, hasP: ra === 'ok', hasR: rb === 'ok' };
}
function calcNow(T) {
  const lv = C.cfg.leveling;
  return calcLeveling({ kind: C.cfg.vehicle === 'caravan' ? 'caravan' : 'wheels', pitch: T.pitch, roll: T.roll, track: lv.track, base: lv.base, tol: lv.tolerance });
}
function stepHint(v) { const s = nearestStep(v, C.cfg.leveling.steps); return s ? `${t('stepNo')} ${s.index} · ${nf(s.value)} cm` : ''; }
function bubbleSVG(ok) {
  const tolR = 16 + C.cfg.leveling.tolerance * BUB, cx = 120 + clamp(C.anim.r * BUB, -84, 84), cy = 120 + clamp(-C.anim.p * BUB, -84, 84);
  const col = ok ? 'var(--c-ok)' : 'var(--c-bat-mid)';
  return `<svg class="bubble" viewBox="0 0 240 240" role="img" aria-label="${t('bubble')}">
    <defs><radialGradient id="gVial" cx=".5" cy=".42" r=".62"><stop offset="0" style="stop-color:${col};stop-opacity:.09"/><stop offset="1" style="stop-color:${col};stop-opacity:.22"/></radialGradient>
    <radialGradient id="gBub" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" style="stop-color:${col}"/><stop offset="1" style="stop-color:${col}"/></radialGradient></defs>
    <circle cx="120" cy="120" r="104" fill="url(#gVial)" stroke="var(--divider-color)" stroke-width="2"/>
    <circle cx="120" cy="120" r="70" fill="none" stroke="var(--secondary-text-color)" stroke-opacity=".25"/>
    <line x1="16" y1="120" x2="224" y2="120" stroke="var(--secondary-text-color)" stroke-opacity=".28"/><line x1="120" y1="16" x2="120" y2="224" stroke="var(--secondary-text-color)" stroke-opacity=".28"/>
    <circle cx="120" cy="120" r="${tolR}" fill="none" stroke="var(--c-ok)" stroke-width="2.4"/>
    <circle class="bub" cx="${cx}" cy="${cy}" r="16" fill="url(#gBub)" stroke="${col}" stroke-opacity=".6"/>
    <text x="120" y="35" text-anchor="middle" font-size="12" fill="var(--secondary-text-color)">${t('front')}</text>
    <text x="30" y="124" text-anchor="middle" font-size="12" fill="var(--secondary-text-color)">${t('left')}</text>
    <text x="210" y="124" text-anchor="middle" font-size="12" fill="var(--secondary-text-color)">${t('right')}</text></svg>`;
}
function planSVG(res) {
  const d = C.d, car = res.kind === 'caravan';
  let s = '';
  const lab = (x, y, v, anchor) => v > 0 ? `<text class="p-val" x="${x}" y="${y}" text-anchor="${anchor}">${cm(v)}</text>` : `<text class="p-zero" x="${x}" y="${y}" text-anchor="${anchor}">0</text>`;
  const wedgeMark = (x, y, side) => side === 'l' ? `<path d="M${x} ${y - 16} L${x} ${y + 16} L${x - 13} ${y + 16} Z" fill="var(--c-warn)" opacity=".9"/>` : `<path d="M${x} ${y - 16} L${x} ${y + 16} L${x + 13} ${y + 16} Z" fill="var(--c-warn)" opacity=".9"/>`;
  const wheelR = (x, y) => `${rr(x, y - 22, 14, 44, 4, 'fill="var(--tire)"')}<path d="M${x + 2} ${y - 14} h10 M${x + 2} ${y - 5} h10 M${x + 2} ${y + 4} h10 M${x + 2} ${y + 13} h10" stroke="#fff" stroke-opacity=".13" stroke-width="2"/>`;
  const glass = 'fill="var(--glass-a)" opacity=".8"';
  if (car) {
    const ys = d.axles === 2 ? [240, 288] : [264];
    s += `<path d="M128 118 L160 42 L192 118" fill="none" stroke="var(--metal)" stroke-width="6" stroke-linejoin="round"/>
      ${rr(154, 58, 12, 22, 4, 'fill="var(--tire)"')}<circle cx="160" cy="38" r="7" fill="var(--plastic)"/>
      <path d="M134 120 L152 84 Q160 76 168 84 L186 120 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.2"/>`;
    ys.forEach((y) => { s += wheelR(86, y) + wheelR(220, y); });
    s += `<path d="M100 156 Q100 122 132 116 L188 116 Q220 122 220 156 L220 372 Q220 394 198 394 L122 394 Q100 394 100 372 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.5"/>
      <path d="M110 142 Q160 124 210 142" fill="none" stroke="var(--glass-a)" stroke-width="6" stroke-linecap="round" opacity=".85"/>
      ${rr(138, 172, 44, 32, 6, glass)}${rr(146, 318, 28, 22, 5, glass)}
      <path d="M104 186 L104 360" stroke="var(--body-line)" stroke-width="2" opacity=".5"/>`;
    const yc = (ys[0] + ys[ys.length - 1]) / 2;
    ys.forEach((y) => { if (res.side === 'left' && round5(res.wedge) > 0) s += wedgeMark(84, y, 'l'); if (res.side === 'right' && round5(res.wedge) > 0) s += wedgeMark(236, y, 'r'); });
    s += lab(66, yc, res.side === 'left' ? res.wedge : 0, 'end') + lab(254, yc, res.side === 'right' ? res.wedge : 0, 'start');
    if (res.nose && round5(res.noseCm) > 0) {
      const up = res.nose === 'raise';
      s += `<path d="${up ? 'M178 84 L178 58 M172 66 L178 56 L184 66' : 'M178 58 L178 84 M172 76 L178 86 L184 76'}" fill="none" stroke="var(--c-warn)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="p-val" x="192" y="72" text-anchor="start">${cm(res.noseCm)}</text>`;
    } else s += '<text class="p-zero" x="180" y="74" text-anchor="start">0</text>';
  } else {
    const yF = 104, yR = 318;
    s += wheelR(86, yF) + wheelR(220, yF) + wheelR(86, yR) + wheelR(220, yR);
    s += `<path d="M100 90 L220 90 L220 374 Q220 394 200 394 L120 394 Q100 394 100 374 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.5"/>
      <path d="M108 94 Q110 46 160 42 Q210 46 212 94 Z" fill="url(#gPlan)" stroke="var(--body-line)" stroke-width="1.5"/>
      <path d="M114 98 Q160 84 206 98" fill="none" stroke="var(--glass-a)" stroke-width="8" stroke-linecap="round" opacity=".85"/>
      ${rr(90, 98, 10, 9, 2, 'fill="var(--plastic)"')}${rr(220, 98, 10, 9, 2, 'fill="var(--plastic)"')}
      ${rr(138, 160, 44, 30, 6, glass)}${rr(140, 300, 40, 28, 6, glass)}`;
    [[yF, 'fl', 'fr'], [yR, 'rl', 'rr']].forEach(([y, l, r]) => {
      if (round5(res.wheels[l]) > 0) s += wedgeMark(84, y, 'l');
      if (round5(res.wheels[r]) > 0) s += wedgeMark(236, y, 'r');
      s += lab(66, y, res.wheels[l], 'end') + lab(254, y, res.wheels[r], 'start');
    });
  }
  s += `<text class="p-lbl" x="160" y="20">${t('front')}</text>`;
  return `<svg class="plan" data-vb="320" viewBox="0 0 320 408" role="img" aria-label="${t('plan')}"><defs><linearGradient id="gPlan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--body-shade)"/><stop offset=".5" style="stop-color:var(--body)"/><stop offset="1" style="stop-color:var(--body-shade)"/></linearGradient></defs>${s}</svg>`;
}
function stepsHTML(res) {
  const li = []; let n = 1;
  const max = C.cfg.leveling.max_wedge;
  const row = (txt, v, sub, isOver) => `<li class="${isOver ? 'over' : ''}"><span class="n">${n++}</span><span class="tx">${txt}${sub ? `<small>${sub}</small>` : ''}</span><span class="val">${cm(v)}</span></li>`;
  const overTxt = () => `${t('over')} (${nf(max)} cm). ${t('overHint')}`;
  if (res.kind === 'caravan') {
    const two = C.d.axles === 2;
    if (res.side && round5(res.wedge) > 0) {
      const o = max > 0 && res.wedge > max;
      const txt = res.side === 'left' ? t(two ? 'wedgeL2' : 'wedgeL1') : t(two ? 'wedgeR2' : 'wedgeR1');
      li.push(row(txt, res.wedge, o ? overTxt() : stepHint(res.wedge), o));
    }
    if (res.nose && round5(res.noseCm) > 0) li.push(row(res.nose === 'raise' ? t('noseUp') : t('noseDown'), res.noseCm, li.length ? t('orderHint') : '', false));
  } else {
    const stay = [];
    ['fl', 'fr', 'rl', 'rr'].forEach((k) => {
      const v = res.wheels[k];
      if (round5(v) <= 0) { stay.push(t(k)); return; }
      const o = max > 0 && v > max;
      li.push(row(t(k), v, o ? overTxt() : stepHint(v), o));
    });
    if (li.length && stay.length) li.push(`<li><span class="n" style="color:var(--c-ok);background:color-mix(in srgb,var(--c-ok) 15%,transparent)">${ic('check', 14)}</span><span class="tx">${stay.join(', ')}</span><span class="val" style="font-size:13px;font-weight:400;color:var(--secondary-text-color)">${t('stays')}</span></li>`);
  }
  return li.length ? `<ol class="steps">${li.join('')}</ol>` : '';
}
/* ---------- Abfahrtskontrolle ---------- */
/* Haken liegen im Browser, je Fahrzeug getrennt. Geht das nicht (privates Fenster), gelten sie nur, bis die Seite neu lädt. */
const tickMem = new Map();
let tickLs = true;
const tickKey = (cfg) => `camper-card:departure:${cfg.vehicle}:${cfg.name || ''}`;
function readTicks(key) {
  let r = tickMem.get(key);
  if (tickLs) { try { r = JSON.parse(localStorage.getItem(key)); } catch (e) { if (!(e instanceof SyntaxError)) tickLs = false; } }
  return pruneTicks(r, Date.now());
}
function writeTicks(key, ticks) {
  tickMem.set(key, ticks);
  if (tickLs) { try { if (Object.keys(ticks).length) localStorage.setItem(key, JSON.stringify(ticks)); else localStorage.removeItem(key); } catch (e) { tickLs = false; } }
  window.dispatchEvent(new CustomEvent('camper-card-ticks'));
}
/* Zustand als Text: Zahl mit Einheit, sonst so, wie Home Assistant ihn anzeigt. */
function stateTxt(s) {
  const n = numState(s.state), u = s.attributes && s.attributes.unit_of_measurement;
  if (n !== null) return `${nf(n, decimalsOf(s.state))}${u ? NB + u : ''}`;
  return C.hass.formatEntityState ? C.hass.formatEntityState(s) : s.state;
}
/** Punkte der Kontrolle: { id, label, sub, res, mi }. res: 'ok', 'open', 'unknown' (selbst nachsehen) oder 'hand' (kein Sensor).
 *  Offline-Sensoren stehen hier auch bei offline: hide, sonst sähe die Liste vollständiger aus, als sie ist. */
function depRows() {
  const D = C.cfg.departure, E = C.cfg.entities, own = new Set(D.items.map((i) => i.entity)), rows = [];
  if (D.auto) {
    for (const ck of ['pump', 'light_inside', 'light_outside']) {
      const k = ENTITY_KEYS[ck], r = C.raw[k];
      if (!E[ck] || own.has(E[ck])) continue;
      rows.push({ id: 'ent:' + E[ck], mi: E[ck], label: nameOf(k), res: r !== 'ok' ? 'unknown' : val(k) ? 'open' : 'ok', sub: r !== 'ok' ? '' : t(val(k) ? 'on' : 'off') });
    }
    // Ladegerät: an oder unter Last heißt, der Landstrom ist noch dran. „Aus“ beweist das Gegenteil nicht, dafür gibt es den Punkt „Landstrom“.
    const ids = [E.charger, E.charger_power].filter(Boolean);
    if (ids.length && !ids.some((x) => own.has(x))) {
      const on = (C.raw.charger === 'ok' && val('charger')) || (C.raw.chargerPower === 'ok' && val('chargerPower') >= Math.max(1, C.cfg.charger_min_power));
      const all = (!E.charger || C.raw.charger === 'ok') && (!E.charger_power || C.raw.chargerPower === 'ok');
      rows.push({ id: 'ent:' + ids[0], mi: ids[0], label: nameOf('charger'), res: on ? 'open' : all ? 'ok' : 'unknown', sub: on ? t('on') : all ? t('off') : C.raw.chargerPower === 'bad' ? badTxt('chargerPower') : '' });
    }
  }
  for (const w of D.items) {
    if (!w.entity) continue;
    const s = C.hass.states[w.entity], a = (s && s.attributes) || {}, off = isOff(s), txt = off ? '' : stateTxt(s), res = depCheck(w, s, txt);
    const lim = !off && res === 'open' && w.state === null && numState(s.state) !== null ? limTxt(limitOf(+s.state, w.min, w.max), w, a.unit_of_measurement || '') : '';
    rows.push({ id: 'ent:' + w.entity, mi: w.entity, label: esc(w.name || a.friendly_name || w.entity), res, off, sub: [esc(txt), lim].filter(Boolean).join(' · ') });
  }
  for (const r of rows) if (r.res === 'unknown') r.sub = [r.sub || t('offline'), t('dpSelf')].join(' · ');
  for (const id of D.standard) rows.push({ id: 'std:' + id, label: t('dpS_' + id), res: 'hand' });
  for (const w of D.items) if (!w.entity) rows.push({ id: 'own:' + w.name, label: esc(w.name), res: 'hand' });
  return rows;
}
function depHTML(rows) {
  const can = (r) => r.res === 'hand' || r.res === 'unknown', done = (r) => r.res === 'ok' || (can(r) && !!C.ticks[r.id]);
  const n = rows.length, open = rows.filter((r) => !done(r)).length;
  if (!n) return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:var(--secondary-text-color)">${ic('warn', 22)}<div>${t('dpEmpty')}</div></div></div>`;
  const row = (r, i) => {
    const d = done(r), body = `<span class="dp-m">${d ? ic('check', 16) : r.res === 'open' ? ic('warn', 16) : ''}</span><span class="dp-t">${r.label}${r.sub ? `<small>${r.sub}</small>` : ''}</span>`;
    const cls = `dp-r ${d ? 'ok' : r.res === 'open' ? 'open' : 'todo'}`;
    return can(r) ? `<button class="${cls}" role="checkbox" aria-checked="${d}" data-a="tick" data-i="${i}" data-fid="dp${i}">${body}</button>`
      : `<div class="${cls}" data-fid="dp${i}" data-mi="${esc(r.mi)}" role="button" tabindex="0">${body}</div>`;
  };
  const part = (title, f) => { const h = rows.map((r, i) => (f(r) ? row(r, i) : '')).join(''); return h ? `<div class="dp-g"><h4>${title}</h4><div class="dp-l">${h}</div></div>` : ''; };
  const head = open ? (open === 1 ? t('dpOpen1') : t('dpOpen').replace('{}', open)) : t('dpReady');
  return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:${open ? 'var(--c-warn)' : 'var(--c-ok)'}" role="status">${ic(open ? 'warn' : 'check', 22)}<div>${head}<small>${t('dpCount').replace('{}', n - open).replace('{n}', n)}</small></div></div>
    ${part(t('dpAuto'), (r) => r.res !== 'hand')}${part(t('dpHand'), (r) => r.res === 'hand')}
    ${Object.keys(C.ticks).length ? `<div class="al-b"><button class="ab" data-a="untick" data-fid="dp-reset">${t('dpReset')}</button></div>` : ''}
    <div class="lv-note">${t('dpNote')}</div></div>`;
}
function levelHTML(T) {
  if (T.state === 'none' && !C.cfg.entities.pitch && !C.cfg.entities.roll) return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:var(--secondary-text-color)">${ic('warn', 22)}<div>${t('noTilt')}</div></div></div>`;
  if (T.state !== 'ok') return `<div class="lv">${alarmBanner()}<div class="lv-st" style="--pc:var(--secondary-text-color)">${ic('warn', 22)}<div>${t('tiltOff')}<small>${t('tiltOffSub')}</small></div></div></div>`;
  const res = calcNow(T), ok = res.level, lv = C.cfg.leveling, tol = lv.tolerance, car = C.cfg.vehicle === 'caravan';
  const pTxt = Math.abs(T.pitch) <= tol ? t('flat') : T.pitch > 0 ? t(car ? 'noseHigh' : 'frontHigh') : t(car ? 'noseLow' : 'frontLow');
  const rTxt = Math.abs(T.roll) <= tol ? t('flat') : T.roll > 0 ? t('rightHigh') : t('leftHigh');
  const dims = `${t('dTrack')} ${nf(lv.track)} cm · ${car ? t(C.d.axles === 2 ? 'dBaseT' : 'dBase') : t('dWheel')} ${nf(lv.base)} cm${lv.defaults ? ` (${t('defaults')})` : ''}`;
  const partial = (T.hasP && T.hasR) ? '' : ` ${t('partial')}`;
  return `<div class="lv lv-w"><div class="lv-a">${alarmBanner()}
    <div class="lv-st" style="--pc:${ok ? 'var(--c-ok)' : 'var(--c-warn)'}">${ic(ok ? 'check' : 'warn', 22)}<div>${ok ? t('levelOk') : t('notLevel')}</div></div>
    ${stepsHTML(res)}</div>
    <div class="lv-g">
      <div class="box"><h4>${t('bubble')}</h4>${bubbleSVG(ok)}
        <div class="reads">
          <div class="read">${sideMiniSVG()}<div><b>${sgn(T.pitch)}°</b><small>${t('tl')}: ${pTxt}</small></div></div>
          <div class="read">${rearSVG()}<div><b>${sgn(T.roll)}°</b><small>${t('ts')}: ${rTxt}</small></div></div>
        </div></div>
      <div class="box"><h4>${t('plan')}</h4>${planSVG(res)}</div>
    </div>
    <div class="lv-note">${dims}. ${t('dir')}${car && !ok ? ' ' + t('jacks') : ''}${partial}</div>
  </div>`;
}

/* ---------- Aussehen ---------- */
/* Querformat (layout): links Fahrzeug, Alarm und Schalter, rechts die Kacheln. sc ist die Klasse, für die es gilt.
   In der Panel-Ansicht füllt die Karte die Höhe bis zum unteren Rand. */
const wideCSS = (sc) => `
${sc} .ov{display:grid;grid-template-columns:minmax(0,1fr) minmax(368px,.8fr);grid-template-rows:minmax(0,1fr);grid-auto-rows:auto}
${sc} .ov>*{grid-column:1}
${sc} .ov>.hero{margin:0 0 8px 8px;display:flex;flex-direction:column}
${sc} .ov>.hero .scene{margin-top:auto}
${sc} .ov>.al{margin:0 0 8px 8px}
${sc} .ov>.acts{padding:0 0 8px 8px}
${sc} .ov>.acts .act{flex:1 1 156px;min-height:56px}
${sc} .ov>.tiles{grid-column:2;grid-row:1/span 3;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-rows:auto;padding:0 8px 8px}
${sc} .ov>.tiles .tile{align-content:center}
${sc} .ov>.tiles .tile:last-child:nth-child(odd){grid-column:1/-1}
${sc} .ov.solo{grid-template-columns:minmax(0,1fr)}
${sc} .ov.solo>*{margin-right:8px}
${sc} .ov>.cc-foot{display:none}
${sc} .lv-w{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);grid-template-rows:auto 1fr}
${sc} .lv-w .lv-g{grid-column:2;grid-row:1/span 2;align-content:start}
${sc} .dp-l{grid-template-columns:repeat(3,minmax(0,1fr))}`;
/* Ab hier ist Platz für größere Schrift und bei vielen Kacheln für eine dritte Spalte. */
const wideBigCSS = (sc) => `
${sc} .ov.lean:not(.solo){grid-template-columns:minmax(0,1fr) minmax(408px,.5fr)}
${sc} .ov .tile{grid-template-columns:40px minmax(0,1fr);padding:10px 13px}
${sc} .ov .t-i{width:40px;height:40px}
${sc} .ov .al-h{grid-template-columns:40px minmax(0,1fr)}
${sc} .ov .t-l{font-size:13px}
${sc} .ov .t-v{font-size:22px}
${sc} .ov .t-v small{font-size:13px}
${sc} .ov .t-s{font-size:12.5px}
${sc} .ov .a-t{font-size:14px}
${sc} .ov .a-t small{font-size:12.5px}
${sc} .seg button{padding:8px 16px;font-size:14px}
${sc} .bubble{max-width:280px}
${sc} .plan{max-width:320px}`;
const wideFewCSS = (sc) => `
${sc} .ov.few:not(.solo){grid-template-columns:minmax(0,1fr) minmax(250px,.3fr)}
${sc} .ov.few>.tiles{grid-template-columns:minmax(0,1fr)}`;
const wideManyCSS = (sc) => `
${sc} .ov.many>.tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
${sc} .ov.many>.tiles .tile:last-child:nth-child(odd){grid-column:auto}
${sc} .ov.many{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}`;
const CSS = `
*,*::before,*::after{box-sizing:border-box}
:host{display:block;
  --c-water:#2a8ade;--c-grey:#7f8263;--c-gas:#db7f12;--c-bat:#2a9a57;--c-bat-mid:#d99a12;--c-bat-low:#d4443a;--c-sun:#d99e00;--c-grid:#6f58d6;--c-light:#ee9f2c;
  --c-pump:#1f88d0;--c-temp:#d9662a;--c-cold:#1b93b8;--c-ok:#23935a;--c-warn:#c9551f;--c-out:#4f7fa3;--c-sw:#1f9a8a;
  --scene-top:#e6eff6;--scene-bottom:#f5f7f8;--ground:#c3cbc2;--ground-line:#8a9389;
  --body:#fdfdfc;--body-shade:#e3e7ea;--body-line:#a5acb3;--body-hi:#ffffff;--skirt:#66707a;--skirt-2:#4c555e;
  --frame:#20262c;--glass-a:#4a5664;--glass-b:#1d242b;--cut-a:#d0d6db;--cut-b:#eceff2;--cut-line:#a7afb7;
  --tank:#f6f7f9;--tank-line:#949da6;--plastic:#343a41;--tire:#15181b;--tire-2:#3b4046;--rim:#eef0f2;--rim-2:#a7afb7;--metal:#8b949d;--under:#2b3137;
  --tent:#c9bca2;--tent-line:#a89a7f;--seg-bg:rgba(127,127,127,.14);--seg-on:var(--card-background-color,#fff)}
:host([dark]){
  --c-water:#4aa5f0;--c-grey:#a5a884;--c-gas:#f09a33;--c-bat:#45bd77;--c-bat-mid:#e8b234;--c-bat-low:#ef6a5e;--c-sun:#f2c230;--c-grid:#a493f5;--c-light:#ffbe5c;
  --c-pump:#4db3ee;--c-temp:#f0895a;--c-cold:#45bedd;--c-ok:#45bd77;--c-warn:#f0895a;--c-out:#86b4d6;--c-sw:#45c2b0;
  --scene-top:#1a222b;--scene-bottom:#15191e;--ground:#323c36;--ground-line:#5e6a61;
  --body:#525a63;--body-shade:#3b4249;--body-line:#6d7680;--body-hi:#687280;--skirt:#2b3137;--skirt-2:#1f2328;
  --frame:#0a0c0e;--glass-a:#25303a;--glass-b:#0c1014;--cut-a:#15191d;--cut-b:#20252a;--cut-line:#3d4650;
  --tank:#2b3138;--tank-line:#5c6670;--plastic:#16191c;--tire:#0a0c0e;--tire-2:#2b3035;--rim:#9aa2aa;--rim-2:#5f676f;--metal:#7c858e;--under:#0e1113;
  --tent:#6d6450;--tent-line:#8a7f68;--seg-bg:rgba(255,255,255,.08);--seg-on:rgba(255,255,255,.16)}
ha-card{display:block;overflow:hidden;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color);
  border-radius:var(--ha-card-border-radius,12px);border-width:var(--ha-card-border-width,1px);border-style:solid;border-color:var(--ha-card-border-color,var(--divider-color,#e0e0e0))}
.cc{container:card/inline-size;font-family:var(--ha-font-family-body,Roboto,"Segoe UI",system-ui,sans-serif)}
button{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
.cc-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px 10px}
.cc-name{font-size:17px;font-weight:500;letter-spacing:-.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.seg{display:inline-flex;background:var(--seg-bg);border-radius:10px;padding:2px;gap:2px;flex:none}
.seg button{appearance:none;border:0;background:transparent;border-radius:8px;padding:5px 11px;font-size:12.5px;cursor:pointer;color:var(--secondary-text-color);white-space:nowrap}
.seg button.on{background:var(--seg-on);color:var(--primary-text-color);box-shadow:0 1px 2px rgba(0,0,0,.14);font-weight:500}
@container card (max-width:399px){.cc-head{flex-wrap:wrap}.seg button{padding:5px 8px;font-size:12px}}
.hero{position:relative;margin:0 8px;border-radius:12px;background:linear-gradient(var(--scene-top),var(--scene-bottom));overflow:hidden}
.hero-top{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px 0}
.ht-l{display:flex;gap:12px;align-items:center;min-width:0}
.ht-v{display:flex;gap:6px;align-items:center}
.ht-v svg{width:34px;height:26px;flex:none}
.ht-v b{font-weight:500;font-variant-numeric:tabular-nums;font-size:14px;line-height:1.1;display:block}
.ht-v small{display:block;font-size:11px;color:var(--secondary-text-color);line-height:1.15}
.pill{appearance:none;border:0;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:500;cursor:pointer;display:inline-flex;gap:5px;align-items:center;white-space:nowrap;color:var(--pc);background:color-mix(in srgb,var(--pc) 15%,transparent)}
.scene{display:block;width:100%;height:auto}
.scene text{font-family:inherit}
.pct{font-size:calc(var(--k,1)*11.5px);font-weight:600;fill:var(--primary-text-color);text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:var(--tank);stroke-width:calc(var(--k,1)*2.6px);stroke-linejoin:round}
.scene-val{font-size:calc(var(--k,1)*12px);font-weight:600;fill:var(--primary-text-color);text-anchor:middle;paint-order:stroke;stroke:var(--scene-top);stroke-width:calc(var(--k,1)*3px);stroke-linejoin:round}
svg[data-small] .not-small{display:none}
svg:not([data-small]) .only-small{display:none}
.flow{fill:none;stroke:var(--c-sun);stroke-width:3;stroke-linecap:round;stroke-dasharray:1 9;animation:flow .9s linear infinite}
.flow.c{stroke:var(--c-grid)}
@keyframes flow{to{stroke-dashoffset:-10}}
.hero-note{position:absolute;left:10px;right:10px;bottom:5px;font-size:10.5px;color:var(--secondary-text-color);pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tiles{display:flex;flex-wrap:wrap;gap:8px;padding:8px 8px 0}
.tile{--c:var(--secondary-text-color);flex:1 1 172px;display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:10px;align-items:center;align-content:start;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px;min-width:0}
.tile[data-mi]{cursor:pointer}
.tile[data-mi]:hover{background:color-mix(in srgb,var(--secondary-text-color) 7%,transparent)}
.t-i{grid-row:span 2;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
.t-i ha-icon{--mdc-icon-size:19px;display:flex}
.t-v .tx{font-size:15px}
.t-l{font-size:12px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}
.t-v{font-size:19px;font-weight:500;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}
.t-v small{font-size:12px;font-weight:400;color:var(--secondary-text-color);margin-left:2px}
.t-s{grid-column:2;font-size:11.5px;color:var(--secondary-text-color);overflow:hidden;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3}
.t-s.warn{color:var(--c-warn)}
.nw{white-space:nowrap}
.t-b{grid-column:1/-1;height:4px;border-radius:2px;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);overflow:hidden;margin-top:7px}
.t-b i{display:block;height:100%;border-radius:2px;background:var(--c);transition:width .3s}
.tile.off .t-i{color:var(--secondary-text-color);background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent)}
.tile.off .t-v{font-size:14px;font-weight:400;color:var(--secondary-text-color)}
.acts{display:flex;flex-wrap:wrap;gap:8px;padding:8px}
.act{--c:var(--secondary-text-color);flex:1 1 96px;appearance:none;background:transparent;text-align:left;display:flex;align-items:center;gap:9px;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px;cursor:pointer;min-width:0;min-height:52px}
@container card (max-width:519px){.act{flex-direction:column;align-items:flex-start;gap:6px;padding:9px}.a-t{font-size:12.5px}}
.act:hover{background:color-mix(in srgb,var(--secondary-text-color) 8%,transparent)}
.act .a-i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--secondary-text-color) 13%,transparent);color:var(--secondary-text-color)}
.act.on{background:color-mix(in srgb,var(--c) 13%,transparent);border-color:color-mix(in srgb,var(--c) 42%,transparent)}
.act.on .a-i{background:var(--c);color:var(--card-background-color,#fff)}
.act.dis{opacity:.6;cursor:default}
.a-i ha-icon{--mdc-icon-size:17px;display:flex}
.a-t{min-width:0;font-size:13px;line-height:1.2}
.a-t small{display:block;font-size:11.5px;color:var(--secondary-text-color)}
.a-t small.warn{color:var(--c-warn)}
.cc-empty{padding:12px 16px 16px;font-size:13px;color:var(--secondary-text-color);text-align:center}
.cc-foot{height:4px}
.lv{padding:0 8px 8px;display:grid;gap:8px}
.lv-a{display:grid;gap:8px;align-content:start;min-width:0}
.lv-st{--pc:var(--c-warn);display:flex;gap:9px;align-items:center;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--pc) 13%,transparent);font-weight:500;font-size:14px}
.lv-st svg{color:var(--pc);flex:none}
.lv-st small{display:block;font-weight:400;font-size:12px;color:var(--secondary-text-color)}
.lv-g{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
@container card (min-width:560px){.lv-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.box{border:1px solid var(--divider-color);border-radius:12px;padding:10px;min-width:0}
.box h4{margin:0 0 4px;font-size:12px;font-weight:500;color:var(--secondary-text-color)}
.bubble{display:block;width:100%;max-width:190px;margin:0 auto}
@container card (min-width:560px){.bubble{max-width:230px}}
.reads{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.read{display:flex;gap:8px;align-items:center;min-width:0}
.read svg{width:50px;height:36px;flex:none}
.read b{display:block;font-size:16px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1.15}
.read small{display:block;font-size:11px;color:var(--secondary-text-color);line-height:1.2}
.plan{display:block;width:100%;max-width:270px;margin:0 auto}
.plan text{font-family:inherit}
.p-val{font-size:calc(var(--k,1)*14px);font-weight:600;fill:var(--c-warn);dominant-baseline:central}
.p-zero{font-size:calc(var(--k,1)*12px);fill:var(--secondary-text-color);dominant-baseline:central}
.p-lbl{font-size:calc(var(--k,1)*11px);fill:var(--secondary-text-color);text-anchor:middle}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.steps li{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px}
.steps .n{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:600;color:var(--c-warn);background:color-mix(in srgb,var(--c-warn) 15%,transparent)}
.steps .tx{font-size:13.5px;line-height:1.25;min-width:0}
.steps .tx small{display:block;font-size:12px;color:var(--secondary-text-color)}
.steps .val{font-size:17px;font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}
.steps li.over{border-color:color-mix(in srgb,var(--c-bat-low) 60%,transparent)}
.steps li.over .val{color:var(--c-bat-low)}
.dp-g h4{margin:4px 4px 6px;font-size:12px;font-weight:500;color:var(--secondary-text-color)}
.dp-l{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
@container card (min-width:560px){.dp-l{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.dp-r{appearance:none;background:transparent;font:inherit;color:inherit;text-align:left;width:100%;min-height:46px;display:grid;grid-template-columns:26px minmax(0,1fr);gap:11px;align-items:center;padding:7px 11px;border:1px solid var(--divider-color);border-radius:12px;cursor:pointer}
.dp-r:hover{background:color-mix(in srgb,var(--secondary-text-color) 7%,transparent)}
.dp-m{width:26px;height:26px;border-radius:50%;display:grid;place-items:center}
.dp-r[role="checkbox"] .dp-m{border-radius:8px;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--secondary-text-color) 60%,transparent)}
.dp-r.ok .dp-m{color:var(--c-ok);background:color-mix(in srgb,var(--c-ok) 18%,transparent)}
.dp-r[role="checkbox"].ok .dp-m{background:var(--c-ok);color:var(--card-background-color,#fff);box-shadow:none}
.dp-r.open{border-color:color-mix(in srgb,var(--c-warn) 50%,transparent)}
.dp-r.open .dp-m{color:var(--c-warn);background:color-mix(in srgb,var(--c-warn) 16%,transparent)}
.dp-t{font-size:14px;line-height:1.25;min-width:0;overflow-wrap:anywhere}
.dp-t small{display:block;font-size:12px;color:var(--secondary-text-color)}
.dp-r.open small{color:var(--c-warn)}
.lv-note{font-size:12px;color:var(--secondary-text-color);padding:2px 4px;line-height:1.35}
.al{--c:var(--secondary-text-color);margin:8px 8px 0;padding:9px 11px;border:1px solid var(--divider-color);border-radius:12px;display:grid;gap:8px}
.al-h{display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:10px;align-items:center;min-width:0}
.al-h[data-mi]{cursor:pointer}
.al-t{min-width:0}
.al-t b{display:block;font-size:16px;font-weight:500;line-height:1.25}
.al-t small{display:block;font-size:11.5px;color:var(--secondary-text-color);line-height:1.25;font-variant-numeric:tabular-nums}
.al.off b{font-size:14px;font-weight:400;color:var(--secondary-text-color)}
.al-w{font-size:12.5px;line-height:1.3;color:var(--c-warn)}
.al.k-triggered{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
.al.k-triggered b{color:var(--c)}
.al.k-triggered .al-w{color:var(--primary-text-color)}
.al-b{display:flex;flex-wrap:wrap;gap:8px}
.ab{position:relative;overflow:hidden;flex:1 1 92px;appearance:none;min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;cursor:pointer;font-size:13px;font-weight:500;line-height:1.15}
.ab small{display:block;font-size:11px;font-weight:400;color:var(--secondary-text-color)}
.ab:hover{background:color-mix(in srgb,var(--secondary-text-color) 8%,transparent)}
.ab.warn{color:var(--c-warn);border-color:color-mix(in srgb,var(--c-warn) 50%,transparent)}
.hold{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.hold::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:0;background:var(--c)}
.hold.holding::after{width:100%;transition:width ${HOLD_MS}ms linear}
.al-c{flex:1 1 92px;min-width:0;min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;color:inherit;font:inherit;font-size:15px}
.al-c.err{border-color:var(--c-warn)}
.al-pulse,.k-triggered .t-i{animation:pulse 1s ease-in-out infinite}
@keyframes pulse{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.flow,.al-pulse,.k-triggered .t-i{animation:none}.t-b i{transition:none}}
@media (orientation:landscape){
@container card (min-width:740px){${wideCSS('.la-auto')}
:host([panel]) .la-auto .ov:not(.solo){min-height:min(60cqw,calc(100vh - var(--header-height,56px) - 64px))}}
@container card (min-width:1000px){${wideBigCSS('.la-auto')}}
@container card (min-width:1160px){${wideManyCSS('.la-auto')}}}
@media (orientation:landscape) and (min-height:680px){@container card (min-width:900px){${wideFewCSS('.la-auto')}}}
@container card (min-width:640px){${wideCSS('.la-wide')}
:host([panel]) .la-wide .ov:not(.solo){min-height:min(60cqw,calc(100vh - var(--header-height,56px) - 64px))}}
@container card (min-width:1000px){${wideBigCSS('.la-wide')}}
@container card (min-width:1160px){${wideManyCSS('.la-wide')}}
@media (min-height:680px){@container card (min-width:900px){${wideFewCSS('.la-wide')}}}
`;

/* ---------- Element ---------- */
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-fid') || n.getAttribute('data-tile') || '' : '');
/** Neues Markup in den bestehenden Baum einarbeiten statt alles zu ersetzen. Unveränderte Elemente bleiben dieselben,
 *  damit Fokus, laufende Tipps und die Scroll-Position ein Sensor-Update überstehen (Issues #3, #4, #16).
 *  `style` und `data-small` an der Szene setzt _fit(), die bleiben stehen. */
function morph(old, neu) {
  const a = Array.from(old.childNodes), b = Array.from(neu.childNodes);
  b.forEach((n, i) => {
    const o = a[i];
    if (!o) { old.appendChild(n); return; }
    if (o.nodeName !== n.nodeName || keyOf(o) !== keyOf(n)) { old.replaceChild(n, o); return; }
    if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    const fit = o.hasAttribute('data-vb');
    for (const { name } of Array.from(o.attributes)) if (!n.hasAttribute(name) && !(fit && (name === 'style' || name === 'data-small'))) o.removeAttribute(name);
    for (const { name, value } of Array.from(n.attributes)) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
    morph(o, n);
  });
  for (let i = a.length - 1; i >= b.length; i--) old.removeChild(a[i]);
}

export class CamperCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card><div class="cc"></div></ha-card>`;
    this._root = this.shadowRoot.querySelector('.cc');
    this._anim = { p: 0, r: 0 }; this._target = { p: 0, r: 0 }; this._ui = { view: 'overview' };
    this._raf = null; this._sig = ''; this._first = true;
    this.shadowRoot.addEventListener('click', (e) => this._onClick(e));
    this.shadowRoot.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const hb = e.target.closest && e.target.closest('[data-hold]');
      if (hb) { e.preventDefault(); if (!e.repeat) this._holdStart(hb); return; }
      if (e.target.closest && e.target.closest('[data-mi]')) { e.preventDefault(); this._onClick(e); }
    });
    // Gedrückthalten (Unscharf ohne Code): mit Maus, Finger oder Tastatur.
    this.shadowRoot.addEventListener('pointerdown', (e) => {
      const hb = e.target.closest && e.target.closest('[data-hold]');
      if (hb) { e.preventDefault(); this._holdStart(hb, e); return; }
      if (e.target.closest && e.target.closest('[data-a],[data-mi]')) this._pressStart();
    });
    this.shadowRoot.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('[data-hold]')) e.preventDefault(); });
    // Solange das Code-Feld den Fokus hat, wird nicht neu gezeichnet. Danach kurz warten, damit ein Tipp auf eine Taste noch ankommt.
    this.shadowRoot.addEventListener('focusout', () => { if (this._pend) setTimeout(() => this._flush(), 400); });
  }
  static getConfigElement() { return document.createElement('camper-card-editor'); }
  static getStubConfig() { return { vehicle: 'caravan', outline: 'caravan_round', entities: {} }; }
  setConfig(config) { this._config = normalizeConfig(config); this._sig = ''; this._render(); }
  set hass(h) {
    this._hass = h;
    if (!this._config) return;
    const sig = this._signature();
    if (sig !== this._sig) { this._sig = sig; if (this._busy()) this._pend = true; else this._render(); }
  }
  get hass() { return this._hass; }
  getCardSize() { return 7; }
  /** Home Assistant setzt layout = 'panel', wenn die Karte die ganze Ansicht füllt. */
  set layout(v) { this._layout = v; this.toggleAttribute('panel', v === 'panel'); }
  get layout() { return this._layout; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  connectedCallback() {
    // Haken aus einer anderen Karte oder einem anderen Fenster übernehmen.
    if (!this._tkH) {
      this._tkH = (e) => { if (e && e.key && !e.key.startsWith('camper-card:departure:')) return; if (this._config && this._config.departure) { if (this._busy()) this._pend = true; else this._render(); } };
      window.addEventListener('storage', this._tkH); window.addEventListener('camper-card-ticks', this._tkH);
    }
    if (!this._ro && typeof ResizeObserver === 'function') { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
    this._render();
  }
  disconnectedCallback() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    clearInterval(this._cdT); this._cdT = null;
    clearTimeout(this._tkT); this._tkT = null;
    if (this._tkH) { window.removeEventListener('storage', this._tkH); window.removeEventListener('camper-card-ticks', this._tkH); this._tkH = null; }
    if (this._press) { clearTimeout(this._press.t); this._press = null; }
  }
  /** Nur neu zeichnen, wenn sich ein zugewiesener Zustand, das Thema oder die Sprache ändert. */
  _signature() {
    const h = this._hass, c = this._config;
    const parts = [h.themes && h.themes.darkMode ? 'd' : 'l', (h.locale && h.locale.language) || h.language || ''];
    for (const id of Object.values(c.entities)) { const s = h.states[id]; parts.push(s ? `${s.state}|${(s.attributes && s.attributes.unit_of_measurement) || ''}` : '-'); }
    const al = c.entities.alarm && h.states[c.entities.alarm];
    if (al) { const a = al.attributes || {}; parts.push(JSON.stringify([a.open_sensors, a.bypassed_sensors, a.delay, a.changed_by, a.code_format, a.code_arm_required, a.supported_features, al.last_changed])); }
    for (const w of c.climate) {
      const s = h.states[w.entity], a = (s && s.attributes) || {};
      parts.push(s ? JSON.stringify([s.state, a.current_temperature, a.temperature, a.target_temp_low, a.target_temp_high, a.hvac_action, a.friendly_name, a.icon]) : '-');
    }
    for (const w of [...c.switches, ...c.sensors, ...(c.departure ? c.departure.items : [])]) {
      const s = w.entity && h.states[w.entity], a = (s && s.attributes) || {};
      parts.push(s ? `${s.state}|${a.friendly_name}|${a.icon}|${a.unit_of_measurement}` : '-');
    }
    return parts.join(';');
  }
  _render() {
    if (!this._config || !this._root) return;
    if (!this._hass) { this._root.innerHTML = ''; return; }
    this._pend = false;
    const cfg = this._config, hass = this._hass, data = readStates(hass, cfg);
    C = { cfg, hass, lang: langOf(hass, cfg), locale: (hass.locale && hass.locale.language) || hass.language || 'en', raw: data.st, v: data.v, unit: data.unit, al: data.al, alMode: this._ui.alMode, alErr: this._ui.alErr, anim: this._anim, d: V[cfg.outline] };
    this._al = data.al;
    const ci = this._root.querySelector('[data-code]'), code = ci ? ci.value : '';
    try {
      this.toggleAttribute('dark', !!(hass.themes && hass.themes.darkMode));
      const T = tilt();
      const only = { overview: 'overview', leveling: 'level', departure: 'dep' }[cfg.show] || null, ui = this._ui;
      if (only) ui.view = only;
      else if ((ui.view === 'level' && !cfg.entities.pitch && !cfg.entities.roll) || (ui.view === 'dep' && !cfg.departure)) ui.view = 'overview';
      this._target = { p: T.pitch, r: T.roll };
      if (this._first) { this._anim.p = T.pitch; this._anim.r = T.roll; this._first = false; }
      const ae = this.shadowRoot.activeElement, fid = ae && ae.dataset ? ae.dataset.fid : null;
      const tileId = ae && ae.dataset ? ae.dataset.tile : null;
      const name = cfg.name || TYPE_NAME[cfg.vehicle][C.lang];
      const v = !only && ui.view === 'level' && T.state === 'none' ? 'overview' : ui.view;
      const tabs = only ? [] : [['overview', 'v1', true], ['level', 'v2', T.state !== 'none'], ['dep', 'v3', !!cfg.departure]].filter((x) => x[2]);
      const seg = tabs.length > 1 ? `<div class="seg" role="tablist">${tabs.map(([k, f]) => `<button role="tab" aria-selected="${v === k}" class="${v === k ? 'on' : ''}" data-a="view" data-v="${k}" data-fid="${f}">${t(k)}</button>`).join('')}</div>` : '';
      this._dep = null; clearTimeout(this._tkT); this._tkT = null;
      if (v === 'dep') {
        C.ticks = readTicks(tickKey(cfg)); this._dep = depRows();
        // Läuft der älteste Haken ab, neu zeichnen, auch wenn sich sonst nichts ändert.
        const ts = Object.values(C.ticks);
        if (ts.length && this.isConnected) this._tkT = setTimeout(() => this._tkH && this._tkH(), Math.max(1000, Math.min(...ts) + TICK_MS - Date.now() + 500));
      }
      this._root.className = `cc la-${cfg.layout}`;
      const tpl = document.createElement('template');
      tpl.innerHTML = `<div class="cc-head"><div class="cc-name">${esc(name)}</div>${seg}</div>${v === 'level' ? levelHTML(T) : v === 'dep' ? depHTML(this._dep) : overviewHTML(T, !only)}`;
      morph(this._root, tpl.content);
      if (code) { const n = this._root.querySelector('[data-code]'); if (n && !n.value) n.value = code; }
      // Nur falls das fokussierte Element doch ersetzt wurde. Ohne preventScroll springt die Seite zur Karte (Issue #4).
      if (ae && !ae.isConnected) {
        const selector = fid ? `[data-fid="${fid}"]` : tileId ? `[data-tile="${tileId}"]` : null;
        const el = selector && this._root.querySelector(selector);
        if (el) el.focus({ preventScroll: true });
      }
    } finally { C = null; }
    this._fit();
    this._startAnim();
    this._countdown();
  }
  _busy() { const a = this.shadowRoot.activeElement; return !!this._hold || !!this._press || !!(a && a.dataset && a.dataset.code !== undefined); }
  _flush() { if (this._pend && !this._busy()) { this._pend = false; this._render(); } }
  /** Solange eine Taste gedrückt ist, nicht neu zeichnen, sonst geht der Tipp verloren (Issue #3). Nach dem Loslassen kurz warten, bis der Klick angekommen ist. */
  _pressStart() {
    if (this._press) return;
    const evs = ['pointerup', 'pointercancel'];
    const end = () => {
      evs.forEach((n) => window.removeEventListener(n, end, true));
      if (!this._press) return;
      clearTimeout(this._press.t);
      this._press.t = setTimeout(() => { this._press = null; this._flush(); }, 350);
    };
    this._press = { t: setTimeout(end, 2000) };
    evs.forEach((n) => window.addEventListener(n, end, true));
  }
  /** Restzeit der Verzögerung jede Sekunde weiterzählen, ohne die ganze Karte neu zu zeichnen. */
  _countdown() {
    clearInterval(this._cdT); this._cdT = null;
    if (!this._root.querySelector('[data-cd]')) return;
    this._cdT = setInterval(() => {
      const al = this._al, r = al ? alarmRemaining(al.a.delay, al.lc, Date.now()) : null;
      this._root.querySelectorAll('[data-cd]').forEach((e) => { e.textContent = mmss(r || 0); });
      if (!r) { clearInterval(this._cdT); this._cdT = null; }
    }, 1000);
  }
  /** Taste der Alarmanlage. Ist ein Code-Feld da, muss etwas drinstehen. Der Code wird danach sofort gelöscht. */
  _alarm(act, mode) {
    const id = this._config.entities.alarm, h = this._hass;
    if (!id || !h) return;
    const inp = this._root.querySelector('[data-code]'), code = inp ? inp.value.trim() : '';
    if (inp && !code) { inp.classList.add('err'); inp.focus(); return; }
    if (inp) inp.value = '';
    if (act === 'arm') this._ui.alMode = mode;
    this._ui.alErr = '';
    const [d, s, data] = alarmCall(id, act, mode, code);
    Promise.resolve(h.callService(d, s, data)).catch((e) => {
      this._ui.alErr = (e && e.message) || '?'; this._render();
      setTimeout(() => { this._ui.alErr = ''; this._render(); }, 8000);
    });
  }
  /** Gedrückthalten: erst nach HOLD_MS auslösen. Loslassen, Verrutschen oder Abbrechen bricht ab. */
  _holdStart(el, ev) {
    if (this._hold) return;
    el.classList.add('holding');
    const x = ev ? ev.clientX : 0, y = ev ? ev.clientY : 0;
    const evs = ['pointerup', 'pointercancel', 'keyup', 'blur'];
    const mv = (e) => { if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 24) end(); };
    const end = () => {
      clearTimeout(this._hold.t);
      evs.forEach((n) => window.removeEventListener(n, end)); window.removeEventListener('pointermove', mv);
      el.classList.remove('holding'); this._hold = null; this._flush();
    };
    this._hold = { t: setTimeout(() => { end(); this._alarm(el.dataset.hold, ''); }, HOLD_MS) };
    evs.forEach((n) => window.addEventListener(n, end)); if (ev) window.addEventListener('pointermove', mv);
  }
  _onClick(e) {
    const el = e.target.closest && e.target.closest('[data-a],[data-mi]');
    if (!el) return;
    if (el.dataset.a === 'view') { this._ui.view = el.dataset.v; this._render(); return; }
    // Abhaken ändert nur die Liste im Browser, in Home Assistant wird nichts geschaltet.
    if (el.dataset.a === 'tick' || el.dataset.a === 'untick') {
      const key = tickKey(this._config), tk = el.dataset.a === 'tick' ? readTicks(key) : {}, r = this._dep && this._dep[+el.dataset.i];
      if (el.dataset.a === 'tick') { if (!r) return; if (tk[r.id]) delete tk[r.id]; else tk[r.id] = Date.now(); }
      writeTicks(key, tk); this._render(); return;
    }
    if (el.dataset.a === 'al') { this._alarm(el.dataset.act, el.dataset.m); return; }
    if (el.dataset.a === 'toggle') {
      const sw = el.dataset.sw !== undefined ? this._config.switches[+el.dataset.sw] : null;
      const id = sw ? sw.entity : this._config.entities[CFG_OF[el.dataset.k]];
      if (id && this._hass) this._hass.callService('homeassistant', 'toggle', { entity_id: id });
      return;
    }
    if (el.dataset.mi) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: el.dataset.mi }, bubbles: true, composed: true }));
  }
  _fit() {
    this._root.querySelectorAll('svg[data-vb]').forEach((s) => {
      const w = s.clientWidth || s.getBoundingClientRect().width;
      if (!w) return;
      const k = +s.dataset.vb / w;
      s.style.setProperty('--k', k.toFixed(3));
      s.toggleAttribute('data-small', k > 1.7);
    });
  }
  _applyTilt() {
    const a = clamp(-this._anim.p * EX, -MAXA, MAXA);
    const g = this._root.querySelector('.tilt');
    if (g) {
      g.setAttribute('transform', `rotate(${a} ${g.dataset.px} 286)`);
      g.querySelectorAll('.counter').forEach((c) => c.setAttribute('transform', `rotate(${-a} ${c.dataset.cx} ${c.dataset.cy})`));
    }
    this._root.querySelectorAll('[data-mini="roll"]').forEach((m) => m.setAttribute('transform', `rotate(${clamp(-this._anim.r * EX, -14, 14)} 60 80)`));
    this._root.querySelectorAll('[data-mini="pitch"]').forEach((m) => m.setAttribute('transform', `rotate(${clamp(-this._anim.p * EX, -14, 14)} ${m.dataset.px} 286)`));
    const b = this._root.querySelector('.bub');
    if (b) { b.setAttribute('cx', 120 + clamp(this._anim.r * BUB, -84, 84)); b.setAttribute('cy', 120 + clamp(-this._anim.p * BUB, -84, 84)); }
  }
  _startAnim() {
    if (reducedMotion()) { this._anim.p = this._target.p; this._anim.r = this._target.r; this._applyTilt(); return; }
    if (!this._raf) this._raf = requestAnimationFrame(() => this._tick());
  }
  _tick() {
    const T = this._target, A = this._anim;
    A.p += (T.p - A.p) * 0.14; A.r += (T.r - A.r) * 0.14;
    const done = Math.abs(T.p - A.p) < 0.004 && Math.abs(T.r - A.r) < 0.004;
    if (done) { A.p = T.p; A.r = T.r; }
    this._applyTilt();
    this._raf = done ? null : requestAnimationFrame(() => this._tick());
  }
}
export const CARD_VERSION = VERSION;

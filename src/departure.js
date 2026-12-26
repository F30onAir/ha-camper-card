/* Abfahrtskontrolle: Standardpunkte, Auswertung der Sensoren und Haken von Hand. Ohne DOM, damit sie getestet werden kann.
   Die Kontrolle zeigt nur an, sie schaltet nichts. */
import { numState, limitOf } from './sources.js';

const ALL = ['caravan', 'motorhome', 'van'];
/** Standardpunkte zum Abhaken in der Reihenfolge der Anzeige: Kennung und Fahrzeugtypen (oder Umriss), für die sie vorausgewählt sind. */
export const DEP_POINTS = [
  ['lockers', ALL], ['windows', ALL], ['roof', ['van_popup']], ['gas', ALL], ['shore', ALL], ['awning', ALL], ['step', ['motorhome', 'van']],
  ['steadies', ['caravan']], ['chocks', ALL], ['jockey', ['caravan']], ['hitch', ['caravan']], ['plug', ['caravan']], ['handbrake', ['caravan']],
];
export const DEP_IDS = DEP_POINTS.map(([id]) => id);
/** Vorauswahl für einen Fahrzeugtyp und Umriss. */
export const depDefaults = (vehicle, outline) => DEP_POINTS.filter(([, f]) => f.includes(vehicle) || f.includes(outline)).map(([id]) => id);

/** Zustand, in dem ein Punkt ohne eigene Angabe erledigt ist: Kontakte und Schalter aus, Rollläden, Ventile und Tore zu, Schlösser verriegelt. */
const READY = { binary_sensor: 'off', switch: 'off', light: 'off', input_boolean: 'off', fan: 'off', cover: 'closed', valve: 'closed', lock: 'locked' };

/**
 * Prüft einen Punkt mit Entität. Ergebnis 'ok', 'open' oder 'unknown'. 'unknown' heißt: offline, nicht vorhanden oder ohne
 * erkennbares Ziel. Dann muss man selbst nachsehen, die Karte meldet den Punkt nie von allein als erledigt.
 * shown: Zustand, wie Home Assistant ihn anzeigt (zum Beispiel „Geschlossen“), gilt neben dem Rohwert als Treffer für item.state.
 */
export function depCheck(item, s, shown) {
  if (!s || s.state === 'unavailable' || s.state === 'unknown') return 'unknown';
  const low = (x) => String(x).trim().toLowerCase();
  if (item.state !== null) return low(s.state) === low(item.state) || (shown !== undefined && low(shown) === low(item.state)) ? 'ok' : 'open';
  if (item.min !== null || item.max !== null) { const n = numState(s.state); return n === null ? 'unknown' : limitOf(n, item.min, item.max) ? 'open' : 'ok'; }
  // Verbindungssensoren: „aus“ heißt getrennt. Ob das gut ist, weiß nur, wer den Punkt anlegt, dafür gibt es item.state.
  if (s.attributes && s.attributes.device_class === 'connectivity') return 'unknown';
  const want = READY[item.entity.split('.')[0]];
  return want ? (s.state === want ? 'ok' : 'open') : 'unknown';
}

/** Haken gelten 12 Stunden. So steht bei der nächsten Abfahrt nichts mehr von der letzten auf erledigt. */
export const TICK_MS = 12 * 3600 * 1000;
/** Entfernt abgelaufene und unbrauchbare Haken. ticks: { Kennung: Zeitpunkt in ms }. */
export function pruneTicks(ticks, now) {
  const out = {};
  if (ticks && typeof ticks === 'object' && !Array.isArray(ticks)) for (const [k, ts] of Object.entries(ticks)) if (Number.isFinite(ts) && now - ts < TICK_MS && now - ts > -60000) out[k] = ts;
  return out;
}

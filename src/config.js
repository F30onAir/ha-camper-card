/* Konfiguration der Camper Card: Standardwerte und Prüfung. Ohne DOM, damit sie getestet werden kann. */
import { V, GROUPS, DIMS } from './vehicles.js';
import { DEP_IDS, depDefaults } from './departure.js';

/** Konfigurationsname der Entität und interner Schlüssel. gas_availability und gas2_availability werden gesondert behandelt. */
export const ENTITY_KEYS = {
  battery: 'battery', battery_power: 'power', solar: 'solar', solar2: 'solar2',
  solar_energy: 'solarE', solar2_energy: 'solar2E', charger: 'charger', charger_power: 'chargerPower',
  fresh: 'fresh', grey: 'grey', gas: 'gas', gas2: 'gas2', temp_inside: 'tempIn', humidity_inside: 'humIn', temp_outside: 'tempOut',
  temp_fridge: 'tempFridge', temp_freezer: 'tempFreezer',
  pump: 'pump', light_inside: 'lightIn', light_outside: 'lightOut', pitch: 'pitch', roll: 'roll', alarm: 'alarm',
};
export const CFG_OF = Object.fromEntries(Object.entries(ENTITY_KEYS).map(([c, k]) => [k, c]));
export const BOOL_KEYS = new Set(['charger', 'pump', 'lightIn', 'lightOut']);
export const VEHICLES = ['caravan', 'motorhome', 'van'];
/** Kacheln und Schalter, deren Beschriftung man unter names: selbst setzen kann (Konfigurationsnamen). */
export const NAME_KEYS = ['battery', 'solar', 'solar2', 'charger', 'fresh', 'grey', 'gas', 'gas2', 'temp_inside', 'humidity_inside', 'temp_outside',
  'temp_fridge', 'temp_freezer', 'pump', 'light_inside', 'light_outside', 'alarm'];
/** Höchstzahl frei belegbarer Schalter (switches:). */
export const MAX_SWITCHES = 6;
/** Höchstzahl eigener Sensor-Kacheln (sensors:). */
export const MAX_SENSORS = 6;
/** Höchstzahl der Heizungen und Klimageräte (climate:). */
export const MAX_CLIMATE = 4;
/** Höchstzahl eigener Punkte der Abfahrtskontrolle (departure.items). */
export const MAX_DEPARTURE = 10;
const MAX_NAME = 40;

// Leere YAML-Werte (null), Wahrheitswerte und leere Texte gelten als nicht gesetzt, dann gilt der Standard.
const cfgNum = (x, d) => { const n = typeof x === 'number' ? x : typeof x === 'string' && x.trim() ? Number(x) : NaN; return Number.isFinite(n) ? n : d; };
const cfgClamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Keilstufen aus Text („3, 6, 9“), Zahl oder Liste. Ergebnis: aufsteigende positive Zahlen. */
export function parseSteps(s) {
  let arr = [];
  if (Array.isArray(s)) arr = s;
  else if (typeof s === 'number') arr = [s];
  else if (typeof s === 'string') arr = s.split(/[;,\s]+/);
  return arr.map(Number).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
}

/** Abfahrtskontrolle: departure: true oder ein Block aus { enabled, standard, auto, items }. Ergebnis null, wenn sie aus ist.
 *  Ein Punkt ohne Entität wird von Hand abgehakt. state: Zustand, in dem er erledigt ist, min und max: erlaubter Bereich. */
function normalizeDeparture(raw, vehicle, outline, forced) {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  if (!forced && raw !== true && (raw !== o || o.enabled === false)) return null;
  const str = (x, max) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, max) : null);
  const items = (Array.isArray(o.items) ? o.items : []).map((s) => {
    const p = typeof s === 'string' ? (/^[a-z_]+\.[a-z0-9_]+$/.test(s.trim()) ? { entity: s } : { name: s }) : (s && typeof s === 'object' ? s : {});
    const entity = typeof p.entity === 'string' && p.entity.includes('.') ? p.entity.trim() : null, name = str(p.name, 60);
    if (!entity) return name ? { entity: null, name, state: null, min: null, max: null } : null;
    // YAML macht aus off und on je nach Weg einen Wahrheitswert.
    const state = typeof p.state === 'boolean' ? (p.state ? 'on' : 'off') : str(typeof p.state === 'number' ? String(p.state) : p.state, 60);
    return { entity, name, state, min: cfgNum(p.min, null), max: cfgNum(p.max, null) };
  }).filter(Boolean).slice(0, MAX_DEPARTURE);
  return { auto: o.auto !== false, standard: Array.isArray(o.standard) ? DEP_IDS.filter((id) => o.standard.includes(id)) : depDefaults(vehicle, outline), items };
}

/** Prüft die Rohkonfiguration und ergänzt Standardwerte. Wirft bei unbrauchbarer Eingabe. */
export function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Camper Card: Konfiguration fehlt / configuration missing');
  let vehicle = VEHICLES.includes(raw.vehicle) ? raw.vehicle : (raw.outline && V[raw.outline] ? V[raw.outline].type : 'caravan');
  let outline = raw.outline && V[raw.outline] && V[raw.outline].type === vehicle ? raw.outline : GROUPS[vehicle][0];
  const entities = {};
  const ent = raw.entities && typeof raw.entities === 'object' ? raw.entities : {};
  for (const key of [...Object.keys(ENTITY_KEYS), 'gas_availability', 'gas2_availability']) {
    if (typeof ent[key] === 'string' && ent[key].includes('.')) entities[key] = ent[key].trim();
  }
  // Eigene Namen, intern nach Schlüssel der Karte. pump_name aus 0.1 gilt weiter, names.pump hat Vorrang.
  const names = {};
  const nm = raw.names && typeof raw.names === 'object' ? raw.names : {};
  const txt = (x) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, MAX_NAME) : null);
  for (const key of NAME_KEYS) { const n = txt(nm[key]); if (n) names[ENTITY_KEYS[key]] = n; }
  const pumpName = txt(raw.pump_name);
  if (pumpName && !names.pump) names.pump = pumpName;
  // Frei belegbare Schalter und eigene Sensoren: Liste aus { entity, name, icon } oder nur der Entität als Text.
  const list = (x, max, extra) => (Array.isArray(x) ? x : []).map((s) => {
    const o = typeof s === 'string' ? { entity: s } : (s && typeof s === 'object' ? s : {});
    const entity = typeof o.entity === 'string' && o.entity.includes('.') ? o.entity.trim() : null;
    const icon = typeof o.icon === 'string' && /^[a-z]+:[a-z0-9-]+$/.test(o.icon.trim()) ? o.icon.trim() : null;
    return entity ? { entity, name: txt(o.name), icon, ...(extra ? extra(o) : {}) } : null;
  }).filter(Boolean).slice(0, max);
  const switches = list(raw.switches, MAX_SWITCHES);
  // Eigene Sensoren haben zusätzlich Warnschwellen in der Einheit des Sensors, ohne Angabe keine Warnung.
  const sensors = list(raw.sensors, MAX_SENSORS, (o) => ({ min: cfgNum(o.min, null), max: cfgNum(o.max, null) }));
  // Heizung, Warmwasser und Klimaanlage. Ein einzelnes Gerät darf auch ohne Liste stehen (climate: climate.heizung).
  const climate = list(raw.climate && !Array.isArray(raw.climate) ? [raw.climate] : raw.climate, MAX_CLIMATE);
  const limit = (x) => { const n = cfgNum(x, null); return n === null ? null : cfgClamp(n, -40, 40); };
  const cap = cfgNum(raw.battery_capacity, 0);
  const lv = raw.leveling && typeof raw.leveling === 'object' ? raw.leveling : {};
  const dims = DIMS[outline];
  const track = cfgNum(lv.track, null), base = cfgNum(lv.base, null);
  return {
    type: raw.type,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : null,
    vehicle, outline,
    offline: raw.offline === 'hide' ? 'hide' : 'grey',
    // Anzeige: alle Ansichten mit Umschalter oder nur eine davon (damit sind getrennte Karten möglich).
    show: ['overview', 'leveling', 'departure'].includes(raw.show) ? raw.show : 'all',
    // Anordnung: auto (nebeneinander im Querformat), wide (immer nebeneinander, wenn Platz ist) oder stacked (immer untereinander).
    layout: raw.layout === 'wide' || raw.layout === 'stacked' ? raw.layout : 'auto',
    departure: normalizeDeparture(raw.departure, vehicle, outline, raw.show === 'departure'),
    language: raw.language === 'de' || raw.language === 'en' ? raw.language : 'auto',
    pump_name: pumpName,
    names,
    charger_min_power: Math.max(0, cfgNum(raw.charger_min_power, 10)),
    charger_toggle: raw.charger_toggle === true,
    // Restlaufzeit: Kapazität in Ah (ohne Angabe keine Restlaufzeit), Nennspannung für die Umrechnung von Watt.
    battery_capacity: cap > 0 ? cap : null,
    battery_voltage: cfgClamp(cfgNum(raw.battery_voltage, 12.8), 6, 60),
    // Frostwarnung in °C, gilt für Tanks mit Wasser. Abschalten mit frost_warning: false.
    frost_warning: raw.frost_warning !== false,
    frost_temp: cfgClamp(cfgNum(raw.frost_temp, 3), -10, 10),
    humidity_max: cfgClamp(cfgNum(raw.humidity_max, 70), 40, 100),
    // Hinweis „zu warm“ über dieser Temperatur in °C. Ohne Angabe kein Hinweis, etwa wenn der Kühlschrank im Winter aus ist.
    fridge_max: limit(raw.fridge_max),
    freezer_max: limit(raw.freezer_max),
    switches, sensors, climate,
    // Alarmanlage: Tasten auf der Karte, abschalten mit alarm_controls: false (dann nur Anzeige).
    alarm_controls: raw.alarm_controls !== false,
    entities,
    leveling: {
      track: track !== null && track > 0 ? track : dims[0],
      base: base !== null && base > 0 ? base : dims[1],
      defaults: !(track > 0) || !(base > 0),
      max_wedge: Math.max(0, cfgNum(lv.max_wedge, 12)),
      steps: parseSteps(lv.steps),
      tolerance: cfgClamp(cfgNum(lv.tolerance, 0.2), 0, 5),
      invert_pitch: lv.invert_pitch === true,
      invert_roll: lv.invert_roll === true,
      swap_axes: lv.swap_axes === true,
      offset_pitch: cfgNum(lv.offset_pitch, 0),
      offset_roll: cfgNum(lv.offset_roll, 0),
    },
  };
}

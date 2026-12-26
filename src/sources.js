/* Ladequellen der Camper Card. Das BMS misst nur die Summe an der Batterie, die Quelle ergibt sich aus den Quell-Sensoren. */

/**
 * st: Zustand je Sensor ('none' nicht zugewiesen, 'off' offline, 'ok') für power, solar, charger, chargerPower.
 * v: Werte (power und solar in W, charger true/false, chargerPower in W).
 * chargerMin: ab dieser Leistung des Zwischensteckers gilt das Ladegerät als ladend.
 */
export function chargeSources(st, v, chargerMin) {
  const pw = st.power === 'ok' ? v.power : null;
  const batCharging = pw !== null && pw > 5;
  const solarActive = st.solar === 'ok' && v.solar > 5;
  // Sind Schalter und Messung zugewiesen, müssen beide passen. Ist einer davon offline, lässt sich das Laden nicht bestätigen.
  let chargerActive = false;
  if (st.chargerPower === 'ok') chargerActive = v.chargerPower >= (+chargerMin || 0) && (st.charger === 'none' || (st.charger === 'ok' && !!v.charger));
  else if (st.chargerPower === 'none' && st.charger === 'ok') chargerActive = !!v.charger;
  const charger = (st.charger === 'none' && st.chargerPower === 'none') ? 'none'
    : (st.charger === 'ok' || st.chargerPower === 'ok') ? 'ok' : 'off';
  const anySource = st.solar !== 'none' || charger !== 'none';
  return {
    pw, batCharging, solarActive, chargerActive, charger, anySource,
    unknown: batCharging && anySource && !solarActive && !chargerActive,
  };
}

/**
 * Restlaufzeit der Batterie: beim Entladen bis leer, beim Laden bis voll.
 * soc in %, power mit Einheit (W, kW, A oder mA; positiv heißt laden), capAh Kapazität in Ah, volt Nennspannung.
 * Ergebnis { charging, hours } oder null, wenn sich nichts Sinnvolles sagen lässt (keine Kapazität, Ruhe, schon voll).
 */
export function batteryHours(soc, power, unit, capAh, volt) {
  if (!(capAh > 0) || !(volt > 0) || !Number.isFinite(soc) || !Number.isFinite(power)) return null;
  const w = powerW(power, unit, volt);
  if (Math.abs(w) <= 5) return null;
  const s = Math.min(100, Math.max(0, soc)), wh = capAh * volt;
  if ((w > 0 && s >= 99) || (w < 0 && s <= 0)) return null;
  return { charging: w > 0, hours: w > 0 ? (100 - s) / 100 * wh / w : s / 100 * wh / -w };
}

/** Batterieleistung in W, auch bei kW oder Strom in A bzw. mA (mal Nennspannung). */
export function powerW(v, unit, volt) {
  const u = String(unit || 'W').trim();
  return u === 'kW' ? v * 1000 : u === 'A' ? v * volt : u === 'mA' ? v * volt / 1000 : v;
}
/** Leistung in W, auch wenn der Sensor kW meldet. */
export const toW = (v, unit) => (String(unit || '').trim() === 'kW' ? v * 1000 : v);
/** Leistungssensoren (Batterie, Solar, Ladegerät) in kW werden beim Einlesen zu W, damit Schwellen und Anzeige stimmen. Ergebnis [Wert, Einheit]. */
const W_KEYS = ['power', 'solar', 'solar2', 'chargerPower'];
export const inW = (k, v, unit) => (W_KEYS.includes(k) && String(unit || '').trim() === 'kW' ? [v * 1000, 'W'] : [v, unit]);

/**
 * Einheiten, die sicher keine Leistung sind: Energie (Wh, kWh …), Ladung (Ah), Spannung und Prozent. Wer so einen Sensor als
 * Leistung zuweist, bekommt einen Hinweis statt falscher Werte (Issue #19). Unbekannte Schreibweisen gelten weiter als W.
 */
export const badPowerUnit = (unit) => /^([mkMG]?Wh|m?Ah|m?V|%)$/i.test(String(unit || '').trim());
/** Energie in kWh. Ohne Einheit gilt kWh, bei jeder anderen Einheit ist das Ergebnis null. */
export function toKWh(v, unit) {
  const f = { '': 1, kwh: 1, wh: 0.001, mwh: 1000 }[String(unit || '').trim().toLowerCase()];
  return f === undefined ? null : v * f;
}
/** Prüft beim Einlesen, ob die Einheit zum Feld passt: Leistungsfelder brauchen Leistung, Ertragsfelder Energie. */
export const unitFits = (k, unit) => (W_KEYS.includes(k) ? !badPowerUnit(unit) : k === 'solarE' || k === 'solar2E' ? toKWh(1, unit) !== null : true);

/* Eigene Sensoren (sensors:) können alles Mögliche liefern, auch Text oder Zeitpunkte. */
/** Zahl aus einem Zustand oder null. parseFloat reicht nicht: „2026-12-26T08:00“ wäre sonst 2026. */
export const numState = (s) => (/^\s*[+-]?\d+(\.\d+)?(e[+-]?\d+)?\s*$/i.test(String(s)) ? Number(s) : null);
/** Nachkommastellen: Einstellung aus Home Assistant, sonst so viele, wie der Sensor liefert, höchstens zwei. */
export function decimalsOf(state, precision) {
  if (Number.isInteger(precision) && precision >= 0) return Math.min(precision, 6);
  const m = /\.(\d+)/.exec(String(state));
  return m ? Math.min(2, m[1].length) : 0;
}
/** Warnschwellen: 'low' unter min, 'high' über max, sonst ''. null heißt keine Schwelle. */
export const limitOf = (v, min, max) => (min !== null && v < min ? 'low' : max !== null && v > max ? 'high' : '');

/**
 * Summe mehrerer Solarquellen (z. B. Dach und Solartasche) in W.
 * parts: [{ st, v, unit }] mit st 'none', 'off' oder 'ok'. Offline-Quellen zählen nicht mit.
 * Ergebnis { st, w }: 'none' ohne Quelle, 'off' wenn keine Quelle einen Wert hat, sonst 'ok'.
 */
export function solarTotal(parts) {
  const used = parts.filter((p) => p.st !== 'none');
  if (!used.length) return { st: 'none', w: 0 };
  const ok = used.filter((p) => p.st === 'ok');
  if (!ok.length) return { st: 'off', w: 0 };
  return { st: 'ok', w: ok.reduce((s, p) => s + toW(p.v, p.unit), 0) };
}

/** Kurzform für Anzeige und Tests: 'both', 'solar', 'charger', 'unknown' oder ''. */
export function sourceKey(src) {
  if (!src.batCharging) return '';
  if (src.solarActive && src.chargerActive) return 'both';
  if (src.solarActive) return 'solar';
  if (src.chargerActive) return 'charger';
  return src.unknown ? 'unknown' : '';
}

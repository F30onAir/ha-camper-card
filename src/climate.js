/* Heizung, Warmwasser und Klimaanlage (climate:). Nur Anzeige, bedient wird im Dialog von Home Assistant. Ohne DOM, damit es getestet werden kann. */
import { numState } from './sources.js';

/** Was das Gerät gerade tut (hvac_action) und seine Farbgruppe. */
const CL_ACTS = { heating: 'heat', preheating: 'heat', cooling: 'cool', drying: 'air', fan: 'air', defrosting: 'air', idle: null };
/** Eingestellter Modus (Zustand der Entität) und seine Farbgruppe. */
const CL_MODES = { heat: 'heat', cool: 'cool', heat_cool: 'air', auto: 'air', dry: 'air', fan_only: 'air' };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/**
 * Werte einer climate-Entität: { on, cur, lo, hi, act, mode, tone }.
 * cur: Ist-Temperatur oder null. lo und hi: Soll-Temperatur, gleich bei einem einzelnen Sollwert, null ohne Sollwert oder wenn das Gerät aus ist.
 * act: bekannte hvac_action oder ''. Nicht jede Einbindung meldet sie (truma_inetbox zum Beispiel nicht), dann gilt nur der Modus:
 * eingeschaltet heißt nicht, dass gerade geheizt wird. mode: bekannter Modus oder ''. tone: 'heat', 'cool', 'air' oder 'off'.
 */
export function climateInfo(state, attrs) {
  const a = attrs || {}, on = state !== 'off';
  const one = on ? numState(a.temperature) : null, l = on ? numState(a.target_temp_low) : null, h = on ? numState(a.target_temp_high) : null;
  const act = on && has(CL_ACTS, a.hvac_action) ? a.hvac_action : '', mode = on && has(CL_MODES, state) ? state : '';
  return {
    on, cur: numState(a.current_temperature),
    lo: one !== null ? one : l !== null ? l : h, hi: one !== null ? one : h !== null ? h : l,
    act, mode, tone: !on ? 'off' : (act && CL_ACTS[act]) || (mode ? CL_MODES[mode] : 'air'),
  };
}

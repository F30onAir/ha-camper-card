/* Camper Card: Karten-Editor. Nutzt das Formular von Home Assistant (ha-form), damit niemand YAML braucht. */
import { STRINGS, langOf } from './i18n.js';
import { V, GROUPS, DIMS, TYPE_NAME } from './vehicles.js';
import { toDegrees, correctTilt } from './leveling.js';
import { normalizeConfig, NAME_KEYS, ENTITY_KEYS, MAX_SWITCHES, MAX_SENSORS, MAX_CLIMATE, MAX_DEPARTURE } from './config.js';
import { DEP_IDS } from './departure.js';

const ENT_FIELDS = ['battery', 'battery_power', 'solar', 'solar2', 'solar_energy', 'solar2_energy', 'charger', 'charger_power', 'fresh', 'grey', 'gas', 'gas_availability', 'gas2', 'gas2_availability',
  'temp_inside', 'humidity_inside', 'temp_outside', 'temp_fridge', 'temp_freezer', 'pump', 'light_inside', 'light_outside', 'pitch', 'roll', 'alarm'];
const LV_FIELDS = ['track', 'base', 'max_wedge', 'steps', 'tolerance', 'invert_pitch', 'invert_roll', 'swap_axes', 'offset_pitch', 'offset_roll'];
const TOP_FIELDS = ['name', 'vehicle', 'outline', 'show', 'layout', 'offline', 'language', 'charger_min_power', 'charger_toggle', 'battery_capacity', 'battery_voltage',
  'frost_temp', 'humidity_max', 'fridge_max', 'freezer_max'];
/* Eigene Kachelnamen stehen im Formular als name_<Feld>, in der Konfiguration unter names. pump_name aus 0.1 wird zu names.pump. */
const NAME_FIELDS = NAME_KEYS.map((k) => 'name_' + k);
const NUMERIC = { entity: { domain: ['sensor', 'input_number', 'number'] } };
const ONOFF = { entity: { domain: ['switch', 'light', 'input_boolean'] } };
const empty = (v) => v === undefined || v === null || v === '';
/* Frei belegbare Schalter stehen im Formular als sw1, sw1_name, sw1_icon usw., in der Konfiguration unter switches. */
const SLOTS = Array.from({ length: MAX_SWITCHES }, (_, i) => i + 1);
/* Eigene Sensoren genauso als sn1, sn1_name, sn1_icon, sn1_min, sn1_max, in der Konfiguration unter sensors. */
const SN_SLOTS = Array.from({ length: MAX_SENSORS }, (_, i) => i + 1);
/* Heizung und Klimageräte als cl1, cl1_name, cl1_icon, in der Konfiguration unter climate. */
const CL_SLOTS = Array.from({ length: MAX_CLIMATE }, (_, i) => i + 1);
const LISTS = [['switches', 'sw', SLOTS, ['name', 'icon']], ['climate', 'cl', CL_SLOTS, ['name', 'icon']], ['sensors', 'sn', SN_SLOTS, ['name', 'icon', 'min', 'max']]];

/* Abfahrtskontrolle: dp_on, dp_auto, dp_standard und je Punkt dp1_name, dp1, dp1_state, dp1_min, dp1_max, in der Konfiguration unter departure. */
const DP_SLOTS = Array.from({ length: MAX_DEPARTURE }, (_, i) => i + 1);
const DP_PROPS = ['name', 'state', 'min', 'max'];
const depObj = (cfg) => (cfg.departure && typeof cfg.departure === 'object' ? cfg.departure : {});
const depOf = (cfg) => normalizeConfig({ ...cfg, departure: { ...depObj(cfg), enabled: true } }).departure;
function departureOut(data, prev) {
  const b = {}, items = [], def = depOf({ ...(prev || {}), departure: true }).standard;
  if (Array.isArray(data.dp_standard)) { const l = DEP_IDS.filter((id) => data.dp_standard.includes(id)); if (l.join() !== def.join()) b.standard = l; }
  if (data.dp_auto === false) b.auto = false;
  for (const i of DP_SLOTS) {
    const o = {}, e = data['dp' + i];
    if (!empty(e)) o.entity = e;
    for (const q of e ? DP_PROPS : ['name']) { const v = data[`dp${i}_${q}`], w = typeof v === 'string' ? v.trim() : v; if (!empty(w)) o[q] = w; }
    if (Object.keys(o).length) items.push(o);
  }
  if (items.length) b.items = items;
  const any = Object.keys(b).length > 0;
  return data.dp_on ? (any ? b : true) : any ? { enabled: false, ...b } : undefined;
}

/** Formulardaten sind flach, die gespeicherte Konfiguration ist gegliedert (entities, leveling, names, switches, sensors). */
export function flattenConfig(cfg) {
  const d = {};
  for (const k of TOP_FIELDS) if (!empty(cfg[k])) d[k] = cfg[k];
  for (const k of ENT_FIELDS) if (cfg.entities && !empty(cfg.entities[k])) d[k] = cfg.entities[k];
  for (const k of LV_FIELDS) if (cfg.leveling && !empty(cfg.leveling[k])) d[k] = Array.isArray(cfg.leveling[k]) ? cfg.leveling[k].join(', ') : cfg.leveling[k];
  for (const k of NAME_KEYS) if (cfg.names && !empty(cfg.names[k])) d['name_' + k] = cfg.names[k];
  if (empty(d.name_pump) && !empty(cfg.pump_name)) d.name_pump = cfg.pump_name;
  d.frost_warning = cfg.frost_warning !== false;
  d.alarm_controls = cfg.alarm_controls !== false;
  for (const [key, p, slots, props] of LISTS) (Array.isArray(cfg[key]) ? cfg[key] : key === 'climate' && cfg[key] ? [cfg[key]] : []).slice(0, slots.length).forEach((s, i) => {
    const o = typeof s === 'string' ? { entity: s } : s || {};
    if (empty(o.entity)) return;
    d[p + (i + 1)] = o.entity;
    for (const q of props) if (!empty(o[q])) d[`${p}${i + 1}_${q}`] = o[q];
  });
  d.dp_on = !!normalizeConfig(cfg).departure;
  // Ausgeschaltet bleiben die eigenen Punkte im Formular erhalten, damit sie beim Einschalten wieder da sind.
  if (d.dp_on || Object.keys(depObj(cfg)).length) {
    const D = depOf(cfg);
    d.dp_auto = D.auto; d.dp_standard = D.standard;
    D.items.forEach((o, i) => { if (o.entity) d['dp' + (i + 1)] = o.entity; for (const q of DP_PROPS) if (!empty(o[q])) d[`dp${i + 1}_${q}`] = o[q]; });
  }
  return d;
}
/* Schlüssel, die der Editor selbst schreibt. Alles andere (grid_options, visibility, view_layout, card_mod …) bleibt unverändert erhalten. */
const OWN = new Set([...TOP_FIELDS, 'type', 'entities', 'leveling', 'names', 'switches', 'sensors', 'climate', 'departure', 'pump_name', 'frost_warning', 'alarm_controls']);
export function unflattenConfig(data, prev) {
  const out = { type: (prev && prev.type) || 'custom:camper-card' };
  if (prev) for (const k of Object.keys(prev)) if (!OWN.has(k)) out[k] = prev[k];
  for (const k of TOP_FIELDS) if (!empty(data[k]) && data[k] !== false) out[k] = data[k];
  const ent = {}; for (const k of ENT_FIELDS) if (!empty(data[k])) ent[k] = data[k];
  const lv = {}; for (const k of LV_FIELDS) if (!empty(data[k]) && data[k] !== false) lv[k] = data[k];
  // Fahrzeugtyp gewechselt: passenden Umriss setzen.
  if (out.vehicle && (!out.outline || !V[out.outline] || V[out.outline].type !== out.vehicle)) out.outline = GROUPS[out.vehicle][0];
  out.entities = ent;
  if (Object.keys(lv).length) out.leveling = lv;
  const names = {}; for (const k of NAME_KEYS) if (typeof data['name_' + k] === 'string' && data['name_' + k].trim()) names[k] = data['name_' + k].trim();
  if (Object.keys(names).length) out.names = names;
  if (data.frost_warning === false) out.frost_warning = false;
  if (data.alarm_controls === false) out.alarm_controls = false;
  for (const [key, p, slots, props] of LISTS) {
    const l = [];
    for (const i of slots) {
      if (empty(data[p + i])) continue;
      const o = { entity: data[p + i] };
      for (const q of props) { const v = data[`${p}${i}_${q}`], w = typeof v === 'string' ? v.trim() : v; if (!empty(w)) o[q] = w; }
      l.push(o);
    }
    if (l.length) out[key] = l;
  }
  const dep = departureOut(data, prev);
  if (dep !== undefined) out.departure = dep;
  return out;
}

/** Einträge einer sortierbaren Liste: switches, sensors, climate oder die Punkte der Abfahrtskontrolle (departure). */
const listOf = (norm, key) => (key === 'departure' ? (norm.departure ? norm.departure.items : []) : norm[key]);
/** Eintrag i einer Liste um d Plätze verschieben (-1 nach oben, +1 nach unten).
 *  Gibt eine neue Konfiguration zurück, die alte bleibt unverändert (Issue #18). */
export function moveItem(cfg, key, i, d) {
  const l = listOf(normalizeConfig(cfg), key).map((w) => Object.fromEntries(Object.entries(w).filter(([, v]) => !empty(v))));
  const j = i + d;
  if (!l[i] || !l[j]) return cfg;
  [l[i], l[j]] = [l[j], l[i]];
  const c = JSON.parse(JSON.stringify(cfg));
  return { ...c, [key]: key === 'departure' ? { ...depObj(c), items: l } : l };
}
export const moveSwitch = (cfg, i, d) => moveItem(cfg, 'switches', i, d);

/* In Node (Tests) gibt es kein HTMLElement. Die reinen Funktionen oben sollen trotzdem testbar sein. */
const EditorBase = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;
export class CamperCardEditor extends EditorBase {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config = { type: 'custom:camper-card' };
    this._built = false;
  }
  set hass(h) { const first = !this._hass; this._hass = h; if (this._form) this._form.hass = h; this._updateZero(); if (first) this._updateOrder(); }
  get hass() { return this._hass; }
  setConfig(config) { this._config = JSON.parse(JSON.stringify(config || {})); this._update(); }
  connectedCallback() { this._build(); }
  get _L() { const lang = langOf(this._hass, this._config); return (k) => STRINGS[lang][k] ?? STRINGS.en[k] ?? k; }
  get _lang() { return langOf(this._hass, this._config); }

  /** ha-form wird von Home Assistant erst bei Bedarf geladen. Notfalls über ein eingebautes Karten-Editor-Element nachladen. */
  async _ensureForm() {
    if (customElements.get('ha-form')) return true;
    try {
      const helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
      if (helpers) {
        const c = await helpers.createCardElement({ type: 'entities', entities: [] });
        if (c && c.constructor && c.constructor.getConfigElement) await c.constructor.getConfigElement();
      }
      await Promise.race([customElements.whenDefined('ha-form'), new Promise((r) => setTimeout(r, 3000))]);
    } catch (e) { /* Fallback unten */ }
    return !!customElements.get('ha-form');
  }
  async _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block}
      .zero{margin-top:16px;padding:12px;border:1px solid var(--divider-color);border-radius:12px}
      .zero h3{margin:0 0 6px;font-size:14px;font-weight:500}
      .zero p{margin:4px 0;font-size:13px;color:var(--secondary-text-color)}
      .zero .now{color:var(--primary-text-color);font-variant-numeric:tabular-nums}
      .zero .btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
      .zero button{font:inherit;font-size:13px;padding:8px 12px;border-radius:8px;border:1px solid var(--divider-color);background:var(--secondary-background-color,transparent);color:var(--primary-text-color);cursor:pointer}
      .zero button.main{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
      .zero button:disabled{opacity:.5;cursor:default}
      .ord{display:flex;align-items:center;gap:8px;margin-top:6px}
      .ord span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
      .zero .ord button{padding:4px 12px}
      .warn{padding:12px;border-radius:8px;background:var(--warning-color,#ffa600);color:#000;font-size:13px}
    </style><div id="form"></div><div class="zero" id="order" data-l="switches" hidden></div><div class="zero" id="orderSn" data-l="sensors" hidden></div><div class="zero" id="orderCl" data-l="climate" hidden></div><div class="zero" id="orderDp" data-l="departure" hidden></div><div class="zero" id="zero"></div>`;
    this.shadowRoot.getElementById('zero').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'zero') this._setZero(); else if (b.dataset.a === 'reset') this._resetZero();
    });
    this.shadowRoot.querySelectorAll('[data-l]').forEach((box) => box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const next = moveItem(this._config, box.dataset.l, +b.dataset.i, b.dataset.a === 'up' ? -1 : 1);
      if (next !== this._config) { this._config = next; this._fire(next); this._update(); }
    }));
    this._updateZero();
    this._updateOrder();
    const ok = await this._ensureForm();
    const host = this.shadowRoot.getElementById('form');
    if (!ok) { host.innerHTML = `<div class="warn">${this._L('ed_no_form')}</div>`; return; }
    this._form = document.createElement('ha-form');
    this._form.computeLabel = (s) => this._label(s);
    this._form.computeHelper = (s) => this._helper(s);
    this._form.addEventListener('value-changed', (e) => {
      e.stopPropagation();
      const next = unflattenConfig(e.detail.value, this._config);
      this._config = next;
      this._fire(next);
      this._update();
    });
    host.appendChild(this._form);
    this._update();
  }
  _fire(config) { this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true })); }
  _label(s) {
    const L = this._L;
    if (s.name === 'base') {
      const c = this._norm();
      return L(c.vehicle === 'caravan' ? (V[c.outline].axles === 2 ? 'ed_base_tandem' : 'ed_base_caravan') : 'ed_base_wheels');
    }
    if (s.name.startsWith('name_')) { const k = s.name.slice(5); return k === 'gas2' ? `${L('gas')} 2` : k === 'solar2' ? `${L('solar')} 2` : L(ENTITY_KEYS[k]); }
    const m = /^(sw|sn|cl)(\d)(?:_(name|icon|min|max))?$/.exec(s.name);
    if (m) return `${L('ed_' + m[1])} ${m[2]}${m[3] ? `: ${L('ed_sw_' + m[3])}` : ''}`;
    const p = /^dp(\d+)(?:_(name|state|min|max))?$/.exec(s.name);
    if (p) return `${L('ed_dp')} ${p[1]}: ${L('ed_dp_' + (p[2] || 'entity'))}`;
    return s.title || L('ed_' + s.name);
  }
  _helper(s) {
    const L = this._L, c = this._norm();
    if (s.name === 'track') return `${L('ed_default_is')} ${DIMS[c.outline][0]} cm`;
    if (s.name === 'base') return `${L('ed_default_is')} ${DIMS[c.outline][1]} cm`;
    if (s.name === 'gas_availability' || s.name === 'gas2_availability') return L('ed_gas_help');
    if (s.name === NAME_FIELDS[0]) return L('ed_names_help');
    if (s.name === 'charger_toggle') return L('ed_charger_help');
    if (s.name === 'battery_capacity') return L('ed_capacity_help');
    if (s.name === 'frost_warning') return L('ed_frost_help');
    if (s.name === 'sw1') return L('ed_sw_help');
    if (s.name === 'sn1') return L('ed_sn_help');
    if (s.name === 'cl1') return L('ed_cl_help');
    if (['dp_on', 'dp_auto', 'dp_standard', 'dp1', 'dp1_name'].includes(s.name)) return L(`ed_${s.name}_help`);
    if (/^dp\d+_state$/.test(s.name)) return L('ed_dp_state_help');
    if (s.name === 'sn1_min') return L('ed_sn_min_help');
    if (s.name === 'battery_power') return L('ed_power_help');
    if (s.name === 'solar_energy') return L('ed_energy_help');
    if (s.name === 'fridge_max') return L('ed_fridge_help');
    if (s.name === 'alarm') return L('ed_alarm_help');
    if (s.name === 'solar2') return L('ed_solar2_help');
    if (s.name === 'show') return L('ed_show_help');
    if (s.name === 'layout') return L('ed_layout_help');
    return undefined;
  }
  _norm() { try { return normalizeConfig(this._config); } catch (e) { return normalizeConfig({}); } }
  _schema() {
    const L = this._L, lang = this._lang, c = this._norm();
    const sel = (opts) => ({ select: { mode: 'dropdown', options: opts } });
    const num = (min, max, step, unit) => ({ number: { min, max, step, mode: 'box', unit_of_measurement: unit } });
    const g = (name, schema, expanded = false) => ({ type: 'expandable', name, title: L('ed_' + name), flatten: true, expanded, schema });
    return [
      g('g_vehicle', [
        { name: 'name', selector: { text: {} } },
        { name: 'vehicle', selector: sel(Object.keys(GROUPS).map((k) => ({ value: k, label: TYPE_NAME[k][lang] }))) },
        { name: 'outline', selector: sel(GROUPS[c.vehicle].map((k) => ({ value: k, label: V[k].name[lang] }))) },
        { name: 'show', selector: sel(['all', 'overview', 'leveling', 'departure'].map((v) => ({ value: v, label: L('ed_show_' + v) }))) },
        { name: 'layout', selector: sel(['auto', 'wide', 'stacked'].map((v) => ({ value: v, label: L('ed_layout_' + v) }))) },
        { name: 'offline', selector: sel([{ value: 'grey', label: L('ed_offline_grey') }, { value: 'hide', label: L('ed_offline_hide') }]) },
        { name: 'language', selector: sel([{ value: 'auto', label: L('ed_lang_auto') }, { value: 'de', label: 'Deutsch' }, { value: 'en', label: 'English' }]) },
      ], true),
      g('g_energy', [
        { name: 'battery', selector: NUMERIC }, { name: 'battery_power', selector: NUMERIC }, { name: 'solar', selector: NUMERIC }, { name: 'solar2', selector: NUMERIC },
        { name: 'solar_energy', selector: NUMERIC }, ...(c.entities.solar2 || c.entities.solar2_energy ? [{ name: 'solar2_energy', selector: NUMERIC }] : []),
        { name: 'charger', selector: { entity: { domain: ['switch', 'input_boolean'] } } }, { name: 'charger_power', selector: NUMERIC },
        { name: 'charger_min_power', selector: num(0, 500, 1, 'W') }, { name: 'charger_toggle', selector: { boolean: {} } },
        { name: 'battery_capacity', selector: num(0, 2000, 1, 'Ah') }, { name: 'battery_voltage', selector: num(6, 60, 0.1, 'V') },
      ]),
      g('g_water', [
        { name: 'fresh', selector: NUMERIC },
        ...(c.vehicle === 'caravan' ? [] : [{ name: 'grey', selector: NUMERIC }]),
        { name: 'gas', selector: NUMERIC }, { name: 'gas_availability', selector: { entity: {} } },
        { name: 'gas2', selector: NUMERIC }, { name: 'gas2_availability', selector: { entity: {} } },
      ]),
      g('g_climate', [
        // Ein freier Platz mehr als belegt. Name und Symbol erst, wenn ein Gerät ausgewählt ist, damit die Gruppe kurz bleibt.
        ...CL_SLOTS.slice(0, Math.min(MAX_CLIMATE, c.climate.length + 1)).flatMap((i) => [
          { name: `cl${i}`, selector: { entity: { domain: ['climate'] } } },
          ...(c.climate[i - 1] ? [{ name: `cl${i}_name`, selector: { text: {} } }, { name: `cl${i}_icon`, selector: { icon: {} } }] : []),
        ]),
        { name: 'temp_inside', selector: NUMERIC }, { name: 'humidity_inside', selector: NUMERIC }, { name: 'temp_outside', selector: NUMERIC },
        { name: 'temp_fridge', selector: NUMERIC }, { name: 'fridge_max', selector: num(-10, 30, 0.5, '°C') },
        { name: 'temp_freezer', selector: NUMERIC }, { name: 'freezer_max', selector: num(-40, 10, 0.5, '°C') },
        { name: 'humidity_max', selector: num(40, 100, 1, '%') },
        { name: 'frost_warning', selector: { boolean: {} } }, { name: 'frost_temp', selector: num(-10, 10, 0.5, '°C') },
      ]),
      g('g_switches', [
        { name: 'pump', selector: ONOFF },
        { name: 'light_inside', selector: ONOFF }, { name: 'light_outside', selector: ONOFF },
      ]),
      // Immer ein freier Platz mehr als belegt, höchstens MAX_SWITCHES.
      g('g_extra', SLOTS.slice(0, Math.min(MAX_SWITCHES, c.switches.length + 1)).flatMap((i) => [
        { name: `sw${i}`, selector: { entity: { domain: ['switch', 'light', 'input_boolean', 'fan'] } } },
        { name: `sw${i}_name`, selector: { text: {} } }, { name: `sw${i}_icon`, selector: { icon: {} } },
      ])),
      g('g_sensors', SN_SLOTS.slice(0, Math.min(MAX_SENSORS, c.sensors.length + 1)).flatMap((i) => [
        { name: `sn${i}`, selector: { entity: { domain: ['sensor', 'binary_sensor', 'input_number', 'number'] } } },
        { name: `sn${i}_name`, selector: { text: {} } }, { name: `sn${i}_icon`, selector: { icon: {} } },
        { name: `sn${i}_min`, selector: { number: { mode: 'box', step: 'any' } } }, { name: `sn${i}_max`, selector: { number: { mode: 'box', step: 'any' } } },
      ])),
      g('g_alarm', [
        { name: 'alarm', selector: { entity: { domain: ['alarm_control_panel'] } } }, { name: 'alarm_controls', selector: { boolean: {} } },
      ]),
      g('g_level', [
        { name: 'pitch', selector: NUMERIC }, { name: 'roll', selector: NUMERIC },
        { name: 'track', selector: num(50, 400, 1, 'cm') }, { name: 'base', selector: num(50, 1200, 1, 'cm') },
        { name: 'max_wedge', selector: num(0, 60, 0.5, 'cm') }, { name: 'steps', selector: { text: {} } },
        { name: 'tolerance', selector: num(0, 2, 0.1, '°') },
        { name: 'invert_pitch', selector: { boolean: {} } }, { name: 'invert_roll', selector: { boolean: {} } }, { name: 'swap_axes', selector: { boolean: {} } },
      ]),
      g('g_departure', [
        ...(c.show === 'departure' ? [] : [{ name: 'dp_on', selector: { boolean: {} } }]),
        ...(c.departure ? [
          { name: 'dp_standard', selector: { select: { multiple: true, mode: 'list', options: DEP_IDS.map((id) => ({ value: id, label: L('dpS_' + id) })) } } },
          { name: 'dp_auto', selector: { boolean: {} } },
          // Sollzustand und Bereich nur bei Punkten mit Entität.
          ...DP_SLOTS.slice(0, Math.min(MAX_DEPARTURE, c.departure.items.length + 1)).flatMap((i) => [
            { name: `dp${i}_name`, selector: { text: {} } }, { name: `dp${i}`, selector: { entity: {} } },
            ...((c.departure.items[i - 1] || {}).entity ? [{ name: `dp${i}_state`, selector: { text: {} } },
              { name: `dp${i}_min`, selector: { number: { mode: 'box', step: 'any' } } }, { name: `dp${i}_max`, selector: { number: { mode: 'box', step: 'any' } } }] : []),
          ]),
        ] : []),
      ]),
      g('g_names', NAME_FIELDS.filter((f) => !(f === 'name_grey' && c.vehicle === 'caravan')).map((f) => ({ name: f, selector: { text: {} } }))),
    ];
  }
  _update() {
    if (this._form) {
      this._form.hass = this._hass;
      const data = flattenConfig(this._config);
      if (!data.vehicle) data.vehicle = this._norm().vehicle;
      if (!data.outline) data.outline = this._norm().outline;
      if (!data.offline) data.offline = 'grey';
      if (!data.show) data.show = 'all';
      if (!data.layout) data.layout = 'auto';
      if (!data.language) data.language = 'auto';
      this._form.data = data;
      this._form.schema = this._schema();
    }
    this._updateZero();
    this._updateOrder();
  }
  /** Reihenfolge der eigenen Schalter und Sensoren mit Pfeiltasten (Issue #18). Nur ab zwei Einträgen. Namen per textContent, kein HTML aus Home Assistant. */
  _updateOrder() { if (this.shadowRoot) this.shadowRoot.querySelectorAll('[data-l]').forEach((box) => this._orderBox(box)); }
  _orderBox(box) {
    const L = this._L, key = box.dataset.l, sw = listOf(this._norm(), key), h = this._hass;
    box.hidden = sw.length < 2;
    if (box.hidden) { box.innerHTML = ''; return; }
    box.innerHTML = `<h3>${L({ sensors: 'ed_order_sn_title', climate: 'ed_order_cl_title', departure: 'ed_order_dp_title' }[key] || 'ed_order_title')}</h3><p>${L('ed_order_hint')}</p>${sw.map((w, i) => `<div class="ord"><span data-nm="${i}"></span>
      <button data-a="up" data-i="${i}" aria-label="${L('ed_up')}" title="${L('ed_up')}" ${i ? '' : 'disabled'}>↑</button>
      <button data-a="down" data-i="${i}" aria-label="${L('ed_down')}" title="${L('ed_down')}" ${i < sw.length - 1 ? '' : 'disabled'}>↓</button></div>`).join('')}`;
    box.querySelectorAll('[data-nm]').forEach((e) => {
      const w = sw[+e.dataset.nm], s = h && w.entity && h.states[w.entity];
      e.textContent = `${+e.dataset.nm + 1}. ${w.name || (s && s.attributes && s.attributes.friendly_name) || w.entity}`;
    });
  }
  /** Aktuelle Neigung ohne Nullpunkt (in Grad), oder null, wenn ein Sensor fehlt oder offline ist. */
  _rawTilt() {
    const h = this._hass, e = (this._config && this._config.entities) || {};
    if (!h || (!e.pitch && !e.roll)) return null;
    const rd = (id) => { const s = id && h.states[id]; if (!s) return null; const n = parseFloat(s.state); return Number.isFinite(n) ? toDegrees(n, s.attributes && s.attributes.unit_of_measurement) : null; };
    const p = rd(e.pitch), r = rd(e.roll);
    // Eine zugewiesene, aber offline Achse verhindert den Nullpunkt. Eine nicht zugewiesene Achse zählt als 0.
    if ((e.pitch && p === null) || (e.roll && r === null)) return null;
    const lv = this._norm().leveling;
    return correctTilt({ pitch: p || 0, roll: r || 0 }, { ...lv, offset_pitch: 0, offset_roll: 0 });
  }
  _updateZero() {
    const box = this.shadowRoot && this.shadowRoot.getElementById('zero');
    if (!box) return;
    const L = this._L, raw = this._rawTilt(), lv = this._norm().leveling;
    const f = (v) => new Intl.NumberFormat(this._lang === 'de' ? 'de-DE' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(v);
    const now = raw ? `${L('ed_pitch')} ${f(raw.pitch)}°, ${L('ed_roll')} ${f(raw.roll)}°` : '';
    const set = !!(lv.offset_pitch || lv.offset_roll), off = set ? `${f(lv.offset_pitch)}°, ${f(lv.offset_roll)}°` : '';
    // Neu aufbauen nur, wenn sich der Aufbau ändert. Sonst nur die Zahlen, damit ein Tipp auf die Taste nicht verloren geht.
    const key = `${!!raw}|${set}|${this._lang}`;
    if (this._zk === key) {
      const n = box.querySelector('[data-n]'), o = box.querySelector('[data-o]');
      if (n) n.textContent = now; if (o) o.textContent = off;
      return;
    }
    this._zk = key;
    box.innerHTML = `<h3>${L('ed_zero_title')}</h3><p>${raw ? `${L('ed_zero_now')}: <span class="now" data-n>${now}</span>` : L('ed_zero_none')}</p>
      ${set ? `<p>${L('ed_zero_set')}: <span class="now" data-o>${off}</span></p>` : ''}<p>${L('ed_zero_hint')}</p>
      <div class="btns"><button class="main" data-a="zero" ${raw ? '' : 'disabled'}>${L('ed_zero')}</button>${set ? `<button data-a="reset">${L('ed_zero_reset')}</button>` : ''}</div>`;
  }
  _setZero() {
    const raw = this._rawTilt(); if (!raw) return;
    const next = JSON.parse(JSON.stringify(this._config));
    next.leveling = { ...(next.leveling || {}), offset_pitch: +raw.pitch.toFixed(3), offset_roll: +raw.roll.toFixed(3) };
    this._config = next; this._fire(next); this._update();
  }
  _resetZero() {
    const next = JSON.parse(JSON.stringify(this._config));
    if (next.leveling) { delete next.leveling.offset_pitch; delete next.leveling.offset_roll; if (!Object.keys(next.leveling).length) delete next.leveling; }
    this._config = next; this._fire(next); this._update();
  }
}

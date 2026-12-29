import test from 'node:test';
import assert from 'node:assert/strict';
import { flattenConfig, unflattenConfig, moveSwitch, moveItem } from '../src/editor.js';

const cfg = {
  type: 'custom:camper-card', name: 'Wohnwagen', vehicle: 'caravan', outline: 'caravan_round',
  entities: { battery: 'sensor.bat', fresh: 'sensor.water', pitch: 'input_number.p' },
  leveling: { track: 210, steps: [3, 6, 9], offset_pitch: 0.4 },
};

test('Editor: Konfiguration wird flach und wieder gegliedert, ohne Verlust', () => {
  const flat = flattenConfig(cfg);
  assert.equal(flat.battery, 'sensor.bat');
  assert.equal(flat.track, 210);
  assert.equal(flat.steps, '3, 6, 9');
  const back = unflattenConfig(flat, cfg);
  assert.deepEqual(back.entities, cfg.entities);
  assert.equal(back.leveling.track, 210);
  assert.equal(back.leveling.offset_pitch, 0.4);
  assert.equal(back.type, 'custom:camper-card');
});

test('Editor: geleerte Felder verschwinden aus der Konfiguration', () => {
  const back = unflattenConfig({ ...flattenConfig(cfg), fresh: '', track: undefined, invert_pitch: false }, cfg);
  assert.equal('fresh' in back.entities, false);
  assert.equal('track' in back.leveling, false);
  assert.equal('invert_pitch' in back.leveling, false);
});

test('Editor: neuer Fahrzeugtyp bekommt einen passenden Umriss', () => {
  const back = unflattenConfig({ ...flattenConfig(cfg), vehicle: 'van' }, cfg);
  assert.equal(back.outline, 'van_high');
  const keep = unflattenConfig({ ...flattenConfig(cfg), vehicle: 'van', outline: 'van_popup' }, cfg);
  assert.equal(keep.outline, 'van_popup');
});

test('Editor: eigene Namen und zweite Gasflasche überstehen das Formular', () => {
  const c2 = { ...cfg, entities: { ...cfg.entities, gas2: 'sensor.g2' }, names: { fresh: 'Färskvatten', gas2: 'Gas rechts' } };
  const flat = flattenConfig(c2);
  assert.equal(flat.name_fresh, 'Färskvatten');
  assert.equal(flat.gas2, 'sensor.g2');
  const back = unflattenConfig(flat, c2);
  assert.deepEqual(back.names, { fresh: 'Färskvatten', gas2: 'Gas rechts' });
  assert.equal(back.entities.gas2, 'sensor.g2');
  assert.equal('names' in unflattenConfig({ ...flat, name_fresh: '', name_gas2: ' ' }, c2), false);
});

test('Editor: pump_name aus 0.1 wird zu names.pump', () => {
  const old = { ...cfg, pump_name: 'Wasserhähne' };
  const flat = flattenConfig(old);
  assert.equal(flat.name_pump, 'Wasserhähne');
  const back = unflattenConfig(flat, old);
  assert.equal(back.names.pump, 'Wasserhähne');
  assert.equal('pump_name' in back, false);
});

test('Editor 0.3: Schalter, Frostwarnung und neue Felder überstehen das Formular', () => {
  const c3 = {
    ...cfg, battery_capacity: 100, frost_warning: false, frost_temp: 2,
    entities: { ...cfg.entities, temp_outside: 'sensor.out', humidity_inside: 'sensor.hum' },
    switches: [{ entity: 'switch.fridge', name: 'Kühlschrank', icon: 'mdi:fridge' }, 'switch.boiler'],
  };
  const flat = flattenConfig(c3);
  assert.equal(flat.sw1, 'switch.fridge');
  assert.equal(flat.sw1_name, 'Kühlschrank');
  assert.equal(flat.sw1_icon, 'mdi:fridge');
  assert.equal(flat.sw2, 'switch.boiler');
  assert.equal(flat.frost_warning, false);
  const back = unflattenConfig(flat, c3);
  assert.deepEqual(back.switches, [{ entity: 'switch.fridge', name: 'Kühlschrank', icon: 'mdi:fridge' }, { entity: 'switch.boiler' }]);
  assert.equal(back.frost_warning, false);
  assert.equal(back.battery_capacity, 100);
  assert.equal(back.frost_temp, 2);
  assert.equal(back.entities.temp_outside, 'sensor.out');
  assert.equal(back.entities.humidity_inside, 'sensor.hum');
});

test('Editor 0.3: Frostwarnung an ist Standard und wird nicht gespeichert, leerer Schalter fällt weg', () => {
  const flat = flattenConfig(cfg);
  assert.equal(flat.frost_warning, true);
  const back = unflattenConfig({ ...flat, sw1: '', sw1_name: 'Rest', sw2: 'switch.b' }, cfg);
  assert.equal('frost_warning' in back, false);
  assert.deepEqual(back.switches, [{ entity: 'switch.b' }]);
  assert.equal('switches' in unflattenConfig(flat, cfg), false);
});

test('Editor 0.4: Alarmanlage und abgeschaltete Bedienung überstehen das Formular', () => {
  const src = { ...cfg, entities: { ...cfg.entities, alarm: 'alarm_control_panel.wohnwagen' }, alarm_controls: false };
  const flat = flattenConfig(src);
  assert.equal(flat.alarm, 'alarm_control_panel.wohnwagen');
  assert.equal(flat.alarm_controls, false);
  const back = unflattenConfig(flat, src);
  assert.equal(back.entities.alarm, 'alarm_control_panel.wohnwagen');
  assert.equal(back.alarm_controls, false);
  assert.equal('alarm_controls' in unflattenConfig(flattenConfig(cfg), cfg), false); // Standard wird nicht gespeichert
});

test('Editor 0.5: zweite Solarquelle und ihr Name überstehen das Formular', () => {
  const c2 = { ...cfg, entities: { ...cfg.entities, solar2: 'sensor.bag' }, names: { solar2: 'Solartasche' } };
  const flat = flattenConfig(c2);
  assert.equal(flat.solar2, 'sensor.bag');
  assert.equal(flat.name_solar2, 'Solartasche');
  const back = unflattenConfig(flat, c2);
  assert.equal(back.entities.solar2, 'sensor.bag');
  assert.deepEqual(back.names, { solar2: 'Solartasche' });
  assert.equal('solar2' in unflattenConfig({ ...flat, solar2: '' }, c2).entities, false);
});

test('Editor 0.5.1: Layout, Sichtbarkeit und fremde Optionen bleiben erhalten (PR #9)', () => {
  const c9 = { ...cfg, grid_options: { columns: 6, rows: 'auto' }, visibility: [{ condition: 'screen', media_query: '(min-width: 768px)' }],
    view_layout: { position: 'sidebar' }, card_mod: { style: 'ha-card { border: 0 }' } };
  const back = unflattenConfig({ ...flattenConfig(c9), name: 'Camper' }, c9);
  assert.equal(back.name, 'Camper');
  assert.deepEqual(back.grid_options, c9.grid_options);
  assert.deepEqual(back.visibility, c9.visibility);
  assert.deepEqual(back.view_layout, c9.view_layout);
  assert.deepEqual(back.card_mod, c9.card_mod);
  // Eigene Schlüssel schreibt weiter nur der Editor: pump_name wird zu names.pump, gelöschte Werte bleiben gelöscht
  const old = { ...cfg, pump_name: 'Tauchpumpe', frost_warning: false, alarm_controls: false };
  const b2 = unflattenConfig({ ...flattenConfig(old), frost_warning: true, alarm_controls: true }, old);
  assert.equal('pump_name' in b2, false);
  assert.equal(b2.names.pump, 'Tauchpumpe');
  assert.equal('frost_warning' in b2, false);
  assert.equal('alarm_controls' in b2, false);
});

test('Editor 0.8: Anordnung übersteht das Formular, view_layout und grid_options bleiben daneben erhalten', () => {
  const c = { ...cfg, layout: 'wide', view_layout: { position: 'main' }, grid_options: { columns: 'full' } };
  assert.equal(flattenConfig(c).layout, 'wide');
  const back = unflattenConfig(flattenConfig(c), c);
  assert.equal(back.layout, 'wide');
  assert.deepEqual([back.view_layout, back.grid_options], [c.view_layout, c.grid_options]);
  assert.equal('layout' in unflattenConfig(flattenConfig(cfg), cfg), false);
});

test('Editor 0.5.1: Anzeige übersteht das Formular, Schalter lassen sich verschieben (Issues #17, #18)', () => {
  const c = { ...cfg, show: 'leveling' };
  assert.equal(flattenConfig(c).show, 'leveling');
  assert.equal(unflattenConfig(flattenConfig(c), c).show, 'leveling');
  const s = { ...cfg, switches: [{ entity: 'switch.a', name: 'A' }, 'switch.b', { entity: 'switch.c', icon: 'mdi:fridge' }] };
  const up = moveSwitch(s, 1, -1);
  assert.deepEqual(up.switches, [{ entity: 'switch.b' }, { entity: 'switch.a', name: 'A' }, { entity: 'switch.c', icon: 'mdi:fridge' }]);
  assert.deepEqual(moveSwitch(up, 1, 1).switches.map((w) => w.entity), ['switch.b', 'switch.c', 'switch.a']);
  assert.equal(moveSwitch(s, 0, -1), s); // ganz oben bleibt oben
  assert.equal(moveSwitch(s, 2, 1), s);
  assert.equal(s.switches.length, 3); // Original unverändert
  assert.equal(s.switches[1], 'switch.b');
  assert.equal(up.name, cfg.name); // Rest bleibt
  // Neue Reihenfolge übersteht das Formular
  assert.deepEqual(unflattenConfig(flattenConfig(up), up).switches.map((w) => w.entity), ['switch.b', 'switch.a', 'switch.c']);
});

test('Editor 0.6: Eigene Sensoren, Grenzen und Solarertrag überstehen das Formular', () => {
  const c = { ...cfg, fridge_max: 8, freezer_max: -12, entities: { ...cfg.entities, solar_energy: 'sensor.day' },
    sensors: [{ entity: 'sensor.start', name: 'Starter', icon: 'mdi:car-battery', min: 12.2 }, 'binary_sensor.door', { entity: 'sensor.t', min: 0, max: 30 }] };
  const flat = flattenConfig(c);
  assert.equal(flat.sn1, 'sensor.start');
  assert.equal(flat.sn1_min, 12.2);
  assert.equal(flat.sn2, 'binary_sensor.door');
  assert.equal(flat.sn3_min, 0);
  assert.equal(flat.freezer_max, -12);
  const back = unflattenConfig(flat, c);
  assert.deepEqual(back.sensors, [{ entity: 'sensor.start', name: 'Starter', icon: 'mdi:car-battery', min: 12.2 }, { entity: 'binary_sensor.door' }, { entity: 'sensor.t', min: 0, max: 30 }]);
  assert.equal(back.fridge_max, 8);
  assert.equal(back.entities.solar_energy, 'sensor.day');
  // Leeren entfernt: Schwelle, Sensor und Grenze
  const b2 = unflattenConfig({ ...flat, sn1_min: undefined, sn2: '', fridge_max: undefined }, c);
  assert.deepEqual(b2.sensors.map((x) => x.entity), ['sensor.start', 'sensor.t']);
  assert.equal('min' in b2.sensors[0], false);
  assert.equal('fridge_max' in b2, false);
  assert.equal('sensors' in unflattenConfig(flattenConfig(cfg), cfg), false);
});

test('Editor 0.6: Sensoren verschieben behält Schwellen, Schalter bleiben unberührt', () => {
  const c = { ...cfg, switches: ['switch.a', 'switch.b'], sensors: [{ entity: 'sensor.a', min: 0 }, { entity: 'sensor.b', name: 'B' }] };
  const n = moveItem(c, 'sensors', 1, -1);
  assert.deepEqual(n.sensors, [{ entity: 'sensor.b', name: 'B' }, { entity: 'sensor.a', min: 0 }]);
  assert.deepEqual(n.switches, c.switches);
  assert.equal(moveItem(c, 'sensors', 0, -1), c);
});

test('Editor 0.9: Heizung und Klimageräte überstehen das Formular und lassen sich sortieren', () => {
  const c = { ...cfg, climate: [{ entity: 'climate.room', name: 'Heizung', icon: 'mdi:radiator' }, 'climate.water'] };
  const flat = flattenConfig(c);
  assert.deepEqual([flat.cl1, flat.cl1_name, flat.cl1_icon, flat.cl2], ['climate.room', 'Heizung', 'mdi:radiator', 'climate.water']);
  const back = unflattenConfig(flat, c);
  assert.deepEqual(back.climate, [{ entity: 'climate.room', name: 'Heizung', icon: 'mdi:radiator' }, { entity: 'climate.water' }]);
  assert.deepEqual(moveItem(back, 'climate', 1, -1).climate, [{ entity: 'climate.water' }, { entity: 'climate.room', name: 'Heizung', icon: 'mdi:radiator' }]);
  // Einzelnes Gerät ohne Liste geht nicht verloren, geleerte Felder verschwinden
  const one = { ...cfg, climate: 'climate.room' };
  assert.deepEqual(unflattenConfig(flattenConfig(one), one).climate, [{ entity: 'climate.room' }]);
  assert.equal('climate' in unflattenConfig({ ...flat, cl1: '', cl2: undefined }, c), false);
  assert.equal('climate' in unflattenConfig(flattenConfig(cfg), cfg), false);
});

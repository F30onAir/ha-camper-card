import test from 'node:test';
import assert from 'node:assert/strict';
import { depCheck, depDefaults, pruneTicks, DEP_IDS, TICK_MS } from '../src/departure.js';
import { normalizeConfig, MAX_DEPARTURE } from '../src/config.js';
import { flattenConfig, unflattenConfig, moveItem } from '../src/editor.js';
import * as i18n from '../src/i18n.js';

const it = (entity, x) => ({ entity, name: null, state: null, min: null, max: null, ...x });
const st = (state, attributes) => ({ state, attributes: attributes || {} });

test('Abfahrt: Vorauswahl passt zum Fahrzeug', () => {
  const c = depDefaults('caravan', 'caravan_round'), v = depDefaults('van', 'van_popup'), m = depDefaults('motorhome', 'mh_semi');
  for (const id of ['steadies', 'jockey', 'hitch', 'plug', 'handbrake']) { assert.ok(c.includes(id), id); assert.ok(!v.includes(id), id); assert.ok(!m.includes(id), id); }
  assert.ok(v.includes('roof') && v.includes('step'));
  assert.ok(!depDefaults('van', 'van_high').includes('roof'));
  assert.ok(!c.includes('roof') && !c.includes('step'));
});

test('Abfahrt: erledigt heißt aus, zu oder verriegelt', () => {
  assert.equal(depCheck(it('binary_sensor.door'), st('off')), 'ok');
  assert.equal(depCheck(it('binary_sensor.door'), st('on')), 'open');
  assert.equal(depCheck(it('switch.a'), st('on')), 'open');
  assert.equal(depCheck(it('cover.a'), st('closed')), 'ok');
  assert.equal(depCheck(it('cover.a'), st('opening')), 'open');
  assert.equal(depCheck(it('lock.a'), st('locked')), 'ok');
  assert.equal(depCheck(it('lock.a'), st('jammed')), 'open');
});

test('Abfahrt: im Zweifel nie von allein erledigt', () => {
  for (const s of [undefined, null, st('unavailable'), st('unknown')]) for (const x of [{}, { state: 'off' }, { min: 1 }]) assert.equal(depCheck(it('binary_sensor.a', x), s), 'unknown');
  assert.equal(depCheck(it('sensor.a'), st('12')), 'unknown');            // kein Ziel erkennbar
  assert.equal(depCheck(it('sensor.a', { min: 1 }), st('abc')), 'unknown'); // keine Zahl
  assert.equal(depCheck(it('binary_sensor.net'), st('off', { device_class: 'connectivity' })), 'unknown');
  assert.equal(depCheck(it('binary_sensor.net', { state: 'on' }), st('off', { device_class: 'connectivity' })), 'open');
});

test('Abfahrt: eigener Zustand und Bereich', () => {
  assert.equal(depCheck(it('binary_sensor.plug', { state: 'on' }), st('on')), 'ok');
  assert.equal(depCheck(it('binary_sensor.plug', { state: 'on' }), st('off')), 'open');
  assert.equal(depCheck(it('sensor.step', { state: ' eingefahren ' }), st('Eingefahren')), 'ok');
  assert.equal(depCheck(it('binary_sensor.d', { state: 'Geschlossen' }), st('off'), 'Geschlossen'), 'ok');
  assert.equal(depCheck(it('sensor.v', { min: 12.2 }), st('12.2')), 'ok');
  assert.equal(depCheck(it('sensor.v', { min: 12.2 }), st('12.1')), 'open');
  assert.equal(depCheck(it('sensor.v', { min: 0, max: 5 }), st('6')), 'open');
});

test('Abfahrt: Haken laufen nach 12 Stunden ab', () => {
  const now = 1e12;
  assert.deepEqual(pruneTicks({ a: now - 1000, b: now - TICK_MS, c: now + 3600000, d: 'x', e: null }, now), { a: now - 1000 });
  for (const x of [null, undefined, 5, 'x', [now]]) assert.deepEqual(pruneTicks(x, now), {});
});

test('Abfahrt: Konfiguration', () => {
  const n = (departure, x) => normalizeConfig({ vehicle: 'caravan', departure, ...x }).departure;
  for (const x of [undefined, false, null, 'ja', [], { enabled: false, items: ['A'] }]) assert.equal(n(x), null);
  assert.deepEqual(n(true), { auto: true, standard: depDefaults('caravan', 'caravan_round'), items: [] });
  assert.deepEqual(n(undefined, { show: 'departure' }).items, []);
  assert.equal(normalizeConfig({ show: 'departure' }).show, 'departure');
  assert.deepEqual(n({ standard: ['hitch', 'gibtsnicht', 'gas'] }).standard, ['gas', 'hitch']);
  assert.deepEqual(n({ standard: [] }).standard, []);
  const d = n({ auto: false, items: ['Fahrräder fest', 'binary_sensor.luke', { entity: 'binary_sensor.p', state: true }, { entity: 'sensor.v', min: '12.2' }, {}, null, 7, { name: ' ' }] });
  assert.equal(d.auto, false);
  assert.deepEqual(d.items.map((i) => [i.entity, i.name, i.state, i.min]), [[null, 'Fahrräder fest', null, null], ['binary_sensor.luke', null, null, null], ['binary_sensor.p', null, 'on', null], ['sensor.v', null, null, 12.2]]);
  assert.equal(n({ items: Array.from({ length: 30 }, (_, i) => 'P' + i) }).items.length, MAX_DEPARTURE);
});

test('Abfahrt: Editor behält Punkte, auch ausgeschaltet', () => {
  const base = { type: 'custom:camper-card', vehicle: 'caravan' };
  assert.equal('departure' in unflattenConfig(flattenConfig(base), base), false);
  assert.equal(unflattenConfig({ ...flattenConfig(base), dp_on: true }, base).departure, true);
  const on = { ...base, departure: true };
  assert.equal(unflattenConfig(flattenConfig(on), on).departure, true);
  // Vorauswahl unverändert: folgt weiter dem Fahrzeugtyp
  assert.equal(unflattenConfig({ ...flattenConfig(on), vehicle: 'van', outline: 'van_popup' }, on).departure, true);
  const c = { ...base, departure: { standard: ['gas'], auto: false, items: [{ name: 'Räder' }, { entity: 'sensor.v', name: 'Starter', min: 12.2 }, { entity: 'binary_sensor.p', state: 'on' }] } };
  const flat = flattenConfig(c);
  assert.deepEqual(unflattenConfig(flat, c).departure, c.departure);
  const off = unflattenConfig({ ...flat, dp_on: false }, c);
  assert.deepEqual(off.departure, { enabled: false, ...c.departure });
  assert.deepEqual(unflattenConfig({ ...flattenConfig(off), dp_on: true }, off).departure, c.departure);
  // Ohne Entität bleibt nur der Text, Zustand und Bereich fallen weg
  assert.deepEqual(unflattenConfig({ ...flat, dp2: '' }, c).departure.items[1], { name: 'Starter' });
  const mv = moveItem(c, 'departure', 2, -1);
  assert.deepEqual(mv.departure.items.map((i) => i.entity || i.name), ['Räder', 'binary_sensor.p', 'sensor.v']);
  assert.equal(mv.departure.auto, false);
});

test('Abfahrt: jeder Standardpunkt hat Texte in beiden Sprachen', () => {
  const src = Object.values(i18n).find((x) => x && x.de && x.en);
  assert.ok(src);
  for (const l of ['de', 'en']) for (const id of DEP_IDS) assert.ok(src[l]['dpS_' + id], l + ' ' + id);
  assert.deepEqual(Object.keys(src.de).sort(), Object.keys(src.en).sort());
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { climateInfo } from '../src/climate.js';
import { STRINGS } from '../src/i18n.js';

test('Klima: Heizung mit Ist, Soll und hvac_action', () => {
  assert.deepEqual(climateInfo('heat', { current_temperature: 18.6, temperature: 21, hvac_action: 'heating' }),
    { on: true, cur: 18.6, lo: 21, hi: 21, act: 'heating', mode: 'heat', tone: 'heat' });
  assert.equal(climateInfo('heat_cool', { hvac_action: 'cooling' }).tone, 'cool');
  assert.equal(climateInfo('heat', { hvac_action: 'idle' }).act, 'idle');
  assert.equal(climateInfo('heat', { hvac_action: 'idle' }).tone, 'heat'); // Ruhe behält die Farbe des Modus
});

test('Klima: ohne hvac_action (truma_inetbox) gilt nur der Modus, „heizt“ wird nicht behauptet', () => {
  const i = climateInfo('heat', { current_temperature: 18, temperature: 21, fan_mode: 'low' });
  assert.equal(i.act, '');
  assert.equal(i.mode, 'heat');
  assert.equal(i.tone, 'heat');
  // Unbekannte Werte und geerbte Namen zählen nicht
  for (const x of ['quatsch', 'off', 'constructor', null, 3]) assert.equal(climateInfo('heat', { hvac_action: x }).act, '');
  assert.equal(climateInfo('toString', {}).mode, '');
});

test('Klima: ausgeschaltet zählt kein Sollwert und keine Aktion, die Ist-Temperatur bleibt', () => {
  assert.deepEqual(climateInfo('off', { current_temperature: 12.4, temperature: 21, target_temp_low: 5, hvac_action: 'heating' }),
    { on: false, cur: 12.4, lo: null, hi: null, act: '', mode: '', tone: 'off' });
});

test('Klima: Sollbereich, fehlende und unbrauchbare Werte', () => {
  const b = climateInfo('heat_cool', { temperature: null, target_temp_low: 19, target_temp_high: 24.5 });
  assert.deepEqual([b.lo, b.hi], [19, 24.5]);
  assert.deepEqual([climateInfo('heat', { target_temp_low: 19 }).lo, climateInfo('heat', { target_temp_low: 19 }).hi], [19, 19]);
  const n = climateInfo('fan_only', undefined);
  assert.deepEqual([n.cur, n.lo, n.hi, n.tone], [null, null, null, 'air']);
  assert.equal(climateInfo('heat', { current_temperature: 0, temperature: 0 }).cur, 0); // 0 ist ein Wert
  assert.equal(climateInfo('heat', { current_temperature: 0, temperature: 0 }).lo, 0);
  assert.equal(climateInfo('heat', { current_temperature: NaN, temperature: 'viel' }).cur, null);
});

test('Klima: jede Aktion und jeder Modus hat einen Text in beiden Sprachen', () => {
  for (const l of ['de', 'en']) {
    for (const a of ['heating', 'preheating', 'cooling', 'drying', 'fan', 'defrosting', 'idle']) {
      assert.equal(climateInfo('auto', { hvac_action: a }).act, a);
      assert.ok(STRINGS[l]['clA_' + a], `${l} ${a}`);
    }
    for (const m of ['heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only']) {
      assert.equal(climateInfo(m, {}).mode, m);
      assert.ok(STRINGS[l]['clM_' + m], `${l} ${m}`);
    }
  }
});

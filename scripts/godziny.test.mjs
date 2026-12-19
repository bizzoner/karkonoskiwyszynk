import test from 'node:test';
import assert from 'node:assert/strict';
import { opisAngielski, przetworz, schematWyjatkow, stanTeraz, tydzienOd } from '../netlify/lib/godziny.mjs';
import { opisCateringu } from '../netlify/functions/llms.mjs';
import { dodajDni } from '../netlify/lib/wyszynk.mjs';
import catering from '../catering/menu.json' with { type: 'json' };

const okres = (day, start, end, date) => ({ open: { day, hour: start, date }, close: { day, hour: end, date } });
const regularOpeningHours = { periods: [okres(5, 13, 20), okres(6, 13, 21)] };
const dzis = '2026-12-24';

test('Brak godzin specjalnych w odpowiedzi nie zamyka lokalu', () => {
  const g = przetworz({ regularOpeningHours }, dzis);
  const { najblizsze, wyjatki } = tydzienOd(g, dzis);
  assert.equal(najblizsze.length, 7);
  assert.deepEqual(najblizsze[1].godziny, [{ od: '13:00', do: '20:00' }]);
  assert.deepEqual(wyjatki, []);
  assert.doesNotMatch(opisAngielski(g, dzis), /Exception/);
});

test('Zamknięty piątek i krótsza sobota mają tę samą datę i godziny w API, schema.org i llms.txt', () => {
  const g = przetworz({ regularOpeningHours, currentOpeningHours: {
    periods: [okres(6, 14, 17, { year: 2026, month: 12, day: 26 })]
  } }, dzis);
  const { wyjatki } = tydzienOd(g, dzis);
  assert.deepEqual(wyjatki, [
    { data: '2026-12-25', godziny: [] },
    { data: '2026-12-26', godziny: [{ od: '14:00', do: '17:00' }] }
  ]);
  assert.deepEqual(stanTeraz(g, { data: '2026-12-25', minuty: 900 }),
    { otwarte: false, otwarcie: { data: '2026-12-26', od: '14:00' } });
  assert.deepEqual(schematWyjatkow(wyjatki).map(x => [x.validFrom, x.validThrough, x.opens, x.closes]), [
    ['2026-12-25', '2026-12-25', '00:00', '00:00'],
    ['2026-12-26', '2026-12-26', '14:00', '17:00']
  ]);
  assert.match(opisAngielski(g, dzis), /2026-12-25: closed\n- Exception on 2026-12-26: 14:00-17:00/);
  assert.deepEqual(tydzienOd(g, '2026-12-27').wyjatki, []);
});

test('Opis dla AI zamyka zamówienia dopiero po terminie z menu', () => {
  assert.match(opisCateringu(catering.koniecZamowien), /orders through/);
  assert.match(opisCateringu(dodajDni(catering.koniecZamowien, 1)), /orders closed/);
});

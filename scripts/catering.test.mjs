// node --test scripts/catering.test.mjs · odizolowany magazyn, bez poczty zewnętrznej
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { magazyn, noweId, utworzSesje } from '../netlify/lib/wyszynk.mjs';
import { wszystkieZamowienia, odbiory, zmienZamowienie } from '../netlify/lib/catering.mjs';
import { menu, wycen, przedzialy } from '../netlify/lib/menu-catering.mjs';
import { daneStatystyk } from '../netlify/lib/statystyki.mjs';
import catering from '../netlify/functions/api-catering.mjs';
import panel from '../netlify/functions/api-panel.mjs';
import sprzatanie from '../netlify/functions/sprzatanie-danych.mjs';

const katalog = await mkdtemp(join(tmpdir(), 'wyszynk-test-'));
Object.assign(process.env, { WYSZYNK_DEV_DIR: katalog, RESEND_API_KEY: '', MAIL_ADMIN: '', PANEL_SEKRET: randomUUID() });
after(() => rm(katalog, { recursive: true, force: true }));
const m = await magazyn();
const dane = { imie: 'Anna', nazwisko: 'Testowa', telefon: '+48 000 000 000', email: 'test@example.invalid' };
const inne = [{ nazwa: '<Specjalne>', cena: '17,50', gramy: 250, q: 2 }];
async function oryginal(n, pola = {}) {
  const id = noweId();
  const z = { id, numer: n + '/' + id.slice(0, 4), ...dane, utworzono: new Date().toISOString(),
    odbior: menu.odbior, ...wycen({ barszcz: 900 }), ...pola };
  await m.set('catering/' + id, z);
  return id;
}
const lista = async () => odbiory(await wszystkieZamowienia());
const odczyt = async id => (await lista()).find(x => x.id === id);
const wersje = (...g) => Object.fromEntries(g.flatMap(z => z.sklad || [z]).map(x => [x.id, x.wersja]));
const zmien = (z, akcja, reszta = {}) => zmienZamowienie({ akcja, id: z.id, wersje: wersje(z), ...reszta });
const ok = wynik => assert.equal(wynik.ok, true, JSON.stringify(wynik));

test('Zamówienia online zamykają się 20 grudnia o 9:00 czasu polskiego', async t => {
  const koniec = Date.parse('2026-12-20T08:00:00Z');
  assert.equal(Date.parse(menu.koniecZamowien), koniec);
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const terminy = [...html.matchAll(/data-do="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(terminy, Array(2).fill(menu.koniecZamowien));

  assert.match(html, /<li><a href="\/catering\/" data-i18n="ui_nav_catering">/);
  const wyslij = (body) => catering(new Request('http://localhost/api/catering', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  }));
  t.mock.timers.enable({ apis: ['Date'], now: koniec - 1 });
  assert.equal((await wyslij({})).status, 422); // Przed terminem działa walidacja.
  t.mock.timers.tick(1);
  const odp = await wyslij({ ...dane, ilosci: { barszcz: 900 } });
  assert.equal(odp.status, 409);
  assert.deepEqual(await odp.json(), { blad: 'zamkniete' });
  assert.deepEqual(await lista(), []);
});

test('API panelu wymaga sesji i nagłówka przy zmianach', async () => {
  const url = 'http://localhost/api/panel/catering';
  assert.equal((await panel(new Request(url))).status, 401);
  const headers = { cookie: utworzSesje().split(';')[0] };
  assert.equal((await panel(new Request(url + '-status', { method: 'POST', headers }))).status, 403);
  const odp = await panel(new Request(url, { headers }));
  assert.equal(odp.status, 200);
  assert.equal((await odp.json()).przedzialy.length, 6);
});

test('serwer sprawdza cennik, krok, pozycje własne i grosze', () => {
  assert.equal(wycen({ karp: 3 }), null);
  assert.equal(wycen({ nieznane: 1 }), null);
  assert.equal(wycen({}), null);
  for (const pola of [{ q: -1 }, { gramy: 0 }, { cena: '0,019' }, { nazwa: ' ' }])
    assert.equal(wycen({}, [{ ...inne[0], ...pola }]), null);
  assert.equal(wycen({ karp: 250 }, inne).suma, 70);
  assert.equal(wycen({}, inne).pozycje[0].masaG, 500);
});

test('wybrana grupa, zgodność kontaktu, potwierdzony adres, mail, łączna waga, wpłaty i rozłączenie', async () => {
  const a = await oryginal(101, { zadatek: { kwota: 20, forma: 'blik' }, uwagi: 'osobno' });
  const b = await oryginal(102, { telefon: '000000000', email: 'b@example.invalid', platnosc: 'oplacone', zadatek: { kwota: 10 } });
  const c = await oryginal(103, { telefon: '000000001', email: 'c@example.invalid' });
  const z = await odczyt(a);
  const wspolne = { wersje: wersje(z, await odczyt(b)), przedzial: przedzialy()[1], powiadom: true, adres: dane.email };
  assert.equal((await zmien(z, 'polacz', { wersje: wersje(z, await odczyt(c)), przedzial: '' })).blad, 'grupa');
  assert.equal((await zmien(z, 'polacz', wspolne)).blad, 'adres');
  assert.equal((await zmien(z, 'polacz', { ...wspolne, zweryfikowano: true, adres: 'x@example.invalid' })).blad, 'adres');
  const w = await zmien(z, 'polacz', { ...wspolne, zweryfikowano: true });
  ok(w);
  assert.equal(w.mail, true);
  assert.equal((await lista()).length, 2);
  const g = await odczyt(a);
  assert.equal(g.sklad.length, 2);
  assert.equal(g.pozycje[0].q, 1800);
  assert.equal(g.wplacono, 58);
  assert.equal(g.pozostalo, 18);
  assert.match(g.termin, /12:30/);
  assert.match(g.uwagi, /osobno/);
  assert.equal((await zmien(z, 'status', { platnosc: 'oplacone' })).blad, 'konflikt');
  assert.equal((await zmien(g, 'status', { etap: 'anulowane', powod: 'test' })).blad, 'grupa');
  ok(await zmien(g, 'odbior', { przedzial: '', notatka: 'NIE PUBLICZNE', potwierdzone: true }));
  ok(await zmien(await odczyt(a), 'edycja', { ilosci: { barszcz: 1800 }, inne, powiadom: true, adres: dane.email, zweryfikowano: true }));
  const po = await odczyt(a);
  assert.equal(po.suma, 149);
  assert.equal(po.pozostalo, 91);
  assert.equal(po.doDruku, true);
  assert.equal(po.potwierdzone, false);
  assert.match(po.historia.map(h => h.co).join(), /dodano/);
  const maile = join(katalog, 'maile');
  const pliki = await readdir(maile);
  assert.equal(pliki.length, 2);
  const html = (await Promise.all(pliki.map(f => readFile(join(maile, f), 'utf8')))).join('');
  assert.match(html, /&lt;Specjalne&gt;/);
  assert.match(html, /91 zł/);
  assert.doesNotMatch(html, /NIE PUBLICZNE|b@example/);
  assert.equal((await m.get('catering/' + a)).suma, 38);
  const stat = await daneStatystyk();
  assert.equal(stat.catering.length, 3);
  assert.equal(stat.catering.find(x => x.id === a).suma, 111);
  assert.doesNotMatch(JSON.stringify(stat), /NIE PUBLICZNE|example/);
  ok(await zmien(po, 'druk', { wersje: wersje(po, await odczyt(c)) }));
  assert.equal((await odczyt(a)).doDruku, false);
  ok(await zmien(await odczyt(a), 'status', { etap: 'wydane', platnosc: 'oplacone' }));
  assert.ok((await odczyt(a)).sklad.every(x => x.etap === 'wydane' && x.platnosc === 'oplacone'));
  ok(await zmien(await odczyt(a), 'status', { etap: 'gotowe' }));
  ok(await zmien(await odczyt(a), 'rozlacz'));
  assert.equal((await lista()).length, 3);
  assert.equal((await odczyt(a)).zadatek.kwota, 20);
  assert.equal((await odczyt(b)).zadatek.kwota, 10);
});

test('stary zapis po zważeniu, konflikt dwóch pracowników i zwrot nadpłaty', async () => {
  const id = await oryginal(104, { sumaKoncowa: 42, etap: 'gotowe', zadatek: { kwota: 80 } });
  const z = await odczyt(id);
  const pola = { ilosci: { krokiety: 3 } };
  assert.equal((await zmien(z, 'edycja', pola)).blad, 'zwazone');
  const wyniki = await Promise.all([1, 2].map(() => zmien(z, 'edycja', { ...pola, przelicz: true })));
  assert.equal(wyniki.filter(w => w.ok).length, 1);
  assert.equal(wyniki.filter(w => w.blad === 'konflikt').length, 1);
  const po = await odczyt(id);
  assert.equal(po.pozostalo, -59);
  assert.equal(po.etap, 'przyjete');
  assert.equal(po.sumaKoncowa, undefined);
});

test('zamówienie telefoniczne bez e-maila, ochrona przed ponownym zapisem', async () => {
  const b = { ...dane, email: '', akcja: 'telefon', proba: randomUUID(), przedzial: '', inne };
  assert.equal((await zmienZamowienie({ ...b, powiadom: true })).blad, 'kontakt');
  ok(await zmienZamowienie(b));
  assert.equal((await zmienZamowienie(b)).blad, 'konflikt');
  assert.equal((await lista()).filter(z => z.proba === b.proba).length, 1);
});

test('sprzątanie archiwizuje końcowe dane bez treści zamówienia', async () => {
  const id = '20201203-1234512345';
  const z = { id, numer: '1/2020', utworzono: '2020-12-03', ...dane, ...wycen({ barszcz: 900 }) };
  await m.set('catering/' + id, z);
  await m.set('obsluga-cateringu/2020', { [id]: { ...z, suma: 90, notatka: 'wewnętrzna' } });
  await sprzatanie();
  assert.equal(await m.get('catering/' + id), null);
  assert.equal(await m.get('obsluga-cateringu/2020'), null);
  const arch = await m.get('archiwum/catering/' + id);
  assert.equal(arch.suma, 90);
  assert.doesNotMatch(JSON.stringify(arch), /wewnętrzna|example/);
});

test('edycja opłaconego zachowuje wpłatę i liczy zadatek tylko raz', async () => {
  const id = await oryginal(105, { platnosc: 'oplacone', zadatek: { kwota: 10, forma: 'blik' } });
  const z = await odczyt(id);
  const zmiany = { ilosci: { barszcz: 1800 } };
  assert.equal((await zmien(z, 'edycja', zmiany)).blad, 'oplacone');
  ok(await zmien(z, 'edycja', { ...zmiany, zachowajWplate: true }));
  const po = await odczyt(id);
  assert.equal(po.wplacono, 38);
  assert.equal(po.pozostalo, 38);
  assert.equal(po.zadatek.kwota, 10);
  assert.equal(po.platnosc, 'nieoplacone');
});

test('grupa z dwiema wagami wymaga kompletu kwot przed wydaniem', async () => {
  const a = await oryginal(106, wycen({ karp: 500 }));
  const b = await oryginal(107, wycen({ karp: 250 }));
  const z = await odczyt(a);
  ok(await zmien(z, 'polacz', { wersje: wersje(z, await odczyt(b)), przedzial: '' }));
  const g = await odczyt(a);
  assert.equal(g.pozycje[0].masaG, 750);
  assert.equal((await zmien(g, 'status', { etap: 'wydane', platnosc: 'oplacone' })).blad, 'waga');
  assert.equal((await zmien(g, 'wagi', { kwoty: { [a]: '68,22' } })).blad, 'zla-kwota');
  ok(await zmien(g, 'wagi', { kwoty: { [a]: '68,22', [b]: '34,91' } }));
  const po = await odczyt(a);
  assert.equal(po.pozostalo, 103.13);
  assert.equal(po.szacunek, false);
});

test('błąd poczty nie usuwa zmiany i nie powoduje ponownego naliczenia', async () => {
  const id = await oryginal(108);
  const przed = await odczyt(id);
  // Wyłączenie lokalnej poczty przy pustym kluczu symuluje brak konfiguracji.
  process.env.WYSZYNK_DEV_DIR = '';
  try {
    const w = await zmien(przed, 'edycja', { ilosci: { barszcz: 1800 }, powiadom: true });
    assert.equal(w.mail, false);
  } finally { process.env.WYSZYNK_DEV_DIR = katalog; }
  const po = await odczyt(id);
  assert.equal(po.suma, 76);
  assert.equal(po.ostatniMail, false);
  assert.equal((await zmien(po, 'mail', { powiadom: true })).mail, true);
  assert.equal((await odczyt(id)).suma, 76);
});

test('dwa różne zamówienia zapisywane jednocześnie', async () => {
  const a = await odczyt(await oryginal(109));
  const b = await odczyt(await oryginal(110));
  const wyniki = await Promise.all([a, b].map(z => zmien(z, 'edycja', { ilosci: { barszcz: 1800 } })));
  wyniki.forEach(ok);
  assert.equal((await odczyt(a.id)).suma, 76);
  assert.equal((await odczyt(b.id)).suma, 76);
});

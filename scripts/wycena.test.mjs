import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { magazyn, utworzSesje } from '../netlify/lib/wyszynk.mjs';
import strona from '../netlify/functions/strona-cateringu.mjs';
import wycena from '../netlify/functions/api-wycena.mjs';
import panel from '../netlify/functions/api-panel.mjs';
import sprzatanie from '../netlify/functions/sprzatanie-danych.mjs';
import { OFERTA, sprawdzWycene } from '../netlify/lib/wycena.mjs';

const katalog = await mkdtemp(join(tmpdir(), 'wycena-'));
Object.assign(process.env, { WYSZYNK_DEV_DIR: katalog, RESEND_API_KEY: '', MAIL_ADMIN: '', PANEL_SEKRET: randomUUID() });
after(() => rm(katalog, { recursive: true, force: true }));
const m = await magazyn();
const zadanie = new Request('https://karkonoskiwyszynk.pl/catering/');
const start = Date.parse('2026-12-20T08:00:00Z');
const dane = {
  imie: 'Test <test>', telefon: '+48 000 000 000', rodzaj: 'pobyt', realizacja: 'dowoz',
  data: '2026-12-31', koniec: '2027-01-03', goscie: '9', miejsce: 'Szklarska Poręba',
  menu: ['Kolacja na przyjazd'], serwis: ['Zastawa i sztućce'], zwrot: 'jutro', uwagi: '<script>test</script>'
};
const wyslij = b => wycena(new Request('https://karkonoskiwyszynk.pl/api/wycena', {
  method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(b)
}));

test('Przełączenie dokumentu i API o 9:00, odbiór do końca Wigilii', async t => {
  t.mock.timers.enable({ apis:['Date'], now:start-1 });
  assert.match(await (await strona(zadanie)).text(), /menu-cateringu/);
  assert.equal((await wyslij(dane)).status,409);
  t.mock.timers.tick(1);
  const html = await (await strona(zadanie)).text();
  assert.match(html,/Zapraszamy po odbiór/);
  assert.doesNotMatch(html,/menu-cateringu|sessionStorage|localStorage|\{\{[A-Z]+\}\}/);
  assert.equal(html.match(/<h1>/g).length,1);
  assert.equal(html.match(/data-rodzaj="/g).length,7);
  const json = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.ok(json['@graph'].some(x=>x['@type']==='Service'));
  for (const o of Object.values(OFERTA)) assert.ok(html.includes(o.nazwa));
  t.mock.timers.setTime(Date.parse('2026-12-24T22:59:59Z'));
  assert.match(await (await strona(zadanie)).text(),/Zapraszamy po odbiór/);
  t.mock.timers.tick(1000);
  assert.doesNotMatch(await (await strona(zadanie)).text(),/Zapraszamy po odbiór/);
});

test('Walidacja zapytań i odrzucanie niepasujących opcji', () => {
  const sprawdz = pola => sprawdzWycene({ ...dane, ...pola }, '2026-12-20');
  for (const [k,v] of Object.entries({ rodzaj:'constructor', goscie:0, imie:' ', telefon:'abc',
    data:'2027-02-31', koniec:'2026-12-29', miejsce:'', menu:['nieznane'], zwrot:'', serwis:['x'], godzina:'29:00' })) {
    assert.ok(sprawdz({ [k]: v }).bledy.includes(k), k);
  }
  assert.equal(sprawdz({realizacja:'odbior'}).dane.zwrot,undefined);
  assert.deepEqual(sprawdz({realizacja:'odbior'}).dane.serwis,[]);
});

test('Wycena trafia do obsługi i panelu poza zamówieniami świątecznymi', async t => {
  t.mock.timers.enable({ apis:['Date'], now:start });
  assert.equal((await wyslij({ ...dane, firma:'bot' })).status,200);
  assert.equal((await wyslij({ ...dane, menu:['fałszywe'] })).status,422);
  assert.equal((await wyslij(dane)).status,200);
  assert.equal((await m.list('wycena/')).length,1);
  assert.deepEqual(await m.list('catering/'),[]);
  const pliki = await readdir(join(katalog,'maile'));
  assert.equal(pliki.length,1);
  const mail = await readFile(join(katalog,'maile',pliki[0]),'utf8');
  assert.match(mail,/Następnego dnia/);
  assert.match(mail,/&lt;script&gt;/);
  const url = 'http://localhost/api/panel/imprezy';
  assert.equal((await panel(new Request(url))).status,401);
  const headers = { cookie:utworzSesje().split(';')[0], 'X-Panel':'1', 'Content-Type':'application/json' };
  const { imprezy:[z] } = await (await panel(new Request(url,{headers}))).json();
  assert.equal(z.typ,'wycena');
  assert.equal(z.mailDoRestauracjiWyslany,true);
  const r = await panel(new Request('http://localhost/api/panel/impreza-status',{headers,method:'POST',body:JSON.stringify({id:z.id,status:'kontakt'})}));
  assert.equal((await r.json()).impreza.status,'kontakt');
  t.mock.timers.setTime(Date.parse('2027-02-03T12:00:00Z'));
  await sprzatanie();
  assert.deepEqual(await m.list('wycena/'),[]);
});

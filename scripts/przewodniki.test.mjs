import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tematy } from './przewodniki-teksty.mjs';
import { czytajMenu } from './menu-dane.mjs';

const czytaj = plik => readFileSync(new URL('../' + plik, import.meta.url), 'utf8');
const mapa = czytaj('sitemap.xml');
const baza = 'https://karkonoskiwyszynk.pl/';
const jezyki = ['pl', 'en', 'de', 'cs'];

for (const [i, jezyk] of jezyki.entries()) {
  test('Linki, ceny, struktura i alternatywy w przewodnikach ' + jezyk, () => {
    const katalog = i ? jezyk + '/' : '';
    const glowna = czytaj(katalog + 'index.html');
    const menu = czytajMenu(glowna, true).flatMap(k => k.pozycje);
    for (const t of tematy) {
      const sciezka = katalog + t.slug + '/';
      const url = baza + sciezka;
      assert.ok(glowna.includes('href="/' + sciezka + '"'));
      const html = czytaj(sciezka + 'index.html');
      const blok = mapa.split('<url>').find(b => b.includes('<loc>' + url + '</loc>'));
      assert.ok(blok, sciezka);
      assert.ok(html.includes('<link rel="canonical" href="' + url + '">'));
      assert.equal(JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]).url, url);
      for (const kod of [...jezyki, 'x-default']) {
        const pref = kod === 'pl' || kod === 'x-default' ? '' : kod + '/';
        const para = 'hreflang="' + kod + '" href="' + baza + pref + t.slug + '/"';
        assert.ok(blok.includes(para) && html.includes(para), para);
      }
      const ceny = [...html.matchAll(/<strong>([^<]+)<\/strong>/g)].map(m => m[1]);
      const dania = t.dania.map(n => menu.find(p => p.klucz === String(n)));
      const wynik = dania.map(p => p.cena);
      if (t.suma) wynik.push(dania.reduce((a,p) => a + p.ceny[0].zl, 0) + ' zł');
      assert.deepEqual(ceny, wynik);
      assert.ok(html.includes('href="/rezerwacja/"'));
      assert.ok(html.includes('wyszynk_zrodlo'));
      assert.doesNotMatch(html, /undefined|NaN/);
    }
  });
}

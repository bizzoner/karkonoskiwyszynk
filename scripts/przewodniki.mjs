// Generowane przez npm run jezyki. Karta i słowniki pochodzą z index.html.
import { tematy } from './przewodniki-teksty.mjs';
import { czytajMenu } from './menu-dane.mjs';
import { readFileSync } from 'node:fs';

const styl = readFileSync(new URL('./przewodniki.css', import.meta.url), 'utf8');
const jezyki = ['pl', 'en', 'de', 'cs'];
const domena = 'https://karkonoskiwyszynk.pl';
const prefix = i => i === 0 ? '/' : '/' + jezyki[i] + '/';
const url = (t, i) => prefix(i) + t.slug + '/';
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const odkryj = ['Co zjeść w Wyszynku?', 'What to eat at Wyszynk', 'Was gibt es im Wyszynk?', 'Co si dát ve Wyszynku?'];
const krotkie = [
  ['Obiad z rodziną', 'Family lunch', 'Familienessen', 'Rodinný oběd'],
  ['Kuchnia regionalna', 'Regional cuisine', 'Regionale Küche', 'Regionální kuchyně'],
  ['Pierogi', 'Pierogi', 'Piroggen', 'Pirohy'],
  ['Czeska kuchnia i piwo', 'Czech food and beer', 'Tschechische Küche und Bier', 'Česká kuchyně a pivo'],
  ['Po zejściu ze Szrenicy', 'After the hike', 'Nach der Wanderung', 'Po túře']
];
const linki = (i, pomin) => tematy.map((t, n) => t === pomin ? '' :
  `<a href="${url(t,i)}">${krotkie[n][i]}</a>`).filter(Boolean).join('\n      ');

export function linkiPrzewodnikow(i) {
  return `<!-- PRZEWODNIKI:START -->
  <nav class="container przewodniki" aria-labelledby="przewodniki-tytul">
    <h2 class="sekcja__tytul" id="przewodniki-tytul">${odkryj[i]}</h2>
    <div class="przewodniki__linki">
      ${linki(i)}
    </div>
  </nav>
  <!-- PRZEWODNIKI:END -->`;
}

function karta(t, i, menu) {
  const pozycje = t.dania.map(n => {
    const p = menu.get(String(n));
    if (!p?.cena || !p.nazwa) throw Error(`Brak pozycji d${n}_n w karcie dla ${t.slug}`);
    return p;
  });
  const wiersze = pozycje.map(p => `<li>
        <div><h3>${esc(p.nazwa)}</h3>${p.porcja ? '<small>' + esc(p.porcja) + '</small>' : ''}</div>
        <strong>${esc(p.cena)}</strong>
        ${p.opis ? '<p>' + esc(p.opis) + '</p>' : ''}
      </li>`).join('\n      ');
  if (!t.suma) return wiersze;
  const suma = pozycje.reduce((razem, p) => {
    if (p.ceny.length !== 1) throw Error('Cena niejednoznaczna w propozycji rodzinnej');
    return razem + p.ceny[0].zl;
  }, 0);
  return wiersze + `\n      <li class="razem"><b>${['Razem za trzy dania', 'Total for three dishes', 'Drei Gerichte zusammen', 'Celkem za tři jídla'][i]}</b><strong>${suma} zł</strong></li>`;
}

function piwo(html, d) {
  const cennik = html.match(/<p class="pilsner__cennik">(.+?)<\/p>/)?.[1];
  if (!cennik) throw Error('Brak cen piwa w menu');
  return `<section class="piwo"><h2>${esc(d.pil_tytul)}</h2>
    <p class="cennik">${cennik}</p>
    ${[1,2,3].map(n => `<h3>${esc(d['pil_h'+n])}</h3><p>${esc(d['pil_p'+n])}</p>`).join('\n    ')}
  </section>`;
}

export function przewodniki(html, i, d, hreflang) {
  const pliki = {};
  const jezyk = jezyki[i];
  const menu = new Map(czytajMenu(html, true).flatMap(k => k.pozycje.map(p => [p.klucz,p])));
  const lokal = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const zrodlo = html.match(/<script>\s*\/\/ Źródło wizyty[\s\S]*?<\/script>/)?.[0];
  if (!zrodlo) throw Error('Brak skryptu źródła wizyty');
  const tel = lokal.telephone;
  const mapa = esc(lokal.hasMap);
  const godziny = `<a href="${prefix(i)}#kontakt">${esc(d.kon_godz_label)}</a>`;
  const telefon = `<a href="tel:${tel}">+48 793 066 186</a>`;
  for (const t of tematy) {
    const adres = domena + url(t,i);
    const obraz = '/assets/img/' + t.foto + '.webp';
    const tytul = esc(t.tytul[i]) + ' | Karkonoski Wyszynk';
    const lead = esc(t.wstep[i]);
    const schema = {
      '@context':'https://schema.org', '@type':'WebPage', url:adres, inLanguage:jezyk,
      name:t.tytul[i], description:t.wstep[i], image:domena+obraz,
      about:{'@type':'Restaurant', '@id':lokal['@id'], name:lokal.name, url:lokal.url,
        address:lokal.address, telephone:tel, hasMenu:lokal.hasMenu, acceptsReservations:lokal.acceptsReservations,
        priceRange:lokal.priceRange, image:lokal.image}
    };
    const wybor = jezyki.map((kod,n) => `<a href="${url(t,n)}" hreflang="${kod}" lang="${kod}"${n === i ? ' aria-current="page"' : ''}>${kod === 'cs' ? 'CZ' : kod.toUpperCase()}</a>`).join('');
    pliki[url(t,i).slice(1)+'index.html'] = `<!DOCTYPE html>
<!-- Plik generowany. Źródła w scripts/przewodniki*. Uruchom npm run jezyki. -->
<html lang="${jezyk}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tytul}</title>
<meta name="description" content="${lead}">
<link rel="canonical" href="${adres}">
${hreflang('/'+t.slug+'/')}
<link rel="icon" href="/assets/img/logokrzywe.svg" type="image/svg+xml">
<meta property="og:type" content="article">
<meta property="og:title" content="${tytul}">
<meta property="og:description" content="${lead}">
<meta property="og:url" content="${adres}">
<meta property="og:image" content="${domena+obraz}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&amp;family=Cormorant+Garamond:wght@500;600;700&amp;display=swap">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<style>
${styl}</style>
</head>
<body>
<header><div class="wrap">
  <a href="${prefix(i)}"><img src="/assets/img/logokrzywe.svg" width="115" height="50" alt="Karkonoski Wyszynk"></a>
  <a class="menu" href="${prefix(i)}#menu">${esc(d.hero_cta1)}</a>
  <nav class="jezyki" aria-label="${['Język','Language','Sprache','Jazyk'][i]}">${wybor}</nav>
</div></header>
<main class="wrap">
  <div class="wstep">
    <div>
      <p class="etykieta">Karkonoski Wyszynk</p>
      <h1>${esc(t.tytul[i])}</h1>
      <p class="lead">${lead}</p>
      <div class="akcje">${t.szlak ? godziny+telefon : `<a href="/rezerwacja/">${esc(d.hero_cta_rezerwuj)}</a><a href="${prefix(i)}#menu">${esc(d.ui_nav_menu)}</a>`}</div>
    </div>
    <figure><img src="${obraz}" alt="${esc(t.alt[i])}" fetchpriority="high"></figure>
  </div>
  <section class="karta">
    <h2>${esc(t.naglowek[i])}</h2>
    <p>${esc(t.opis[i])}</p>
    <ul>
      ${karta(t,i,menu)}
    </ul>
  </section>
${t.piwo ? piwo(html,d) : ''}
  <section class="kontakt">
    <h2>${esc(d.kon_tytul)}</h2>
    <p>Villa Bożena · ul. Jedności Narodowej 18, Szklarska Poręba</p>
    <p>${esc(d.kon_bez_rez)}</p>
    <div class="dane">${telefon}${godziny}<a href="${mapa}">${esc(d.bar_dojazd)}</a></div>
    <div class="akcje"><a href="/rezerwacja/">${esc(d.hero_cta_rezerwuj)}</a><a href="${prefix(i)}#menu">${esc(d.hero_cta1)}</a></div>
  </section>
</main>
<footer><nav class="wrap" aria-label="${odkryj[i]}">
  <h2>${odkryj[i]}</h2>
  ${linki(i,t)}
  <a href="${prefix(i)}historia/">${esc(d.history_link)}</a>
</nav></footer>
<script>
document.querySelectorAll('a[href]').forEach(function(a) {
  if (a.origin !== location.origin) return;
  a.addEventListener('click', function() {
    try { localStorage.setItem('wyszynk_jezyk', a.hreflang || document.documentElement.lang); } catch (e) {}
  });
});
</script>
${zrodlo}
</body>
</html>
`;
  }
  return pliki;
}

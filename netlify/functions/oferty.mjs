// Otwarcie linku (także przez skaner poczty) nigdy nie zapisuje decyzji.
import { magazyn, zgodnyPodpis, terazWPolsce } from '../lib/wyszynk.mjs';
import { adresySwiateczne, kodOferty } from '../lib/swieta.mjs';

function strona(tytul, tekst, przycisk = '', status = 200) {
  const html = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${tytul} · Karkonoski Wyszynk</title><style>
body{margin:0;background:#F5EDD8;color:#2E1F0E;font:1.12rem/1.6 Georgia,serif}
main{max-width:31rem;margin:8vh auto;padding:2rem;border-block:1px solid #9B7A1A;text-align:center}
a,h1{color:#1F4A2E}h1{line-height:1.15;font-size:1.9rem}
button{color:#F5EDD8;background:#1F4A2E;padding:1rem;font:inherit;border:0;cursor:pointer}
</style></head><body><main><a href="/">Karkonoski Wyszynk</a><h1>${tytul}</h1><p>${tekst}</p>
${przycisk ? `<form method="post"><button name="potwierdz" value="tak">${przycisk}</button></form>` : ''}
<p><a href="/regulamin/#dane">Informacja o danych osobowych</a></p></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store',
    'X-Robots-Tag':'noindex, nofollow', 'Referrer-Policy':'no-referrer', 'X-Frame-Options':'DENY',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'" } });
}

export default async function handler(request) {
  const q = new URL(request.url).searchParams;
  const wybor = q.get('wybor'), kod = q.get('kod');
  if (!['tak','nie'].includes(wybor) || !/^[\w-]{43}$/.test(kod) || !zgodnyPodpis('oferta.' + wybor + '.' + kod, q.get('s'))) {
    return strona('Nieprawidłowy link', 'Prosimy otworzyć link z wiadomości lub zadzwonić pod numer 793 066 186.', '', 403);
  }
  const tak = wybor === 'tak';
  const dzis = terazWPolsce().data;
  const wygasl = () => strona('Link do zapisu wygasł', 'W sprawie ofert prosimy o kontakt z restauracją pod numerem 793 066 186.', '', 410);
  if (tak && (dzis < '2026-12-25' || dzis > '2027-01-23')) return wygasl();
  if (request.method === 'GET') return tak
    ? strona('Informacje o ofercie', 'Wyrażam zgodę na przesyłanie przez RELAX-TOUR Sp. z o.o. na adres odbiorcy tej wiadomości informacji handlowych e-mailem o cateringu i ofercie Karkonoskiego Wyszynku. Zgoda jest dobrowolna. Mogę ją wycofać w każdej chwili przez link w wiadomości lub kontakt z restauracją.', 'Tak, chcę otrzymywać oferty')
    : strona('Rezygnacja z ofert', 'Po potwierdzeniu nie będziemy wysyłać na ten adres informacji o ofercie Karkonoskiego Wyszynku.', 'Nie chcę otrzymywać ofert');
  if (request.method !== 'POST' || request.headers.get('sec-fetch-site') === 'cross-site' || (await request.text()) !== 'potwierdz=tak') {
    return strona('Brak potwierdzenia', 'Prosimy użyć przycisku na stronie.', '', 400);
  }
  const m = await magazyn();
  const k = 'oferty/' + kod;
  if (!tak) {
    await m.del(k);
    return strona('Dziękujemy', 'Na ten adres nie będziemy wysyłać ofert.');
  }
  const adresy = adresySwiateczne(await m.get('obsluga-cateringu/2026'));
  const email = [...adresy].find(a => kodOferty(a) === kod);
  if (!email) return wygasl();
  if (!await m.get(k)) await m.zapiszWersje(k, { email, kiedy: new Date().toISOString(), wersja: 'oferty-wyszynk-2026-v1' }, undefined);
  return strona('Dziękujemy za zapis', 'Będziemy przesyłać informacje o cateringu i ofercie Wyszynku. Aby wycofać zgodę, wystarczy skorzystać z linku do rezygnacji w wiadomości.');
}

export const config = { path: '/catering/oferty/' };

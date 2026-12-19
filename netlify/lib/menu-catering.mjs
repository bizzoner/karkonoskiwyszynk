import menu from '../../catering/menu.json' with { type: 'json' };
import { magazyn, terazWPolsce, tekst } from './wyszynk.mjs';
export { menu };

export const koniecZamowien = Date.parse(menu.koniecZamowien);
export function przyjmujemyZamowienia(teraz = Date.now()) {
  return teraz < koniecZamowien;
}

// Numeracja zamówień: seria roczna "46/2026". W 2026 zaczynamy od 46
// (kontynuacja numeracji restauracji), od 2027 każdy rok od 1.
const PIERWSZY_NUMER = { 2026: 46 };
export async function nadajNumer() {
  const rok = Number(terazWPolsce().data.slice(0, 4));
  const n = await (await magazyn()).zwieksz(`licznik/catering/${rok}`, PIERWSZY_NUMER[rok] || 1);
  return `${n}/${rok}`;
}

const POZYCJE = new Map(menu.kategorie.flatMap((k) => k.pozycje.map((p) => ({ ...p, kategoria: k.nazwa }))).map((p) => [p.id, p]));

// Masa (g) lub objętość (ml) pozycji - do zestawienia dla kuchni w kg i litrach.
function masaIObjetosc(p, q) {
  if (p.jedn === 'g') return { masaG: q };
  if (p.jedn === 'porcja') return { masaG: q * 500 };
  if (p.jedn === 'szt') return p.wagaSzt ? { masaG: q * p.wagaSzt, masaPrzyblizona: true } : {};
  if (p.jedn === 'ml') return { objMl: q };
  return {};
}

export function iloscSlownie(p, q) {
  const pl = (n) => n.toLocaleString('pl-PL');
  if (p.jedn === 'g') return q >= 1000 ? pl(q / 1000) + ' kg' : q + ' g';
  if (p.jedn === 'ml') return q >= 1000 ? pl(q / 1000) + ' l' : q + ' ml';
  if (p.jedn === 'szt') return q + ' szt.';
  if (p.jedn === 'porcja') return q + ' × 500 g';
  return String(q);
}

export function wycen(ilosci, inne = []) {
  if (!Array.isArray(inne) || inne.length > 30) return null;
  const pozycje = [];
  for (const [id, q] of Object.entries(ilosci || {})) {
    const p = POZYCJE.get(id);
    if (!p || !Number.isInteger(q) || q <= 0 || q % p.krok !== 0 || q > p.krok * 50) return null;
    pozycje.push({ id, nazwa: p.n, kategoria: p.kategoria, ilosc: iloscSlownie(p, q), q, jedn: p.jedn, ...masaIObjetosc(p, q), waga: !!p.waga, wartosc: Math.round((q / p.cenaZa) * p.cena * 100) / 100 });
  }
  for (const p of inne) {
    const nazwa = tekst(p?.nazwa, 100);
    const cena = String(p?.cena ?? '').trim().replace(',', '.');
    if (!nazwa || !/^\d{1,5}(\.\d{1,2})?$/.test(cena) || Number(cena) <= 0 ||
        !Number.isInteger(p.gramy) || p.gramy < 1 || p.gramy > 100000 ||
        !Number.isInteger(p.q) || p.q < 1 || p.q > 500) return null;
    const id = 'inne-' + JSON.stringify([nazwa, p.gramy, Number(cena)]);
    pozycje.push({ id, nazwa, kategoria: 'Inne', inne: true, jedn: 'szt', q: p.q, gramy: p.gramy,
      cena: Number(cena), masaG: p.q * p.gramy, ilosc: p.q + ' × ' + p.gramy + ' g',
      wartosc: Math.round(Number(cena) * 100) * p.q / 100 });
  }
  if (!pozycje.length) return null;
  return { pozycje, suma: pozycje.reduce((s, p) => s + Math.round(p.wartosc * 100), 0) / 100,
    saWagowe: pozycje.some((p) => p.waga) };
}

export function lacznePozycje(lista) {
  const razem = new Map();
  for (const p of lista.flatMap((z) => z.pozycje)) {
    const w = razem.get(p.id);
    if (!w) { razem.set(p.id, { ...p }); continue; }
    w.q += p.q;
    w.wartosc = Math.round((w.wartosc + p.wartosc) * 100) / 100;
    w.ilosc = w.inne ? w.q + ' × ' + w.gramy + ' g' : iloscSlownie(w.jedn ? w : POZYCJE.get(w.id), w.q);
    if (w.inne) w.masaG = w.q * w.gramy;
    else Object.assign(w, masaIObjetosc(POZYCJE.get(w.id) || w, w.q));
  }
  return [...razem.values()];
}

// Godziny wyprowadzamy z tego samego opisu co na stronie gościa.
export function przedzialy() {
  const godziny = menu.odbior.match(/(\d\d?):(\d\d)\s*[-–]\s*(\d\d?):(\d\d)/);
  if (!godziny) return [];
  const [, od, mo, doG, md] = godziny.map(Number);
  const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const lista = [];
  for (let m = od * 60 + mo; m + 30 <= doG * 60 + md; m += 30) lista.push(hhmm(m) + '–' + hhmm(m + 30));
  return lista;
}

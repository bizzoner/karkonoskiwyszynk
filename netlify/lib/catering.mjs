// Obsługa zamówień cateringu po stronie restauracji: etap realizacji,
// płatność, zadatek, kwota po zważeniu, anulowanie z powodem, historia zmian.
import { magazyn, wyslijMail, ustawienia, tekst } from './wyszynk.mjs';
import { mailZamowienieAnulowane, zl } from './maile.mjs';

// Etap realizacji: przyjete → gotowe (do odbioru) → wydane; albo anulowane.
export const ETAPY = { przyjete: 'Przyjęte', gotowe: 'Gotowe do odbioru', wydane: 'Wydane', anulowane: 'Anulowane' };
export const PLATNOSCI = { nieoplacone: 'Nieopłacone', oplacone: 'Opłacone' };
export const FORMY_ZADATKU = { gotowka: 'gotówka', przelew: 'przelew', blik: 'BLIK', karta: 'karta' };
const ID = /^\d{8}-[0-9a-f]{10}$/;
export const kluczZamowienia = (id) => `catering/${id}`;

// Starsze zapisy (sprzed statusów) traktujemy jak "przyjęte, nieopłacone".
export function uzupelnij(z) {
  return { etap: 'przyjete', platnosc: 'nieoplacone', historia: [], ...z };
}

// Kwota w złotych z panelu ("150", "150,50"): > 0, najwyżej 2 miejsca po przecinku.
function kwota(v) {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 && n <= 100000 ? Math.round(n * 100) / 100 : null;
}

export async function wszystkieZamowienia() {
  const m = await magazyn();
  return (await Promise.all((await m.list('catering/')).map((k) => m.get(k)))).filter(Boolean).map(uzupelnij);
}

// zadatek: { kwota, forma } albo null (usuń); sumaKoncowa: kwota po zważeniu albo null (usuń).
export async function zmienZamowienie(id, { etap, platnosc, powod, powiadom, zadatek, sumaKoncowa }) {
  if (!ID.test(String(id))) return { blad: 'nie-ma' };
  const m = await magazyn();
  const surowe = await m.get(kluczZamowienia(id));
  if (!surowe) return { blad: 'nie-ma' };
  const z = uzupelnij(surowe);
  const kiedy = new Date().toISOString();
  const wpisy = [];

  if (etap !== undefined && etap !== z.etap) {
    if (!Object.hasOwn(ETAPY, etap)) return { blad: 'zly-etap' };
    if (etap === 'anulowane') {
      const p = tekst(powod, 300);
      if (!p) return { blad: 'brak-powodu' };
      z.powodAnulowania = p;
      wpisy.push(`Anulowane: ${p}`);
    } else {
      if (z.etap === 'anulowane') { wpisy.push('Przywrócone po anulowaniu'); delete z.powodAnulowania; }
      wpisy.push(`Etap: ${ETAPY[etap]}`);
    }
    z.etap = etap;
  }
  if (platnosc !== undefined && platnosc !== z.platnosc) {
    if (!Object.hasOwn(PLATNOSCI, platnosc)) return { blad: 'zla-platnosc' };
    z.platnosc = platnosc;
    wpisy.push(`Płatność: ${PLATNOSCI[platnosc]}`);
  }
  if (zadatek === null) {
    if (z.zadatek) { wpisy.push(`Usunięto zadatek (${zl(z.zadatek.kwota)})`); delete z.zadatek; }
  } else if (zadatek !== undefined) {
    const k = kwota(zadatek?.kwota);
    const forma = zadatek?.forma;
    if (k === null || !Object.hasOwn(FORMY_ZADATKU, forma)) return { blad: 'zly-zadatek' };
    if (!z.zadatek || z.zadatek.kwota !== k || z.zadatek.forma !== forma) {
      z.zadatek = { kwota: k, forma, kiedy };
      wpisy.push(`Zadatek: ${zl(k)} (${FORMY_ZADATKU[forma]})`);
    }
  }
  if (sumaKoncowa === null) {
    if (z.sumaKoncowa != null) { wpisy.push('Usunięto kwotę po zważeniu'); delete z.sumaKoncowa; }
  } else if (sumaKoncowa !== undefined) {
    const k = kwota(sumaKoncowa);
    if (k === null) return { blad: 'zla-kwota' };
    if (z.sumaKoncowa !== k) {
      z.sumaKoncowa = k;
      wpisy.push(`Kwota po zważeniu: ${zl(k)} (zamówione ${z.saWagowe ? 'ok. ' : ''}${zl(z.suma)})`);
    }
  }
  if (!wpisy.length) return { zamowienie: z };

  z.historia = [...z.historia, ...wpisy.map((co) => ({ kiedy, co }))];
  z.zmieniono = kiedy;
  await m.set(kluczZamowienia(id), z);

  if (etap === 'anulowane' && powiadom) {
    const mail = mailZamowienieAnulowane(z);
    try {
      await wyslijMail({ do: z.email, temat: mail.temat, html: mail.html, text: mail.text, odpowiedzDo: ustawienia().mailRestauracji });
      z.historia.push({ kiedy, co: 'Wysłano klientowi maila o anulowaniu' });
    } catch (e) {
      console.error('Mail o anulowaniu nie wyszedł', id, e.message);
      z.historia.push({ kiedy, co: 'UWAGA: mail o anulowaniu NIE wyszedł - zadzwoń do klienta' });
    }
    await m.set(kluczZamowienia(id), z);
  }
  return { zamowienie: z };
}

// Obsługa zamówień cateringu po stronie restauracji: etap realizacji,
// płatność, zadatek, kwota po zważeniu, anulowanie z powodem, historia zmian.
import { magazyn, wyslijMail, ustawienia, tekst, noweId, daneKontaktowe, poprawnyEmail, terazWPolsce, dodajDni } from './wyszynk.mjs';
import { mailZamowienieAnulowane, mailAktualizacjaCateringu, zl } from './maile.mjs';

import { menu, wycen, lacznePozycje, nadajNumer, przedzialy } from './menu-catering.mjs';

// Etap realizacji: przyjete → gotowe (do odbioru) → wydane; albo anulowane.
export const ETAPY = { przyjete: 'Przyjęte', gotowe: 'Gotowe do odbioru', wydane: 'Wydane', anulowane: 'Anulowane' };
export const PLATNOSCI = { nieoplacone: 'Nieopłacone', oplacone: 'Opłacone' };
export const FORMY_ZADATKU = { gotowka: 'gotówka', przelew: 'przelew', blik: 'BLIK', karta: 'karta' };
const ID = /^\d{8}-[0-9a-f]{10}$/;
export const kluczZamowienia = (id) => `catering/${id}`;

// Starsze zapisy (sprzed statusów) traktujemy jak "przyjęte, nieopłacone".
export function uzupelnij(z) {
  return { etap: 'przyjete', platnosc: 'nieoplacone', historia: [], wersja: 0, doDruku: true, ...z };
}

// Kwota w złotych z panelu ("150", "150,50"): > 0, najwyżej 2 miejsca po przecinku.
function kwota(v) {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 && n <= 100000 ? Math.round(n * 100) / 100 : null;
}

function status(z, { etap, platnosc, powod, zadatek, sumaKoncowa }, kiedy) {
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
  wpisy.forEach((co) => wpis(z, co, kiedy));
  return {};
}

// Formularz online nadal zapisuje osobne oryginały. Zmiany panelu dla całego
// odbioru trafiają do jednego dokumentu sezonu, warunkowo i w całości.
const sezon = (rok) => 'obsluga-cateringu/' + rok;
const konflikt = { blad: 'konflikt' };
export async function wszystkieZamowienia() {
  const m = await magazyn();
  const oryginaly = (await Promise.all((await m.list('catering/')).map((k) => m.get(k)))).filter(Boolean);
  const lista = new Map(oryginaly.map((z) => [z.id, uzupelnij(z)]));
  const lata = new Set([terazWPolsce().data.slice(0, 4), ...oryginaly.map((z) => z.id.slice(0, 4))]);
  for (const k of await m.list('obsluga-cateringu/')) lata.add(k.split('/')[1]);
  for (const rok of lata) {
    for (const z of Object.values(await m.get(sezon(rok)) || {})) {
      const o = lista.get(z.id);
      if (o?.mailDoKlientaWyslany === false) z.mailDoKlientaWyslany = false;
      if (o?.mailDoRestauracjiWyslany === false) z.mailDoRestauracjiWyslany = false;
      lista.set(z.id, z);
    }
  }
  return [...lista.values()];
}

const aktywne = (z) => ['przyjete', 'gotowe'].includes(z.etap);
const suma = (lista, fn) => lista.reduce((s, z) => s + Math.round(fn(z) * 100), 0) / 100;
const kwotaZam = (z) => z.sumaKoncowa ?? z.suma;
const wplata = (z) => z.platnosc === 'oplacone' ? kwotaZam(z) : (z.zadatek?.kwota || 0) + (z.doplacono || 0);
const tel = (z) => z.telefon.replace(/\D/g, '').slice(-9);
const zgodne = (a, b) => !!((a.email && a.email.trim().toLowerCase() === b.email?.trim().toLowerCase()) ||
  (tel(a).length === 9 && tel(a) === tel(b)));

export function odbior(lista) {
  const [z] = lista;
  const wartosc = suma(lista, kwotaZam);
  const wplacono = suma(lista, wplata);
  const szacunek = lista.some((x) => x.saWagowe && x.sumaKoncowa == null);
  const dane = { wartosc, wplacono, szacunek, pozostalo: Math.round((wartosc - wplacono) * 100) / 100,
    termin: z.przedzial ? z.odbior.split(',')[0] + ', ' + z.przedzial : z.odbior };
  if (lista.length === 1) return { ...z, ...dane };
  const polacz = (pole) => lista.filter((x) => x[pole]).map((x) => x.numer + ': ' + x[pole]).join(' · ');
  return {
    ...z, ...dane, sklad: lista, numer: lista.map((x) => x.numer).join(', '),
    pozycje: lacznePozycje(lista), uwagi: polacz('uwagi'), notatka: polacz('notatka'),
    etap: lista.every((x) => x.etap === z.etap) ? z.etap : 'przyjete',
    suma: suma(lista, (x) => x.suma), saWagowe: lista.some((x) => x.saWagowe),
    sumaKoncowa: lista.some((x) => x.sumaKoncowa != null) ? wartosc : null,
    platnosc: lista.every((x) => x.platnosc === 'oplacone') ? 'oplacone' : 'nieoplacone',
    zadatek: null, potwierdzone: lista.every((x) => x.potwierdzone),
    doDruku: lista.some((x) => x.doDruku)
  };
}

export function odbiory(lista) {
  const grupy = new Map();
  for (const z of lista) {
    const id = z.grupa || z.id;
    if (!grupy.has(id)) grupy.set(id, []);
    grupy.get(id).push(z);
  }
  return [...grupy.values()].map((g) => odbior(g.sort((a, b) => Number(b.id === b.grupa) - Number(a.id === a.grupa))));
}

function wpis(z, co, kiedy) {
  z.historia.push({ kiedy, co });
  z.zmieniono = kiedy;
}

function edytuj(z, b, kiedy) {
  if (z.platnosc === 'oplacone' && b.zachowajWplate !== true) return { blad: 'oplacone' };
  const koszyk = wycen(b.ilosci, b.inne);
  if (!koszyk) return { blad: 'pozycje' };
  const opis = (p) => p.nazwa + ' ' + p.ilosc + ' (' + zl(p.wartosc) + ')';
  const przed = z.pozycje.map(opis), po = koszyk.pozycje.map(opis);
  const roznice = [];
  for (const w of przed) {
    const i = po.indexOf(w);
    if (i < 0) roznice.push('usunięto ' + w);
    else po.splice(i, 1);
  }
  roznice.push(...po.map((w) => 'dodano ' + w));
  if (!roznice.length) return { blad: 'bez-zmian' };
  if (z.sumaKoncowa != null && b.przelicz !== true) return { blad: 'zwazone' };
  if (z.sumaKoncowa != null) roznice.push('wyzerowano wycenę po zważeniu ' + zl(z.sumaKoncowa));
  if (z.platnosc === 'oplacone') {
    // Kwota już opłacona obejmuje zadatek. Zachowujemy osobno pozostałą część.
    const zaplacono = kwotaZam(z);
    if ((z.zadatek?.kwota || 0) > zaplacono) return { blad: 'oplacone' };
    z.doplacono = Math.round((zaplacono - (z.zadatek?.kwota || 0)) * 100) / 100;
    if (koszyk.saWagowe || koszyk.suma !== zaplacono) z.platnosc = 'nieoplacone';
    roznice.push('zachowano wpłaty ' + zl(zaplacono));
  }
  if (z.etap === 'gotowe') roznice.push('ponownie do przygotowania');
  wpis(z, 'Edycja: ' + roznice.join(', ') + '. Razem: ' + zl(z.suma) + ' → ' + zl(koszyk.suma), kiedy);
  delete z.sumaKoncowa;
  Object.assign(z, koszyk, { etap: 'przyjete', potwierdzone: false });
  return {};
}

function zmiana(lista, z, b, kiedy) {
  const numery = lista.map((x) => x.numer).join(', ');
  const grupa = lista.length > 1;
  const wszyscy = (co) => lista.forEach((x) => wpis(x, co, kiedy));
  if (!['status', 'druk', 'mail', 'zyczenia'].includes(b.akcja) && !lista.every(aktywne)) return { blad: 'etap' };
  if (['polacz', 'odbior', 'telefon'].includes(b.akcja)) {
    if (b.przedzial !== '' && !przedzialy().includes(b.przedzial)) return { blad: 'termin' };
    for (const x of lista) {
      if ((x.przedzial || '') !== b.przedzial) {
        x.przedzial = b.przedzial;
        wpis(x, 'Odbiór: ' + (b.przedzial || x.odbior), kiedy);
      }
    }
  }
  switch (b.akcja) {
    case 'zyczenia': {
      const dzis = terazWPolsce().data;
      if (!z.id.startsWith('2026') || typeof b.zgoda !== 'boolean') return { blad: 'zgoda' };
      if (b.zgoda) {
        const email = tekst(b.adres, 160).toLowerCase();
        if (dzis !== '2026-12-24' || z.etap === 'anulowane' || !poprawnyEmail(email) ||
            (z.email && z.email.trim().toLowerCase() !== email) || z.zyczenia2026?.tak) return { blad: 'zgoda' };
        z.zyczenia2026 = { tak: true, email, kiedy, wersja: 'odbior-2026-v1' };
        wpis(z, 'Przy odbiorze udzielono zgody na jeden mail z życzeniami, prośbą o opinię o cateringu i pytaniem o oferty (25.12.2026)', kiedy);
      } else {
        if (!z.zyczenia2026?.tak) return { blad: 'zgoda' };
        z.zyczenia2026 = { ...z.zyczenia2026, tak: false, cofnieto: kiedy };
        wpis(z, 'Wycofano zgodę na świąteczny e-mail', kiedy);
      }
      return {};
    }
    case 'telefon':
      wpis(z, 'Przyjęte telefonicznie', kiedy);
      break;
    case 'polacz':
      if (!grupa || lista.some((x) => x.grupa || x.odbior !== z.odbior || !zgodne(z, x))) return { blad: 'grupa' };
      lista.forEach((x) => { x.grupa = z.id; });
      wszyscy('Wspólny odbiór: ' + numery);
      break;
    case 'rozlacz':
      if (!z.grupa) return { blad: 'grupa' };
      lista.forEach((x) => { delete x.grupa; });
      wszyscy('Rozłączono odbiór: ' + numery);
      break;
    case 'edycja': {
      const wynik = edytuj(z, b, kiedy);
      if (wynik.blad) return wynik;
      if (grupa) lista.filter((x) => x !== z).forEach((x) => wpis(x, 'Edycja w grupie: ' + z.numer, kiedy));
      break;
    }
    case 'odbior': {
      if (typeof b.potwierdzone !== 'boolean') return { blad: 'zle-dane' };
      for (const x of lista) {
        if (!!x.potwierdzone !== b.potwierdzone) wpis(x, b.potwierdzone ? 'Potwierdzono telefonicznie' : 'Cofnięto potwierdzenie', kiedy);
        x.potwierdzone = b.potwierdzone;
      }
      if (b.paczki !== undefined && (z.paczki ?? null) !== b.paczki) {
        if (b.paczki !== null && (!Number.isInteger(b.paczki) || b.paczki < 1 || b.paczki > 99)) return { blad: 'paczki' };
        z.paczki = b.paczki;
        wszyscy('Liczba paczek: ' + (z.paczki || 'do ustalenia'));
      }
      const notatka = tekst(b.notatka, 600);
      if ((z.notatka || '') !== notatka) wpis(z, 'Notatka wewnętrzna: ' + (notatka || 'usunięta'), kiedy);
      z.notatka = notatka;
      break;
    }
    case 'druk':
      lista.forEach((x) => { x.doDruku = false; wpis(x, 'Potwierdzono wydruk', kiedy); });
      return {};
    case 'mail':
      if (!b.powiadom || z.etap === 'anulowane') return { blad: 'mail' };
      return {};
    case 'wagi': {
      for (const x of lista) {
        if (!x.saWagowe || x.sumaKoncowa != null) continue;
        const wynik = status(x, { sumaKoncowa: b.kwoty?.[x.id] || '' }, kiedy);
        if (wynik.blad) return wynik;
      }
      break;
    }
    case 'status': {
      if (b.etap === 'wydane' && lista.some((x) => x.saWagowe && x.sumaKoncowa == null)) return { blad: 'waga' };
      if (grupa && b.etap !== undefined) {
        if (!['gotowe', 'wydane', 'przyjete'].includes(b.etap) ||
            (b.etap === 'wydane' && b.platnosc !== 'oplacone')) return { blad: 'grupa' };
        for (const x of lista) {
          const wynik = status(x, { etap: b.etap, platnosc: b.etap === 'wydane' ? 'oplacone' : undefined }, kiedy);
          if (wynik.blad) return wynik;
        }
      } else {
        const wynik = status(z, b, kiedy);
        if (wynik.blad) return wynik;
      }
      break;
    }
    default: return { blad: 'zle-dane' };
  }
  if (['polacz', 'rozlacz', 'edycja'].includes(b.akcja) && lista.some((x) => x.paczki)) {
    lista.forEach((x) => { delete x.paczki; });
    wszyscy('Po zmianie sprawdź ponownie liczbę paczek');
  }
  if (b.akcja !== 'status' || b.zadatek !== undefined || b.sumaKoncowa !== undefined || b.platnosc !== undefined)
    lista.forEach((x) => { x.doDruku = true; });
  return {};
}

// Zapis wyniku maila nie może zastąpić późniejszej edycji innego pracownika.
async function wynikMaila(m, klucz, lista, znacznik, ok, opis) {
  for (let i = 0; i < 5; i++) {
    const zapis = await m.wersja(klucz);
    if (!zapis) return false;
    for (const { id } of lista) {
      const x = zapis.data[id];
      if (!x || x.wysylka !== znacznik) continue;
      delete x.wysylka;
      x.ostatniMail = ok;
      wpis(x, ok ? 'Wysłano: ' + opis : 'UWAGA: mail NIE wyszedł. ' + opis, new Date().toISOString());
    }
    if (await m.zapiszWersje(klucz, zapis.data, zapis.etag)) return true;
  }
  return false;
}

export async function zmienZamowienie(b) {
  const m = await magazyn();
  const nowy = b.akcja === 'telefon';
  const kiedy = new Date().toISOString();
  const id = nowy ? noweId() : b.id;
  if (b.powiadom !== undefined && typeof b.powiadom !== 'boolean') return { blad: 'zle-dane' };
  if (typeof id !== 'string' || !ID.test(id)) return { blad: 'nie-ma' };
  const rok = id.slice(0, 4);
  if (rok + '-12-24' < dodajDni(terazWPolsce().data, -30)) return { blad: 'etap' };
  const klucz = sezon(rok);
  const zapis = await m.wersja(klucz);
  const dane = zapis?.data || {};
  let z, lista;
  if (nowy) {
    const kontakt = daneKontaktowe(b);
    const koszyk = wycen(b.ilosci, b.inne);
    if (kontakt.bledy.some((p) => p !== 'email' || kontakt.dane.email || b.powiadom)) return { blad: 'kontakt' };
    if (!koszyk) return { blad: 'pozycje' };
    if (!/^[a-f0-9-]{36}$/.test(b.proba || '') || Object.values(dane).some((x) => x.proba === b.proba)) return konflikt;
    z = uzupelnij({ id, proba: b.proba, ...kontakt.dane, ...koszyk, utworzono: kiedy, zrodlo: 'telefon', odbior: menu.odbior });
    lista = [z];
  } else {
    const ids = Object.keys(b.wersje || {});
    if (!ids.includes(id) || ids.length > 1000 || ids.some((i) => !ID.test(i) || !i.startsWith(rok))) return konflikt;
    lista = await Promise.all(ids.map(async (i) => {
      if (dane[i]) return dane[i];
      const oryginal = await m.get(kluczZamowienia(i));
      return oryginal && uzupelnij(oryginal);
    }));
    if (lista.some((x) => !x || x.wersja !== b.wersje[x.id] || Date.now() - Date.parse(x.wysylka) < 30000)) return konflikt;
    z = lista.find((x) => x.id === id);
    if (b.akcja === 'druk') {
      if (lista.some((x) => x.grupa && Object.values(dane).some((y) => y.grupa === x.grupa && !ids.includes(y.id)))) return konflikt;
    } else if (b.akcja !== 'polacz') {
      const grupa = z.grupa ? Object.values(dane).filter((x) => x.grupa === z.grupa) : [z];
      if (grupa.length !== ids.length || !grupa.every((x) => ids.includes(x.id))) return konflikt;
    }
    const pierwszy = b.akcja === 'polacz' ? id : z.grupa || id;
    lista.sort((a, b) => Number(b.id === pierwszy) - Number(a.id === pierwszy));
  }
  const wynik = zmiana(lista, z, b, kiedy);
  if (wynik.blad) return wynik;
  const anulowanie = b.akcja === 'status' && b.etap === 'anulowane';
  const adres = anulowanie || lista.length === 1 ? z.email : b.adres;
  if (b.powiadom) {
    if (typeof adres !== 'string' || (!anulowanie && !['polacz', 'edycja', 'telefon', 'odbior', 'mail'].includes(b.akcja))) return { blad: 'mail' };
    if (!adres || !poprawnyEmail(adres) || !lista.some((x) => x.email === adres) ||
        (lista.some((x) => x.email !== adres) && b.zweryfikowano !== true)) return { blad: 'adres' };
  }
  if (nowy) z.numer = await nadajNumer();
  for (const x of lista) {
    x.wersja++;
    if (b.powiadom) x.wysylka = kiedy;
    dane[x.id] = x;
  }
  // Przy równoczesnej obsłudze innych numerów ponów zapis bez utraty ich zmian.
  let dokument = dane, etag = zapis?.etag;
  for (let proba = 0; !await m.zapiszWersje(klucz, dokument, etag); proba++) {
    if (proba >= 3) return konflikt;
    const obecny = await m.wersja(klucz);
    if (!obecny || lista.some((x) => (obecny.data[x.id]?.wersja || 0) !== x.wersja - 1)) return konflikt;
    if (nowy && Object.values(obecny.data).some((x) => x.proba === b.proba)) return konflikt;
    dokument = obecny.data;
    etag = obecny.etag;
    for (const x of lista) dokument[x.id] = x;
  }
  if (!b.powiadom) return { ok: true, numer: z.numer };
  let ok = false;
  const opis = (anulowanie ? 'anulowanie' : 'podsumowanie') + ' nr ' + lista.map((x) => x.numer).join(', ') + ' → ' + adres;
  try {
    const mail = anulowanie ? mailZamowienieAnulowane(z) : mailAktualizacjaCateringu(odbior(lista), b.akcja);
    await wyslijMail({ do: adres, ...mail, odpowiedzDo: ustawienia().mailRestauracji });
    ok = true;
  } catch (e) { console.error('Mail obsługi cateringu', id, e.message); }
  const utrwalono = await wynikMaila(m, klucz, lista, kiedy, ok, opis).catch(() => false);
  return { ok: true, numer: z.numer, mail: ok, utrwalono };
}

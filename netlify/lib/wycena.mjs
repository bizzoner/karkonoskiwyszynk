// Zapytania całoroczne nie korzystają z numeracji, cennika ani koszyka świątecznego.
import { dodajDni, tekst, tekstWielolinijkowy, poprawnyTelefon, poprawnyEmail } from './wyszynk.mjs';

export const OFERTA = {
  impreza: {
    nazwa: 'Imprezy i bankiety', opis: 'Od półmisków na wspólny stół po bufet z obsługą na miejscu.',
    menu: ['Zimne przekąski', 'Zupy', 'Dania gorące', 'Bufet wieczorny', 'Ciasta i desery', 'Napoje'],
    plan: 'Jak ma przebiegać impreza?', przyklad: 'Np. o 17.00 bufet, o 20.00 gorąca kolacja. Sala bez kuchni.'
  },
  rodzina: {
    nazwa: 'Uroczystości rodzinne', opis: 'Chrzciny, komunia, urodziny lub jubileusz. Z dostawą albo odbiorem własnym.',
    menu: ['Rodzinny obiad', 'Półmiski mięs i ryb', 'Sałatki', 'Pierogi', 'Ciasta i desery', 'Kolacja'],
    plan: 'Jaka to okazja?', przyklad: 'Np. chrzciny, 16 dorosłych i 4 dzieci, obiad przy wspólnym stole.'
  },
  pobyt: {
    nazwa: 'Pobyt w górach', opis: 'Posiłki do domku lub apartamentu na jeden dzień albo cały pobyt.',
    menu: ['Kolacja na przyjazd', 'Śniadania', 'Prowiant na szlak', 'Obiady', 'Obiadokolacje', 'Przekąski na wieczór'],
    plan: 'Jak rozłożyć posiłki na dni pobytu?', przyklad: 'Np. kolacja po przyjeździe o 19.00, potem trzy śniadania dla 8 osób.'
  },
  szkolenie: {
    nazwa: 'Szkolenia i konferencje', opis: 'Przerwy kawowe i lunch dopasowane do programu spotkania.',
    menu: ['Kawa i herbata', 'Woda i soki', 'Kanapki', 'Słodki poczęstunek', 'Lunch', 'Kolacja'],
    plan: 'O której godzinie są przerwy?', przyklad: 'Np. kawa o 10.00 i 15.00, lunch w godz. 12.30–13.15.'
  },
  pracownicy: {
    nazwa: 'Posiłki pracownicze', opis: 'Obiady dla zespołu z podziałem na zmiany i miejsca dostaw.',
    menu: ['Śniadania', 'Zupy', 'Dania główne', 'Zestawy obiadowe', 'Kolacje', 'Porcje pakowane osobno'],
    plan: 'Ile zmian i punktów dostawy?', przyklad: 'Np. jedna hala, 20 porcji na 12.00 i 15 na 18.00.'
  },
  abonament: {
    nazwa: 'Catering abonamentowy', opis: 'Stały plan posiłków dla grupy, pensjonatu lub apartamentów.',
    menu: ['Śniadania', 'Lunch', 'Obiady', 'Obiadokolacje', 'Kolacje', 'Pakiety na wynos'],
    plan: 'Na jak długo zaplanować posiłki?', przyklad: 'Np. przez miesiąc, 12 śniadań w tygodniu i 20 w soboty.'
  },
  inne: {
    nazwa: 'Inne zapytanie', opis: 'Opisz swój pomysł, a my dopytamy o szczegóły.',
    menu: ['Śniadanie', 'Przekąski', 'Obiad', 'Kolacja', 'Deser', 'Napoje'],
    plan: 'Co przygotować?', przyklad: 'Opisz okazję i pomysł na menu.'
  }
};

export const USLUGI = Object.fromEntries(Object.entries(OFERTA).map(([k,v]) => [k, v.nazwa]));
export const REALIZACJE = { dowoz: 'Dostawa', odbior: 'Odbiór własny', rozmowa: 'Do ustalenia' };
export const SERWIS = ['Rozstawienie bufetu', 'Zastawa i sztućce', 'Obsługa na miejscu', 'Sprzątanie po spotkaniu'];
export const ZWROT = { wieczor: 'Po spotkaniu', jutro: 'Następnego dnia', rozmowa: 'Do ustalenia' };
export const DNI = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Niedz'];
export const kluczWyceny = id => 'wycena/' + id;

export function sprawdzWycene(b, dzis) {
  const bledy = [];
  const dane = {};
  for (const [k, opcje] of Object.entries({ rodzaj: USLUGI, realizacja: REALIZACJE })) {
    if (typeof b[k] !== 'string' || !Object.hasOwn(opcje, b[k])) bledy.push(k);
    else dane[k] = b[k];
  }
  for (const [k, limit] of Object.entries({ imie: 80, telefon: 30, email: 160, miejsce: 100, godzina: 5, plan: 160, data: 10, koniec: 10, budzet: 60 })) {
    const v = b[k] ?? '';
    if (typeof v !== 'string' || v.length > limit) bledy.push(k);
    dane[k] = tekst(v, limit);
  }
  dane.uwagi = tekstWielolinijkowy(b.uwagi, 600);
  if (typeof (b.uwagi ?? '') !== 'string' || (b.uwagi || '').length > 600) bledy.push('uwagi');
  dane.goscie = Number(b.goscie);
  if (!/^\d{1,5}$/.test(String(b.goscie)) || dane.goscie < 1 || Array.isArray(b.goscie)) bledy.push('goscie');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dane.data) || dane.data < dzis || dodajDni(dane.data, 0) !== dane.data) bledy.push('data');
  if (dane.godzina && !/^([01]\d|2[0-3]):[0-5]\d$/.test(dane.godzina)) bledy.push('godzina');
  if (!dane.imie) bledy.push('imie');
  if (!poprawnyTelefon(dane.telefon) || !/^\+?[\d ().-]+$/.test(dane.telefon)) bledy.push('telefon');
  if (dane.email && !poprawnyEmail(dane.email)) bledy.push('email');
  if (dane.realizacja === 'odbior') dane.miejsce = '';
  else if (!dane.miejsce && dane.realizacja !== 'rozmowa') bledy.push('miejsce');
  const wybor = (klucz, opcje) => {
    const lista = b[klucz] ?? [];
    if (!Array.isArray(lista) || lista.some(x => !opcje.includes(x))) {
      bledy.push(klucz);
      return [];
    }
    return [...new Set(lista)];
  };
  dane.menu = wybor('menu', OFERTA[dane.rodzaj]?.menu || []);
  if (dane.koniec && (!/^\d{4}-\d{2}-\d{2}$/.test(dane.koniec) || dane.koniec < dane.data ||
      dodajDni(dane.koniec, 0) !== dane.koniec)) bledy.push('koniec');
  dane.dni = ['pracownicy', 'abonament'].includes(dane.rodzaj) ? wybor('dni', DNI) : [];
  dane.serwis = dane.realizacja === 'odbior' ? [] : wybor('serwis', SERWIS);
  if (dane.serwis.includes('Zastawa i sztućce') || dane.serwis.includes('Rozstawienie bufetu')) {
    if (typeof b.zwrot !== 'string' || !Object.hasOwn(ZWROT, b.zwrot)) bledy.push('zwrot');
    else dane.zwrot = b.zwrot;
  }
  return { dane, bledy: [...new Set(bledy)] };
}

// Wspólny opis do panelu i powiadomienia. Wartości pozostają zwykłym tekstem.
export function opisWyceny(z) {
  return [
    ['Catering', USLUGI[z.rodzaj]], ['Realizacja', REALIZACJE[z.realizacja]],
    ['Termin', z.data + (z.koniec ? ' – ' + z.koniec : '') + (z.godzina ? ', godz. ' + z.godzina : '')],
    ['Liczba osób', z.goscie], ['Miejscowość', z.miejsce], ['Dni', z.dni.join(', ')],
    ['Menu', z.menu.join(', ') || 'Do ustalenia'], ['Obsługa', z.serwis.join(', ')],
    ['Odbiór naczyń lub sprzętu', ZWROT[z.zwrot]], ['Plan', z.plan], ['Budżet', z.budzet]
  ].filter(([,v]) => v);
}

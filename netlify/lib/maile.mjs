// Szablony maili. Układ tabelaryczny + style inline, bo tylko tak wygląda
// tak samo w Gmailu, Outlooku i Apple Mail. Estetyka jak na stronie:
// zieleń, złote linie włosowe, krój szeryfowy, zero cieni i zaokrągleń.

import { ustawienia, dataSlownie, TELEFON, ADRES } from './wyszynk.mjs';
import { linkOferty } from './swieta.mjs';
import { USLUGI, opisWyceny } from './wycena.mjs';
import { FORMATY, DODATKI, opisRodzaju } from './imprezy.mjs';

const K = {
  forest: '#1F4A2E', gold: '#9B7A1A', goldDark: '#7A5F12', goldLight: '#C49A22', goldLighter: '#E8C45A',
  brown: '#2E1F0E', ivory: '#F5EDD8', ivoryAlt: '#EDE0C4', papier: '#FBF6EA', tekst: '#1C1409'
};
const SZERYF = "Georgia, 'Times New Roman', serif";
const NAGLOWKOWY = "'Playfair Display', Georgia, 'Times New Roman', serif";
const MAPA = 'https://maps.app.goo.gl/uMgw76Eg7TdJMY2r9';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));
const nl2br = (v) => esc(v).replace(/\n/g, '<br>');
export const osoby = (n) => `${n} ${n === 1 ? 'osoba' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'osoby' : 'osób')}`;
export const zl = (k) => (Math.round(k * 100) / 100).toLocaleString('pl-PL', { minimumFractionDigits: k % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' zł';

// ---------------------------------------------------------------------------
// Klocki
// ---------------------------------------------------------------------------
function przycisk(href, etykieta, wariant = 'zloty') {
  const tlo = wariant === 'zloty' ? K.goldLight : K.papier;
  const kolor = wariant === 'zloty' ? K.brown : K.forest;
  const ramka = wariant === 'zloty' ? K.goldLight : K.forest;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:6px 6px 6px 0;"><tr>
<td style="background:${tlo};border:1px solid ${ramka};border-radius:2px;">
<a href="${esc(href)}" style="display:inline-block;padding:14px 26px;font-family:${SZERYF};font-size:14px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${kolor};text-decoration:none;">${esc(etykieta)}</a>
</td></tr></table>`;
}

function tabelaDanych(wiersze) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${K.goldLight};margin:8px 0 4px;">
${wiersze.filter(Boolean).map(([etykieta, wartosc]) => `<tr>
<td style="padding:11px 12px 11px 0;border-bottom:1px solid ${K.ivoryAlt};font-family:${SZERYF};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${K.goldDark};vertical-align:top;width:34%;">${esc(etykieta)}</td>
<td style="padding:11px 0;border-bottom:1px solid ${K.ivoryAlt};font-family:${SZERYF};font-size:16px;color:${K.tekst};vertical-align:top;">${wartosc}</td>
</tr>`).join('')}
</table>`;
}

function separator() {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0;"><tr>
<td style="border-top:1px solid ${K.goldLight};font-size:0;line-height:0;">&nbsp;</td>
<td width="26" align="center" style="font-family:${SZERYF};font-size:11px;line-height:11px;color:${K.goldLight};padding:0 8px;">&#9670;</td>
<td style="border-top:1px solid ${K.goldLight};font-size:0;line-height:0;">&nbsp;</td>
</tr></table>`;
}

const akapit = (html, styl = '') => `<p style="margin:0 0 16px;font-family:${SZERYF};font-size:17px;line-height:1.6;color:${K.tekst};${styl}">${html}</p>`;

// ---------------------------------------------------------------------------
// Szkielet
// ---------------------------------------------------------------------------
function szablon({ zajawka, eyebrow, tytul, tresc, stopkaDlaGoscia = true }) {
  const { adresStrony } = ustawienia();
  return `<!DOCTYPE html>
<html lang="pl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<title>${esc(tytul)}</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
<style>
  @media (max-width:620px){ .karta{padding:28px 20px !important;} .tytul{font-size:26px !important;} }
  a{color:${K.forest};}
</style>
</head>
<body style="margin:0;padding:0;background:${K.ivoryAlt};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(zajawka)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${K.ivoryAlt};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border:1px solid ${K.gold};background:${K.papier};">

<tr><td align="center" style="background:${K.forest};padding:26px 20px 22px;border-bottom:1px solid ${K.goldLighter};">
<img src="${adresStrony}/assets/img/logo-mail.png" width="180" alt="KARKONOSKI WYSZYNK" style="display:block;width:180px;max-width:60%;height:auto;border:0;font-family:${NAGLOWKOWY};font-size:24px;font-weight:bold;letter-spacing:3px;color:${K.ivory};">
<div style="font-family:${SZERYF};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${K.goldLighter};margin-top:12px;">Szklarska Poręba</div>
</td></tr>

<tr><td class="karta" style="padding:40px 44px 34px;">
<div style="font-family:${SZERYF};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${K.goldDark};margin-bottom:8px;">${esc(eyebrow)}</div>
<h1 class="tytul" style="margin:0 0 20px;font-family:${NAGLOWKOWY};font-size:30px;line-height:1.2;font-weight:bold;color:${K.forest};">${esc(tytul)}</h1>
${tresc}
</td></tr>

<tr><td style="background:${K.brown};padding:24px 30px;text-align:center;">
<div style="font-family:${SZERYF};font-size:14px;line-height:1.7;color:${K.ivoryAlt};">
Karkonoski Wyszynk · ${esc(ADRES)}<br>
<a href="tel:${TELEFON.replace(/\s/g, '')}" style="color:${K.goldLighter};text-decoration:none;">${TELEFON}</a> &nbsp;·&nbsp;
<a href="${adresStrony}" style="color:${K.goldLighter};text-decoration:none;">karkonoskiwyszynk.pl</a>
</div>
${stopkaDlaGoscia ? `<div style="font-family:${SZERYF};font-size:12px;line-height:1.6;color:#B9AC90;margin-top:10px;">Wiadomość dotyczy Twojego zgłoszenia na naszej stronie. Możesz po prostu na nią odpowiedzieć.</div>` : ''}
</td></tr>

</table>
</td></tr></table>
</body></html>`;
}

const tekstowa = (linie) => linie.filter((l) => l !== null && l !== undefined).join('\n');

// ---------------------------------------------------------------------------
// REZERWACJE
// ---------------------------------------------------------------------------
const kiedy = (r) => `${dataSlownie(r.data)}, godz. ${r.godzina}`;
const krotkaData = (iso) => iso.slice(8, 10) + '.' + iso.slice(5, 7);

function wierszeRezerwacji(r, zKontaktem) {
  return [
    ['Termin', `<strong>${esc(kiedy(r))}</strong>`],
    ['Liczba osób', esc(osoby(r.osoby))],
    ['Na nazwisko', esc(`${r.imie} ${r.nazwisko}`)],
    zKontaktem && ['Telefon', `<a href="tel:${esc(r.telefon.replace(/[^\d+]/g, ''))}" style="color:${K.forest};">${esc(r.telefon)}</a>`],
    zKontaktem && ['E-mail', `<a href="mailto:${esc(r.email)}" style="color:${K.forest};">${esc(r.email)}</a>`],
    r.uwagi && ['Uwagi', nl2br(r.uwagi)]
  ];
}

export function mailNowaRezerwacja(r, linki) {
  return {
    temat: `Nowa rezerwacja: ${krotkaData(r.data)} ${r.godzina}, ${osoby(r.osoby)} - ${r.imie} ${r.nazwisko}`,
    html: szablon({
      zajawka: `${kiedy(r)} · ${osoby(r.osoby)} · czeka na potwierdzenie`,
      eyebrow: 'Rezerwacja online · do decyzji',
      tytul: 'Nowa prośba o rezerwację',
      stopkaDlaGoscia: false,
      tresc: tabelaDanych(wierszeRezerwacji(r, true)) +
        `<div style="margin:26px 0 8px;">${przycisk(linki.potwierdz, 'Potwierdź')}${przycisk(linki.odrzucBrak, 'Odrzuć - brak miejsc', 'jasny')}</div>` +
        akapit(`<a href="${esc(linki.odrzuc)}" style="color:${K.forest};font-weight:bold;">Odrzuć z innym powodem →</a>`, 'font-size:15px;margin:6px 0 0;') +
        akapit(`Kliknięcie „Potwierdź” lub „Odrzuć - brak miejsc” od razu wysyła gościowi maila z decyzją. Odpowiedź na tę wiadomość trafi bezpośrednio do gościa. Wszystkie rezerwacje: <a href="${esc(linki.panel)}" style="color:${K.forest};">panel</a>.`, `font-size:14px;color:${K.brown};margin-top:14px;`)
    }),
    text: tekstowa([`Nowa prośba o rezerwację`, '', `Termin: ${kiedy(r)}`, `Osoby: ${r.osoby}`, `Gość: ${r.imie} ${r.nazwisko}`, `Telefon: ${r.telefon}`, `E-mail: ${r.email}`, r.uwagi ? `Uwagi: ${r.uwagi}` : null, '', `Potwierdź: ${linki.potwierdz}`, `Odrzuć (brak miejsc): ${linki.odrzucBrak}`, `Odrzuć z innym powodem: ${linki.odrzuc}`])
  };
}

export function mailRezerwacjaPrzyjeta(r) {
  return {
    temat: `Otrzymaliśmy Twoją prośbę o rezerwację - ${krotkaData(r.data)}, ${r.godzina}`,
    html: szablon({
      zajawka: 'Sprawdzamy dostępność stolika. Potwierdzenie wyślemy mailem.',
      eyebrow: 'Rezerwacja stolika',
      tytul: `Dziękujemy, ${r.imie}!`,
      tresc: akapit('Otrzymaliśmy Twoją prośbę o rezerwację. Sprawdzamy dostępność stolika - <strong>potwierdzenie wyślemy osobnym mailem</strong>.') +
        tabelaDanych(wierszeRezerwacji(r, false)) +
        separator() +
        akapit(`Coś się zmieniło? Odpowiedz na tę wiadomość albo zadzwoń: <a href="tel:${TELEFON.replace(/\s/g, '')}" style="color:${K.forest};font-weight:bold;">${TELEFON}</a>.`, 'font-size:15px;')
    }),
    text: tekstowa([`Dziękujemy, ${r.imie}!`, '', 'Otrzymaliśmy Twoją prośbę o rezerwację. Potwierdzenie wyślemy osobnym mailem.', '', `Termin: ${kiedy(r)}`, `Osoby: ${r.osoby}`, '', `Pytania: ${TELEFON}`])
  };
}

export function mailRezerwacjaPotwierdzona(r) {
  return {
    temat: `Rezerwacja potwierdzona - ${dataSlownie(r.data)}, ${r.godzina}`,
    html: szablon({
      zajawka: `Czekamy na Was ${kiedy(r)}.`,
      eyebrow: 'Rezerwacja potwierdzona',
      tytul: 'Stolik czeka na Was',
      tresc: akapit(`${esc(r.imie)}, z przyjemnością potwierdzamy rezerwację. Do zobaczenia w Wyszynku!`) +
        tabelaDanych([...wierszeRezerwacji(r, false), ['Gdzie', esc(ADRES)]]) +
        `<div style="margin:24px 0 6px;">${przycisk(MAPA, 'Jak dojechać')}</div>` +
        separator() +
        akapit(`Spóźnicie się albo zmienią się plany? Daj nam znać - odpowiedz na tego maila lub zadzwoń: <a href="tel:${TELEFON.replace(/\s/g, '')}" style="color:${K.forest};font-weight:bold;">${TELEFON}</a>.`, 'font-size:15px;')
    }),
    text: tekstowa([`Rezerwacja potwierdzona`, '', `${r.imie}, czekamy na Was:`, `${kiedy(r)}, ${osoby(r.osoby)}`, ADRES, '', `Zmiana planów: ${TELEFON}`])
  };
}

export const POWODY_ODRZUCENIA = {
  'brak-miejsc': 'Niestety w tym terminie nie mamy już wolnych stolików.',
  'zamkniete': 'Niestety w tym terminie lokal jest nieczynny lub zarezerwowany na wydarzenie zamknięte.',
  'inny': ''
};

export function mailRezerwacjaOdrzucona(r) {
  const powod = r.powodTekst || POWODY_ODRZUCENIA[r.powod] || POWODY_ODRZUCENIA['brak-miejsc'];
  return {
    temat: `Rezerwacja na ${krotkaData(r.data)}, ${r.godzina} - brak możliwości`,
    html: szablon({
      zajawka: 'Niestety nie możemy przyjąć rezerwacji w wybranym terminie.',
      eyebrow: 'Rezerwacja stolika',
      tytul: 'Przykro nam',
      tresc: akapit(`${esc(r.imie)}, dziękujemy za chęć odwiedzin. ${esc(powod)}`) +
        tabelaDanych(wierszeRezerwacji(r, false).slice(0, 2)) +
        akapit('Chętnie ugościmy Was w innym terminie - wybierz go na stronie albo zadzwoń, a coś znajdziemy.', 'margin-top:20px;') +
        `<div style="margin:8px 0 6px;">${przycisk(ustawienia().adresStrony + '/rezerwacja/', 'Wybierz inny termin')}</div>`
    }),
    text: tekstowa([`Przykro nam, ${r.imie}.`, powod, '', `Termin: ${kiedy(r)}`, '', `Inny termin: ${ustawienia().adresStrony}/rezerwacja/ lub ${TELEFON}`])
  };
}

// ---------------------------------------------------------------------------
// CATERING
// ---------------------------------------------------------------------------
function tabelaZamowienia(z) {
  const wiersze = z.pozycje.map((p) => `<tr>
<td style="padding:10px 10px 10px 0;border-bottom:1px solid ${K.ivoryAlt};font-family:${SZERYF};font-size:16px;color:${K.tekst};">${esc(p.nazwa)}<br><span style="font-size:14px;color:${K.brown};">${esc(p.ilosc)}</span></td>
<td align="right" style="padding:10px 0;border-bottom:1px solid ${K.ivoryAlt};font-family:${SZERYF};font-size:16px;color:${K.tekst};white-space:nowrap;vertical-align:top;">${p.waga ? 'ok. ' : ''}${zl(p.wartosc)}</td>
</tr>`).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${K.goldLight};margin:8px 0 0;">${wiersze}
<tr><td style="padding:14px 0 4px;font-family:${NAGLOWKOWY};font-size:20px;font-weight:bold;color:${K.forest};">Razem</td>
<td align="right" style="padding:14px 0 4px;font-family:${NAGLOWKOWY};font-size:20px;font-weight:bold;color:${K.forest};white-space:nowrap;">${z.saWagowe ? 'ok. ' : ''}${zl(z.suma)}</td></tr>
</table>
${z.saWagowe ? akapit('Ryby i ciasta rozliczamy wg rzeczywistej wagi przy odbiorze.', `font-size:14px;font-style:italic;color:${K.brown};margin-top:6px;`) : ''}
${akapit(`Informację o alergenach w zamówionych potrawach przekażemy na prośbę (telefon lub odpowiedź na tego maila), a wykaz alergenów otrzymasz przy odbiorze.`, `font-size:14px;color:${K.brown};margin-top:6px;`)}`;
}

export function mailNoweZamowienieCatering(z) {
  return {
    temat: `Catering nr ${z.numer}: ${z.imie} ${z.nazwisko} - ${z.saWagowe ? 'ok. ' : ''}${zl(z.suma)}`,
    html: szablon({
      zajawka: `${z.pozycje.length} poz. · ${zl(z.suma)} · ${z.telefon}`,
      eyebrow: 'Catering świąteczny · nowe zamówienie',
      tytul: `Zamówienie nr ${z.numer}`,
      stopkaDlaGoscia: false,
      tresc: tabelaDanych([
        ['Zamawia', esc(`${z.imie} ${z.nazwisko}`)],
        ['Telefon', `<a href="tel:${esc(z.telefon.replace(/[^\d+]/g, ''))}" style="color:${K.forest};">${esc(z.telefon)}</a>`],
        ['E-mail', `<a href="mailto:${esc(z.email)}" style="color:${K.forest};">${esc(z.email)}</a>`],
        ['Odbiór', esc(z.odbior)],
        z.uwagi && ['Uwagi', nl2br(z.uwagi)]
      ]) + separator() + tabelaZamowienia(z) +
        akapit('Klient dostał automatyczne potwierdzenie przyjęcia zamówienia. Odpowiedź na tę wiadomość trafi bezpośrednio do niego.', `font-size:14px;color:${K.brown};margin-top:18px;`)
    }),
    text: tekstowa([`Zamówienie cateringu nr ${z.numer}`, `${z.imie} ${z.nazwisko}, tel. ${z.telefon}, ${z.email}`, z.uwagi ? `Uwagi: ${z.uwagi}` : null, '', ...z.pozycje.map((p) => `- ${p.nazwa}: ${p.ilosc} = ${zl(p.wartosc)}`), '', `Razem: ${z.saWagowe ? 'ok. ' : ''}${zl(z.suma)}`])
  };
}

export function mailZamowienieAnulowane(z) {
  return {
    temat: `Zamówienie świąteczne nr ${z.numer} zostało anulowane`,
    html: szablon({
      zajawka: `Zamówienie nr ${z.numer} anulowane.`,
      eyebrow: 'Catering świąteczny 2026',
      tytul: 'Zamówienie anulowane',
      tresc: akapit(`${esc(z.imie)}, Twoje zamówienie nr <strong>${esc(z.numer)}</strong> zostało anulowane.`) +
        tabelaDanych([['Powód', esc(z.powodAnulowania)], ['Numer zamówienia', esc(z.numer)]]) +
        akapit(`Jeśli to pomyłka albo chcesz złożyć nowe zamówienie, odpowiedz na tę wiadomość lub zadzwoń: <a href="tel:${TELEFON.replace(/\s/g, '')}" style="color:${K.forest};font-weight:bold;">${TELEFON}</a>.`, 'margin-top:20px;font-size:15px;')
    }),
    text: tekstowa([`Zamówienie nr ${z.numer} zostało anulowane.`, `Powód: ${z.powodAnulowania}`, '', `Pytania: ${TELEFON}`])
  };
}

export function mailZamowienieCateringPrzyjete(z) {
  return {
    temat: `Twoje zamówienie świąteczne nr ${z.numer} - Karkonoski Wyszynk`,
    html: szablon({
      zajawka: `Odbiór: ${z.odbior}. Razem ${z.saWagowe ? 'ok. ' : ''}${zl(z.suma)}.`,
      eyebrow: 'Catering świąteczny 2026',
      tytul: `Dziękujemy, ${z.imie}!`,
      tresc: akapit('Otrzymaliśmy Twoje zamówienie. <strong>Prosimy poczekać na potwierdzenie od naszej obsługi</strong> - odezwiemy się telefonicznie lub mailowo. Płatność przy odbiorze.') +
        tabelaDanych([['Numer zamówienia', `<strong>${esc(z.numer)}</strong>`], ['Odbiór', `<strong>${esc(z.odbior)}</strong>`], ['Gdzie', esc(ADRES)]]) +
        separator() + tabelaZamowienia(z) + separator() +
        akapit(`Chcesz coś zmienić? Odpowiedz na tę wiadomość lub zadzwoń: <a href="tel:${TELEFON.replace(/\s/g, '')}" style="color:${K.forest};font-weight:bold;">${TELEFON}</a>. Zmiany i rezygnację przyjmujemy do 20 grudnia. Potrawy przygotowujemy na konkretny dzień, dlatego od zamówienia nie przysługuje prawo odstąpienia (art. 38 ust. 1 pkt 4 ustawy o prawach konsumenta).`, 'font-size:15px;')
    }),
    text: tekstowa([`Dziękujemy, ${z.imie}!`, `Otrzymaliśmy Twoje zamówienie nr ${z.numer}. Prosimy poczekać na potwierdzenie od naszej obsługi - odezwiemy się telefonicznie lub mailowo. Płatność przy odbiorze.`, `Odbiór: ${z.odbior}, ${ADRES}`, '', ...z.pozycje.map((p) => `- ${p.nazwa}: ${p.ilosc} = ${zl(p.wartosc)}`), '', `Razem: ${z.saWagowe ? 'ok. ' : ''}${zl(z.suma)}`, '', `Zmiany: ${TELEFON}`])
  };
}

// ---------------------------------------------------------------------------
// Imprezy okolicznościowe (konfigurator /imprezy/)
// ---------------------------------------------------------------------------
function wierszeImprezy(z, zKontaktem) {
  return [
    ['Termin', `<strong>${esc(dataSlownie(z.data))}${z.godzina ? ', od godz. ' + esc(z.godzina) : ''}</strong>`],
    ['Rodzaj', esc(opisRodzaju(z))],
    ['Liczba gości', esc(osoby(z.goscie))],
    ['Sala na wyłączność', z.wylacznosc ? 'tak' : 'nie'],
    ['Jedzenie', esc(FORMATY[z.format] || z.format)],
    ['Dodatki', z.dodatki.length ? esc(z.dodatki.map((d) => DODATKI[d] || d).join(', ')) : 'bez dodatków'],
    ['Kontakt', esc(`${z.imie} ${z.nazwisko}`) + (z.nazwaFirmy ? `<br>${esc(z.nazwaFirmy)}` : '')],
    zKontaktem && ['Telefon', `<a href="tel:${esc(z.telefon.replace(/[^\d+]/g, ''))}" style="color:${K.forest};">${esc(z.telefon)}</a>`],
    zKontaktem && ['E-mail', `<a href="mailto:${esc(z.email)}" style="color:${K.forest};">${esc(z.email)}</a>`],
    z.uwagi && ['Uwagi', nl2br(z.uwagi)]
  ];
}
const tekstImprezy = (z) => [
  `Termin: ${dataSlownie(z.data)}${z.godzina ? ', od godz. ' + z.godzina : ''}`, `Rodzaj: ${opisRodzaju(z)}`, `Liczba gości: ${z.goscie}`,
  `Sala na wyłączność: ${z.wylacznosc ? 'tak' : 'nie'}`, `Jedzenie: ${FORMATY[z.format] || z.format}`,
  `Dodatki: ${z.dodatki.length ? z.dodatki.map((d) => DODATKI[d] || d).join(', ') : 'bez dodatków'}`,
  `Kontakt: ${z.imie} ${z.nazwisko}${z.nazwaFirmy ? ' (' + z.nazwaFirmy + ')' : ''}`
];

export function mailNowaImpreza(z) {
  const { adresStrony } = ustawienia();
  return {
    temat: `Zapytanie o imprezę: ${opisRodzaju(z)}, ${krotkaData(z.data)}, ${osoby(z.goscie)} - ${z.imie} ${z.nazwisko}`,
    html: szablon({
      zajawka: `${opisRodzaju(z)} · ${dataSlownie(z.data)} · ${osoby(z.goscie)}`,
      eyebrow: 'Konfigurator imprez · nowe zapytanie',
      tytul: 'Nowe zapytanie o imprezę',
      stopkaDlaGoscia: false,
      tresc: tabelaDanych(wierszeImprezy(z, true)) +
        akapit(`Gość czeka na kontakt z propozycją. Odpowiedź na tę wiadomość trafi bezpośrednio do gościa. Wszystkie zapytania: <a href="${esc(adresStrony)}/panel/" style="color:${K.forest};">panel → Imprezy</a>.`, `font-size:14px;color:${K.brown};margin-top:14px;`)
    }),
    text: tekstowa(['Nowe zapytanie o imprezę', '', ...tekstImprezy(z), `Telefon: ${z.telefon}`, `E-mail: ${z.email}`, z.uwagi ? `Uwagi: ${z.uwagi}` : null])
  };
}

export function mailImprezaPrzyjeta(z) {
  return {
    temat: `Dziękujemy za zapytanie o imprezę - ${dataSlownie(z.data)}`,
    html: szablon({
      zajawka: 'Przygotujemy propozycję i odezwiemy się wkrótce.',
      eyebrow: 'Imprezy okolicznościowe',
      tytul: `Dziękujemy, ${z.imie}!`,
      tresc: akapit('Otrzymaliśmy zapytanie o imprezę w Karkonoskim Wyszynku. Przygotujemy propozycję i <strong>odezwiemy się telefonicznie lub mailowo</strong>. Termin rezerwujemy dopiero po wspólnym ustaleniu szczegółów.') +
        tabelaDanych(wierszeImprezy(z, false)) +
        separator() +
        akapit(`Coś się zmieniło? Odpowiedz na tę wiadomość albo zadzwoń: <a href="tel:${TELEFON.replace(/\s/g, '')}" style="color:${K.forest};font-weight:bold;">${TELEFON}</a>.`, 'font-size:15px;')
    }),
    text: tekstowa([`Dziękujemy, ${z.imie}!`, '', 'Otrzymaliśmy zapytanie o imprezę. Przygotujemy propozycję i odezwiemy się telefonicznie lub mailowo. Termin rezerwujemy dopiero po wspólnym ustaleniu szczegółów.', '', ...tekstImprezy(z), '', `Pytania: ${TELEFON}`])
  };
}

// ---------------------------------------------------------------------------
// Prośba o opinię (dzień po wizycie, tylko za zgodą z formularza rezerwacji).
// Oba linki dostaje każdy gość - nie filtrujemy zadowolonych (zasady Google).
// ---------------------------------------------------------------------------
export const LINK_OPINII_GOOGLE = 'https://search.google.com/local/writereview?placeid=ChIJPc7v4v7bDkcRiHsWJPbH9H0';

export function mailProsbaOOpinie(r, linkKontakt) {
  return {
    temat: 'Jak było w Karkonoskim Wyszynku?',
    html: szablon({
      zajawka: 'Dziękujemy za wizytę - będzie nam miło, jeśli podzielisz się wrażeniami.',
      eyebrow: 'Dziękujemy za wizytę',
      tytul: `${r.imie}, jak było?`,
      tresc: akapit(`Dziękujemy, że byliście u nas w ${esc(dataSlownie(r.data))}. Każda opinia pomaga nam gotować lepiej, a innym gościom - znaleźć Wyszynk. Zajmie to minutę.`) +
        `<div style="margin:22px 0 10px;">${przycisk(LINK_OPINII_GOOGLE, 'Zostaw opinię w Google')}</div>` +
        separator() +
        akapit(`Coś poszło nie tak albo chcesz nam coś przekazać bezpośrednio? <a href="${esc(linkKontakt)}" style="color:${K.forest};font-weight:bold;">Napisz do nas →</a> Wiadomość trafi prosto do kierownika restauracji.`, 'font-size:15px;') +
        akapit('To jedyna taka wiadomość - wysyłamy ją, bo przy rezerwacji zaznaczona była zgoda na prośbę o opinię.', `font-size:13px;color:${K.brown};`)
    }),
    text: tekstowa([`${r.imie}, jak było?`, '', `Dziękujemy, że byliście u nas w ${dataSlownie(r.data)}. Każda opinia pomaga nam gotować lepiej, a innym gościom - znaleźć Wyszynk.`, '', `Zostaw opinię w Google: ${LINK_OPINII_GOOGLE}`, '', `Coś poszło nie tak? Napisz do nas: ${linkKontakt}`, '', 'To jedyna taka wiadomość - wysyłamy ją, bo przy rezerwacji zaznaczona była zgoda na prośbę o opinię.'])
  };
}

export function mailWiadomoscPoWizycie(r, tresc) {
  return {
    temat: `Wiadomość od gościa po wizycie - ${r.imie} ${r.nazwisko}, ${krotkaData(r.data)}`,
    html: szablon({
      zajawka: tresc.slice(0, 90),
      eyebrow: 'Wiadomość po wizycie',
      tytul: 'Gość napisał do restauracji',
      stopkaDlaGoscia: false,
      tresc: tabelaDanych([
        ['Wiadomość', nl2br(tresc)],
        ...wierszeRezerwacji(r, true)
      ]) + akapit('Odpowiedź na tę wiadomość trafi bezpośrednio do gościa.', `font-size:14px;color:${K.brown};margin-top:14px;`)
    }),
    text: tekstowa(['Wiadomość od gościa po wizycie', '', tresc, '', `Wizyta: ${kiedy(r)}, ${osoby(r.osoby)}`, `Gość: ${r.imie} ${r.nazwisko}`, `Telefon: ${r.telefon}`, `E-mail: ${r.email}`])
  };
}

// ---------------------------------------------------------------------------
// Raport poranny dla restauracji (codziennie, funkcja raport-poranny)
// ---------------------------------------------------------------------------
const OPIS_STANU = { mail: 'Wysyłka maili', godziny: 'Godziny z wizytówki Google' };

export function mailRaportPoranny(d) {
  const { adresStrony } = ustawienia();
  const lista = (wiersze) => wiersze.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 8px;">${wiersze.map((w) => `<tr><td style="padding:7px 0;border-bottom:1px solid ${K.ivoryAlt};font-family:${SZERYF};font-size:16px;color:${K.tekst};">${w}</td></tr>`).join('')}</table>`
    : akapit('<em>brak</em>', `font-size:15px;color:${K.brown};margin:0 0 8px;`);
  const naglowek = (t) => `<p style="margin:22px 0 4px;font-family:${SZERYF};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${K.goldDark};font-weight:bold;">${esc(t)}</p>`;
  const problemy = Object.entries(d.stan);
  const html = szablon({
    zajawka: `${d.dzis.length} rez. dziś (${osoby(d.osobDzis)}), do decyzji: ${d.doDecyzji.length}, nowe zapytania o imprezy: ${d.noweImprezy.length}`,
    eyebrow: 'Raport poranny',
    tytul: `Dzień dobry! ${dataSlownie(d.data)}`,
    stopkaDlaGoscia: false,
    tresc:
      (problemy.length ? `<div style="border-left:3px solid #9B2C1A;background:#FBEDEA;padding:12px 14px;margin:0 0 16px;font-family:${SZERYF};font-size:16px;color:#7A1F12;"><strong>Problem z systemem:</strong><br>${problemy.map(([k, v]) => `${esc(OPIS_STANU[k] || k)}: ${esc(v.blad)}`).join('<br>')}<br>Daj znać administratorowi strony.</div>` : '') +
      naglowek(`Rezerwacje na dziś (${d.dzis.length}, ${osoby(d.osobDzis)})`) +
      lista(d.dzis.map((r) => `<strong>${esc(r.godzina)}</strong> · ${esc(osoby(r.osoby))} · ${esc(r.imie)} ${esc(r.nazwisko)}${r.uwagi ? ` · <em>${esc(r.uwagi)}</em>` : ''}`)) +
      naglowek(`Czekają na decyzję (${d.doDecyzji.length})`) +
      lista(d.doDecyzji.map((r) => `${esc(dataSlownie(r.data))}, ${esc(r.godzina)} · ${esc(osoby(r.osoby))} · ${esc(r.imie)} ${esc(r.nazwisko)}${r.poTerminie ? ' · <strong style="color:#9B2C1A;">termin minął</strong>' : ''}`)) +
      naglowek(`Nowe zapytania o imprezy i catering (${d.noweImprezy.length})`) +
      lista(d.noweImprezy.map((z) => `${esc(dataSlownie(z.data))} · ${esc(opisRodzaju(z))} · ${esc(osoby(z.goscie))} · ${esc(z.imie)} ${esc(z.nazwisko)}`)) +
      (d.imprezyTydzien.length ? naglowek(`Potwierdzone imprezy i catering w tym tygodniu (${d.imprezyTydzien.length})`) + lista(d.imprezyTydzien.map((z) => `${esc(dataSlownie(z.data))}${z.godzina ? ', ' + esc(z.godzina) : ''} · ${esc(opisRodzaju(z))} · ${esc(osoby(z.goscie))}`)) : '') +
      (d.cateringAktywne ? naglowek('Catering świąteczny') + akapit(`Nowe zamówienia od wczoraj: <strong>${d.cateringNowe}</strong> · w realizacji: <strong>${d.cateringAktywne}</strong> (${esc(zl(d.cateringSuma))})`, 'font-size:16px;') : '') +
      `<div style="margin:24px 0 4px;">${przycisk(`${adresStrony}/panel/`, 'Otwórz panel')}</div>`
  });
  const text = tekstowa([
    `Raport poranny - ${dataSlownie(d.data)}`, '',
    ...(problemy.length ? ['PROBLEM Z SYSTEMEM:', ...problemy.map(([k, v]) => `${OPIS_STANU[k] || k}: ${v.blad}`), ''] : []),
    `Rezerwacje na dziś (${d.dzis.length}, ${osoby(d.osobDzis)}):`, ...d.dzis.map((r) => `- ${r.godzina}, ${osoby(r.osoby)}, ${r.imie} ${r.nazwisko}`), '',
    `Czekają na decyzję: ${d.doDecyzji.length}`, `Nowe zapytania o imprezy i catering: ${d.noweImprezy.length}`,
    d.cateringAktywne ? `Catering: nowe od wczoraj ${d.cateringNowe}, w realizacji ${d.cateringAktywne}` : null, '', `Panel: ${adresStrony}/panel/`
  ]);
  return {
    temat: `${problemy.length ? 'UWAGA, problem z systemem · ' : ''}Dziś: ${d.dzis.length} rez. (${osoby(d.osobDzis)})${d.doDecyzji.length ? `, ${d.doDecyzji.length} do decyzji` : ''}${d.noweImprezy.length ? `, ${d.noweImprezy.length} zapyt. o imprezy` : ''} - ${krotkaData(d.data)}`,
    html, text
  };
}

export function mailAktualizacjaCateringu(z, akcja) {
  const tytul = ({
    polacz: 'Wspólny odbiór zamówień', telefon: 'Przyjęliśmy zamówienie telefoniczne',
    edycja: 'Zamówienie zostało zaktualizowane', odbior: 'Ustalenia dotyczące odbioru'
  })[akcja] || 'Aktualne podsumowanie zamówienia';
  const wiersze = [
    [z.sklad ? 'Numery zamówień' : 'Numer zamówienia', z.numer],
    ['Odbiór', z.termin], ['Gdzie', ADRES],
    ['Wartość zamówienia', (z.szacunek ? 'ok. ' : '') + zl(z.wartosc)],
    ['Wpłaty z zadatkami', zl(z.wplacono)],
    [z.pozostalo < 0 ? 'Do zwrotu' : 'Do zapłaty przy odbiorze', (z.szacunek && z.platnosc !== 'oplacone' ? 'ok. ' : '') + zl(Math.abs(z.pozostalo))]
  ];
  const wstep = z.sklad ? 'Połączyliśmy wskazane zamówienia do jednego odbioru. Poniżej znajdziesz aktualną listę wszystkich potraw.' :
    'Poniżej znajdziesz aktualną listę potraw i rozliczenie zamówienia.';
  const kontakt = 'W razie pytań odpowiedz na tę wiadomość lub zadzwoń pod numer ' + TELEFON + '.';
  return {
    temat: tytul + ' · nr ' + z.numer + ' · Karkonoski Wyszynk',
    html: szablon({ zajawka: 'Odbiór: ' + z.termin, eyebrow: 'Catering świąteczny', tytul,
      tresc: akapit(wstep) + tabelaZamowienia(z) + separator() +
        tabelaDanych(wiersze.map(([k, v]) => [k, esc(v)])) + akapit(kontakt, 'margin-top:16px;') }),
    text: tekstowa([tytul, wstep, ...z.pozycje.map((p) => p.nazwa + ' · ' + p.ilosc + ' · ' + (p.waga ? 'ok. ' : '') + zl(p.wartosc)),
      ...wiersze.map(([k, v]) => k + ': ' + v), kontakt])
  };
}

export function mailWycena(z) {
  const wiersze = [
    ...opisWyceny(z),
    ['Kontakt', z.imie], ['Telefon', z.telefon], ['E-mail', z.email], ['Uwagi', z.uwagi]
  ].filter(([, v]) => v);
  const temat = 'Wycena cateringu · ' + USLUGI[z.rodzaj] + ' · ' + z.data;
  const panel = ustawienia().adresStrony + '/panel/';
  return {
    temat,
    html: szablon({ zajawka: temat, eyebrow: 'Catering całoroczny', tytul: 'Prośba o wycenę',
      stopkaDlaGoscia: false,
      tresc: tabelaDanych(wiersze.map(([k, v]) => [k, nl2br(v)])) +
        akapit('Skontaktuj się z klientem i ustal zakres realizacji. Zmień status w zakładce Imprezy i wyceny.', 'margin-top:16px;') +
        przycisk('tel:' + z.telefon.replace(/[^+\d]/g, ''), 'Zadzwoń') + przycisk(panel, 'Otwórz panel', 'jasny')
    }),
    text: tekstowa([temat, ...wiersze.map(([k,v]) => k + ': ' + v), 'Panel: ' + panel])
  };
}

export function mailSwieta(email) {
  const temat = 'Wesołych Świąt od Zespołu Karkonoskiego Wyszynku';
  const wstep = 'Drodzy Goście,';
  const dzieki = 'dziękujemy, że na Wigilię zamówili Państwo potrawy z Wyszynku.';
  const zyczenia = 'Życzymy Państwu i Państwa bliskim zdrowia i spokojnych Świąt.';
  const podpis = 'Zespół Karkonoskiego Wyszynku';
  const pytania = 'Co Państwu smakowało? Co możemy zrobić lepiej?';
  const opinia = 'Będziemy wdzięczni za krótką opinię o cateringu świątecznym w Google.';
  const pytanie = 'Czy chcą Państwo otrzymywać e-mailem informacje o cateringu i innych ofertach Wyszynku?';
  const tak = linkOferty(email, 'tak'), nie = linkOferty(email, 'nie');
  const wybor = 'Wybór potwierdzą Państwo na stronie. Zgodę można wycofać w każdej chwili.';
  const link = (url, opis) => `<a href="${esc(url)}" aria-label="${opis}" style="display:inline-block;padding:8px 0;color:${K.forest};font-weight:bold;text-decoration:underline">TU</a>`;
  return {
    temat,
    html: szablon({ stopkaDlaGoscia: false, zajawka: 'Dziękujemy za świąteczne zamówienie.',
      eyebrow: 'Boże Narodzenie 2026', tytul: 'Wesołych Świąt!',
      tresc: akapit(wstep + '<br>' + dzieki) + akapit(zyczenia) +
        akapit('<strong>' + podpis + '</strong>', 'font-style:italic;') +
        separator() + akapit(pytania + '<br>' + opinia) + przycisk(LINK_OPINII_GOOGLE, 'Opinia o cateringu w Google') +
        separator() +
        akapit(pytanie, 'font-size:16px;margin-bottom:8px;') +
        akapit(`Jeśli tak, prosimy kliknąć ${link(tak, 'Tak, chcę otrzymywać oferty')}.<br>Jeśli nie, prosimy kliknąć ${link(nie, 'Nie chcę otrzymywać ofert')}.`) +
        akapit(wybor, 'font-size:14px;margin-bottom:0;')
    }),
    text: tekstowa(['Wesołych Świąt!', '', wstep, dzieki, '', zyczenia, '', podpis, '', pytania, opinia,
      LINK_OPINII_GOOGLE, '', pytanie, 'Tak: ' + tak, 'Nie: ' + nie, wybor])
  };
}

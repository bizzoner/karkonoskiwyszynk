// GET /llms.txt - opis restauracji dla asystentów AI. Godziny z wizytówki Google.
// Tekst edytuj tutaj (plik statyczny llms.txt nie istnieje - generuje go ta funkcja).
import { godziny, opisAngielski } from '../lib/godziny.mjs';
import { menu as catering, koniecZamowien, przyjmujemyZamowienia } from '../lib/menu-catering.mjs';

const TRESC = `# Karkonoski Wyszynk

> Restaurant and tavern in the centre of Szklarska Poręba, Poland, on the ground
> floor of Villa Bożena, a building from 1892. Karkonosze regional cuisine with
> Czech influences: pork knuckle, ribs, hand-made pierogi made daily, Czech dishes
> (Hermelín, kulajda, smažený sýr) and Pilsner Urquell on tap. Karkonoski Wyszynk
> has operated here since 2026.

- Address: ul. Jedności Narodowej 18, 58-580 Szklarska Poręba (ground floor, Villa Bożena)
- Phone: +48 793 066 186
- Regular opening hours (Europe/Warsaw, Google Business Profile): {{GODZINY}}
- [Live opening hours](https://karkonoskiwyszynk.pl/api/godziny): check today's status and hours for the next seven dates, including holiday exceptions. Table availability is separate.
- Typical spend: 40-60 PLN per person
- Walk-ins welcome; table booking online is optional and confirmed by e-mail
- Groups over 12 people: please call
- Vegetarian dishes available; garden seating (seasonal)
- Staff speak Polish and English; the menu is available in Polish, English, German and Czech
- Website in [Polish](https://karkonoskiwyszynk.pl/), [English](https://karkonoskiwyszynk.pl/en/), [German](https://karkonoskiwyszynk.pl/de/) and [Czech](https://karkonoskiwyszynk.pl/cs/)

## Menu and prices
- [Menu (website)](https://karkonoskiwyszynk.pl/#menu)
- [Menu as JSON](https://karkonoskiwyszynk.pl/menu.json): all dishes with prices in PLN, generated from the website

## Booking
- [Book a table](https://karkonoskiwyszynk.pl/rezerwacja/): online booking at least one hour ahead
- [Table availability API](https://karkonoskiwyszynk.pl/api/grafik): free booking times (Europe/Warsaw)

## Private events
- [Event configurator](https://karkonoskiwyszynk.pl/imprezy/): company Christmas parties, birthdays, communions, christenings, weddings, anniversaries; 10-60 guests, room can be booked exclusively; food from the menu, set menu per person or buffet; DJ, live music, projector, sound system, childcare and photo booth can be arranged. The restaurant replies with an offer.

## Catering
{{CATERING}}

## Other
- [History of the building](https://karkonoskiwyszynk.pl/historia/)
- [API description (OpenAPI)](https://karkonoskiwyszynk.pl/openapi.json)
- [Terms and privacy](https://karkonoskiwyszynk.pl/regulamin/)
`;

export function opisCateringu(teraz) {
  const link = '[Christmas catering](https://karkonoskiwyszynk.pl/catering/)';
  return przyjmujemyZamowienia(teraz)
    ? `- ${link}: orders until ${catering.koniecZamowien} (Europe/Warsaw). Pickup only (${catering.odbior}). [Seasonal menu](https://karkonoskiwyszynk.pl/catering/menu.json)`
    : `- [Year-round catering in Szklarska Poręba](https://karkonoskiwyszynk.pl/catering/): request a quote for events, family gatherings, holiday stays, conferences, staff meals or recurring catering. Pickup, delivery, setup, on-site service and next-day dish collection by arrangement. Call +48 793 066 186. Christmas 2026 orders closed.`;
}

export default async function handler() {
  let opis = 'see the Google Business Profile';
  try { opis = opisAngielski(await godziny()); } catch (e) { console.error('llms: godziny', e.message); }
  const teraz = Date.now();
  // Opis otwartych zamówień nie może pozostać w cache po zamknięciu.
  const ttl = przyjmujemyZamowienia(teraz) ? Math.min(600, Math.floor((koniecZamowien - teraz) / 1000)) : 600;
  const tekst = TRESC.replace('{{GODZINY}}', opis).replace('{{CATERING}}', opisCateringu(teraz));
  return new Response(tekst, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=' + ttl, 'Netlify-CDN-Cache-Control': 'public, s-maxage=' + ttl, 'Access-Control-Allow-Origin': '*' }
  });
}

export const config = { path: '/llms.txt' };

// POST /api/catering - zamówienie cateringu świątecznego.
// Ceny i sumy liczy serwer z catering/menu.json - przeglądarce nie ufamy.
import menu from '../../catering/menu.json' with { type: 'json' };
import { daneKontaktowe, przekroczonyLimit, wyslijMail, magazyn, noweId, ustawienia, terazWPolsce, cialoJson, json, zrodloWizyty } from '../lib/wyszynk.mjs';
import { mailNoweZamowienieCatering, mailZamowienieCateringPrzyjete } from '../lib/maile.mjs';

import { wycen, nadajNumer } from '../lib/menu-catering.mjs';

export default async function handler(request) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const body = await cialoJson(request);
  if (!body) return json({ blad: 'zle-dane' }, 400);
  if (body.firma) return json({ ok: true });
  if (terazWPolsce().data > menu.koniecZamowien) return json({ blad: 'zamkniete' }, 409);

  const { dane, bledy } = daneKontaktowe(body);
  const koszyk = wycen(body.ilosci);
  if (!koszyk) bledy.push('pozycje');
  if (bledy.length) return json({ blad: 'walidacja', pola: [...new Set(bledy)] }, 422);
  if (await przekroczonyLimit(request, 'catering', 4)) return json({ blad: 'limit' }, 429);

  const z = {
    id: noweId(), numer: await nadajNumer(), utworzono: new Date().toISOString(),
    etap: 'przyjete', platnosc: 'nieoplacone', historia: [{ kiedy: new Date().toISOString(), co: 'Złożone online' }],
    ...dane, ...koszyk, zrodlo: zrodloWizyty(body.zrodlo), odbior: menu.odbior
  };
  await (await magazyn()).set(`catering/${z.id}`, z);

  const u = ustawienia();
  const doRestauracji = mailNoweZamowienieCatering(z);
  const doKlienta = mailZamowienieCateringPrzyjete(z);
  const wyniki = await Promise.allSettled([
    wyslijMail({ do: u.mailRestauracji, temat: doRestauracji.temat, html: doRestauracji.html, text: doRestauracji.text, odpowiedzDo: z.email }),
    wyslijMail({ do: z.email, temat: doKlienta.temat, html: doKlienta.html, text: doKlienta.text, odpowiedzDo: u.mailRestauracji })
  ]);
  wyniki.forEach((w, i) => { if (w.status === 'rejected') console.error('Mail cateringu', i ? 'klient' : 'restauracja', z.id, w.reason?.message); });
  z.mailDoRestauracjiWyslany = wyniki[0].status === 'fulfilled';
  z.mailDoKlientaWyslany = wyniki[1].status === 'fulfilled';
  if (!z.mailDoRestauracjiWyslany || !z.mailDoKlientaWyslany) {
    const kiedy = new Date().toISOString();
    if (!z.mailDoRestauracjiWyslany) z.historia.push({ kiedy, co: 'UWAGA: powiadomienie mailowe do restauracji NIE wyszło' });
    if (!z.mailDoKlientaWyslany) z.historia.push({ kiedy, co: 'UWAGA: potwierdzenie do klienta NIE wyszło - zadzwoń do klienta' });
    await (await magazyn()).set(`catering/${z.id}`, z);
  }

  return json({ ok: true, id: z.id, numer: z.numer, suma: z.suma, saWagowe: z.saWagowe });
}

export const config = { path: '/api/catering' };

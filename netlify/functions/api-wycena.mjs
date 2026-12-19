import { cialoJson, json, magazyn, noweId, przekroczonyLimit, terazWPolsce, ustawienia, wyslijMail } from '../lib/wyszynk.mjs';
import { przyjmujemyZamowienia } from '../lib/menu-catering.mjs';
import { kluczWyceny, sprawdzWycene } from '../lib/wycena.mjs';
import { mailWycena } from '../lib/maile.mjs';

export default async function handler(request) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (przyjmujemyZamowienia()) return json({ blad: 'przed-startem' }, 409);
  const body = await cialoJson(request, 6000);
  if (!body) return json({ blad: 'zle-dane' }, 400);
  if (body.firma) return json({ ok: true });
  const { dane, bledy } = sprawdzWycene(body, terazWPolsce().data);
  if (bledy.length) return json({ blad: 'walidacja', pola: bledy }, 422);
  if (await przekroczonyLimit(request, 'wycena', 4)) return json({ blad: 'limit' }, 429);

  const m = await magazyn();
  const z = { ...dane, id: 'wc-' + noweId(), typ: 'wycena', status: 'nowe', utworzono: new Date().toISOString() };
  const klucz = kluczWyceny(z.id);
  await m.set(klucz, z);
  // Zapis w panelu jest wiążący nawet przy awarii poczty. Nie ponawiamy zgłoszenia.
  let wyslany = false;
  try {
    await wyslijMail({ do: ustawienia().mailRestauracji, ...mailWycena(z), odpowiedzDo: z.email || undefined });
    wyslany = true;
  } catch { console.error('Nie wysłano powiadomienia o wycenie', z.id); }
  try {
    const zapis = await m.wersja(klucz);
    if (zapis) await m.zapiszWersje(klucz, { ...zapis.data, mailDoRestauracjiWyslany: wyslany }, zapis.etag);
  } catch { console.error('Nie zapisano stanu powiadomienia o wycenie', z.id); }
  return json({ ok: true });
}

export const config = { path: '/api/wycena' };

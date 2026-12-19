// Jedna kampania. Zgody trafiają do wersji panelowej, nigdy do oryginału zamówienia.
import { magazyn, podpisz, terazWPolsce, ustawienia, wyslijMail } from '../lib/wyszynk.mjs';
import { mailSwieta } from '../lib/maile.mjs';

import { adresySwiateczne } from '../lib/swieta.mjs';

export async function wyslijPartie(m, wyslij, odstep = 650) {
  const teraz = terazWPolsce();
  if (teraz.data !== '2026-12-25' || teraz.minuty < 600 || teraz.minuty >= 660) return 0;
  const lista = async () => adresySwiateczne(await m.get('obsluga-cateringu/2026'));
  const adresy = await lista();
  let wyslane = 0, proby = 0;
  const poczatek = Date.now();
  const klucz = email => 'zyczenia-2026/' + podpisz('zyczenia-2026.' + email);
  // Sprawdzaj wpisy równolegle, a same wiadomości wysyłaj kolejno.
  const stany = new Map(await Promise.all([...adresy].map(async email => [email, await m.wersja(klucz(email))])));
  for (const email of adresy) {
    if (proby >= 6 || Date.now() - poczatek > 16000) break;
    const k = klucz(email);
    const poprzedni = stany.get(email);
    if (poprzedni && (poprzedni.data.stan === 'wyslano' || poprzedni.data.proby >= 3 || Date.now() - poprzedni.data.czas < 90000)) continue;
    if (proby && odstep) await new Promise(r => setTimeout(r, odstep));
    const wpis = { stan: 'w toku', czas: Date.now(), proby: (poprzedni?.data.proby || 0) + 1 };
    if (!await m.zapiszWersje(k, wpis, poprzedni?.etag)) continue;
    if (!(await lista()).has(email)) continue;
    proby++;
    try {
      await wyslij({ do: email, ...mailSwieta(email), odpowiedzDo: ustawienia().mailRestauracji, idempotencja: k });
      wpis.stan = 'wyslano';
      wyslane++;
    } catch {
      wpis.stan = 'blad';
      console.error('Nie wysłano życzeń, próba', wpis.proby);
    }
    await m.set(k, wpis);
  }
  return wyslane;
}

export default async function handler() {
  console.log('Życzenia 2026, wysłano', await wyslijPartie(await magazyn(), wyslijMail));
}

export const config = { schedule: '*/2 9 25 12 *' };

import { podpisz, terazWPolsce, poprawnyEmail, ustawienia } from './wyszynk.mjs';

export const kodOferty = email => podpisz('oferty-2026.' + email.trim().toLowerCase());
export function linkOferty(email, wybor) {
  const kod = kodOferty(email);
  const s = podpisz('oferta.' + wybor + '.' + kod);
  return ustawienia().adresStrony + '/catering/oferty/?wybor=' + wybor + '&kod=' + kod + '&s=' + s;
}

export function adresySwiateczne(sezon) {
  const adresy = new Set(), wycofane = new Set();
  for (const z of Object.values(sezon || {})) {
    const zgoda = z.zyczenia2026;
    if (!z.id.startsWith('2026') || zgoda?.wersja !== 'odbior-2026-v1') continue;
    const email = zgoda.email.trim().toLowerCase();
    if (zgoda.cofnieto) wycofane.add(email);
    if (zgoda.tak === true && z.etap === 'wydane' && poprawnyEmail(email) &&
        terazWPolsce(new Date(zgoda.kiedy)).data === '2026-12-24') adresy.add(email);
  }
  for (const email of wycofane) adresy.delete(email);
  return adresy;
}

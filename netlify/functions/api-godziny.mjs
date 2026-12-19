// GET /api/godziny - godziny otwarcia z wizytówki Google + stan "teraz".
import { godziny, stanTeraz, specyfikacjaSchema, tydzienOd, schematWyjatkow } from '../lib/godziny.mjs';
import { terazWPolsce } from '../lib/wyszynk.mjs';

export default async function handler() {
  try {
    const g = await godziny();
    const teraz = terazWPolsce();
    const { najblizsze, wyjatki } = tydzienOd(g, teraz.data);
    return Response.json(
      { tydzien: g.tydzien, najblizsze, wyjatki, teraz: stanTeraz(g, teraz),
        schema: specyfikacjaSchema(g), schemaWyjatki: schematWyjatkow(wyjatki), pobrano: g.pobrano },
      { headers: { 'Cache-Control': 'public, max-age=300', 'Netlify-CDN-Cache-Control': 'public, s-maxage=300', 'Access-Control-Allow-Origin': '*' } }
    );
  } catch (e) {
    console.error('api-godziny', e.message);
    return Response.json({ blad: 'niedostepne' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}

export const config = { path: '/api/godziny' };

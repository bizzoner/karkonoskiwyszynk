import { readFile } from 'node:fs/promises';
import { koniecZamowien, przyjmujemyZamowienia } from '../lib/menu-catering.mjs';
import { OFERTA, SERWIS, REALIZACJE, ZWROT, DNI } from '../lib/wycena.mjs';
import { terazWPolsce } from '../lib/wyszynk.mjs';

const kategorie = Object.entries(OFERTA).filter(([id]) => id !== 'inne').map(([id, o], i) =>
  `<button type="button" data-rodzaj="${id}"><span class="metka" aria-hidden="true">0${i + 1}</span><b>${o.nazwa}</b><span>${o.opis}</span></button>`
).join('\n');
const ustawienia = JSON.stringify({ oferta: OFERTA, serwis: SERWIS, realizacje: REALIZACJE, zwrot: ZWROT, dni: DNI });
const koniecOdbiorow = Date.parse('2026-12-25T00:00:00+01:00');
const pliki = new Map();
async function szablon(plik) {
  if (process.env.WYSZYNK_DEV_DIR) return readFile(plik, 'utf8');
  if (!pliki.has(plik)) pliki.set(plik, await readFile(plik, 'utf8'));
  return pliki.get(plik);
}

// Serwer wybiera cały dokument, również dla robotów i przeglądarek bez JS.
export default async function handler(request) {
  const url = new URL(request.url);
  if (url.pathname !== '/catering/') {
    url.pathname = '/catering/';
    return Response.redirect(url, 301);
  }
  const teraz = Date.now();
  const swieta = przyjmujemyZamowienia(teraz);
  const odbior = teraz < koniecOdbiorow;
  let html = await szablon(swieta ? 'catering/index.html' : 'netlify/templates/catering.html');
  if (!swieta) {
    if (!odbior) html = html.replace(/<!-- ODBIOR -->[\s\S]*?<!-- KONIEC ODBIORU -->/, '');
    html = html.replace('{{KATEGORIE}}', kategorie).replace('{{USTAWIENIA}}', ustawienia).replace('{{DZIS}}', terazWPolsce(new Date(teraz)).data);
  }
  const zmiana = swieta ? koniecZamowien : koniecOdbiorow;
  const ttl = odbior ? Math.min(300, Math.floor((zmiana - teraz) / 1000)) : 300;
  return new Response(request.method === 'HEAD' ? null : html, { headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache',
    'Netlify-CDN-Cache-Control': 'public, s-maxage=' + ttl + ', must-revalidate',
    'X-Catering': swieta ? 'swiateczny' : 'caloroczny',
    'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN'
  } });
}

export const config = { path: ['/catering', '/catering/', '/catering/index.html'], method: ['GET', 'HEAD'] };

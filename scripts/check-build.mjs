import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../dist/', import.meta.url);
const read = async path => readFile(new URL(path, root), 'utf8');
const en = await read('en/recipe-cost-calculator/index.html');
const es = await read('es/calculadora-costos-recetas/index.html');
const sitemap = await read('sitemap.xml');
const robots = await read('robots.txt');

for (const [page, lang, path] of [
  [en, 'en', '/en/recipe-cost-calculator/'],
  [es, 'es', '/es/calculadora-costos-recetas/'],
]) {
  assert.match(page, new RegExp(`<html lang="${lang}"`));
  assert.match(page, new RegExp(`rel="canonical" href="https://example.com${path}"`));
  assert.match(page, /hreflang="en"/);
  assert.match(page, /hreflang="es"/);
  assert.match(page, /property="og:image"/);
  assert.match(page, /application\/ld\+json/);
  assert.match(page, /denisecebrian\.gumroad\.com/);
  assert.match(page, /astro-island/);
  assert.match(sitemap, new RegExp(`https://example.com${path}`));
}
assert.match(en, /How do I calculate food cost per portion/);
assert.match(es, /¿Cómo calculo el costo por porción/);
assert.match(es, /denisecebrian\.gumroad\.com\/l\/calculadora-costos-recetas/);
assert.match(robots, /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
console.log('PASS bilingual static HTML, SEO metadata, links, and sitemap');

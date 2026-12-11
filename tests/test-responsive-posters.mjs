import {readFileSync} from 'node:fs';import {test} from 'node:test';import assert from 'node:assert/strict';
const code=readFileSync(new URL('../public/assets/responsive-artwork.js',import.meta.url),'utf8');
const {posterSrcSet,posterSizes}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('TMDB poster generates only valid CDN variants',()=>{const set=posterSrcSet('https://image.tmdb.org/t/p/w500/example.jpg');assert.match(set,/w185\/example.jpg 185w/);assert.match(set,/w780\/example.jpg 780w/);assert.match(posterSizes,/44vw/)});
test('custom sources are never rewritten',()=>{for(const url of ['https://example.org/image.jpg','/artwork/abc/500.webp','https://image.tmdb.org.evil.test/t/p/w500/x.jpg',undefined])assert.equal(posterSrcSet(url),undefined)});

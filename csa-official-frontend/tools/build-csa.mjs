// Standalone build for the public /csa/ mount. Vite resolves all modules
// from the checkout. No release archive or import map is needed.
import { build } from 'vite'
import { verifySurfaces } from './verify-surfaces.mjs'
import { fileURLToPath, URL } from 'node:url'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import process from 'node:process'
import assert from 'node:assert/strict'
import console from 'node:console'

const root=fileURLToPath(new URL('../',import.meta.url))
const output=join(root,'dist')
process.env.VITE_API_URL='/csa'
await build({ root,base:'/csa/',logLevel:'warn' })

const files=readdirSync(output,{recursive:true,encoding:'utf8'})
  .filter(name=>statSync(join(output,name)).isFile()).map(name=>name.replaceAll('\\','/'))
const text=name=>readFileSync(join(output,name),'utf8')
const untracked=files.filter(name=>/\.(webp|jpe?g|bmp|gif|png|avif|ico)$/i.test(name) && !name.startsWith('assets/plates/'))
assert.deepEqual(untracked,[],'Keep site art in the versioned plate manifest')
assert(!files.some(name=>name.startsWith('material/')),'Legacy colour mesh unexpectedly bundled')
const html=text('index.html')
assert(!html.includes('type="importmap"'))
assert(html.includes('/csa/assets/'))
for (const [,url] of html.matchAll(/(?:href|src)="\/csa\/([^"?#]+)"/g)) assert(files.includes(url),url)
for (const name of files.filter(file=>file.endsWith('.css'))) {
  assert(!/url\(\s*['"]?(?:[^)]*\.(?:webp|jpe?g|png|avif)|data:image\/(?:png|jpeg|webp))/i.test(text(name)),name)
}
const music=join(root,'src/views/desk/music')
const desk=JSON.parse(readFileSync(join(music,'tracks.json'),'utf8'))
const songs=JSON.parse(readFileSync(join(music,'scenes.json'),'utf8'))
for(const track of Object.values(desk))assert(files.includes('brand/desk-music/'+track.file),track.file)
for(const {file} of [...Object.values(songs.front),...Object.values(songs.portraits)]) assert(files.includes(file),file)
verifySurfaces(output)
const sources=files.filter(file=>file.endsWith('.mp3'))
assert.equal(sources.length,34)
console.log('CSA release',files.length,'files, 34 music tracks, native art and interactive layers')
console.log('index.html sha256',createHash('sha256').update(html).digest('hex'))

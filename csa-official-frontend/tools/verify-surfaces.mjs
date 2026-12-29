// Verification is local. Retain the checksums of the original artwork to
// detect palette changes or accidental re-encoding even at the same size.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { join, basename } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import console from 'node:console'

const root=fileURLToPath(new URL('../', import.meta.url))
export function verifySurfaces(output=join(root,'public')) {
  const json=path=>JSON.parse(readFileSync(join(root,path),'utf8'))
  const manifest=json('src/art/surface-index.json')
  const sources=json('tools/surface-sources.json')
  const directory=join(output,'assets','plates')
  assert.deepEqual(Object.keys(manifest).sort(),Object.keys(sources).sort())
  assert.deepEqual(readdirSync(directory).sort(),Object.values(manifest).map(row=>row[0]).sort())
  let total=0
  for(const [name,[file,w,h]] of Object.entries(manifest)){
    const ref=sources[name]
    assert.equal(file,basename(ref.input,'.webp')+'-'+ref.source.slice(0,12)+'.webp')
    const bytes=readFileSync(join(directory,file))
    assert.equal(bytes.subarray(8,12).toString(),'WEBP')
    assert.equal(bytes.length,ref.bytes)
    assert.equal(createHash('sha256').update(bytes).digest('hex'),ref.source,name)
    assert.ok(w>0 && h>0 && w*h<6000000,name)
    total+=bytes.length
  }
  assert.ok(total<9*1024*1024,'Check the aggregate artwork budget')
  console.log('Original WebP layers verified:', Object.keys(manifest).length, total, 'bytes')
}

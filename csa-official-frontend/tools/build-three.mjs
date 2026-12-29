// Regenerate the lazy static site's vendor module after updating Three.js.
// The runtime is versioned so a checkout of orbit-home needs no build server.
import { build } from 'vite'
import { fileURLToPath,URL } from 'node:url'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import console from 'node:console'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../',import.meta.url))
const dest=resolve(root,'../orbit-home/vendor')
const pkg=JSON.parse(readFileSync(resolve(root,'node_modules/three/package.json'),'utf8'))
const tag='three-r'+pkg.version.split('.')[1]+'.js'
const license=readFileSync(resolve(root,'node_modules/three/LICENSE'),'utf8').replaceAll('\r\n','\n')
const built=await build({
  // Keep generated section names stable when a release snapshot reuses
  // the pinned dependencies through a junction or symbolic link.
  root, configFile:false, publicDir:false, logLevel:'warn',
  resolve:{preserveSymlinks:true},
  build:{
    write:false, sourcemap:false, minify:true, target:'es2020',
    lib:{entry:resolve(root,'tools/three-entry.js'),formats:['es'],fileName:()=>tag},
    rolldownOptions:{output:{codeSplitting:false}},
  }
})
const output=(Array.isArray(built)?built[0]:built).output
assert.equal(output.length,1)
const data='/*! Three.js '+pkg.version+' | https://threejs.org\n'+license+'*/\n'+output[0].code
assert(gzipSync(data).length<220*1024, 'Review the lazy WebGL engine transfer budget')
mkdirSync(dest,{recursive:true})
writeFileSync(resolve(dest,tag),data)
console.log(tag, data.length, gzipSync(data).length, 'gzip bytes', createHash('sha256').update(data).digest('hex'))

// Build the independent root site without changing a live tree. Rewriting
// the ESM imports from leaf to entry makes each previous graph immutable.
import assert from 'node:assert/strict'
import console from 'node:console'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, lstatSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import process from 'node:process'
import { Buffer } from 'node:buffer'
import { fileURLToPath, URL } from 'node:url'

const source=fileURLToPath(new URL('../../orbit-home/',import.meta.url))
assert.ok(process.argv[2],'Pass a new output directory to build:orbit')
const out=resolve(process.argv[2])
assert.ok(!existsSync(out),'Use a fresh output directory')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const deployed=new Map()
const names=new Map()
const visiting=new Set()

function load(file){
  assert.match(file,/^(?:[a-z0-9._-]+\/)*[a-z0-9._-]+$/)
  assert.ok(file.split('/').every(s=>s!=='.'&&s!=='..'))
  const path=join(source,file)
  assert.ok(lstatSync(path).isFile(),file)
  return readFileSync(path)
}
function publish(file) {
  if(names.has(file))return names.get(file)
  assert.ok(!visiting.has(file),'Circular import in the station graph')
  visiting.add(file)
  let data=load(file)
  const {name,ext}=posix.parse(file)
  if(file.startsWith('assets/art/')){
    assert.ok(name.endsWith('-'+sha(data).slice(0,12)),file)
  }else if(ext==='.js'&&!file.startsWith('vendor/')){
    const code=data.toString().replace(/(\bfrom\s*|\bimport\s*\(\s*)(['"])([./][a-z0-9._/-]+\.js)\2/g,
      (_,prefix,quote,path)=>{
        const child=path.startsWith('/')?path.slice(1):posix.join(posix.dirname(file),path)
        return prefix+quote+'/'+publish(child)+quote
      })
    data=Buffer.from(code)
  }
  const stem=name.replace(/-[0-9a-f]{12}$/,'')
  const url='assets/orbit-station/'+stem+'-'+sha(data).slice(0,12)+ext
  assert.ok(!deployed.has(url),url)
  deployed.set(url,data)
  names.set(file,url)
  visiting.delete(file)
  return url
}
function keep(file){
  if(!deployed.has(file))deployed.set(file,load(file))
  return file
}
const html=load('index.html').toString().replace(/(src|href)="\/([a-z0-9./_-]+\.(?:js|css|webp|png))"/g,
  (_,attr,path)=>attr+'="/'+(path.startsWith('assets/sky-radio/')?keep(path):publish(path))+'"')
for(const [,url] of html.matchAll(/"src":"\/(assets\/[a-z0-9./_-]+\.mp3)"/g))keep(url)
keep('assets/profile.css')
for(const dir of ['optics','vendor','assets/art']){
  for(const f of readdirSync(join(source,dir)))assert.ok(names.has(dir+'/'+f),'Unreferenced '+f)
}
assert.equal([...deployed.keys()].filter(n=>n.endsWith('.mp3')).length,9)
assert.equal([...deployed.keys()].filter(n=>/\.(webp|png)$/.test(n)).length,4)
assert.ok(!html.includes('/assets/material/')&&!html.includes('/assets/art/'))
deployed.set('index.html',Buffer.from(html))
for(const [file,data] of deployed){
  const target=join(out,file)
  mkdirSync(dirname(target),{recursive:true})
  writeFileSync(target,data,{flag:'wx'})
}
console.log('Orbit station',deployed.size,'files, entry',sha(html))

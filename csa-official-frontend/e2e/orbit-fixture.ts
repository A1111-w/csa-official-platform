import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname,resolve,sep } from 'node:path'
import type { Page } from '@playwright/test'

const site=fileURLToPath(new URL('../../orbit-home/',import.meta.url))
const mime:Record<string,string>={
  '.js':'text/javascript','.css':'text/css','.html':'text/html','.mp3':'audio/mpeg','.png':'image/png','.webp':'image/webp',
}

export async function stationFixture(page:Page) {
  const unexpected:string[]=[]
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    const target=resolve(site,url.pathname==='/'?'index.html':url.pathname.slice(1))
    if(url.hostname!=='orbit.invalid'||!target.startsWith(resolve(site)+sep)||!mime[extname(target)]){
      unexpected.push(url.pathname)
      return route.abort()
    }
    return route.fulfill({body:await readFile(target),contentType:mime[extname(target)]})
  })
  return unexpected
}

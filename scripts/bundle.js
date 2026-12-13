import {readFile,writeFile,mkdir} from 'node:fs/promises'
const get = path => readFile(new URL('../'+path,import.meta.url),'utf8')
const home='skills/liquid-glass/assets/'
const scene='data:image/svg+xml;base64,'+Buffer.from(await get('demo/scene.svg')).toString('base64')
const out=(await get('demo/index.html'))
  .replace('<link rel="stylesheet" href="/glass.css">','<style>'+await get(home+'liquid-glass.css')+'</style>')
  .replace("import {mountGlass,mountLens,profiles} from '/glass.js'", await get(home+'liquid-glass.js'))
  .replaceAll('/scene.svg',scene)
  .replace('<!doctype html>','<!doctype html>\n<!--\n'+await get('LICENSE')+'-->')
const dir=new URL('../dist/',import.meta.url)
await mkdir(dir,{recursive:true})
await writeFile(new URL('liquid-glass.html',dir),out)
console.log('Created dist/liquid-glass.html')

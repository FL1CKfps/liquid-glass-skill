import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const script=fileURLToPath(new URL('../scripts/install.js',import.meta.url))
test('installs a complete standalone skill and never overwrites a local edit',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'glass-'))
 try{
  const install=()=>spawnSync(process.execPath,[script,dir],{encoding:'utf8'})
  const result=install()
  assert.equal(result.status,0,result.stderr)
  const root=join(dir,'liquid-glass')
  const entry=join(root,'SKILL.md')
  const source=await readFile(entry,'utf8')
  assert.match(source,/^---\nname: liquid-glass\ndescription: .+/)
  for(const [,path] of source.matchAll(/\]\((references\/[^)]+)\)/g))assert.ok((await readFile(join(root,path))).length)
  for(const name of ['liquid-glass.js','liquid-glass.css','liquid-glass.d.ts','LICENSE'])assert.ok((await readFile(join(root,'assets',name))).length)
  await writeFile(entry,'local changes')
  assert.equal(install().status,1)
  assert.equal(await readFile(entry,'utf8'),'local changes')
 } finally {await rm(dir,{recursive:true,force:true})}
})

import { cp, mkdir, readdir, rm } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const base = process.argv[2]
if (!base || base.startsWith('-')) {
  console.error('Usage: node scripts/install.js <skills-directory>')
  process.exit(2)
}
const source = fileURLToPath(new URL('../skills/liquid-glass/',import.meta.url))
const parent = resolve(base)
const target = join(parent, 'liquid-glass')
await mkdir(parent, {recursive:true})
try {
  await mkdir(target)
} catch (err) {
  if (err.code !== 'EEXIST') throw err
  console.error('Already exists. No files changed:',target)
  process.exit(1)
}
try {
  for (const file of await readdir(source)) {
    await cp(join(source,file),join(target,file),{recursive:true,errorOnExist:true,force:false})
  }
  console.log('Installed',target)
} catch(err) {
  await rm(target,{recursive:true,force:true})
  throw err
}

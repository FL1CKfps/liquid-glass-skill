import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const files = new Map([
  ['/', ['demo/index.html','text/html']],
  ['/scene.svg',['demo/scene.svg','image/svg+xml']],
  ['/glass.js',['skills/liquid-glass/assets/liquid-glass.js','text/javascript']],
  ['/glass.css',['skills/liquid-glass/assets/liquid-glass.css','text/css']]
])
const server=createServer(async (req,res)=>{
  const file=files.get(req.url)
  if (!file) {res.writeHead(404).end();return}
  try {
    const body=await readFile(new URL('../'+file[0],import.meta.url))
    res.writeHead(200,{'Content-Type':file[1]+'; charset=utf-8','Cache-Control':'no-store'}).end(body)
  } catch {res.writeHead(500).end('Missing demo asset')}
})
server.listen(Number(process.env.PORT||4030),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))

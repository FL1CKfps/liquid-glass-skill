import test from 'node:test'
import assert from 'node:assert/strict'
import {opticalField,profiles,spring,levelOf} from '../skills/liquid-glass/assets/liquid-glass.js'

test('levels grow in optical depth and ignore invalid settings',()=>{
  assert.equal(profiles.length,5)
  assert.deepEqual(profiles.map(p=>p.depth),[0,.28,.55,1,1.4])
  for(const value of [null,undefined,'',-1,42,1.1,'bad'])assert.equal(levelOf(value),3)
  profiles.forEach((p,i)=>assert.equal(levelOf(String(i)),i))
})
for (const [width,height,radius,density] of [[358,69,35,1],[260,850,30,.76],[44,44,99,1],[790,588,22,.55]]) {
  test('inward displacement and sharp edge with neutral interior '+width+'x'+height,()=>{
    const {w,h,pixels}=opticalField(width,height,radius,density)
    const at=(x,y)=>[...pixels.slice((w*y+x)*4,(w*y+x)*4+4)]
    const cx=Math.floor(w/2),cy=Math.floor(h/2)
    assert.deepEqual(at(cx,cy),[128,128,0,255])
    assert.ok(at(0,cy)[0]>170)
    assert.ok(at(w-1,cy)[0]<86)
    assert.ok(at(cx,0)[1]>170)
    assert.ok(at(cx,h-1)[1]<86)
    assert.ok(at(0,cy)[2]>225)
    assert.ok(Math.abs(at(cx,0)[1]+at(cx,h-1)[1]-256)<=2)
    // An even-sized circle has its centre halfway between adjacent samples.
    assert.ok(Math.abs(at(cx,0)[0]-128)<=3)
    assert.ok(Math.abs(at(0,cy)[1]-128)<=3)
  })
}
test('spring is bounded, overshoots once visibly and settles exactly',()=>{
  const v=spring()
  assert.equal(v[0],0)
  assert.equal(v.at(-1),1)
  assert.ok(Math.max(...v)>1.03&&Math.max(...v)<1.1)
  assert.ok(v.slice(-6).every(n=>Math.abs(1-n)<.01))
})

test('all glass levels use a colourless, unblurred centre',async()=>{
  const {readFile}=await import('node:fs/promises')
  const base=new URL('../skills/liquid-glass/assets/',import.meta.url)
  const css=await readFile(new URL('liquid-glass.css',base),'utf8')
  const js=await readFile(new URL('liquid-glass.js',base),'utf8')
  assert.ok(profiles.slice(1).every(p=>p.blur===0 && p.depth>0))
  assert.match(css,/--lg-fill: transparent;/)
  assert.doesNotMatch(css,/blur\(|saturate\(|gradient\(/)
  assert.doesNotMatch(js,/feGaussianBlur|feComposite|feColorMatrix|pointermove/)
})
test('the interior stays neutral, including odd dimensions',()=>{
  for(const [w,h,r] of [[167,55,14],[92,92,46],[345,89,30],[501,417,26]]){
    const {pixels}=opticalField(w,h,r)
    for(let y=r;y<h-r;y++)for(let x=r;x<w-r;x++){
      const i=(y*w+x)*4
      if(pixels[i]!==128||pixels[i+1]!==128||pixels[i+2]!==0)assert.fail('warped interior')
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(y*w+x),j=pixels.length-i-4
      if(pixels[i]+pixels[j]!==256||pixels[i+1]+pixels[j+1]!==256)assert.fail('asymmetric refraction')
    }
  }
})
test('a moving selector bends label pixels inside the rim, in both directions', async()=>{
  const {lensField}=await import('../skills/liquid-glass/assets/liquid-glass.js')
  const {w,h,pixels}=lensField(81,55,27)
  const sample=(x,y,c)=>pixels[4*(y*w+x)+c]
  assert.equal(sample(40,27,0),128)
  assert.equal(sample(40,27,1),128)
  assert.ok(sample(24,27,0)>128 && sample(56,27,0)<128)
  assert.ok(sample(40,17,1)>128 && sample(40,37,1)<128)
  assert.ok(sample(0,27,0)>sample(24,27,0))
  assert.equal(h,55)
  assert.equal(sample(0,0,0),128)
})

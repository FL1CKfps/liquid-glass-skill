import test from 'node:test'
import assert from 'node:assert/strict'
import {opticalField,profiles,spring,levelOf} from '../skills/liquid-glass/assets/liquid-glass.js'

test('levels grow in optical depth and ignore invalid settings',()=>{
  assert.equal(profiles.length,5)
  assert.deepEqual(profiles.map(p=>p.depth),[0,0,.55,1,1.4])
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

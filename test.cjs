const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const {test}=require('node:test')
const assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const V=vm.runInThisContext('(function(){'+read('src/variants.js')+';return MorphVariants()})()')
const row=(name,id,parent=[])=>({name,id,chain:[...parent,id],group:true,e:{visibility:true}})
test('installed plugin matches source and parses',()=>{
 const built=require('./build.cjs')()
 assert.equal(built===read('morph_variants.js'),true)
 new vm.Script(built)
})
test('fold only same-name immediate children, including names with underscores',()=>{
 const items=[row('Upper_Body','body'),row('A_Upper_Body','a',['body']),row('B_Upper_Body','b',['body']),row('Hat','hat',['body']),row('A_Upper_Body','under',['body','hat'])]
 const v=V.scan(V.fresh(),items)
 assert.deepEqual(items.map(g=>g.wrap),[false,true,true,false,false])
 const a=v.options.find(x=>x.prefix==='A'),b=v.options.find(x=>x.prefix==='B')
 V.choose(v,a,true)
 assert.equal(V.solve(v).on.has(b.id),false)
 V.overlay(v,b)
 assert.equal(V.solve(v).on.size,2)
 V.choose(v,b,true)
 assert.deepEqual([...V.solve(v).on],[b.id])
})
test('shared branch follows A and B but stays off for C',()=>{
 const v=V.fresh()
 const [a,b,c]=['A','B','C'].map(name=>V.option(v,name,'body'))
 a.refs=['a','common'];b.refs=['b','common'];c.refs=['c']
 for(const o of [a,b,c]){
  V.choose(v,o,true)
  assert.equal(V.solve(v).match(['common']).active,o!==c)
 }
 const s=V.solve(v),d=V.spreadOffsets(v,s)
 assert.deepEqual([d.get('a'),d.get('b'),d.get('c')],[36,72,0])
 assert.equal(d.get('common'),d.get('a'))
})
test('empty restores the mouth without changing stored coordinates',()=>{
 const v=V.fresh(),o=V.option(v,'M','嘴型')
 o.refs=['lip']
 V.choose(v,o,true)
 assert.equal(V.solve(v).mouths.get('lip'),-1)
 V.choose(v,o)
 assert.equal(V.solve(v).mouths.get('lip'),0)
})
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
test('first load respects hidden cubes even when the container is visible',()=>{
 const model={
  groups:[{uuid:'glasses',name:'GlassCycle'},{uuid:'part',name:'Part'},{uuid:'a',name:'A_Part'},{uuid:'b',name:'B_Part'}],
  elements:['lens','one','two','other'].map(uuid=>({uuid,visibility:uuid==='one'})),
  outliner:[{uuid:'glasses',children:['lens']},{uuid:'part',children:[{uuid:'a',children:['one','two']},{uuid:'b',children:['other']}]}]
 }
 const v=V.fromModel(model),s=V.solve(v)
 assert.deepEqual(v.options.filter(o=>s.on.has(o.id)).map(o=>o.name),['A'])
 assert.deepEqual(v.off,['two'])
 const glasses=v.options.find(o=>o.slot==='眼镜')
 V.choose(v,glasses,true)
 assert.equal(V.solve(v).on.has(glasses.id),true)
 assert.equal(V.solve(V.fromModel({...model,morph_variants:v})).on.has(glasses.id),true)
 model.elements[1].visibility=false
 const closed=V.fromModel(model)
 assert.equal(V.solve(closed).on.size,0)
 V.choose(closed,closed.options.find(x=>x.name==='B'),true)
 assert.equal(V.snapshot(closed,V.catalog(model)).visible('other'),true)
})
test('native eye edits and isolate undo remain independent of prefix selection',()=>{
 const code=read('src/bb-main.js')
 const Project={},Group=class {}
 const nativeVisibility=vm.runInThisContext('(function(Project,Group,Plugin,MorphVariants){'+code+'\napply=()=>{};return nativeVisibility})')(Project,Group,{register(){}},()=>V)
 const part={id:'part',group:true,chain:['part'],name:'Part',e:Object.assign(new Group(),{name:'Part',uuid:'part',visibility:true})}
 const cube={id:'cube',chain:['part'],parent:part,e:{uuid:'cube',parent:part.e,visibility:true}}
 const fx={id:'fx',chain:[],e:{uuid:'fx',visibility:true,locked:true}}
 const tree={byId:new Map([part,cube,fx].map(r=>[r.id,r]))}
 const mask=new Map([['cube',{editable:true}],['fx',{editable:false}]])
 const t={tree,scope:{ts:tree,ready:true,mask,parents:new Set(['part'])},v:{off:[],base:{},options:[{}]},visibilityEdits:new WeakMap(),isolate:null,
  snap:{mask,covered:new Set(mask.keys()),current:id=>!t.v.off.includes(id)&&!t.isolate?.has(id),visible:()=>true}}
 const eye={},iso={},edit={elements:[cube.e],groups:[part.e]},solo={isolate_selection:true}
 part.e.visibility=cube.e.visibility=false
 assert(nativeVisibility(t,edit,eye,false))
 assert.deepEqual(t.v.off,['part'])
 Project.only_hidden_elements=['plain']
 nativeVisibility(t,solo,iso,false)
 assert(t.isolate.has('fx')&&t.isolate.has('plain'))
 assert.deepEqual(t.v.off,['part'])
 delete Project.only_hidden_elements
 nativeVisibility(t,solo,iso,true)
 assert.equal(t.isolate,null)
 assert.deepEqual(t.v.off,['part'])
 nativeVisibility(t,edit,eye,true)
 assert.deepEqual(t.v.off,[])
 nativeVisibility(t,edit,eye,false)
 assert.deepEqual(t.v.off,['part'])
})

test('a nested prefix needs its parent, also when both are force-enabled',()=>{
 const a=row('A_Part','a'),b=row('B_Sub','b',['a']),v=V.scan(V.fresh(),[b,a])
 const outer=v.options.find(o=>o.prefix==='A'),inner=v.options.find(o=>o.prefix==='B')
 V.choose(v,inner,true)
 assert(V.solve(v).match(['a','b']).shown)
 V.choose(v,outer)
 assert(!V.solve(v).match(['a','b']).shown)
 V.overlay(v,outer)
 assert(V.solve(v).match(['a','b']).shown)
 V.overlay(v,outer)
 assert(!V.solve(v).match(['a','b']).shown)
})
test('native collections have independent lanes, guard matching prefixes and reimport by UUID',()=>{
 const rows=[row('A_Part','a'),row('Other','b'),{id:'x',chain:['a','x'],e:{visibility:true}}]
 const v=V.scan(V.fresh(),rows)
 const sets=[{uuid:'set1',name:'A',children:['a','x']},{uuid:'set2',name:'Other',children:['b']}]
 const [one,two]=V.importCollections(v,sets,rows)
 assert.notEqual(V.rowKey(one),V.rowKey(two))
 assert.deepEqual(one.refs,['a'])
 V.importCollections(v,sets,rows)
 V.scan(v,rows)
 assert.equal(v.options.filter(o=>o.collection).length,2)
 assert(V.solve(v).match(['a']).shown)
 V.choose(v,one)
 assert(!V.solve(v).match(['a']).shown)
 V.choose(v,one)
 V.choose(v,v.options.find(o=>o.prefix==='A'))
 assert(!V.solve(v).match(['a']).shown)
})
test('pupil pairs do not take control of eyelids, eyebrows or eye lights',()=>{
 const rows=['LeftPupil','RightPupil','LeftPupil2','RightPupil2','LeftEyelid','RightEyebrow','Eyes','LeftEyesLight'].map((name,i)=>row(name,'g'+i))
 const v=V.scan(V.fresh(),rows)
 const choices=v.options.filter(o=>o.slot==='眼睛')
 assert.deepEqual(choices.map(o=>o.refs),[['g0','g1'],['g2','g3']])
 V.choose(v,choices[1],true)
 const sol=V.solve(v)
 assert(!sol.match(['g0']).shown&&sol.match(['g2']).shown)
 assert.equal(sol.match(['g6','g4']),null)
})

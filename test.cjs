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

test('select-all visibility restores just the previous batch with an empty selection and a changed outfit',()=>{
 class Group {}
 class Cube {
  constructor(uuid,visibility,locked=false){
   Object.assign(this,{uuid,visibility,locked,selected:visibility&&!locked})
  }
 }
 const plain=new Cube('plain',true),a=new Cube('a',true),b=new Cube('b',false,true)
 const shared=new Cube('shared',true,true),hidden=new Cube('manual',false),locked=new Cube('locked',true,true)
 const Outliner={elements:[plain,a,b,shared,hidden,locked]}
 Group.multi_selected=[]
 Outliner.selected=[plain,a]
 let branch='a'
 const covered=new Set(['a','b','shared','manual','locked'])
 const current=id=>!t.scope.off.has(id)&&(id===branch||id!=='a'&&id!=='b')
 const t={scope:{off:new Set(['manual'])},snap:{covered,current},v:{off:['manual'],base:{locked:[true,true]}},write:new Set(['a','b']),visibilityEdits:new WeakMap()}
 const Undo={history:[],index:0,initEdit({elements}){assert(!elements.includes(locked)&&!elements.includes(hidden))},finishEdit(){this.history.push({});this.index++}}
 const render=()=>{for(const e of Outliner.elements)if(covered.has(e.uuid))e.visibility=current(e.uuid)}
 const api=vm.runInThisContext('(function(Outliner,Group,Cube,Undo,Canvas,Plugin,MorphVariants,refreshMock){'+read('src/bb-main.js')+'\napply=refreshMock;return {rememberAll,stillAll,toggleAllVisibility}})')(Outliner,Group,Cube,Undo,{updateVisibility(){}},{register(){}},()=>V,render)
 const visible=()=>Outliner.elements.filter(e=>e.visibility).map(e=>e.uuid)
 api.rememberAll(t)
 api.toggleAllVisibility(t)
 assert.deepEqual(visible(),['locked'])
 Outliner.selected=[];plain.selected=a.selected=false
 assert(!api.stillAll(t))
 api.rememberAll(t)
 assert(api.stillAll(t))
 api.toggleAllVisibility(t)
 assert.deepEqual(visible(),['plain','a','shared','locked'])
 api.toggleAllVisibility(t)
 assert.deepEqual(visible(),['locked'])
 branch='b';a.locked=true;b.locked=false;render()
 api.toggleAllVisibility(t)
 assert.deepEqual(visible(),['plain','b','shared','locked'])
 branch='a';render()
 assert.deepEqual(visible(),['plain','a','shared','locked'])
 assert.deepEqual(t.v.off,['manual'])
})

test('bulk select preserves visible cube order, inherited face selection and group locks',()=>{
 class Group {}
 class Cube {}
 const parent=Object.assign(new Group(),{parent:'root',visibility:true})
 const child=Object.assign(new Group(),{parent,visibility:true})
 const locked=Object.assign(new Group(),{parent,visibility:true,locked:true})
 const cube=(name,p=child)=>Object.assign(new Cube(),{uuid:name,parent:p,visibility:true,faces:{north:{}}})
 const first=cube('first'),second=cube('second'),hidden=cube('hidden'),guarded=cube('guarded',locked),closed=cube('closed')
 hidden.visibility=false;closed.locked=true;second.selected=true
 Cube.all=[first,hidden,guarded,closed,second]
 Group.all=[parent,child,locked];Group.multi_selected=[]
 const selected=[second],Project={selected_elements:selected}
 const Outliner={selected,elements:Cube.all,root:[parent]}
 const t={tree:{all:Cube.all.map(e=>({e})),nc:5,ng:3},snap:{covered:new Set(['closed'])},write:new Set(),v:{}}
 const UVEditor={selected_element_faces:{second:['north']},getSelectedFaces(e,create){
  if(create)this.selected_element_faces[e.uuid]??=[]
  return this.selected_element_faces[e.uuid]||[]
 }}
 const Undo={initSelection(){},finishSelection(){}}
 const select=vm.runInThisContext('(function(Outliner,Group,Cube,Undo,TickUpdates,UVEditor,Project,Plugin,MorphVariants){'+read('src/bb-main.js')+'\nreturn selectVariantCubes})')(Outliner,Group,Cube,Undo,{},UVEditor,Project,{register(){}},()=>V)
 assert(select(t))
 assert.deepEqual(selected,[second,first])
 assert.deepEqual(UVEditor.selected_element_faces.first,['north'])
 assert.deepEqual(Group.multi_selected,[parent])
 assert.equal(child.selected,true)
 assert(!locked.selected)
 assert(select(t))
 assert.deepEqual(selected,[second,first])
 hidden.visibility=true
 assert(select(t))
 assert.deepEqual(selected,[second,first,hidden])
 Outliner.elements=[...Cube.all,{}]
 assert.equal(select(t),false)
})

test('mirror candidates include both tolerance boundaries and rebuild after geometry changes',()=>{
 class Cube {}
 const find=vm.runInThisContext('(function(Cube,Plugin,MorphVariants){'+read('src/bb-main.js')+'\nreturn mirrorCandidates})')(Cube,{register(){}},()=>V)
 const t={},source={from:[1,5,4],to:[2,6,5]}
 const near={from:[-2.009,5,4]},other={from:[-1.991,5,4]},far={from:[8,5,4]}
 Cube.all=[near,other,far]
 const candidates=()=>find(t,source,[true,false,false],[0,0,0])
 assert.deepEqual(new Set(candidates()),new Set([near,other]))
 far.from[0]=-2
 t.mirrorIndex=null
 assert(candidates().includes(far))
})
test('cached texture coverage respects each stroke, UV changes and clipped animated faces',()=>{
 class Cube {}
 class Group {}
 const Texture={all:[],getDefault:()=>null}
 const api=vm.runInThisContext('(function(Cube,Group,Texture,Plugin,MorphVariants,Blockbench){'+read('src/bb-main.js')+'\nreturn {startGuard,endGuard}})')(Cube,Group,Texture,{register(){}},()=>V,{showQuickMessage(){}})
 const pixels=new Uint32Array(64)
 const ctx={getImageData(x,y,w,h){
  const data=new Uint32Array(w*h)
  for(let j=0;j<h;j++)data.set(pixels.slice((y+j)*8+x,(y+j)*8+x+w),j*w)
  return {data,width:w,height:h}
 },putImageData({data,width:w,height:h},x,y){
  for(let j=0;j<h;j++)pixels.set(data.slice(j*w,(j+1)*w),(y+j)*8+x)
 }}
 const tex={frameCount:2,display_height:4,getUVWidth:()=>8,getUVHeight:()=>4,canvas:{width:8,height:8,getContext:()=>ctx}}
 const f={uv:[4,3,2,1],getTexture:()=>tex}
 Cube.all=[{uuid:'locked',locked:true,faces:{north:f}}]
 const t={snap:{covered:new Set(['locked'])}}
 for(const n of [10,20]){
  pixels[10]=n;pixels[42]=n
  api.startGuard(t,tex);pixels.fill(1);api.endGuard()
  assert.deepEqual([pixels[10],pixels[42],pixels[9]],[n,n,1])
 }
 f.uv=[-2,0,2,1];t.paintMasks=null;pixels.fill(7)
 api.startGuard(t,tex);pixels.fill(2);api.endGuard()
 assert.deepEqual([pixels[0],pixels[32],pixels[10]],[7,7,2])
})

test('selection identity survives reordering but rejects equal-size replacements',()=>{
 class Group {}
 const a={},b={},c={},g=new Group()
 const Outliner={selected:[a,b]}
 Group.multi_selected=[g]
 const t={}
 const api=vm.runInThisContext('(function(Outliner,Group,Plugin,MorphVariants){'+read('src/bb-main.js')+'\nreturn {stillAll,rememberAll}})')(Outliner,Group,{register(){}},()=>V)
 api.rememberAll(t)
 Outliner.selected.reverse()
 assert(api.stillAll(t))
 Outliner.selected[1]=c
 assert(!api.stillAll(t))
 Outliner.selected[1]=a
 Group.multi_selected[0]=new Group()
 assert(!api.stillAll(t))
})
test('bulk selection respects deep hidden parents and toggles a complete selection',()=>{
 class Group {}
 class Cube {}
 const parent=Object.assign(new Group(),{visibility:false})
 const child=Object.assign(new Group(),{parent})
 const a=Object.assign(new Cube(),{parent:child,uuid:'a'}),b=Object.assign(new Cube(),{uuid:'b'})
 const Outliner={selected:[],root:[parent,b],elements:[a,b]}
 const project={selected_elements:Outliner.selected}
 Cube.all=Outliner.elements
 Group.all=[parent,child];Group.multi_selected=[]
 const rows=[{e:parent,group:true},{e:child,group:true,parent:{e:parent}},{e:a,parent:{e:child}},{e:b}]
 const t={tree:{all:rows,groups:rows.slice(0,2),nc:2,ng:2},snap:{covered:new Set()},v:{}}
 const undo={initSelection(){},finishSelection(){}}
 const uv={getSelectedFaces:()=>[]}
 const clear=()=>{Outliner.selected.length=0;Group.multi_selected.length=0}
 const select=vm.runInThisContext('(function(Outliner,Group,Cube,Project,Plugin,MorphVariants,Undo,UVEditor,TickUpdates,unselectAllElements){'+read('src/bb-main.js')+'\nreturn selectVariantCubes})')(Outliner,Group,Cube,project,{register(){}},()=>V,undo,uv,{},clear)
 assert(select(t))
 assert.deepEqual(Outliner.selected,[b])
 parent.visibility=true;parent.locked=true
 assert(select(t))
 assert.deepEqual(Outliner.selected,[b])
 parent.locked=false
 assert(select(t))
 assert.deepEqual(Outliner.selected,[b,a])
 assert(select(t))
 assert.deepEqual(Outliner.selected,[])
 assert.equal(t.allSelection,null)
})

test('outline batches keep independent strips, including models above the 16-bit boundary',()=>{
 const indices=vm.runInThisContext('(function(Plugin,MorphVariants){'+read('src/bb-main.js')+'\nreturn outlineIndices})')({register(){}},()=>V)
 for(const size of [2,4097]){
  const edges=indices(size)
  assert.equal(edges.length,size*30)
  for(let i=0;i<edges.length;i+=2){
   assert.equal(edges[i]+1,edges[i+1])
   assert.equal(Math.floor(edges[i]/16),Math.floor(edges[i+1]/16))
  }
  assert.equal(edges.at(-1),16*size-1)
 }
})

test('model-view updates preserve subpixel motion and react to camera changes',()=>{
 class Matrix4 {
  constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
  equals(other){return other.elements.every((v,i)=>v===this.elements[i])}
  copy(m){this.elements=m.elements.slice()}
  multiplyMatrices(view,world){
   this.copy(world)
   this.elements[12]+=view.elements[12]
   return this
  }
 }
 class Buffer {constructor(array){this.array=array}setUsage(){}}
 class Attribute {constructor(buffer){this.buffer=buffer}}
 const factory=vm.runInThisContext('(function(Plugin,MorphVariants,THREE){'+read('src/bb-main.js')+'\nreturn modelViews})')({register(){}},()=>V,{Matrix4,InterleavedBuffer:Buffer,InterleavedBufferAttribute:Attribute})
 const view=factory(),camera={matrixWorldInverse:new Matrix4()},world=new Matrix4()
 let data
 view.bind({setAttribute(k,a){data=a.buffer.array}},4)
 camera.matrixWorldInverse.elements[12]=-10000000
 world.elements[12]=10000000.25
 view.begin(camera)
 view.put(1,2,world,true)
 assert.equal(data[15],0.25)
 assert.equal(data[27],0.25)
 camera.matrixWorldInverse.elements[12]+=1
 view.begin(camera)
 view.put(1,2,world,false)
 assert.equal(data[15],1.25)
 assert.equal(data[3],0)
 assert.equal(data[39],0)
 view.release()
})

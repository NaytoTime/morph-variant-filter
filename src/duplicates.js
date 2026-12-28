function checkName(name,parent,except){
 const probe=new Group({name})
 probe.sanitizeName?.()
 if(probe.name!==name)throw Error('当前格式不支持组名 '+name)
 const occupied=probe.getTypeBehavior?.('unique_name')?Group.all:parent==='root'?Outliner.root:parent.children
 if(occupied.some(e=>e!==except&&e instanceof Group&&e.name===name))throw Error('已有 '+name+'，请选择其他前缀')
}
function activate(v,o){
 V.choose(v,o,true)
 V.fix(v);V.solve(v)
}
function createVariant(t,rows,raw){
 const p=V.clean(raw),v=V.copy(t.v),ts=tree(t)
 const plan=[]
 for(const r of rows){
  if(ts.byId.get(r.id)?.e!==r.e||r.wrap||r.e.locked||r.e.visibility===false)continue
  const parent=r.e,cubes=parent.children.filter(e=>e instanceof Cube)
  if(!cubes.length)continue
  if(cubes.some(e=>!allowed(t,e)))throw Error('请先解锁 '+parent.name+' 内的方块')
  const name=p+'_'+parent.name
  checkName(name,parent)
  plan.push({parent,cubes,name})
 }
 if(!plan.length)throw Error('请选中含直属方块的普通组')
 const slot=V.slotFor(plan[0].parent.name)
 const o=v.options.find(o=>o.prefix===p)||V.option(v,p,slot)
 activate(v,o)
 change(v,'新建 '+p,false,aspects=>{
  for(const {parent,cubes,name} of plan){
   const group=new Group({name,origin:parent.origin.slice(),rotation:[0,0,0]})
   group.addTo(parent,parent.children.indexOf(cubes[0])).init()
   aspects.groups.push(group)
   if(group.parent!==parent||group.name!==name)throw Error('无法在这里创建 '+name)
   for(const e of cubes)e.addTo(group)
   group.isOpen=false
  }
  Canvas.updateAllBones(aspects.groups)
  Canvas.updateView({elements:plan.flatMap(r=>r.cubes),element_aspects:{transform:true}})
 })
 return o.id
}
function renameVariant(t,id,raw){
 const v=V.copy(t.v),o=v.options.find(o=>o.id===id)
 if(!o)throw Error('差分已变动')
 const p=raw===null?'':o.collection?raw.trim():V.clean(raw)
 if(!o.prefix){
  if(p)o.name=p
  else V.drop(v,o)
  V.fix(v);change(v,p?'已改名':'已移除选项')
  return
 }
 if(o.prefix===p)return
 if(p&&v.options.some(k=>k.prefix===p||k.borrow?.includes(p)))throw Error('前缀已存在')
 const plan=tree(t).groups.filter(r=>r.p===o.prefix).map(r=>{
  const e=r.e,tail=e.name.slice(o.prefix.length+1)
  let name=p?p+'_'+tail:tail
  if(!p){
   const used=key=>Group.all.some(g=>g!==e&&g.name===key)
   const plain=tail.replaceAll('_','-')
   name=plain
   for(let n=2;used(name);n++)name=plain+'-'+n
  }
  checkName(name,e.parent,e)
  return {e,name}
 })
 if(p)V.rekey(v,o,p)
 else V.drop(v,o)
 V.fix(v)
 change(v,p?'改名为 '+p:'已移除 '+o.name+'，保留模型',false,()=>{
  for(const {e,name} of plan)e.name=name
  Canvas.updateAllBones(plan.map(r=>r.e))
 },plan.map(r=>r.e))
}
// Build a plan from explicit group roots. Reuse shared groups and skip nested independent branches.
function copyPlan(t,o,allShared){
 const ts=tree(t),owners=t.snap.sol.owners,selected=new Set(o.refs),reused=[],roots=[],sources=new Set()
 let cubes=0,groups=0,unsupported=0
 const copyIds=new Set(),excluded=new Set()
 for(const k of selected){
  const r=ts.byId.get(k)
  if(!r?.group)throw Error('这款含旧版单块或失联绑定，请先在修改中重新选组')
  if(!allShared&&t.snap.sol.states.get(k)?.shared)reused.push(k)
  else copyIds.add(k)
 }
 function plan(g){
  groups++
  const children=[]
  for(const e of g.children){
   if(owners.has(e.uuid)&&!copyIds.has(e.uuid)){excluded.add(e.uuid);continue}
   if(e instanceof Group)children.push(plan(e))
   else if(e instanceof Cube){
    children.push({e});cubes++
    for(const f of Object.values(e.faces)){
     const tex=f.getTexture()
     if(tex instanceof Texture)sources.add(tex)
    }
   }else unsupported++
  }
  return {e:g,children}
 }
 for(const id of copyIds){
  let r=ts.byId.get(id),a=r.parent
  while(a&&!owners.has(a.id))a=a.parent
  if(!a||!copyIds.has(a.id))roots.push(plan(r.e))
 }
 if(unsupported)throw Error('此组含非 Cube 元素，请先拆分为方块组')
 const canTexture=!!sources.size&&!Format.single_texture&&[...sources].every(x=>x.canvas?.width&&x.canvas?.height&&!x.layers_enabled&&!x.error&&x.render_mode!=='layered')
 return {roots,groups,cubes,reused,excluded,sources,canTexture}
}
function copyVariant(t,id,raw,branch=null){
 const v=V.copy(t.v),src=v.options.find(x=>x.id===id)
 if(!src)throw Error('请重新选择原款')
 const name=V.clean(raw)
 if(src.prefix===name)throw Error('请换一个前缀')
 const row=branch&&tree(t).byId.get(branch.id)
 if(branch&&(!row?.wrap||row.e!==branch.e||row.e.parent!==branch.parent||row.p!==branch.prefix||active()!==t))throw Error('差分已变动，请重新选择')
 const srcPart=branch?{...src,prefix:row.p,refs:[row.id]}:src
 const p=copyPlan(t,srcPart,!!branch),independent=p.canTexture
 if(!p.roots.length)throw Error('此款没有可复制的专属组')
 const targetName=e=>{
  const prev=V.prefix(e.name)
  return prev&&prev===srcPart.prefix?name+e.name.slice(prev.length):name+'_'+e.name
 }
 for(const root of p.roots)checkName(targetName(root.e),root.e.parent)
 let a=v.options.find(o=>o.prefix===name)
 if(!a){
  a=V.option(v,name,src.slot)
  if(!branch){a.needs=src.needs.slice();a.blocks=src.blocks.slice();a.links=src.links?.slice()||[];a.follow=src.follow?.slice()||[]}
  if(!a.slot)a.lane=src.lane||'@'+src.id
  if(src.page)a.page=src.page
  if(!branch)for(const o of v.options)if(o.blocks.includes(id)&&!a.blocks.includes(o.id))a.blocks.push(o.id)
 }
 if(src.slot!==a.slot)throw Error('请选择同一类的前缀')
 a.named=V.ids([...(a.named||[]),...p.reused.filter(k=>!src.borrow?.includes(tree(t).byId.get(k)?.p)).map(k=>tree(t).byId.get(k)?.name)])
 if(!branch)a.borrow=V.ids([...(a.borrow||[]),...(src.borrow||[])])
 if(!branch){
  if(!a.slot)src.on=false
  activate(v,a)
 }
 const off=new Set(v.off),remap=new Map(),textures=new Map()
 change(v,'复制为 '+name,false,aspects=>{
  if(independent)for(const tex of p.sources){
   const target=cloneTexture(tex,name)
   textures.set(tex,target);aspects.textures.push(target)
  }
  function clone(node,parent,idx=-1){
   const {e,children}=node,base=t.v.base[e.uuid]||[e.visibility!==false,!!e.locked]
   const obj=children?e.getChildlessCopy(false):new Cube(e)
   if(obj.uuid===e.uuid)throw Error('无法分配新编号')
   if(typeof Property!=='undefined')Property.resetUniqueValues?.(obj.constructor,obj)
   obj.visibility=base[0];obj.locked=base[1]
   obj.selected=false
   if(children){
    obj.name=(idx>=0||srcPart.prefix&&V.prefix(e.name)===srcPart.prefix?targetName(e):e.name);obj.sanitizeName?.()
    obj.directly_selected=false;obj.isOpen=false
   }else if(independent){
    for(const [key,face] of Object.entries(e.faces)){
     const texture=textures.get(face.getTexture())
     if(texture)obj.faces[key].texture=texture.uuid
    }
   }
   obj.addTo(parent,idx)
   if(obj.parent!==parent)throw Error('格式不允许在这里建立副本')
   ;(children?aspects.groups:aspects.elements).push(obj)
   obj.init();obj.createUniqueName?.()
   remap.set(e.uuid,obj.uuid);v.base[obj.uuid]=base.slice()
   if(off.has(e.uuid))v.off.push(obj.uuid)
   if(children)for(const child of children)clone(child,obj)
  }
  for(const root of p.roots)clone(root,root.e.parent,root.e.getParentArray().indexOf(root.e)+1)

  if(branch)t.temp.set(row.parent.id,remap.get(row.id))
  if(aspects.groups.length)Canvas.updateAllBones(aspects.groups)
  if(aspects.elements.length)Canvas.updateView({elements:aspects.elements,element_aspects:{transform:true,geometry:true,faces:true,uv:true}})
 })
 if(!independent&&p.sources.size)note('此格式沿用原贴图，重叠 UV 受保护')
 return a.id
}
function cloneTexture(tex,name){
   const data=tex.getSaveCopy(true)
   for(const key of ['uuid','path','relative_path','source','id','selected','saved'])delete data[key]
   data.name=tex.name.replace(/\.png$/i,'')+'_'+name.replace(/[\\/:*?"<>|]/g,'_')+'.png'
   const url=tex.canvas.toDataURL('image/png')
   const target=new Texture({...data,internal:true})
   target.fromDataURL(url).add(false)
   target.path='';target.saved=false;target.internal=true
   target.canvas.width=tex.canvas.width;target.canvas.height=tex.canvas.height
   target.ctx.drawImage(tex.canvas,0,0)
   return target
}

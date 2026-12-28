const V=MorphVariants(), states=new Map(),dispose=[]
let panel,ui,container,modeSwitch=false,paintActive=false,css,latest=0,uiState
const note=msg=>{if(msg)Blockbench.showQuickMessage('差分 · '+msg,2800)}
function event(bus,name,cb){bus.on(name,cb);dispose.push(()=>bus.removeListener(name,cb))}
function state(){
 if(!Project)return
 if(!states.has(Project))states.set(Project,{v:V.fresh(),temp:new Map(),last:new Map(),edits:new WeakMap(),visibilityEdits:new WeakMap(),isolate:null,unlock:'',readonly:false})
 return states.get(Project)
}
function tree(t,force=false){
 const prev=t.tree
 if(!force&&prev&&prev.ng===Group.all.length&&prev.nc===Cube.all.length)return prev
 const all=[],groups=[],byId=new Map()
 function walk(items,parent){
  for(const e of items){
   const group=e instanceof Group
   if(!group&&!(e instanceof Cube))continue
   const id=e.uuid,r={id,e,group,parent,chain:group?[...(parent?.chain||[]),id]:parent?.chain||[],n:0,direct:0}
   all.push(r);byId.set(id,r)
   if(group){
    r.name=e.name;r.path=parent?parent.path+' / '+e.name:e.name
    r.search=r.path.toLowerCase();groups.push(r);walk(e.children,r)
    if(parent)parent.n+=r.n
   }else if(parent){parent.n++;parent.direct++}
  }
 }
 walk(Outliner.root,null)
 return t.tree={all,groups,byId,ng:Group.all.length,nc:Cube.all.length}
}
function selection(){
 const ts=tree(state())
 const direct=Group.multi_selected.filter(g=>g.directly_selected)
 const primary=direct.length?direct:Group.multi_selected
 const groups=primary.length?primary:Cube.selected.map(e=>e.parent)
 const distinct=[...new Set(groups)].filter(g=>g instanceof Group)
 const selected=new Set(distinct.map(g=>g.uuid))
 return distinct.map(g=>ts.byId.get(g.uuid)).filter(r=>r&&!r.wrap&&!r.chain.slice(0,-1).some(id=>selected.has(id)))
}
function discover(t,force=false){
 const ts=tree(t,force)
 if(t.indexed!==ts){
  if(t.v.source)V.scan(t.v,ts.groups)
  else for(const r of ts.groups){r.wrap=false;r.p=''}
  ts.wrapped=ts.groups.filter(r=>r.wrap)
  ts.sets=new Map()
  for(const r of ts.wrapped){
   if(!ts.sets.has(r.parent.id))ts.sets.set(r.parent.id,[])
   ts.sets.get(r.parent.id).push(r)
  }
  for(const [id,pick] of t.temp)if(!ts.sets.has(id)||pick&&!ts.sets.get(id).some(r=>r.id===pick))t.temp.delete(id)
  t.indexed=ts
 }
 return ts
}
// BB can restore the rig several frames after a click. Keep the selected
// expression on the render matrix, independent of any bind pose reset.
function clearMouth(t){
 for(const [obj,h] of t?.mouthHooks||[]){
  if(obj.updateMatrix!==h.update)continue
  if(h.own)obj.updateMatrix=h.original
  else delete obj.updateMatrix
  obj.updateMatrix()
  obj.updateMatrixWorld(true)
 }
 if(t)t.mouthHooks=null
}
function updateMouthPose(t,ts,sol){
 const poses=new Map()
 for(const [id,dz] of sol.mouths){
  const g=ts.byId.get(id)?.e
  if(dz&&g?.mesh)poses.set(g.mesh,dz)
 }
 if(t.mouthHooks?.size===poses.size&&[...poses].every(([obj,dz])=>t.mouthHooks.get(obj)?.dz===dz&&obj.updateMatrix===t.mouthHooks.get(obj).update))return
 clearMouth(t)
 t.mouthHooks=new Map()
 for(const [obj,dz] of poses){
  const original=obj.updateMatrix,own=Object.hasOwn(obj,'updateMatrix')
  const update=function(){
   original.call(this)
   this.matrix.elements[14]+=dz
  }
  t.mouthHooks.set(obj,{original,own,update,dz})
  obj.updateMatrix=update
  obj.updateMatrix()
  obj.updateMatrixWorld(true)
 }
}
function restore(t,all=false){
 for(const [e,val] of t.last){
  e.locked=val[1];if(all)e.visibility=val[0]
  if('lock_visibility_snapshot' in e)e.lock_visibility_snapshot=undefined
 }
 t.last.clear()
}
// Cache the nearest bound group once per structure. Old single-cube bindings are read for compatibility.
function indexScope(t,ts,sol){
 const buckets=new Map(),byId=new Map(),coverage=new Set()
 for(const [id,owners] of sol.owners)buckets.set(id,{id,uses:owners,shared:owners.length>1,rows:[]})
 const off=new Set(t.v.off)
 for(const r of ts.all){
  let m=buckets.get(r.id)||byId.get(r.parent?.id)
  if(r.wrap&&m&&m.id!==r.id){
   m={id:r.id,source:m.source||m.id,uses:m.uses,shared:m.shared,rows:[]}
   buckets.set(r.id,m)
  }
  if(!m)continue
  if(m.id===r.id)m.parent=byId.get(r.parent?.id)
  m.rows.push(r);byId.set(r.id,m);coverage.add(r.id)
 }
 t.groups=new Set([...buckets.keys()].filter(k=>ts.byId.get(k)?.group))
 t.orphans=[...buckets.keys()].filter(k=>!ts.byId.has(k)).length
 t.legacy=[...buckets.keys()].filter(k=>ts.byId.get(k)?.group===false).length
 const parents=new Set()
 for(const id of buckets.keys())for(const k of ts.byId.get(id)?.chain||[])if(!coverage.has(k))parents.add(k)
 const ordered=ts.all.filter(r=>buckets.has(r.id)).map(r=>buckets.get(r.id))
 return t.scope={ts,ordered,buckets,mask:byId,covered:coverage,parents,off}
}
// BB records isolate_selection separately from normal eye edits. Its native
// list skips locked items (including our read-only expressions) and variants
// that were already off. Keep those out of the viewport until I is released.
function isolation(t,native){
 if(!native)return null
 const hidden=new Set(native)
 for(const [id,m] of t.snap.mask){
  const r=t.tree.byId.get(id)
  if(t.v.base[id]?.[1]||r.chain.some(k=>t.v.base[k]?.[1]||!t.snap.covered.has(k)&&t.tree.byId.get(k)?.e.locked))continue
  if(!t.snap.visible(id)||r.e.locked||(!r.group&&!m.editable))hidden.add(id)
 }
 return hidden
}
function visibilityState(t){
 return {off:t.v.off,isolate:t.isolate,extra:t.v.hiddenCompanions}
}
// Track the select-all command itself. Its result can be empty when every
// editable cube is hidden. Keep protected cubes out of the real selection.
function rememberAll(t){
 t.allSelection=new Set([...Outliner.selected,...Group.multi_selected])
}
function stillAll(t){
 const s=t.allSelection
 return s&&s.size===Outliner.selected.length+Group.multi_selected.length&&
  Outliner.selected.every(e=>s.has(e))&&Group.multi_selected.every(e=>s.has(e))
}
// Use the native outliner action only. UV, texture, mesh and animation
// selections have their own commands, even when they share Ctrl+A.
function selectVariantCubes(t){
 const ts=t.tree,selected=Outliner.selected,groups=Group.multi_selected
 if(!ts||ts.nc!==Outliner.elements.length||ts.nc!==Cube.all.length||ts.ng!==Group.all.length||
    !ts.nc||selected!==Project.selected_elements||!Array.isArray(groups)||
    typeof TickUpdates==='undefined'||!Undo.initSelection||!Undo.finishSelection)return false
 const allowedCubes=new Set(),parents=new Set()
 let unlocked=0
 for(const r of ts.all){
  const e=r.e
  if(r.group)continue
  if(e.isEffectivelyLocked?.()||e.locked)continue
  unlocked++
  if(!allowed(t,e))continue
  allowedCubes.add(e)
  // Mark each ancestor just once, including deep, shared hierarchies.
  for(let p=e.parent;p instanceof Group&&!parents.has(p);p=p.parent)parents.add(p)
 }
 // Preserve BB's select-all/unselect-all behavior for complete selections.
 if(unlocked&&selected.length===unlocked&&allowedCubes.size===unlocked&&!t.v.hiddenCompanions){
  Undo.initSelection()
  unselectAllElements()
  t.allSelection=null
  Undo.finishSelection('Unselect all elements')
  return true
 }
 const next=selected.filter(e=>allowedCubes.has(e)),kept=new Set(next)
 for(const e of allowedCubes)if(!kept.has(e))next.push(e)
 const roots=Outliner.root.filter(g=>parents.has(g))
 const same=selected.length===next.length&&kept.size===next.length&&
  groups.length===roots.length&&roots.every((g,i)=>groups[i]===g)
 if(same){rememberAll(t);return true}
 Undo.initSelection()
 const uv=UVEditor.selected_element_faces
 const faces=next.length&&kept.size?UVEditor.getSelectedFaces(next[0]).slice():[]
 for(const e of selected)if(!allowedCubes.has(e)){
  e.selected=false
  if(uv)delete uv[e.uuid]
 }
 for(const e of next)if(!kept.has(e)){
  e.selected=true
  if(faces.length&&!UVEditor.getSelectedFaces(e).length){
   const filtered=faces.filter(key=>e.faces[key])
   if(filtered.length)UVEditor.getSelectedFaces(e,true).push(...filtered)
  }
 }
 for(const g of Group.all){
  const inGroup=parents.has(g),direct=inGroup&&!(g.parent instanceof Group)
  if(!!g.selected!==inGroup)g.selected=inGroup
  if(!!g.directly_selected!==direct)g.directly_selected=direct
 }
 // Both arrays are reactive. A single splice keeps their identities and
 // avoids one notification and a linear membership check per selected cube.
 selected.splice(0,selected.length,...next)
 groups.splice(0,groups.length,...roots)
 rememberAll(t)
 TickUpdates.selection=true
 Undo.finishSelection('Select all elements')
 return true
}
function visibilityBatch(t){
 const bulk=t.v.hiddenCompanions
 const restore=bulk&&new Set([...bulk.trigger,...bulk.ids])
 const elements=[],trigger=[],ids=[]
 // Only the filter's own locks may be bypassed for a visibility edit.
 const locked=node=>t.snap.covered.has(node.uuid)?t.v.base[node.uuid]?.[1]:node.locked
 for(const e of Outliner.elements){
  const id=e.uuid,managed=t.snap.covered.has(id)
  if(e.visibility==null||e instanceof Group||locked(e))continue
  if(restore?!restore.has(id):!e.visibility)continue
  let blocked=false
  for(let p=e.parent;p instanceof Group;p=p.parent){
   if(locked(p)||!managed&&!p.visibility){blocked=true;break}
  }
  if(blocked)continue
  if(!restore){
   // Ctrl+A on an empty view has no selected cubes even after H restores it.
   const editable=e instanceof Cube?allowed(t,e):e.selected
   if(!editable&&!(managed&&e.locked&&t.snap.current(id)))continue
   if(editable)trigger.push(id)
   else ids.push(id)
  }
  elements.push(e)
 }
 return {elements,next:restore?undefined:{trigger,ids}}
}
// Native group toggling cascades from the selected root into hidden siblings.
// Record only the visible leaves, then let apply() resolve any outfit changes.
function toggleAllVisibility(t){
 const {elements,next}=visibilityBatch(t)
 if(!elements.length){
  if(!next)delete t.v.hiddenCompanions
  return
 }
 const before=visibilityState(t),off=new Set(before.off)
 Undo.initEdit({elements,element_fields:['visibility'],mirror_modeling:false})
 try{
  for(const e of elements){
   if(!t.snap.covered.has(e.uuid))e.visibility=!next
   else if(next)off.add(e.uuid)
   else off.delete(e.uuid)
  }
  t.v.off=[...off];t.scope.off=off;t.v.hiddenCompanions=next
  apply(t,false,true)
  Canvas.updateVisibility()
  modeSwitch=true
  Undo.finishEdit('Toggle visibility')
  const entry=Undo.history[Undo.index-1]
  if(entry)t.visibilityEdits.set(entry,{before,after:visibilityState(t)})
 }catch(err){
  modeSwitch=true
  if(Undo.current_save)Undo.cancelEdit()
  t.v.off=before.off;t.scope.off=new Set(before.off);t.v.hiddenCompanions=before.extra
  modeSwitch=false
  apply(t,false,true)
  throw err
 }finally{modeSwitch=false}
}
function nativeVisibility(t,a,entry,undo){
 const sc=t.scope
 if(!sc?.ready||!t.v.options.length||!a||a.outliner||t.tree!==sc.ts)return false
 // Switching outfits does not add an undo step. Replay the original eye
 // edits even if their branch is currently closed.
 const history=entry&&t.visibilityEdits.get(entry)
 const before=visibilityState(t)
 if(history){
  const view=history[undo?'before':'after']
  t.v.off=view.off;t.isolate=view.isolate;t.v.hiddenCompanions=view.extra
 }else if(a.isolate_selection){
  t.isolate=isolation(t,Project.only_hidden_elements)
 }else{
  // Eye drags use full undo copies, keyboard toggles use partial copies.
  // Only store the top of a cascade. This preserves any independent hides
  // underneath it, and also hides the other outfits when switching later.
  const changes=new Map()
  const groups=Array.isArray(a.groups)?a.groups:[]
  const elements=Array.isArray(a.elements)?a.elements:[]
  const bulk=t.v.hiddenCompanions
  const pending=bulk&&new Set(bulk.trigger)
  for(const e of [...groups,...elements]){
   const id=e.uuid,r=t.tree.byId.get(id)
   if(!r||r.e!==e||r.parent?.e!==(e.parent instanceof Group?e.parent:undefined)||r.group&&r.name!==e.name)return false
   if((sc.mask.has(id)||sc.parents.has(id))&&e.visibility!==t.snap.current(id))changes.set(id,r)
   else if(e.visibility&&pending?.has(id))changes.set(id,r)
  }
  if(!changes.size)return false
  const off=new Set(t.v.off)
  // An individual eye edit takes ownership of that cube from a pending H.
  if(bulk){
   const trigger=bulk.trigger.filter(id=>!changes.has(id)),ids=bulk.ids.filter(id=>!changes.has(id))
   t.v.hiddenCompanions=trigger.length||ids.length?{trigger,ids}:undefined
  }
  let isolate=t.isolate
  for(const [id,r] of changes){
   if(sc.mask.has(id)&&!t.snap.visible(id))continue
   if(r.parent?.chain.some(k=>changes.has(k)))continue
   if(r.e.visibility){
    off.delete(id)
    if(isolate?.has(id)){
     if(isolate===t.isolate)isolate=new Set(isolate)
     isolate.delete(id)
    }
   }else off.add(id)
  }
  t.isolate=isolate;t.v.off=[...off]
 }
 if(entry&&!history)t.visibilityEdits.set(entry,{before,after:visibilityState(t)})
 sc.off=new Set(t.v.off)
 apply(t,false,true)
 return true
}
function apply(t,rebuild=false,refresh=false){
 if(modeSwitch||!t||t.readonly)return
 modeSwitch=true
 try{
  const ts=discover(t),sol=V.solve(t.v)
  const sc=rebuild||t.scope?.ts!==ts?indexScope(t,ts,sol):t.scope
  const {mask,ordered,covered,off}=sc,dirty=new Set()
  // Evaluate bindings in outliner order. A nested switch never reopens
  // its parent, even during a local preview or a Shift overlay.
  for(const m of ordered){
   const id=m.source||m.id,view=sol.states.get(id),r=ts.byId.get(m.id)
   m.uses=sol.owners.get(id);m.shared=view.shared
   const mouth=sol.mouths.has(id)
   m.normalShown=(!m.parent||m.parent.normalShown)&&(mouth?view.collectionOn:view.active)
   m.normal=m.normalShown&&view.active
   let picked=view.active
   if(r.wrap&&t.temp.has(r.parent.id))picked=view.collectionOn&&t.temp.get(r.parent.id)===m.id
   m.shown=!!t.spread||(!m.parent||m.parent.shown)&&(mouth?view.collectionOn:picked)
   m.active=!!t.spread||m.shown&&picked
   if(mouth&&m.id===id)sol.mouths.set(id,!t.spread&&m.active?-1:0)
  }
  if(!t.spread)dropSpread(t)
  updateMouthPose(t,ts,sol)
  placeSpread(t,ts,sc,sol)
  const shownIn=(id,normal=false)=>{
   const m=mask.get(id)
   if(!m||!(normal?m.normalShown:m.shown))return false
   return !sol.mouths.has(m.source||m.id)||(t.v.base[id]?.[0]??ts.byId.get(id)?.e.visibility!==false)
  }
  const visible=id=>shownIn(id)
  // Keep the outliner and editing locks tied to the branch. Hiding an
  // item by hand must leave its eye and its prefix accessible.
  const hidden=id=>off.size&&(off.has(id)||ts.byId.get(id)?.chain.some(k=>off.has(k)))
  const normal=id=>shownIn(id,true)&&!hidden(id)
  const current=id=>(!covered.has(id)||visible(id))&&!hidden(id)&&!t.isolate?.has(id)
  t.snap={sol,mask,covered,visible,normal,current}
  const unlocked=new Set([t.unlock])
  if(t.unlock){
   const name=ts.byId.get(t.unlock)?.name||''
   const mirror=name.replace(/Left|Right/g,k=>k==='Left'?'Right':'Left')
   if(mirror!==name){
    const mates=ts.groups.filter(r=>r.name===mirror&&mask.get(r.id)?.shared&&visible(r.id))
    if(mates.length===1)unlocked.add(mates[0].id)
   }
  }
  const changed=[]
  function sync(e,shown,locked,force){
   const was=e.visibility!==false,flip=!!e.locked!==locked
   if(!!shown===was&&!flip&&!force)return
   if(was!==!!shown)e.visibility=!!shown
   if(flip)e.locked=locked
   if('lock_visibility_snapshot' in e)e.lock_visibility_snapshot=locked?!!shown:undefined
   if(e instanceof Cube&&e.mesh){
    e.preview_controller.updateVisibility(e)
    if(shown&&!e.mesh.grid_box&&e.preview_controller.updatePixelGrid&&
      (Modes.paint&&settings.painting_grid?.value||Modes.edit&&settings.pixel_grid?.value))e.preview_controller.updatePixelGrid(e)
   }
   changed.push(e)
  }
  if(!sc.ready){
   t.write=new Set()
   for(const [e,base] of t.last){
    if(ts.byId.get(e.uuid)?.e!==e){t.last.delete(e);continue}
    if(!covered.has(e.uuid)){sync(e,base[0],base[1],false);t.last.delete(e)}
   }
   for(const id of Object.keys(t.v.base))if(!covered.has(id)&&ts.byId.has(id))delete t.v.base[id]
  }
  for(const m of ordered){
   const editable=t.unlock?unlocked.has(m.id):!m.shared&&(!m.parent||m.parent.editable)
   if(refresh||!sc.ready||editable!==m.editable||m.active!==m.was||m.shown!==m.wasShown)dirty.add(m)
   m.editable=editable;m.was=m.active;m.wasShown=m.shown
  }
  for(const m of dirty)for(const r of m.rows){
   const {id,e,group}=r
   const base=t.v.base[id]??t.last.get(e)??[e.visibility!==false,!!e.locked]
   if(!sc.ready){t.v.base[id]=base;t.last.set(e,base)}
   const shown=current(id),locked=!!(base[1]||!visible(id)||sol.mouths.has(m.id)&&!m.active||(!group&&!m.editable))
   sync(e,shown,locked,(!sc.ready||refresh)&&e.mesh&&e.mesh.visible!==shown)
   if(!group){if(!locked)t.write.add(id);else t.write.delete(id)}
  }
  sc.ready=true
  outline?.sync(t,rebuild)
  const all=stillAll(t)
  if(t.v.options.length&&prune(t)&&typeof updateSelection==='function')updateSelection()
  if(all)rememberAll(t)
  if(Outliner.syncNodeDomState){for(const e of changed)if(document.getElementById(e.uuid))Outliner.syncNodeDomState(e)}
  else if(changed.length)Canvas.updateVisibility()
 }finally{modeSwitch=false}
}
function prune(t,visibleOnly=false){
 let changed=false
 for(const e of [...Cube.selected])if(!allowed(t,e,!visibleOnly)){e.unselect();changed=true}
 for(const g of [...(Group.multi_selected||[])]){
  const r=t.tree?.byId.get(g.uuid)
  if((r?.wrap&&!outline?.expanded())||g.locked||visibleOnly&&!g.visibility||r&&t.snap?.covered.has(r.id)&&!t.snap.visible(r.id)){
   if(typeof g.unselect==='function')g.unselect();changed=true
  }
 }
 return changed
}
function allowed(t,e,includeHidden=false){
 if(!e||e.locked||!includeHidden&&e.visibility===false)return false
 for(let g=e.parent;g instanceof Group;g=g.parent)if(g.locked||!includeHidden&&g.visibility===false)return false
 return t.snap?.covered.has(e.uuid)?t.write.has(e.uuid):!t.unlock
}
function change(v,msg,nav=false,create=null,existing=[]){
 const t=state()
 if(t?.spread)throw Error('请先收回差分')
 if(!t||paintActive)throw Error('请结束笔画后再切换')
 V.solve(v)
 const old=t.v,oldTemp=new Map(t.temp)
 const edit=!nav,aspects=create?{outliner:true,elements:[],groups:existing.slice(),textures:[],bitmap:true,selection:true}:{}
 if(edit&&Undo.current_save)throw Error('请先完成当前编辑')
 if(edit){v.base={...v.base};Undo.initEdit(aspects)}
 try{
  if(create){
   modeSwitch=true
   try{create(aspects);t.tree=null;V.solve(v)}finally{modeSwitch=false}
  }
  t.unlock='';t.v=v
  if(edit)t.indexed=null
  apply(t,edit)
  if(edit){
   modeSwitch=true
   try{Undo.finishEdit('Morph · '+msg)}finally{modeSwitch=false}
   const entry=Undo.history[Undo.index-1]
   t.edits.set(entry,{before:V.copy(old),after:V.copy(v),beforeTemp:oldTemp,afterTemp:new Map(t.temp)})
  }
 }catch(err){
  if(edit&&Undo.current_save)Undo.cancelEdit(!!create)
  t.v=old;t.temp=oldTemp;t.tree=null;apply(t,true);throw err
 }
 Project.saved=false;render();note(msg)
}
function availableSets(t){
 const ts=tree(t)
 return (Project.collections||[]).map(c=>{
  const children=c.children.map(k=>typeof k==='string'?k:k.uuid).filter(id=>ts.byId.get(id)?.group)
  return {uuid:c.uuid,name:c.name,children,count:children.length,existing:t.v.options.some(o=>o.collection===c.uuid)}
 })
}
function establish(t,selection){
 if(t!==state())return
 const ts=tree(t),first=!t.v.source
 let v=V.copy(t.v)
 if(first&&!selection&&['Ofi_UpBody','Sau_UpBody','Def_UpBody','Nof_Tail','GlassCycle','CustomMouth'].every(n=>ts.groups.some(g=>g.name===n)))v=V.mio(ts.all)
 if(first)v.source=selection?'collection':'prefix'
 if(selection)V.importCollections(v,availableSets(t).filter(c=>selection.includes(c.uuid)),ts.all)
 V.scan(v,ts.groups)
 if(first)V.initialVisibility(v,ts.all)
 change(v,'')
}
function render(){
 if(!container)return
 const t=state()
 if(uiState!==t){container.hidden=true;panel.setAttribute('aria-expanded','false')}
 panel.hidden=!Project
 const current=t?.v.options.find(o=>o.slot&&o.on&&V.page(o)==='outfit')||t?.v.options.find(o=>o.on)
 const paused=!!t?.temp.size
 panel.classList.toggle('mv-suspended',paused)
 if(paused){container.hidden=true;panel.setAttribute('aria-expanded','false')}
 panel.textContent=t?.spread?'差分 · 已展开 ▴':paused?'差分已暂停 ↶':t?.unlock?'结束共用编辑 ▴':'差分'+(current?' · '+current.name:'')+' ▴'
 panel.title=t?.spread?'差分过滤器 · Esc 收回':paused?'恢复差分 · Esc':t?.unlock?'点击结束编辑':'差分过滤器 · 右键从选组新建'
 if(!Project)container.hidden=true
 if(ui&&uiState===t&&paused)return
 if(ui&&uiState===t&&!t.readonly){ui.render();return}
 ui?.destroy();ui=null;container.replaceChildren();uiState=t
 if(!t||t.readonly){container.textContent=t?'此配置版本无法编辑，保留原数据':'打开模型后可创建差分';return}
 ui=mountVariants(container,V,{
  get:()=>t.v,set:change,note,selection,
  initialize:()=>establish(t),collections:()=>availableSets(t),importSets:ids=>establish(t,ids),
  rows:()=>tree(t).groups,
  create:(groups,name)=>createVariant(t,groups,name),
  duplicate:(o,name,branch)=>copyVariant(t,o,name,branch),
  explode:()=>toggleSpread(t),exploded:()=>!!t.spread,
  rename:(o,name)=>renameVariant(t,o,name),
  remove:o=>renameVariant(t,o,null),
  shared:()=>t.unlock,
  unlock:id=>{if(paintActive)return;t.unlock=id;apply(t);render()}
 })
}
function save({model}){
 const t=state();if(!t)return
 if(!t.readonly&&!modeSwitch&&(!t.tree||t.tree.ng!==Group.all.length||t.tree.nc!==Cube.all.length||t.tree.groups.some(r=>r.name!==r.e.name||r.parent?.e!==(r.e.parent instanceof Group?r.e.parent:undefined)))){t.tree=null;apply(t,true);render()}
 if(t.readonly){model.morph_variants=t.raw;return}
 if(!t.v.source&&!t.v.options.length){delete model.morph_variants;return}
 model.morph_variants=V.copy(t.v)
 function clean(g){
  const b=t.v.base[g.uuid]
  if(b){g.locked=b[1];if(!b[1])delete g.locked}
  if(!t.temp.size&&!t.spread&&!t.isolate)return
  const covered=t.snap.covered.has(g.uuid)
  if(!covered&&!t.isolate?.has(g.uuid))return
  const show=!covered||t.snap.normal(g.uuid)
  if(show&&!t.tree.byId.get(g.uuid)?.group)delete g.visibility
  else g.visibility=show
 }
 for(const e of [...model.elements||[],...model.groups||[]])clean(e)
}
function loaded({model}){
 if(!Project)return
 const t=state();dropSpread(t);t.spread=false;t.tree=null;t.temp.clear();t.isolate=null;t.allSelection=null
 try{
  t.v=model.morph_variants?V.assertDoc(V.copy(model.morph_variants)):V.fresh()
  if(model.morph_variants)t.v.source??='prefix'
  const bulk=t.v.hiddenCompanions
  if(bulk&&(!Array.isArray(bulk.trigger)||!Array.isArray(bulk.ids)))delete t.v.hiddenCompanions
  t.readonly=false;apply(t,true)
 }
 catch(err){t.raw=model.morph_variants;t.readonly=true;outline?.sync(null);note(err.message)}
 render()
}
function patch(obj,key,fn){
 const prev=obj[key]
 if(typeof prev!=='function')return
 function wrapped(...args){return fn.call(this,prev,args)}
 obj[key]=wrapped
 dispose.push(()=>{if(obj[key]===wrapped)obj[key]=prev})
}
const active=()=>{const t=Project&&states.get(Project);return t?.v.options.length&&!t.readonly?t:null}
// Large per-face UV selections can mount thousands of interactive nodes.
// Outside the UV viewport, batch the unselected outlines into a single layer.
// Only the render pass sees the reduced list. UV commands always get all cubes.
function installUVOverview(){
 const vm=typeof UVEditor!=='undefined'&&UVEditor.vue,viewport=vm?.$refs?.viewport
 if(!viewport||!vm._render||!vm.getDisplayedUVElements||!vm.$nextTick||!vm.uv_revisions)return
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d')
 if(!ctx)return
 layer.className='mv-uv-overview'
 layer.style.cssText='position:absolute;pointer-events:none;z-index:2'
 let editing=null,revision=0
 function enter(){
  if(!layer.isConnected)return
  editing=active()?.allSelection
  vm.$forceUpdate()
 }
 viewport.addEventListener('pointerenter',enter)
 dispose.push(()=>{
  viewport.removeEventListener('pointerenter',enter)
  revision++;layer.remove();vm.$forceUpdate()
 })
 function draw(frame,list,scale,width,height,tex){
  const sample=frame.querySelector('.cube_uv_face')
  if(!sample)return false
  const style=getComputedStyle(sample),ratio=Math.min(window.devicePixelRatio||1,2)
  const w=Math.ceil((width+4)*ratio),h=Math.ceil((height+4)*ratio)
  if(layer.width!==w)layer.width=w
  if(layer.height!==h)layer.height=h
  layer.style.left=layer.style.top='-2px'
  layer.style.width=(width+4)+'px';layer.style.height=(height+4)+'px'
  ctx.setTransform(ratio,0,0,ratio,ratio*2,ratio*2)
  ctx.clearRect(-2,-2,width+4,height+4)
  ctx.fillStyle=style.backgroundColor;ctx.strokeStyle=style.borderColor
  const border=parseFloat(style.borderLeftWidth)||1
  ctx.lineWidth=border
  for(let i=1;i<list.length;i++)for(const key in list[i].faces){
   const face=list[i].faces[key]
   if(face.texture===null||tex!=0&&face.getTexture()!=tex)continue
   const [x,y,u,v]=face.uv
   const left=Math.min(x,u)*scale-1,top=Math.min(y,v)*scale-1
   const a=Math.max(Math.abs(x-u)*scale+2,border*2),b=Math.max(Math.abs(y-v)*scale+2,border*2)
   ctx.fillRect(left,top,a,b)
   ctx.strokeRect(left+border/2,top+border/2,a-border,b-border)
  }
  if(layer.parentNode!==frame)frame.appendChild(layer)
  return true
 }
 patch(vm,'_render',function(prev,args){
  const id=++revision,t=active(),frame=vm.$refs.frame,list=vm.mappable_elements
  const width=vm.inner_width,height=vm.inner_height
  if(!t?.allSelection||editing===t.allSelection||vm.mode!=='uv'||vm.display_uv!=='selected_elements'||
     !frame||!list||list.length<256||!width||!height||width*height>4000000||viewport.matches(':hover')||
     !list.every(e=>e instanceof Cube&&!e.box_uv&&!UVEditor.getSelectedFaces(e).length)){
   layer.remove()
   return prev.apply(this,args)
  }
  const scale=width/vm.uv_resolution[0],tex=vm.texture
  for(const e of list)void vm.uv_revisions[e.uuid]
  const original=vm.getDisplayedUVElements
  vm.getDisplayedUVElements=()=>[list[0]]
  let result
  try{result=prev.apply(this,args)}finally{vm.getDisplayedUVElements=original}
  vm.$nextTick(()=>{
   if(revision!==id||!frame.isConnected)return
   if(!draw(frame,list,scale,width,height,tex)){
    editing=t.allSelection
    vm.$forceUpdate()
   }
  })
  return result
 })
}
function protect(){
 installUVOverview()
 // Undo belongs to a project and is absent on the welcome screen.
 if(typeof BarItems!=='undefined'&&BarItems.undo)patch(BarItems.undo,'onClick',function(prev,args){
  if(cancelSpreadUndo())return
  return prev.apply(this,args)
 })
 // Native Shift on a cube in the outliner goes through the element range
 // selector. Send only direct variant children to the same group action as 3D.
 patch(Cube.prototype,'select',function(prev,args){
  const [e,fromTree]=args,t=active()
  if(t&&fromTree===true&&!modeSwitch&&(e?.shiftKey||typeof Pressing!=='undefined'&&Pressing.overrides?.shift)&&this.parent instanceof Group){
   const g=this.parent,r=t.tree?.byId.get(g.uuid)
   if(r?.p&&t.snap.mask.has(r.id)&&allowed(t,this))return g.select(e,false)
  }
  return prev.apply(this,args)
 })
 patch(Group.prototype,'select',function(prev,args){
  const t=active(),event=args[0]
  if(!t||modeSwitch||!(event?.shiftKey||typeof Pressing!=='undefined'&&Pressing.overrides?.shift))return prev.apply(this,args)
  const r=t.tree?.byId.get(this.uuid)
  if(!r?.p||!t.snap.mask.has(r.id)||this.locked||this.visibility===false)return prev.apply(this,args)
  const tail=this.name.slice(r.p.length+1)
  let target=this
  for(let parent=this.parent;parent instanceof Group;parent=parent.parent){
   if(parent.name===tail){target=parent;break}
  }
  // A Shift range would reselect siblings between the old group and the target.
  const modifiers={ctrlOrCmd:true,shiftKey:false,which:event?.which}
  for(const g of [...Group.multi_selected])if(g===this&&target!==this)g.unselect(false)
  if(!Group.multi_selected.includes(target)||!target.directly_selected)prev.call(target,modifiers,false)
  else updateSelection()
  return target
 })
 guardTemplates()
 patch(Painter,'startPaintToolCanvas',function(prev,args){
  const [hit]=args,t=active(),src=hit?.element
  if(t&&hit?.intersects&&src instanceof Cube&&!src.faces[hit.face]?.getTexture()&&requestTexture(t,src,null))return
  return prev.apply(this,args)
 })
 const outlinerAction=typeof SharedActions!=='undefined'&&SharedActions.actions?.select_all?.find(x=>x.subject==='outliner')
 if(outlinerAction)patch(outlinerAction,'run',function(prev,args){
  const t=active()
  if(!t||modeSwitch||!(Modes.edit||Modes.paint))return prev.apply(this,args)
  if(selectVariantCubes(t))return
  const result=prev.apply(this,args)
  if(prune(t,true))updateSelection()
  t.allSelection=null
  if(Cube.all.every(e=>e.selected||!allowed(t,e)))rememberAll(t)
  return result
 })
 else if(typeof BarItems!=='undefined'&&BarItems.select_all)patch(BarItems.select_all,'click',function(prev,args){
  const result=prev.apply(this,args),t=active()
  if(t&&!modeSwitch){
   if(prune(t,true))updateSelection()
   t.allSelection=null
   if((Modes.edit||Modes.paint)&&Cube.all.every(e=>e.selected||!allowed(t,e)))rememberAll(t)
  }
  return result
 })
 if(typeof BarItems!=='undefined'&&BarItems.toggle_visibility)patch(BarItems.toggle_visibility,'onChange',function(prev,args){
  const t=active()
  if(t&&(Modes.edit||Modes.paint)&&!modeSwitch&&!Undo.current_save&&stillAll(t))return toggleAllVisibility(t)
  return prev.apply(this,args)
 })
 patch(Painter,'getMirrorElement',function(prev,args){
  const t=active(),[src,axes]=args
  if(!t||!(src instanceof Cube))return prev.apply(this,args)
  if(!allowed(t,src))return false
  const centers=this.mirrorCenters?.(axes)||Array(3).fill(Format.centered_grid?0:8)
  const near=(x,y)=>Math.abs(x-y)<0.01,xyz=[0,1,2]
  if(xyz.every(i=>axes[i]?near(src.from[i]+src.to[i],centers[i]*2):!src.rotation[i]))return src
  let matches=Cube.all.filter(e=>allowed(t,e)&&near(src.inflate,e.inflate)&&xyz.every(i=>axes[i]?
   near(src.to[i]+e.from[i],centers[i]*2)&&near(src.size(i),e.size(i))&&near(src.rotation[i],e.rotation[i]):
   near(src.from[i],e.from[i])&&near(src.to[i],e.to[i])))
  const owners=e=>{
   const m=t.snap.mask.get(e.uuid)
   if(!m)return ''
   const path=[]
   for(let part=m;part;part=part.parent){
    const key=part.uses.filter(o=>part.active&&!part.normal||t.snap.sol.on.has(o.id)).map(o=>o.id).sort().join('|')
    if(path.at(-1)!==key)path.push(key)
   }
   return path.join('/')
  }
  const scope=owners(src)
  matches=matches.filter(e=>owners(e)===scope)
  if(matches.length>1){
   const opposite=x=>x.replace(/left|right/ig,z=>z.toLowerCase()==='left'?'right':'left').toLowerCase()
   const same=matches.filter(e=>opposite(src.parent.name||'')===(e.parent.name||'').toLowerCase())
   if(same.length===1)return same[0]
  }
  if(matches.length!==1){warn('未找到唯一的同款镜像面，只画源侧');return false}
  return matches[0]
 })
 patch(Painter,'getMirrorPaintTargets',function(prev,args){
  const t=active(),src=this.current?.element
  if(!t)return prev.apply(this,args)
  if(src&&!allowed(t,src))return []
  return prev.apply(this,args).filter(hit=>!hit.element||allowed(t,hit.element)&&(!hit.element.faces?.[hit.face]?.getTexture||hit.element.faces[hit.face].getTexture()===args[0]))
 })
 patch(Painter,'startPaintTool',function(prev,args){
  const t=active(),src=args[5]?.element
  if(t&&src&&!allowed(t,src)){this.paint_stroke_canceled=true;warn('请先解锁共用件或切换到对应款式');return}
  if(t&&requestTexture(t,src,args[0])){this.paint_stroke_canceled=true;return}
  if(t){paintActive=true;startGuard(t,args[0])}
  try{return prev.apply(this,args)}catch(err){paintActive=false;guard=null;throw err}
 })
 patch(Painter,'movePaintTool',function(prev,args){
  const t=active(),src=args[6]?.element
  if(t&&src&&!allowed(t,src))return
  return prev.apply(this,args)
 })
 patch(Painter,'useBrushlike',function(prev,args){
  const t=active(),src=this.current?.element
  if(t&&src&&!allowed(t,src))return
  return prev.apply(this,args)
 })
 patch(Painter,'stopPaintTool',function(prev,args){
  try{endGuard();return prev.apply(this,args)}finally{paintActive=false;guard=null}
 })
}
let guard=null
function warn(m){if(Date.now()-latest>1700){note(m);latest=Date.now()}}
function startGuard(t,tex){
 guard=null
 if(!tex?.canvas||tex.layers_enabled)return
 const {width:w,height:h}=tex.canvas
 if(!w||!h||w*h>16777216)return
 const ctx=tex.canvas.getContext('2d'),sx=w/tex.getUVWidth(),sy=tex.display_height/tex.getUVHeight(),mask=new Uint8Array(w*h)
 for(const e of Cube.all){
  if(!t.snap.covered.has(e.uuid)||allowed(t,e))continue
  for(const f of Object.values(e.faces)){
   if(f.getTexture()!==tex)continue
   const [a,b,c,d]=f.uv
   if(a===c||b===d)continue
   const x=Math.max(0,Math.floor(Math.min(a,c)*sx)),x2=Math.min(w,Math.ceil(Math.max(a,c)*sx))
   if(x>=x2)continue
   for(let frame=0;frame<(tex.frameCount||1);frame++){
    const dy=frame*tex.display_height,top=Math.max(0,dy+Math.floor(Math.min(b,d)*sy)),bottom=Math.min(h,dy+Math.ceil(Math.max(b,d)*sy))
    for(let y=top;y<bottom;y++)mask.fill(1,y*w+x,y*w+x2)
   }
  }
 }
 guard={ctx,tex,mask,w,h,old:ctx.getImageData(0,0,w,h)}
}
function endGuard(){
 if(!guard)return
 const {ctx,tex,mask,w,h,old}=guard
 if(tex.canvas.width!==w||tex.canvas.height!==h)return
 const now=ctx.getImageData(0,0,w,h),a=new Uint32Array(now.data.buffer),b=new Uint32Array(old.data.buffer)
 let n=0
 for(let i=0;i<mask.length;i++)if(mask[i]&&a[i]!==b[i]){a[i]=b[i];n++}
 if(n){ctx.putImageData(now,0,0);tex.updateChangesAfterEdit?.();warn('保护了 '+n+' 个其他款式或共用件使用的像素')}
}
function boot(){
 css=Blockbench.addCSS(MV_CSS)
 panel=document.createElement('button');panel.type='button';panel.id='mv-trigger'
 const bar=document.querySelector('#status_bar')
 if(bar)bar.insertBefore(panel,bar.querySelector('.f_right')||bar.lastElementChild)
 else{document.body.append(panel);panel.classList.add('mv-fallback')}
 container=document.createElement('div');container.id='mv-bb';document.body.append(container);container.hidden=true
 function position(){
  const rect=panel.getBoundingClientRect()
  container.style.right=Math.max(6,Math.min(innerWidth-Math.min(324,innerWidth*.96)-6,innerWidth-rect.right))+'px'
  container.style.bottom=Math.max(8,innerHeight-rect.top+5)+'px'
 }
 function open(flag){if(flag){ui?.reset();position()}container.hidden=!flag;panel.setAttribute('aria-expanded',String(flag))}
 panel.onclick=()=>{const t=state();if(t?.temp.size){resumeFilter(t);return}if(t?.unlock){t.unlock='';apply(t);render()}else open(container.hidden)}
 panel.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();if(state()?.temp.size||state()?.spread)return;if(!state()?.v.source){open(true);return}try{ui?.edit()}catch(err){note(err.message)}}
 const outside=e=>{if(!container.hidden&&!container.contains(e.target)&&!panel.contains(e.target)&&!document.querySelector('dialog.mv[open]'))open(false)}
 const esc=e=>{
  if(active()?.spread&&!e.target?.closest?.('input,textarea,[contenteditable=true]')&&!document.querySelector('dialog[open]')&&!Blockbench.hasFlag('renaming')){
   if(e.key==='Escape'||(e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.code==='KeyZ'&&cancelSpreadUndo()){
    e.stopImmediatePropagation();e.preventDefault()
    if(e.key==='Escape')toggleSpread(active())
    return
   }
  }
  if(e.key==='Escape'&&active()?.temp.size&&!e.target?.closest?.('input,textarea,[contenteditable=true]')&&!document.querySelector('dialog[open]')&&!Blockbench.hasFlag('renaming')){
   e.stopPropagation();e.preventDefault();resumeFilter(active());return
  }
  if(e.key==='Escape'&&!container.hidden&&!document.querySelector('dialog.mv[open]')){open(false);e.stopPropagation()}}
 document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',esc,true);window.addEventListener('resize',position)
 dispose.push(()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',esc,true);window.removeEventListener('resize',position)})
 event(Codecs.project,'compile',save);event(Codecs.project,'parsed',loaded)
 event(Blockbench,'select_project',()=>{const p=Project;queueMicrotask(()=>{if(Project===p&&container){const t=state();if(t&&!t.readonly){t.tree=null;apply(t,true)}else outline?.sync(null);render()}})})
 event(Blockbench,'close_project',e=>{if(e?.project){dropSpread(states.get(e.project));clearMouth(states.get(e.project));states.delete(e.project)}})
 event(Blockbench,'update_selection',()=>{const t=active();if(t&&!modeSwitch){modeSwitch=true;try{prune(t);if(!stillAll(t))t.allSelection=null}finally{modeSwitch=false}}})
 function changed(name,ev){
  if(!Project||modeSwitch)return
  const t=states.get(Project)
  if(!t||t.readonly)return
  const item=ev?.entry&&t.edits.get(ev.entry)
  if(item){
   t.unlock='';t.v=V.copy(item[name==='undo'?'before':'after']);t.temp=new Map(item[name==='undo'?'beforeTemp':'afterTemp']);t.tree=null
   apply(t,true);render();return
  }
  const a=ev?.aspects||ev?.entry?.post?.aspects
  const entry=ev?.entry||Undo.history[Undo.index-1]
  if(!paintActive&&t.tree&&nativeVisibility(t,a,entry,name==='undo'))return
  const structure=!t.tree||a?.outliner||a?.groups?.length||a?.group||!a||t.tree.ng!==Group.all.length||t.tree.nc!==Cube.all.length
  if(structure||a?.elements?.some?.(e=>t.tree.byId.get(e.uuid)?.parent?.e!==(e.parent instanceof Group?e.parent:undefined))){
   t.tree=null
   if(!paintActive){apply(t,true);render()}
  }else if(t.v.options.length&&a?.elements?.length&&!paintActive){
   if(a.elements.some(e=>t.snap.covered.has(e.uuid)&&(e.visibility!==t.snap.current(e.uuid)||e.locked===t.write.has(e.uuid))))apply(t,true)
  }

 }
 for(const name of ['finished_edit','undo','redo'])event(Blockbench,name,e=>changed(name,e))
 outline=installVariantTree();protect();if(Project)apply(state(),true);render()
}
function unload(){
 const suspended=Project&&(states.get(Project)?.temp.size||states.get(Project)?.spread)
 for(const t of states.values())if((t.temp.size||t.spread)&&t.snap){
  dropSpread(t);t.spread=false
  for(const e of t.last.keys())if(t.snap.covered.has(e.uuid))e.visibility=t.snap.normal(e.uuid)&&!t.isolate?.has(e.uuid)
  t.temp.clear()
 }
 if(suspended)apply(states.get(Project),true)
 for(const t of states.values())clearMouth(t)
 materialDialog?.remove();materialDialog=null
 for(const fn of dispose.splice(0).reverse())try{fn()}catch{}
 for(const t of states.values())restore(t,false)
 states.clear();ui?.destroy();container?.remove();container=null;panel?.remove();css?.delete()
}
Plugin.register('morph_variants',{title:'Morph 差分过滤器',author:'Morph',description:'同骨架换装、共用部件与绘制镜像隔离',icon:'layers',version:'0.3.8',variant:'both',min_version:'5.0.0',onload:boot,onunload:unload})

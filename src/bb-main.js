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
function rememberAll(t,batch=null){
 t.allSelection={elements:Outliner.selected.slice(),groups:Group.multi_selected.slice(),batch}
}
function sameMembers(a,b){
 if(a.length!==b.length)return false
 for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
  const members=new Set(b)
  return members.size===a.length&&a.every(e=>members.delete(e))
 }
 return true
}
function stillAll(t){
 const s=t.allSelection
 return s&&sameMembers(Outliner.selected,s.elements)&&sameMembers(Group.multi_selected,s.groups)
}
// Read the tree once in parent-first order. A locked ancestor blocks a
// child even on versions where isEffectivelyLocked only checks the cube.
function buildSelectionBatch(t,ts){
 const allowedCubes=new Set(),parents=new Set(),blocked=new Set()
 let unlocked=0
 for(const r of ts.all){
  const e=r.e,parent=e.parent
  if(r.group){
   if(e.locked||e.visibility===false||blocked.has(parent))blocked.add(e)
   continue
  }
  if(e.locked||e.isEffectivelyLocked?.())continue
  unlocked++
  if(e.visibility===false||blocked.has(parent))continue
  if(t.snap?.covered.has(e.uuid)?!t.write.has(e.uuid):t.unlock)continue
  if(parent instanceof Group&&!r.parent&&!allowed(t,e))continue
  allowedCubes.add(e)
  for(let p=parent;p instanceof Group&&!parents.has(p);p=p.parent)parents.add(p)
 }
 return {allowedCubes,order:[...allowedCubes],parents,unlocked,roots:Outliner.root.filter(g=>parents.has(g))}
}
function releaseSelection(t){
 if(!t?.selectionIndex)return
 t.selectionIndex.vm.$destroy()
 t.selectionIndex=null
}
// A lazy computed value tracks BB's own reactive locks, visibility and
// parenting. Reading it after a change rebuilds once, even after a bulk H.
// Unobserved projects always run the direct scan.
function selectionBatch(t,ts){
 const elements=Outliner.elements,groups=Group.all
 let index=t.selectionIndex
 if(index&&(index.ts!==ts||index.elements!==elements||index.groups!==groups)){
  releaseSelection(t);index=null
 }
 if(!index){
  if(ts.nc!==Cube.all.length)return null
  if(!ts.groups||typeof Vue!=='function'||!Vue.prototype?.$destroy||
     !elements.__ob__||!groups.__ob__||!ts.all.every(r=>r.e.__ob__))return buildSelectionBatch(t,ts)
  const vm=new Vue({data:()=>({epoch:0}),computed:{batch(){
   void this.epoch
   return buildSelectionBatch(t,ts)
  }}})
  index=t.selectionIndex={vm,ts,elements,groups}
 }
 return index.vm.batch
}
// Use the native outliner action only. UV, texture, mesh and animation
// selections have their own commands, even when they share Ctrl+A.
function selectVariantCubes(t){
 const ts=t.tree,selected=Outliner.selected,groups=Group.multi_selected
 if(!ts||ts.nc!==Outliner.elements.length||ts.ng!==Group.all.length||
    !ts.nc||selected!==Project.selected_elements||!Array.isArray(groups)||
    typeof TickUpdates==='undefined'||!Undo.initSelection||!Undo.finishSelection)return false
 const batch=selectionBatch(t,ts)
 if(!batch)return false
 const {allowedCubes,parents,unlocked,roots}=batch
 // Preserve BB's select-all/unselect-all behavior for complete selections.
 if(unlocked&&selected.length===unlocked&&allowedCubes.size===unlocked&&!t.v.hiddenCompanions&&selected.every(e=>allowedCubes.has(e))){
  Undo.initSelection()
  unselectAllElements()
  t.allSelection=null
  Undo.finishSelection('Unselect all elements')
  return true
 }
 if(t.allSelection?.batch===batch&&stillAll(t))return true
 const next=selected.length?selected.filter(e=>allowedCubes.has(e)):batch.order
 const kept=selected.length?new Set(next):null
 if(kept)for(const e of allowedCubes)if(!kept.has(e))next.push(e)
 const same=selected.length===next.length&&(kept?.size||0)===next.length&&
  groups.length===roots.length&&roots.every((g,i)=>groups[i]===g)
 if(same){rememberAll(t,batch);return true}
 Undo.initSelection()
 const uv=UVEditor.selected_element_faces
 const faces=kept?.size?UVEditor.getSelectedFaces(next[0]).slice():[]
 for(const e of selected)if(!allowedCubes.has(e)){
  e.selected=false
  if(uv)delete uv[e.uuid]
 }
 for(const e of next)if(!kept?.has(e)){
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
 rememberAll(t,batch)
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
   if(!t.snap.covered.has(e.uuid)){
    e.visibility=!next
    e.preview_controller?.updateVisibility?.(e)
    if(Outliner.syncNodeDomState&&document.getElementById(e.uuid))Outliner.syncNodeDomState(e)
   }
   else if(next)off.add(e.uuid)
   else off.delete(e.uuid)
  }
  t.v.off=[...off];t.scope.off=off;t.v.hiddenCompanions=next
  apply(t,false,true)
  if(!Outliner.syncNodeDomState)Canvas.updateVisibility()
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
// BB Community observes "locked" on every mounted row. When the only
// lock-dependent control is the name, update that class in place. Leave
// advanced toggles, custom rows and all other watchers on the native path.
function updateFilterLock(e,locked){
 const row=Outliner.syncNodeDomState&&document.getElementById(e.uuid)
 const vm=row?.__vue__,watcher=vm?._watcher,el=row?.firstElementChild
 if(!watcher||vm.node!==e||!watcher.active||!el||vm.options?.show_advanced_toggles||
    typeof watcher.update!=='function'||el.querySelector('[toggle="locked"]')){
  e.locked=locked;return
 }
 const input=el.querySelector('input.cube_name')
 if(!input){e.locked=locked;return}
 const update=watcher.update,own=Object.hasOwn(watcher,'update')
 try{
  watcher.update=()=>{}
  e.locked=locked
 }finally{
  if(own)watcher.update=update
  else delete watcher.update
 }
 input.classList.toggle('locked',locked)
}
function apply(t,rebuild=false,refresh=false,prepared=null){
 if(modeSwitch||!t||t.readonly)return
 modeSwitch=true
 try{
  const ts=discover(t),sol=prepared||V.solve(t.v)
  if(t.selectionIndex){
   if(t.selectionIndex.ts!==ts||!t.v.options.length)releaseSelection(t)
   else t.selectionIndex.vm.epoch++
  }
  t.paintMasks=null;t.mirrorIndex=null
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
   if(flip)updateFilterLock(e,locked)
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
  if(!refresh||rebuild)outline?.sync(t,rebuild)
  const all=stillAll(t)
  const selectionChanged=t.v.options.length&&prune(t)&&typeof updateSelection==='function'
  if(selectionChanged)updateSelection()
  if(all&&!stillAll(t))rememberAll(t)
  if(Outliner.syncNodeDomState){
   if(!selectionChanged)for(const e of changed)if(document.getElementById(e.uuid))Outliner.syncNodeDomState(e)
  }else if(changed.length)Canvas.updateVisibility()
 }finally{modeSwitch=false}
}
function prune(t,visibleOnly=false){
 let changed=false
 const selected=Outliner.selected
 let keep
 for(let i=0;i<selected.length;i++){
  const e=selected[i]
  if(e instanceof Cube&&!allowed(t,e,!visibleOnly)){
   if(!keep)keep=selected.slice(0,i)
   e.selected=false
   if(UVEditor.selected_element_faces)delete UVEditor.selected_element_faces[e.uuid]
  }else if(keep)keep.push(e)
 }
 if(keep){
  selected.splice(0,selected.length,...keep)
  TickUpdates.selection=true;changed=true
 }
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
 const solution=V.solve(v)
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
  apply(t,edit,false,nav?solution:null)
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
 if(!t.readonly&&!t.v.source&&!t.v.options.length){delete model.morph_variants;return}
 if(!t.readonly&&!modeSwitch&&(!t.tree||t.tree.ng!==Group.all.length||t.tree.nc!==Cube.all.length||t.tree.groups.some(r=>r.name!==r.e.name||r.parent?.e!==(r.e.parent instanceof Group?r.e.parent:undefined)))){t.tree=null;apply(t,true);render()}
 if(t.readonly){model.morph_variants=t.raw;return}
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
 const t=state();releaseSelection(t);dropSpread(t);t.spread=false;t.tree=null;t.temp.clear();t.isolate=null;t.allSelection=null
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
const active=()=>{const t=Project?states.get(Project):null;return t?.v.options.length&&!t.readonly?t:null}
// A large UV view keeps the native nodes for selected faces and draws
// the rest once. Pointer hits forward to BB's own selection and drag tools.
function installUVOverview(){
 const vm=typeof UVEditor!=='undefined'&&UVEditor.vue,viewport=vm?.$refs?.viewport
 if(!viewport||!vm._render||!vm.getDisplayedUVElements||!vm.$nextTick||!vm.uv_revisions||
    !vm.dragFace||!vm.selectFace||!vm.resizeFace||!vm.rotateFace||!vm.$options?.components?.['uv-editor-element'])return
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d')
 if(!ctx)return
 const hover=document.createElement('div')
 hover.className='cube_uv_face uv_face'
 layer.className='mv-uv-overview'
 layer.style.cssText='position:absolute;pointer-events:none;z-index:2'
 let revision=0,view=null,target=null,cached=null,colors=null
 function clear(discard=false){
  view=null;target=null;layer.remove();hover.remove()
  if(discard)cached=null
 }
 function resetView(){revision++;clear(true)}
 event(Blockbench,'close_project',e=>{if(e?.project===cached?.project)resetView()})
 event(Blockbench,'select_project',()=>{resetView();vm.$forceUpdate()})
 event(Blockbench,'change_theme',()=>{colors=null;resetView();vm.$forceUpdate()})
 function hit(ev){
  if(!view||!layer.isConnected||vm.mode!=='uv'||view.project!==Project)return
  if(ev.target!==view.frame&&ev.target!==hover)return
  const point=ev.touches?.[0]||ev,rect=view.frame.getBoundingClientRect()
  const x=(point.clientX-rect.left)*view.width/rect.width,y=(point.clientY-rect.top)*view.height/rect.height
  const bucket=view.cells.get(Math.floor(y/32)*65536+Math.floor(x/32))
  if(!bucket)return
  let other
  for(let i=bucket.length-1;i>=0;i--){
   const f=bucket[i]
   if(x>=f.x&&y>=f.y&&x<f.right&&y<f.bottom){
    if(f.e.selected)return f
    if(view.all&&!other)other=f
   }
  }
  return other
 }
 function move(ev){
  if(!view||view.overlay||ev.buttons)return
  if(hover.contains(ev.target)&&ev.target!==hover)return
  const f=hit(ev)
  if(target===f)return
  target=f
  if(!f){hover.remove();return}
  hover.replaceChildren()
  const selected=UVEditor.getSelectedFaces(f.e).includes(f.key)
  hover.classList.toggle('unselected',!f.e.selected)
  hover.classList.toggle('selected',selected)
  if(selected)mountHandles(f)
  hover.style.left=f.x+'px';hover.style.top=f.y+'px'
  hover.style.setProperty('--width',f.right-f.x+'px')
  hover.style.setProperty('--height',f.bottom-f.y+'px')
  hover.title=vm.face_names[f.key]||''
  if(hover.parentNode!==view.frame)view.frame.appendChild(hover)
 }
 function mountHandles(f){
  // Use the editor's resize and rotation tools for the hovered selected
  // face. Only this face needs interactive handles during bulk UV edits.
  hover.textContent=vm.face_names[f.key]||''
  for(const [dx,dy,corner,rotation] of [[0,-1],[0,1],[-1,0],[1,0],[-1,-1,'nw',0],[1,-1,'ne',270],[-1,1,'sw',90],[1,1,'se',180]]){
   const h=document.createElement('div')
   h.className=corner?'uv_resize_corner uv_c_'+corner:'uv_resize_side '+(dx?'vertical':'horizontal')
   if(dx>0)h.style.left='var(--width)'
   if(dy>0)h.style.top='var(--height)'
   if(!dx)h.style.width='var(--width)'
   if(!dy)h.style.height='var(--height)'
   h.onmousedown=h.ontouchstart=ev=>vm.resizeFace(f.key,ev,dx,dy)
   if(corner&&f.e.faces[f.key].rotation===rotation){
    h.classList.add('main_corner')
    if(vm.cube_uv_rotation){
     const spin=document.createElement('div')
     spin.className='uv_rotate_field'
     spin.onmousedown=spin.ontouchstart=ev=>{ev.stopPropagation();vm.rotateFace(ev)}
     h.appendChild(spin)
    }
   }
   hover.appendChild(h)
  }
 }
 function press(ev){
  if(ev.button===1||hover.contains(ev.target)&&ev.target!==hover)return
  const f=hit(ev)
  const t=active()
  if(!t||!f||f.e.locked||(!f.e.selected&&(!view.all||!allowed(t,f.e))))return
  if(ev.type==='contextmenu')vm.selectFace(f.e,f.key,ev,true,false)
  else if(!ev.button){ev.preventDefault();vm.dragFace(f.e,f.key,ev)}
 }
 const handlers={pointermove:move,mousedown:press,touchstart:press,contextmenu:press,pointerleave:ev=>{if(ev.target===viewport){target=null;hover.remove()}}}
 for(const [k,fn] of Object.entries(handlers))viewport.addEventListener(k,fn,{capture:true,passive:false})
 dispose.push(()=>{
  for(const [k,fn] of Object.entries(handlers))viewport.removeEventListener(k,fn,true)
  resetView();vm.$forceUpdate()
 })
 function palette(frame){
  if(colors&&colors.mode===vm.mode)return colors
  const sample=document.createElement('div')
  sample.className='cube_uv_face uv_face'
  sample.style.visibility='hidden';frame.appendChild(sample)
  const style=getComputedStyle(sample)
  const border=parseFloat(style.borderLeftWidth)||1,stroke=style.borderLeftColor,fill=style.backgroundColor
  sample.classList.add('selected')
  const highlight=style.borderLeftColor
  sample.remove()
  return colors={mode:vm.mode,border,stroke,fill,highlight}
 }
 function attach(next){
  target=null;hover.remove()
  if(layer.parentNode!==next.frame)next.frame.appendChild(layer)
  view=cached=next
 }
 function draw(next){
  const {frame,list,scale,tex,ratio}=next
  const {left:originX,top:originY,width,height}=next.extent
  const {border,stroke,fill,highlight}=palette(frame)
  const w=Math.ceil((width+4)*ratio),h=Math.ceil((height+4)*ratio)
  if(layer.width!==w)layer.width=w
  if(layer.height!==h)layer.height=h
  layer.style.left=(originX-2)+'px';layer.style.top=(originY-2)+'px'
  layer.style.width=(width+4)+'px';layer.style.height=(height+4)+'px'
  ctx.setTransform(ratio,0,0,ratio,ratio*(2-originX),ratio*(2-originY))
  ctx.clearRect(originX-2,originY-2,width+4,height+4)
  ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=border
  const cells=next.cells=new Map(),selected=[]
  function paint(f){
   const {x,y,right,bottom}=f
   const first=Math.floor(x/32),last=Math.floor(right/32)
   if(!next.overlay)for(let row=Math.floor(y/32);row<=Math.floor(bottom/32);row++){
    for(let col=first;col<=last;col++){
     const id=row*65536+col
     let bucket=cells.get(id)
     if(!bucket)cells.set(id,bucket=[])
     bucket.push(f)
    }
   }
   ctx.fillRect(x,y,right-x,bottom-y)
   ctx.strokeRect(x+border/2,y+border/2,right-x-border,bottom-y-border)
  }
  for(const e of list){
   if(next.native.has(e))continue
   const faces=UVEditor.getSelectedFaces(e)
   for(const key in e.faces){
    const face=e.faces[key]
    if(face.texture===null||tex!=null&&tex!=0&&face.getTexture()!=tex)continue
    const [x,y,u,v]=face.uv,left=Math.min(x,u)*scale-1,top=Math.min(y,v)*scale-1
    const a=Math.max(Math.abs(x-u)*scale+2,border*2),b=Math.max(Math.abs(y-v)*scale+2,border*2)
    if(!(left>=originX-2&&top>=originY-2&&left+a<=originX+width+4&&top+b<=originY+height+4))continue
    const f={e,key,x:left,y:top,right:left+a,bottom:top+b}
    if(!next.overlay&&faces.includes(key))selected.push(f)
    else paint(f)
   }
  }
  ctx.strokeStyle=highlight
  for(const f of selected)paint(f)
  attach(next)
 }
 function renderSubset(prev,self,args,native){
  const original=vm.getDisplayedUVElements
  vm.getDisplayedUVElements=()=>native
  try{return prev.apply(self,args)}finally{vm.getDisplayedUVElements=original}
 }
 patch(vm,'_render',function(prev,args){
  const id=++revision,t=active()
  const overlay=vm.mode==='paint'&&vm.uv_overlay
  const all=overlay||vm.display_uv==='all_elements'
  if(!t||(!overlay&&vm.mode!=='uv')||(!all&&vm.display_uv!=='selected_elements')){
   if(view||cached)clear(true)
   return prev.apply(this,args)
  }
  const frame=vm.$refs.frame,list=all?vm.all_mappable_elements:vm.mappable_elements,width=vm.inner_width,height=vm.inner_height
  if(!frame||!list||list.length<128||!width||!height||width*height>4000000||Math.max(width,height)>4096){
   clear();return prev.apply(this,args)
  }
  const tex=vm.texture,scale=width/vm.uv_resolution[0],ratio=Math.min(window.devicePixelRatio||1,2)
  if(!Number.isFinite(scale)||scale<=0){clear();return prev.apply(this,args)}
  // BB may run a render before loadData resolves the selected texture.
  // Avoid rasterizing that transient selection with the wrong scale.
  const pending=!tex&&Texture.all.length>0&&!(all&&!vm.mappable_elements.length)
  const revs=vm.uv_revisions,entries=[],revisions=[]
  let faceCount=0
  let reuse=cached&&cached.all===all&&cached.overlay===overlay&&cached.tex===tex&&cached.width===width&&cached.height===height&&cached.ratio===ratio&&
    cached.scale===scale&&cached.list.length===list.length&&cached.project===Project
  for(let i=0;i<list.length;i++){
   const e=list[i]
   if(!(e instanceof Cube)||e.box_uv){clear();return prev.apply(this,args)}
   const rev=revs[e.uuid],faces=UVEditor.getSelectedFaces(e)
   if(faces.length)faceCount++
   // Face selection can change before BB publishes its next UV revision.
   const entry=faces.length?faces.join(','):''
   entries.push(entry);revisions.push(rev)
   if(reuse&&(cached.list[i]!==e||cached.revisions[i]!==rev||cached.entries[i]!==entry))reuse=false
  }
  if(reuse){
   const result=renderSubset(prev,this,args,[...cached.native])
   if(view!==cached||frame!==view?.frame||!layer.isConnected){
    const last=cached
    vm.$nextTick(()=>{if(id===revision&&frame.isConnected&&last.project===Project)attach({...last,frame})})
   }
   return result
  }
  const bulk=faceCount>32,native=new Set()
  let minX=0,minY=0,maxX=width,maxY=height
  for(let i=0;i<list.length;i++){
   const e=list[i]
   let live=!overlay&&!bulk&&!!entries[i]
   if(!live&&!pending)for(const k in e.faces){
    const face=e.faces[k]
    if(face.texture===null)continue
    const [x,y,u,v]=face.uv
    const x0=Math.min(x,u)*scale,x1=Math.max(x,u)*scale,y0=Math.min(y,v)*scale,y1=Math.max(y,v)*scale
    if(!(x0>=-width&&y0>=-height&&x1<=2*width&&y1<=2*height)){live=true;break}
    minX=Math.min(minX,x0);maxX=Math.max(maxX,x1)
    minY=Math.min(minY,y0);maxY=Math.max(maxY,y1)
   }
   if(live)native.add(e)
  }
  const extent={left:minX,top:minY,width:maxX-minX,height:maxY-minY}
  if(native.size===list.length||extent.width*extent.height>5000000){clear();return prev.apply(this,args)}
  const result=renderSubset(prev,this,args,[...native])
  const next={frame,all,overlay,list:list.slice(),scale,width,height,tex,native,revisions,entries,ratio,project:Project,bulk,extent}
  const commit=()=>{if(revision===id&&frame.isConnected&&next.project===Project)draw(next)}
  if(pending&&typeof TickUpdates!=='undefined'&&TickUpdates.selection)requestAnimationFrame(commit)
  else vm.$nextTick(commit)
  return result
 })
}
// Bucket by the candidate's lower corner. A mirrored interval starts at
// 2*center - source.max. Keep the exact tolerance and ownership checks below.
function mirrorCandidates(t,src,axes,centers){
 let idx=t.mirrorIndex
 const cell=x=>Math.floor(x*50)
 if(!idx||idx.count!==Cube.all.length){
  const maps=[new Map(),new Map(),new Map()]
  for(const e of Cube.all){
   for(let i=0;i<3;i++){
    const k=cell(e.from[i]),map=maps[i]
    let bucket=map.get(k)
    if(!bucket)map.set(k,bucket=[])
    bucket.push(e)
   }
  }
  idx=t.mirrorIndex={maps,count:Cube.all.length}
 }
 let best,size=Infinity
 for(let i=0;i<3;i++){
  const x=axes[i]?2*centers[i]-src.to[i]:src.from[i],map=idx.maps[i]
  const lo=cell(x-0.01),hi=cell(x+0.01)
  if(!Number.isSafeInteger(lo)||!Number.isSafeInteger(hi))return Cube.all
  const sets=[]
  let n=0
  for(let k=lo;k<=hi;k++){
   const b=map.get(k)
   if(b){sets.push(b);n+=b.length}
  }
  if(n<size){size=n;best=sets}
 }
 return best.length===1?best[0]:best.flat()
}
// A BB cube outline is a strip of sixteen points. Index each adjacent
// pair separately so no segment ever joins two different cubes.
function outlineIndices(count){
 const indices=new (count*16>65535?Uint32Array:Uint16Array)(count*30)
 for(let i=0,j=0;i<count;i++)for(let k=i*16;k<i*16+15;k++){
  indices[j++]=k;indices[j++]=k+1
 }
 return indices
}
// Preserve BB's per-object model-view precision. Pre-baking world
// positions produces z-fighting at coincident UV and grid boundaries.
function modelViews(){
 const mv=new THREE.Matrix4(),view=new THREE.Matrix4()
 let buffer,source,version,material,changed=false,dirtyBuffer=false
 function bind(geo,size){
  buffer=new THREE.InterleavedBuffer(new Float32Array(size*12),12)
  buffer.setUsage(THREE.DynamicDrawUsage)
  for(let i=0;i<3;i++)geo.setAttribute('mvRow'+i,new THREE.InterleavedBufferAttribute(buffer,4,i*4))
 }
 function begin(camera){
  changed=!view.equals(camera.matrixWorldInverse)
  view.copy(camera.matrixWorldInverse)
 }
 function put(first,count,world,dirty){
  if(!changed&&!dirty)return
  const m=mv.multiplyMatrices(view,world).elements,d=buffer.array
  for(let j=first*12,end=j+count*12;j<end;j+=12){
   d[j]=m[0];d[j+1]=m[4];d[j+2]=m[8];d[j+3]=m[12]
   d[j+4]=m[1];d[j+5]=m[5];d[j+6]=m[9];d[j+7]=m[13]
   d[j+8]=m[2];d[j+9]=m[6];d[j+10]=m[10];d[j+11]=m[14]
  }
  dirtyBuffer=true
 }
 function use(mat){
  if(dirtyBuffer){buffer.needsUpdate=true;dirtyBuffer=false}
  if(source!==mat||version!==mat.version||material.side!==mat.side){
   material?.dispose()
   material=mat.clone();source=mat;version=mat.version
   const prefix='attribute vec4 mvRow0, mvRow1, mvRow2;\nvec4 mvPoint(vec3 p){vec4 v=vec4(p,1.0);return vec4(dot(mvRow0,v),dot(mvRow1,v),dot(mvRow2,v),1.0);}\n'
   if(mat.isShaderMaterial){
    material.uniforms=mat.uniforms
    material.vertexShader=prefix+mat.vertexShader.replace('modelViewMatrix*vec4(position,1.0)','mvPoint(position)')
   }else{
    material.onBeforeCompile=shader=>{
     shader.vertexShader=prefix+shader.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=mvPoint(transformed); gl_Position=projectionMatrix*mvPosition;')
    }
    material.customProgramCacheKey=()=>'morph_selection_view'
   }
  }
  if(mat.color)material.color.copy(mat.color)
  if(mat.isLineBasicMaterial)material.linewidth=mat.linewidth
  material.opacity=mat.opacity;material.depthTest=mat.depthTest;material.depthWrite=mat.depthWrite
  return material
 }
 function release(){material?.dispose();material=source=buffer=null}
 return {bind,begin,put,use,release}
}
function selectionSurface(scene){
 const views=modelViews()
 const matrix=new THREE.Matrix4(),eligible=[]
 let mesh,capacity=0,slots=[],sorted=[],hidden=[],orderDirty=true
 function restore(){
  for(let i=0;i<hidden.length;i++)hidden[i].mask=1
  hidden.length=0
  if(mesh?.parent)mesh.parent.remove(mesh)
 }
 function release(){
  restore();mesh?.geometry.dispose()
  mesh=null;capacity=0;slots=[];sorted=[];eligible.length=0;views.release()
 }
 function allocate(n,material){
  mesh?.geometry.dispose()
  capacity=2**Math.ceil(Math.log2(n))
  const geo=new THREE.BufferGeometry()
  for(const [key,size] of [['position',3],['normal',3],['uv',2],['highlight',1]]){
   const Type=key==='highlight'?Uint8Array:Float32Array
   geo.setAttribute(key,new THREE.BufferAttribute(new Type(capacity*24*size),size))
  }
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(capacity*36),1))
  views.bind(geo,capacity*24)
  mesh=new THREE.Mesh(geo,material)
  mesh.name='morph_selection_surface';mesh.frustumCulled=false;mesh.no_export=true
  mesh.matrixAutoUpdate=false;mesh.raycast=()=>{}
  slots=[];sorted=[]
 }
 function prepare(camera){
  if(typeof CubeBatcher==='undefined'||CubeBatcher.enabled||
     typeof Texture==='undefined'||Texture.all.length!==1||!(camera.layers.mask&1))return
  const list=Outliner.elements,material=Texture.all[0].material
  if(!material?.isShaderMaterial||!material.visible||!material.depthWrite||material.wireframe||
     list.length>32768||list.length<256)return
  if(!material.vertexShader?.includes('modelViewMatrix*vec4(position,1.0)')||!material.vertexShader.includes('attribute float highlight;')||!material.transparent)return
  eligible.length=0
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const proj=matrix.elements
  let n=0,vertices=false,uv=false,high=false,reindex=false
  for(let k=0;k<list.length;k++){
   const e=list[k],m=e.mesh
   if(!m?.visible)continue
   if(!(e instanceof Cube)||m.material!==material||m.layers.mask!==1||m.renderOrder!==0||
      m.isSkinnedMesh||m.castShadow||m.receiveShadow)return
   let p=m.parent
   while(p&&p!==scene&&p.visible)p=p.parent
   if(p!==scene)continue
   const geo=m.geometry,a=geo.attributes,idx=geo.index
   if(!idx||idx.count%3||idx.count>36||geo.drawRange.start||geo.drawRange.count<idx.count||
      a.position?.count!==24||a.normal?.count!==24||a.uv?.count!==24||a.highlight?.count!==24||
      a.position.array?.length!==72||a.normal.array?.length!==72||a.uv.array?.length!==48||a.highlight.array?.length!==24||
      a.position.itemSize!==3||a.normal.itemSize!==3||a.uv.itemSize!==2||a.highlight.itemSize!==1||a.highlight.normalized)return
   eligible.push(m)
  }
  if(eligible.length<192)return
  if(!mesh||capacity<eligible.length)allocate(eligible.length,material)
  const g=mesh.geometry,attr=g.attributes
  orderDirty=slots.length!==eligible.length
  views.begin(camera)
  for(const m of eligible){
   const a=m.geometry.attributes,idx=m.geometry.index
   const slot=slots[n]??={matrix:new Float64Array(16)}
   const mw=m.matrixWorld.elements
   let changed=slot.pos!==a.position||slot.pv!==a.position.version||slot.normal!==a.normal||slot.nv!==a.normal.version
   if(!changed)for(let j=0;j<16;j++)if(mw[j]!==slot.matrix[j]){changed=true;break}
   views.put(n*24,24,m.matrixWorld,changed)
   if(changed){
    const flip=m.matrixWorld.determinant()<0
    if(slot.flip!==flip){slot.rank=-1;orderDirty=true}
    slot.flip=flip
    attr.position.array.set(a.position.array,n*72)
    const normal=attr.normal.array,src=a.normal.array
    for(let j=0,d=n*72;j<72;j+=3){
     const x=src[j],y=src[j+1],z=src[j+2]
     normal[d++]=mw[0]*x+mw[4]*y+mw[8]*z
     normal[d++]=mw[1]*x+mw[5]*y+mw[9]*z
     normal[d++]=mw[2]*x+mw[6]*y+mw[10]*z
    }
    slot.matrix.set(mw);slot.pos=a.position;slot.pv=a.position.version
    slot.normal=a.normal;slot.nv=a.normal.version;vertices=true
   }
   if(slot.uv!==a.uv||slot.uvv!==a.uv.version){
    attr.uv.array.set(a.uv.array,n*48);uv=true;slot.uv=a.uv;slot.uvv=a.uv.version
   }
   if(slot.hl!==a.highlight||slot.hv!==a.highlight.version){
    attr.highlight.array.set(a.highlight.array,n*24);high=true;slot.hl=a.highlight;slot.hv=a.highlight.version
   }
   if(slot.index!==idx||slot.iv!==idx.version){
    slot.index=idx;slot.iv=idx.version;slot.rank=-1;orderDirty=true
   }
   const x=mw[12],y=mw[13],z=mw[14]
   const depth=(proj[2]*x+proj[6]*y+proj[10]*z+proj[14])/(proj[3]*x+proj[7]*y+proj[11]*z+proj[15])
   if(slot.depth!==depth||slot.id!==m.id)orderDirty=true
   slot.depth=depth;slot.id=m.id;slot.layers=m.layers;slot.start=n++*24
  }
  slots.length=n
  if(vertices)attr.position.needsUpdate=attr.normal.needsUpdate=true
  if(uv)attr.uv.needsUpdate=true
  if(high)attr.highlight.needsUpdate=true
  if(orderDirty){
   sorted.length=n
   for(let i=0;i<n;i++)sorted[i]=slots[i]
   sorted.sort((a,b)=>b.depth-a.depth||a.id-b.id)
   const out=g.index.array
   let offset=0
   for(const slot of sorted){
    const idx=slot.index
    if(offset!==slot.rank){
     slot.rank=offset;reindex=true
     for(let j=0;j<idx.count;j+=3){
      out[offset+j]=slot.start+idx.array[j]
      out[offset+j+1]=slot.start+idx.array[j+(slot.flip?2:1)]
      out[offset+j+2]=slot.start+idx.array[j+(slot.flip?1:2)]
     }
    }
    offset+=idx.count
   }
   if(reindex)g.index.needsUpdate=true
   g.setDrawRange(0,offset)
  }
  mesh.material=views.use(material);scene.add(mesh)
  for(const slot of sorted){hidden.push(slot.layers);slot.layers.mask=0}
 }
 return {restore,release,prepare}
}
function installSelectionBatches(){
 if(typeof THREE==='undefined'||typeof Preview==='undefined'||!THREE.LineSegments||!THREE.InterleavedBuffer||
    !THREE.ShaderLib?.basic?.vertexShader?.includes('#include <project_vertex>')||
    !Preview.prototype?.render||!Canvas.scene?.onAfterRender||!Canvas.scene?.onBeforeRender||!Canvas.outlineMaterial)return
 const scene=Canvas.scene,threshold=96
 let drawing=false,current=null,disabled=false
 function makeBatch(grid){
  const hidden=[],slots=[],views=modelViews()
  let object,points,capacity=0
  function restore(){
   for(const line of hidden)line.visible=true
   hidden.length=0
   if(object?.parent)object.parent.remove(object)
  }
  function release(){
   restore()
   object?.geometry.dispose()
   object=null;points=null;capacity=0;slots.length=0;views.release()
  }
  function allocate(n,material){
   object?.geometry.dispose()
   const geo=new THREE.BufferGeometry()
   capacity=2**Math.ceil(Math.log2(n))
   points=new THREE.BufferAttribute(new Float32Array(capacity*3),3)
   if(THREE.DynamicDrawUsage)points.setUsage(THREE.DynamicDrawUsage)
   geo.setAttribute('position',points)
   if(!grid)geo.setIndex(new THREE.BufferAttribute(outlineIndices(capacity/16),1))
   views.bind(geo,capacity)
   object=new THREE.LineSegments(geo,material)
   object.name=grid?'morph_pixel_grid':'morph_selection_lines'
   object.frustumCulled=false;object.matrixAutoUpdate=false;object.no_export=true
   object.raycast=()=>{}
   slots.length=0
  }
  function prepare(camera,list){
   let material=grid?null:Canvas.outlineMaterial,order=0,size=0
   for(let i=0;i<list.length;i++){
    const e=list[i],mesh=e.mesh,line=grid?mesh?.grid_box:mesh?.outline
    if(!line?.visible||!mesh.visible||line.parent!==mesh||line.children.length||line.frustumCulled||
       !line.layers.test(camera.layers)||!(e instanceof Cube))continue
    const mat=line.material
    if(!mat?.visible||!mat.isLineBasicMaterial||mat.isLineDashedMaterial||mat.vertexColors)continue
    if(grid){
     if(!line.isLineSegments||mat.transparent||
        !mat.depthWrite||!mat.depthTest||mat.clippingPlanes||mat.opacity!==1||mat.linewidth!==1)continue
     if(!material)material=mat
     else if(!material.color.equals(mat.color)||material.depthFunc!==mat.depthFunc)continue
    }else if(!line.isLine||line.isLineSegments||line.isLineLoop||mat!==material)continue
    const geo=line.geometry,pos=geo?.attributes?.position
    if(!pos||pos.itemSize!==3||!pos.array||pos.isInterleavedBufferAttribute||geo.index||pos.normalized||
       geo.drawRange.start!==0||geo.drawRange.count<pos.count||
       (grid?pos.count%2||!pos.count:pos.count!==16))continue
    let node=mesh.parent
    while(node&&node!==scene&&node.visible)node=node.parent
    if(node!==scene)continue
    if(!size)order=line.renderOrder
    if(order!==line.renderOrder)continue
    size+=pos.count;hidden.push(line)
   }
   if(hidden.length<threshold||size>524288){hidden.length=0;return}
   if(capacity<size)allocate(size,material)
   views.begin(camera)
   let changed=false,offset=0
   for(let i=0;i<hidden.length;i++){
    const line=hidden[i],position=line.geometry.attributes.position
    const slot=slots[i]??={matrix:new Float64Array(16)}
    const m=line.matrixWorld.elements
    let dirty=slot.position!==position||slot.version!==position.version||slot.offset!==offset
    if(!dirty)for(let k=0;k<16;k++)if(slot.matrix[k]!==m[k]){dirty=true;break}
    views.put(offset/3,position.count,line.matrixWorld,dirty)
    if(dirty){
     points.array.set(position.array,offset)
     slot.position=position;slot.version=position.version;slot.matrix.set(m);slot.offset=offset;changed=true
    }
    offset+=position.count*3
   }
   slots.length=hidden.length
   if(changed)points.needsUpdate=true
   object.material=views.use(material);object.renderOrder=order
   object.geometry.setDrawRange(0,grid?size:hidden.length*30)
   // BB has updated world matrices before this callback. Only the current
   // render sees the combined geometry. Picking and undo use the originals.
   scene.add(object)
   for(const line of hidden)line.visible=false
  }
  return {restore,release,prepare}
 }
 const outlines=makeBatch(false),grids=makeBatch(true),surface=selectionSurface(scene)
 function restorePass(){surface.restore();outlines.restore();grids.restore();drawing=false}
 function release(){surface.release();outlines.release();grids.release();drawing=false}
 function prepare(camera){
  if(!camera.layers.test(scene.layers)||!current.renderer.capabilities.isWebGL2)return
  drawing=true
  outlines.prepare(camera,Outliner.selected)
  surface.prepare(camera)
  if(Modes.paint?settings.painting_grid?.value:settings.pixel_grid?.value)grids.prepare(camera,Outliner.elements)
 }
 patch(scene,'onBeforeRender',function(prev,args){
  const result=prev.apply(this,args)
  if(current&&current.renderer===args[0]&&current.camera===args[2]&&!args[3]&&
     !scene.overrideMaterial&&!drawing){
   try{prepare(args[2])}catch(error){disabled=true;release();console.warn('Morph preview batches disabled',error)}
  }
  return result
 })
 patch(scene,'onAfterRender',function(prev,args){
  if(current&&current.renderer===args[0]&&current.camera===args[2])restorePass()
  return prev.apply(this,args)
 })
 patch(Preview.prototype,'render',function(prev,args){
  if(disabled||current||!(this.renderer?.capabilities?.maxAttributes>=8)||!active()||!(Modes.edit||Modes.paint)||Outliner.selected.length<threshold||
     Canvas.scene!==scene||this.renderer?.getRenderTarget?.())return prev.apply(this,args)
  current=this
  try{return prev.apply(this,args)}finally{restorePass();current=null}
 })
 event(Blockbench,'unselect_project',release)
 event(Blockbench,'close_project',release)
 dispose.push(release)
}
function protect(){
 installSelectionBatches()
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
  const candidates=Undo.current_save&&!paintActive?Cube.all:mirrorCandidates(t,src,axes,centers)
  let matches=candidates.filter(e=>allowed(t,e)&&near(src.inflate,e.inflate)&&xyz.every(i=>axes[i]?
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
  try{
   if(t){paintActive=true;startGuard(t,args[0])}
   return prev.apply(this,args)
  }catch(err){paintActive=false;guard=null;throw err}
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
 const ctx=tex.canvas.getContext('2d'),sx=w/tex.getUVWidth(),sy=tex.display_height/tex.getUVHeight()
 // Cache coverage only. Pixel values always come from the current stroke.
 const signature=[w,h,sx,sy,tex.display_height,tex.frameCount,Texture.all.length,Texture.getDefault()?.uuid].join('/')
 let cache=t.paintMasks
 if(!cache||cache.tex!==tex||cache.signature!==signature||cache.canvas!==tex.canvas){
  cache=t.paintMasks={tex,signature,canvas:tex.canvas,...guardCoverage(t,tex,w,h,sx,sy)}
 }
 if(!cache.mask)return
 const {mask,x,y,width,height}=cache
 guard={ctx,tex,mask,x,y,width,height,w,h,old:ctx.getImageData(x,y,width,height)}
}
function guardCoverage(t,tex,w,h,sx,sy){
 let mask,left=w,right=0,low=h,high=0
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
    if(top>=bottom)continue
    mask??=new Uint8Array(w*h)
    left=Math.min(left,x);right=Math.max(right,x2);low=Math.min(low,top);high=Math.max(high,bottom)
    for(let y=top;y<bottom;y++)mask.fill(1,y*w+x,y*w+x2)
   }
  }
 }
 return {mask,x:left,y:low,width:right-left,height:high-low}
}
function endGuard(){
 if(!guard)return
 const {ctx,tex,mask,x,y,width,height,w,h,old}=guard
 if(tex.canvas.width!==w||tex.canvas.height!==h)return
 const now=ctx.getImageData(x,y,width,height),a=new Uint32Array(now.data.buffer),b=new Uint32Array(old.data.buffer)
 let n=0
 for(let row=0,i=0;row<height;row++){
  let offset=(row+y)*w+x
  for(let col=0;col<width;col++,i++)if(mask[offset+col]&&a[i]!==b[i]){a[i]=b[i];n++}
 }
 if(n){ctx.putImageData(now,x,y);tex.updateChangesAfterEdit?.();warn('保护了 '+n+' 个其他款式或共用件使用的像素')}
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
 event(Blockbench,'close_project',e=>{if(e?.project){releaseSelection(states.get(e.project));dropSpread(states.get(e.project));clearMouth(states.get(e.project));states.delete(e.project)}})
 event(Blockbench,'update_selection',()=>{
  const t=active()
  if(!t||modeSwitch)return
  const index=t.selectionIndex
  if(index&&index.ts===t.tree&&index.vm._computedWatchers?.batch?.dirty===false&&
     t.allSelection?.batch===index.vm.batch&&stillAll(t))return
  modeSwitch=true
  try{prune(t);if(!stillAll(t))t.allSelection=null}finally{modeSwitch=false}
 })
 function changed(name,ev){
  if(!Project||modeSwitch)return
  const t=states.get(Project)
  if(!t||t.readonly)return
  if(!paintActive){t.mirrorIndex=null;t.paintMasks=null}
  const item=ev?.entry&&t.edits.get(ev.entry)
  if(!item&&!t.v.source&&!t.v.options.length){t.tree=null;return}
  if(item){
   t.unlock='';t.v=V.copy(item[name==='undo'?'before':'after']);t.temp=new Map(item[name==='undo'?'beforeTemp':'afterTemp']);t.tree=null
   apply(t,true);render();return
  }
  const a=ev?.aspects||ev?.entry?.post?.aspects
  const entry=ev?.entry||Undo.history[Undo.index-1]
  if(!paintActive&&t.tree&&nativeVisibility(t,a,entry,name==='undo'))return
  const changedGroup=e=>{
   const r=t.tree?.byId.get(e.uuid)
   return !r||r.e!==e||r.name!==e.name||r.parent?.e!==(e.parent instanceof Group?e.parent:undefined)||
    t.snap?.covered.has(e.uuid)&&!!e.locked!==!!(t.last.get(e)?.[1]||!t.snap.visible(e.uuid))
  }
  const structure=!t.tree||a?.outliner||a?.groups?.some?.(changedGroup)||a?.group||!a||t.tree.ng!==Group.all.length||t.tree.nc!==Cube.all.length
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
 for(const t of states.values()){releaseSelection(t);restore(t,false)}
 states.clear();ui?.destroy();container?.remove();container=null;panel?.remove();css?.delete()
}
Plugin.register('morph_variants',{title:'Morph 差分过滤器',author:'Morph',description:'同骨架换装、共用部件与绘制镜像隔离',icon:'layers',version:'0.4.1',variant:'both',min_version:'5.0.0',onload:boot,onunload:unload})

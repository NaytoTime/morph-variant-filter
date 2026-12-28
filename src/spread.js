// A rendered matrix starts from BB's bind transform on every refresh. Only
// add the difference between adjacent lanes, in the parent's local basis.
// position, quaternion, pivot, cube coordinates and tracks remain untouched.
function dropSpread(t){
 if(!t?.spreadHooks)return
 const dirty=[]
 for(const [obj,h] of t.spreadHooks){
  if(obj.updateMatrix===h.update){
   if(h.own)obj.updateMatrix=h.original
   else delete obj.updateMatrix
   obj.updateMatrix()
   dirty.push(obj)
  }
 }
 t.spreadHooks=null
 for(const obj of dirty)obj.updateMatrixWorld(true)
}
function placeSpread(t,ts,sc,sol){
 if(!t.spread){dropSpread(t);return}
 const lanes=V.spreadOffsets(t.v,sol),mapped=new Map(),delta=new Map()
 for(const r of ts.all){
  const obj=r.e.mesh,m=sc.mask.get(r.id)
  if(!obj||!m)continue
  const z=lanes.get(m.source||m.id)||0
  mapped.set(obj,z)
  const step=z-(mapped.get(obj.parent)||0)
  if(step)delta.set(obj,step)
 }
 dropSpread(t)
 t.spreadHooks=new Map()
 for(const [obj,dz] of delta){
  const original=obj.updateMatrix,own=Object.hasOwn(obj,'updateMatrix')
  const inverse=new THREE.Matrix3(),offset=new THREE.Vector3()
  const update=function(){
   original.call(this)
   const parent=this.parent
   if(!parent)return
   inverse.setFromMatrix4(parent.matrixWorld).invert()
   offset.set(0,0,dz).applyMatrix3(inverse)
   const a=this.matrix.elements
   a[12]+=offset.x;a[13]+=offset.y;a[14]+=offset.z
  }
  t.spreadHooks.set(obj,{original,own,update});obj.updateMatrix=update
  obj.updateMatrix()
  obj.updateMatrixWorld(true)
 }
}
function toggleSpread(t){
 if(!t||t!==active()||paintActive||modeSwitch||Undo.current_save)return
 t.spread=!t.spread
 if(t.spread){t.spreadIndex=Undo.index;t.spreadEntry=Undo.history[Undo.index-1]}
 try{apply(t,true)}
 catch(err){t.spread=false;dropSpread(t);apply(t,true);note(err.message)}
 render()
 if(typeof updateSelection==='function')updateSelection()
}
function cancelSpreadUndo(){
 const t=active()
 if(!t?.spread||Undo.index!==t.spreadIndex||Undo.history[Undo.index-1]!==t.spreadEntry||Undo.current_save)return false
 toggleSpread(t);return true
}


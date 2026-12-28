let materialDialog
function materialChoice(title,choices,callback){
 if(materialDialog)return
 const p=Project,d=materialDialog=document.createElement('dialog')
 d.className='mv mv-dialog mv-material'
 const heading=document.createElement('strong');heading.textContent=title
 const r=document.createElement('div');r.className='mv-row'
 d.append(heading,r)
 const done=i=>{
  if(d!==materialDialog)return
  materialDialog=null;d.close();d.remove()
  try{callback(p===Project?i:-1)}catch(err){note(err.message)}
 }
 for(const [i,label] of [...choices,'取消'].entries()){
  const b=document.createElement('button');b.type='button';b.textContent=label
  if(!i)b.className='mv-primary'
  b.onclick=()=>done(i===choices.length?-1:i);r.append(b)
 }
 d.oncancel=e=>{e.preventDefault();done(-1)}
 d.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();done(-1)}}
 for(const type of ['pointerdown','mousedown','keyup','wheel'])d.addEventListener(type,e=>e.stopPropagation())
 document.body.append(d);d.showModal()
}
function requestTexture(t,src,tex){
 if(!t||!(src instanceof Cube)||!allowed(t,src)||Toolbox.selected?.id==='color_picker')return false
 const source=t.snap.mask.get(src.uuid)
 if(!source||source.shared||Format.single_texture)return false
 const owner=source.uses[0]
 if(!owner)return false
 const key=owner.id+'/'+(tex?.uuid||'none')
 if(t.accepted?.has(key))return false
 const eligible=e=>{const m=t.snap.mask.get(e.uuid);return !!m&&!m.shared&&m.uses[0]?.id===owner.id}
 const match=f=>tex?f.getTexture()===tex:!f.getTexture()&&f.texture!==null
 const uses=e=>Object.values(e.faces).some(match)
 if(tex&&!Cube.all.some(e=>!eligible(e)&&uses(e)))return false
 if(tex&&(!tex.canvas?.width||tex.error||tex.layers_enabled||tex.render_mode==='layered'))return false
 const targets=Cube.all.filter(e=>eligible(e)&&allowed(t,e)&&uses(e))
 if(!targets.length)return false
 materialChoice('为 '+owner.name+' 分配新材质？',tex?['分配新材质','沿用原材质']:['分配新材质'],answer=>{
  if(answer<0||active()!==t)return
  if(answer===1){(t.accepted??=new Set()).add(key);return}
  if(Undo.current_save||!targets.every(e=>Cube.all.includes(e)&&eligible(e)&&allowed(t,e)&&uses(e)))throw Error('选区已变化，请重新点选')
  const textures=[]
  Undo.initEdit({elements:targets,textures,bitmap:true,selected_texture:true})
  try{
   let target
   if(tex)target=cloneTexture(tex,owner.name)
   else{
    const c=document.createElement('canvas')
    c.width=Project.texture_width||16;c.height=Project.texture_height||16
    target=new Texture({name:owner.name+'.png',internal:true})
    target.fromDataURL(c.toDataURL('image/png')).add(false);target.saved=false
   }
   textures.push(target)
   for(const e of targets)for(const f of Object.values(e.faces))if(match(f))f.texture=target.uuid
   target.select()
   Canvas.updateView({elements:targets,element_aspects:{faces:true,uv:true}})
   Undo.finishEdit('Morph · 分配 '+owner.name+' 材质')
  }catch(e){if(Undo.current_save)Undo.cancelEdit(true);throw e}
 })
 return true
}
function guardTemplates(){
 if(typeof TextureGenerator==='undefined')return
 for(const method of ['generateTemplate','generateColorMapTemplate']){
  patch(TextureGenerator,method,function(prev,args){
   const t=active()
   if(!t||args[1] instanceof Texture||!Cube.selected.length||materialDialog)return prev.apply(this,args)
   const chosen=new Set(Cube.selected),missing=Cube.all.filter(e=>!chosen.has(e))
   if(!missing.length)return prev.apply(this,args)
   const original=Outliner.selected.slice(),all=Cube.all.slice()
   const options=Format.single_texture?['补选全部']:['补选全部','仅选中']
   return new Promise((resolve,reject)=>{
    materialChoice('还有 '+missing.length+' 块未选中，补选全部创建？',options,answer=>{
     if(answer<0||active()!==t||all.length!==Cube.all.length||all.some((e,i)=>e!==Cube.all[i]))return resolve()
     const extra=answer===0?missing:[]
     const flags=extra.map(e=>[e,e.visibility])
     try{
      // BB snapshots visible template participants before its first asynchronous image read.
      for(const e of extra){e.visibility=true;Outliner.selected.push(e)}
      resolve(prev.apply(this,args))
     }catch(err){reject(err)}
     finally{
      for(const [e,visible] of flags)e.visibility=visible
      if(extra.length){Outliner.selected.length=0;for(const e of original)Outliner.selected.push(e)}
     }
    })
   })
  })
 }
}


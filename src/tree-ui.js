// Keep temporary choices in the current project. The saved filter always comes
// from t.v, including its linked and force-enabled prefixes.
function previewBranch(parent,id,exact=false){
 const t=active()
 if(!t||t.spread||paintActive||modeSwitch||Undo.current_save)return
 const list=t.tree?.sets.get(parent.uuid)
 if(!list?.some(r=>r.id===id)||list[0].parent.e!==parent)return
 const lit=list.filter(r=>t.snap.mask.get(r.id)?.active)
 const original=list.filter(r=>t.snap.mask.get(r.id)?.normal)
 let next=id
 if(!exact&&lit.length===1&&lit[0].id===id){
  const index=list.indexOf(lit[0])
  next=list.length===1?'':list[(index+1)%list.length].id
 }
 if((original.length===1&&next===original[0].id)||(!original.length&&!next))t.temp.delete(parent.uuid)
 else t.temp.set(parent.uuid,next)
 if(t.unlock)t.unlock=''
 apply(t);render()
}
function resumeFilter(t){
 if(!t?.temp.size||paintActive||modeSwitch)return
 t.temp.clear()
 apply(t);render()
}
// Project the folded rows into the native outliner render. The project tree,
// the real expansion states, and the children used by undo/export stay intact.
function branchMenu(event,parent,rec){
 event.preventDefault();event.stopPropagation()
 const t=active(),list=t?.tree?.sets.get(parent.uuid)
 if(!list||t.spread||paintActive||!ui)return
 const r=list.find(k=>k.id===rec.id)
 if(!r)return
 const menu=list.map(x=>({
  id:'mv_pick_'+x.id,name:x.p,icon:t.snap.mask.get(x.id)?.active?'check':'',
  click:()=>{if(t===active())previewBranch(parent,x.id,true)}
 }))
 menu.push('_',{id:'mv_copy_branch',name:'复制',icon:'content_copy',click:()=>{
  if(active()!==t)return
  const source=t.v.options.find(o=>o.prefix===r.p)||t.snap.mask.get(r.id)?.uses[0]
  if(!source)return
  ui.edit({...source,name:r.p},false,{e:r.e,parent,id:r.id,prefix:r.p,used:list.map(k=>k.p)})
 }})
 new Menu(menu).open(event)
}
let outline
function installVariantTree(){
 const item=typeof Vue!=='undefined'&&Vue.options?.components?.['vue-tree-item']
 const bar=typeof Toolbars!=='undefined'&&Toolbars.outliner
 if(!bar||!item?.prototype?._render||!item.options?.computed?.visible_children||typeof Toggle!=='function')return
 let rows=new Map(),byParent=new Map(),closed=false
 const button=new Toggle('morph_variant_layers',{
  name:'显示差分层级',icon:'label',category:'edit',default:false,
  onChange(){sync(active(),true)}
 })
 const pos=bar.children.findIndex(x=>x?.id==='outliner_toggle')
 if(!bar.children.includes(button))bar.add(button,pos>=0?pos+1:Math.min(2,bar.children.length))
 function sync(t,force=false){
  const next=new Map(),groups=new Map(),dirty=new Set()
  if(!closed&&!button.value&&t&&!t.readonly&&t.snap){
   for(const r of t.tree?.wrapped||[]){
    const bucket=t.snap.mask.get(r.id)
    if(!bucket||r.e.parent!==r.parent.e)continue
    const parent=r.parent.e
    const show=!!t.snap.visible(r.id)&&(!t.snap.sol.mouths.has(bucket.id)||bucket.active)
    const rec={parent,show,p:r.p,id:r.id,temp:t.temp.has(r.parent.id)}
    next.set(r.e,rec)
    if(!groups.has(parent))groups.set(parent,[])
    groups.get(parent).push(rec)
    const last=rows.get(r.e)
    if(force||!last||last.parent!==parent||last.show!==show||last.p!==r.p||last.temp!==rec.temp)dirty.add(parent)
   }
  }
  for(const [node,last] of rows)if(next.get(node)?.parent!==last.parent)dirty.add(last.parent)
  rows=next;byParent=groups
  if(!dirty.size)return
  const refresh=[]
  for(const g of dirty){
   const vm=document.getElementById(g.uuid)?.__vue__
   if(vm?.node===g){vm.$forceUpdate();refresh.push(g)}
  }
  // BB Community tracks selection and visibility on mounted rows outside Vue.
  if(refresh.length&&Outliner.syncNodeDomState)Vue.nextTick(()=>{
   for(const g of refresh){
    const li=document.getElementById(g.uuid)
    if(li?.__vue__?.node!==g)continue
    Outliner.syncNodeDomState(g)
    // Only direct replacements were inserted by the folded wrapper. Existing
    // subtrees keep their own selection and visibility nodes.
    for(const child of li.querySelectorAll(':scope > ul > li.outliner_node')){
     const e=child.__vue__?.node
     if(e)Outliner.syncNodeDomState(e)
    }
   }
  })
 }
 const proto=item.prototype,original=proto._render,own=Object.hasOwn(proto,'_render')
 function renderItem(...args){
  const v=original.apply(this,args),g=this.node,tags=byParent.get(g)
  if(!tags||v.tag!=='li')return v
  const [row,list]=v.children||[]
  if(!row?.children)return v
  const i=row.children.findIndex(k=>k.tag==='input'&&k.data?.staticClass?.includes('cube_name'))
  if(i<0)return v
  const labels=tags.filter(x=>x.show)
  const output=[]
  const emit=(node,existing)=>{
   const rec=rows.get(node)
   if(!rec){
    output.push(existing||this.$createElement(item,{key:node.uuid,props:{node,depth:this.depth+1,options:this.options}}))
    return
   }
   if(!rec.show)return
   for(const child of node.children)if(Outliner.isNodeDisplayed(child))emit(child)
  }
  if(list?.tag==='ul'){
   for(const child of list.children||[]){
    const node=child.componentOptions?.propsData?.node
    if(node)emit(node,child)
    else output.push(child)
   }
   list.children=output
  }
  if(tags.length){
   const stop=e=>{e.stopPropagation();e.preventDefault()}
   const chips=(labels.length?labels:[tags[0]]).map(rec=>{
    const click=e=>{stop(e);previewBranch(g,rec.id)}
    return this.$createElement('span',{
     key:rec.id,staticClass:'mv-branch-chip',class:{'mv-muted':!rec.show,'mv-temp':rec.temp},
     attrs:{role:'button',tabindex:0,title:rec.p,'aria-label':'临时切换 '+g.name+' · '+rec.p,'aria-pressed':String(rec.show)},
     on:{mousedown:stop,pointerdown:stop,dblclick:stop,contextmenu:e=>branchMenu(e,g,rec),click,keydown:e=>{if(e.key==='Enter'||e.key===' ')click(e)}}
    },[rec.p])
   })
   row.children.splice(i+1,0,this.$createElement('span',{key:'mv-prefixes',staticClass:'mv-branch-tags'},chips))
  }
  return v
 }
 proto._render=renderItem
 patch(Group.prototype,'showInOutliner',function(prev,args){
  let target=this
  while(rows.has(target))target=rows.get(target).parent
  return prev.apply(target,args)
 })
 dispose.push(()=>{
  closed=true
  if(proto._render===renderItem){if(own)proto._render=original;else delete proto._render}
  sync(null);bar.remove(button);button.delete();outline=null
 })
 return {sync,expanded:()=>button.value}
}

(function(){
'use strict'
const MV_CSS=".mv{--m-ink:var(--color-text,#25252b);--m-bg:var(--color-back,#fff);--m-soft:var(--color-button,#f0f0f3);--m-line:var(--color-border,#dedee5);--m-main:var(--color-accent,#8c304b);color:var(--m-ink);font:13px/1.45 system-ui,\"Microsoft YaHei\",sans-serif;padding:0;box-sizing:border-box;min-width:0}\n.mv *{box-sizing:border-box}\n.mv .mv-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:5px 0}\n.mv .mv-row>strong,.mv .mv-row>span:not(.mv-cap){margin-right:auto}\n.mv .mv-cap{font-weight:500;overflow-wrap:anywhere}\n.mv button,.mv input[type=text],.mv select{font:inherit;height:auto;color:inherit;min-width:0;max-width:100%;padding:5px 8px;border:1px solid var(--m-line);background:var(--m-soft);border-radius:5px;line-height:1.35;cursor:pointer;white-space:normal;overflow-wrap:anywhere}\n.mv button:hover:not(:disabled){border-color:var(--m-main)}\n.mv button[aria-pressed=true],.mv button.mv-primary{background:var(--m-main);color:var(--color-accent_text,#fff);border-color:var(--m-main);font-weight:600}\n.mv button:disabled{opacity:.5;cursor:default}\n.mv select,.mv input[type=text]{flex:1 1 92px;white-space:nowrap;text-overflow:ellipsis}\n.mv input[type=text]{background:var(--m-bg);cursor:text;user-select:text}\n.mv .mv-sub,.mv small{font-size:12px;line-height:1.45;overflow-wrap:anywhere;opacity:.89}\n.mv.mv-dialog{position:fixed;inset:0;margin:auto;max-height:90vh;width:min(330px,94vw);height:fit-content;overflow:auto;background:var(--m-bg);border:1px solid var(--m-line);border-radius:10px;padding:12px 18px;box-shadow:0 14px 52px #0003}\n.mv.mv-dialog[open]{display:block}\n.mv.mv-dialog::backdrop{background:#0006}\n.mv.mv-dialog>.mv-row:last-child{justify-content:flex-end}\n#mv-trigger{flex:none;display:inline-flex;align-items:center;justify-content:center;max-width:145px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;height:100%;font:inherit;padding:0 9px;border:none;background:transparent;color:var(--color-text);cursor:pointer}\n#mv-trigger:hover,#mv-trigger[aria-expanded=true]{background:var(--color-button);color:var(--color-accent)}\n#mv-bb[hidden],#mv-trigger[hidden],.mv [hidden]{display:none!important}\n#mv-trigger.mv-fallback{position:fixed;bottom:6px;right:10px;height:26px;background:var(--color-back);z-index:160}\n#mv-bb{position:fixed;z-index:180;width:max-content;max-width:min(350px,96vw);max-height:72vh;overflow:auto;padding:7px;background:var(--color-back);border:1px solid var(--color-border);border-radius:7px;box-shadow:0 5px 26px #0005}\n#mv-preview{max-height:32vh;overflow:auto;border-bottom:1px solid var(--line);margin-bottom:8px}\n#mv-preview .mv button,#mv-preview .mv select{padding:4px 7px}\n#mv-preview .mv .mv-cap{min-width:30px;color:var(--muted)}\n.mv .mv-row{margin:0}\n.mv .mv-row+.mv-row,.mv .mv-body+.mv-sub:not(:empty){margin-top:6px}\n.mv .mv-strip,.mv .mv-choices{display:flex;align-items:center;gap:4px;flex-wrap:nowrap;min-width:0}\n.mv .mv-choices{position:relative;overflow:auto hidden;scrollbar-width:thin;flex:1}\n.mv .mv-strip button,.mv .mv-section{height:27px;line-height:19px;white-space:nowrap;flex:none;padding:3px 8px;overflow:hidden;text-overflow:ellipsis;max-width:120px}\n.mv .mv-strip button:not([aria-pressed=true]),.mv .mv-icon,.mv .mv-section{background:transparent;border-color:transparent}\n.mv .mv-strip button:not([aria-pressed=true]):hover,.mv .mv-icon:hover,.mv .mv-section:hover{background:var(--m-soft)}\n.mv button.mv-icon{width:26px;padding:0;font-size:17px;text-align:center;line-height:22px;height:26px}\n.mv .mv-section{width:auto;max-width:86px;padding:2px 3px;flex:0 0 auto}\n.mv .mv-section option{color:var(--m-ink);background:var(--m-bg)}\n.mv .mv-grow{flex:1}\n.mv button.mv-paused{opacity:.58;text-decoration:line-through}\n.mv .mv-rules{overflow:auto;max-height:45vh;margin:8px 0}\n.mv .mv-rules select{max-width:108px}\n.mv.mv-dialog{padding:12px 15px}\n.mv.mv-dialog .mv-body{margin-top:9px}\n.mv.mv-dialog>.mv-row:last-child{margin-top:9px}\n.mv.mv-dialog.mv-compact{width:min(268px,94vw)}\n.mv .mv-sub:empty{display:none}\n#mv-preview .mv{margin:7px 0}\n#mv-preview .mv .mv-strip{flex-wrap:wrap}\n#mv-preview .mv .mv-choices{flex-wrap:wrap;overflow:visible}\n#mv-preview .mv button.mv-icon{padding:0}\n\n.mv .mv-strip{min-width:0;max-width:100%;margin:0;gap:4px;padding:1px 0}\n.mv .mv-strip+.mv-strip{margin-top:5px}\n.mv .mv-label{flex:none;font-size:12px;padding:0 4px;opacity:.82;white-space:nowrap}\n.mv .mv-counter{gap:0;flex:1 1 auto;justify-content:center;overflow:visible}\n.mv .mv-counter button.mv-step,.mv .mv-counter button[data-mv-pick]{padding:0 4px;min-width:23px;line-height:25px;height:25px}\n.mv .mv-counter button.mv-step{font-size:19px}\n.mv .mv-counter button[data-mv-pick]{font-variant-numeric:tabular-nums}\n.mv .mv-counter+.mv-counter{border-left:1px solid var(--m-line)}\n.mv .mv-choices button[data-mv-pick],.mv .mv-palette button{touch-action:none;user-select:none}\n.mv .mv-palette{max-width:min(295px,90vw);gap:4px}\n.mv .mv-origin{opacity:.45}\n.mv .mv-target{outline:1.5px solid var(--m-main);outline-offset:-1px;border-radius:5px}\n.mv-gap,.mv-ghost{position:fixed;z-index:99999;pointer-events:none;background:var(--color-accent,#8c304b);color:var(--color-accent_text,#fff);border-radius:4px}\n.mv-ghost{padding:3px 7px;font:13px/1.4 system-ui;box-shadow:0 3px 8px #0003}\n.mv-gap{height:2px}\n#mv-preview .mv .mv-strip{flex-wrap:nowrap}\n#mv-preview .mv .mv-counter{flex-wrap:nowrap}\n#mv-preview .mv .mv-counter button{padding:0 3px}\n\n.mv .mv-counter button.mv-blank{min-width:23px;border:1px solid var(--m-line);height:25px}\n.mv .mv-strip button.mv-forced{outline:1px dashed currentColor;outline-offset:-3px}\n.mv .mv-strip.mv-special{gap:3px;flex-wrap:nowrap;overflow:auto hidden;scrollbar-width:thin;max-width:100%}\n.mv .mv-special .mv-counter,.mv .mv-special .mv-function{flex:none;gap:0;overflow:visible}\n.mv .mv-special .mv-counter+.mv-counter{border:0}\n.mv .mv-special .mv-label{padding:0 2px;font-size:12px}\n.mv .mv-special .mv-counter button,.mv .mv-special .mv-counter button.mv-step,.mv .mv-special .mv-counter button[data-mv-pick]{min-width:17px;padding:0 2px;height:24px;line-height:20px}\n.mv .mv-special .mv-function button{padding:2px 4px}\n#mv-preview .mv .mv-special .mv-function{flex-wrap:nowrap}\n#mv-preview .mv .mv-special .mv-counter button{padding:0 2px}\n\n.mv button.mv-linked{position:relative}\n.mv button.mv-linked::after{content:\"\";position:absolute;bottom:1px;left:18%;right:18%;height:3px;min-width:6px;border-radius:2px;background:var(--mv-link);box-shadow:0 0 0 1px #0005;pointer-events:none}\n.mv .mv-special .mv-counter button.mv-value{width:55px;flex:0 0 55px;max-width:55px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;padding-inline:2px}\n.mv .mv-special .mv-counter[data-mv-lane=\"FaceFX\"] button.mv-value{width:82px;flex-basis:82px;max-width:82px}\n.mv .mv-special .mv-counter .mv-label{flex-shrink:0}\n.mv .mv-special .mv-counter button.mv-step{width:17px;min-width:17px;flex:none}\n.mv .mv-special .mv-function button{min-width:38px;font-size:12px}\n.mv .mv-strip:not(.mv-special) .mv-choices button[data-mv-pick]{min-width:48px;max-width:94px;text-overflow:ellipsis}\n.mv .mv-strip button.mv-explode{margin-left:auto;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center}\n.mv .mv-explode svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}\n.mv .mv-strip button.mv-explode[aria-pressed=true]{background:var(--m-main);color:var(--color-accent_text,#fff)}\n.mv .mv-strip button:disabled{pointer-events:none}\n.mv .mv-collection-icon{width:15px;height:15px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round;vertical-align:-2px;pointer-events:none;margin-right:4px}\n.mv .mv-sets{max-height:min(50vh,330px);overflow:auto;margin:6px 0}\n.mv .mv-sets label{display:flex;align-items:center;cursor:pointer;gap:8px;padding:5px 4px;border-radius:4px}\n.mv .mv-sets label:hover{background:var(--m-soft)}\n.mv .mv-sets input{accent-color:var(--m-main);flex:none}\n.mv .mv-sets span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}\n.mv .mv-sets small{flex:none}\n.mv .mv-strip .mv-import{display:inline-flex;align-items:center;justify-content:center;margin-left:auto}\n.mv .mv-strip .mv-import svg{width:17px;height:17px;margin:0}\n.mv .mv-strip .mv-import~button.mv-explode{margin-left:0}\n.mv .mv-strip:not(.mv-special) .mv-choices button.mv-set-tag[data-mv-pick]{max-width:156px}\n\r\n\n#mv-bb{overscroll-behavior:contain}\n#mv-bb .mv button{min-width:0}\n#mv-bb .mv .mv-strip{max-width:min(334px,90vw)}\n#mv-bb .mv .mv-strip button{min-width:27px}\n#mv-bb .mv .mv-strip .mv-icon{min-width:25px}\n#mv-bb .mv .mv-section{appearance:auto}\n.mv.mv-dialog input[type=text]{padding:4px 7px}\n.mv.mv-dialog .mv-primary{padding:4px 10px}\n.mv.mv-dialog .mv-row>strong{font-size:14px}\n#mv-bb .mv .mv-strip .mv-counter button{min-width:23px}\n#mv-bb .mv .mv-strip .mv-counter{flex-shrink:0}\n#mv-bb .mv .mv-choices{padding:1px}\n#mv-bb .mv .mv-strip .mv-icon{box-shadow:none}\n#mv-bb .mv .mv-strip button:not([aria-pressed=true]){box-shadow:none}\n#mv-bb{max-width:min(389px,96vw)}\n#mv-bb .mv .mv-strip{max-width:min(371px,90vw)}\n#mv-bb .mv .mv-strip.mv-special .mv-counter button{min-width:18px}\n#mv-bb .mv .mv-strip.mv-special .mv-counter button[data-mv-pick]{min-width:22px}\n#mv-bb .mv .mv-strip.mv-special .mv-function button{height:25px;padding:1px 4px}\n#mv-bb .mv .mv-strip.mv-special{border-top:1px solid var(--m-line);padding-top:5px}\n#mv-bb{max-width:min(660px,96vw)}\n#mv-bb .mv .mv-strip{max-width:min(640px,90vw)}\n#mv-bb .mv .mv-strip.mv-special .mv-function button{min-width:37px}\n#mv-bb .mv .mv-strip.mv-special .mv-counter button.mv-step{width:17px;min-width:17px}\n#cubes_list .outliner_object:has(>.mv-branch-tags)>.cube_name:disabled{field-sizing:content;flex:0 1 auto;min-width:2ch;width:auto;text-overflow:ellipsis}\n#cubes_list .mv-branch-tags{display:inline-flex;margin:0 auto 0 4px;align-items:center;gap:3px;max-width:40%;min-width:22px;overflow:hidden;vertical-align:middle}\n#cubes_list .cube_name:enabled+.mv-branch-tags{display:none}\n\n#cubes_list .mv-branch-chip.mv-muted{opacity:.6;background:transparent;border-style:dashed}\n#mv-trigger.mv-suspended{background:var(--color-button);color:var(--color-accent)}\n\n#cubes_list .mv-branch-chip{box-sizing:border-box;display:inline-block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:16px;max-width:100%;padding:0 5px;line-height:18px;height:18px;font-size:12px;font-weight:600;border-radius:4px;cursor:pointer;text-align:center;background:var(--color-accent);color:var(--color-accent_text,#fff)}\n#cubes_list .mv-branch-chip.mv-muted{background:var(--color-button);color:var(--color-text);opacity:.65}\n#cubes_list .mv-branch-chip.mv-temp{outline:1px dashed currentColor;outline-offset:-3px}\n#cubes_list .mv-branch-chip:hover,#cubes_list .mv-branch-chip:focus-visible{opacity:1;filter:brightness(1.15)}\n\r\n"
function MorphVariants(){
 const copy=x=>JSON.parse(JSON.stringify(x))
 const fresh=()=>({version:1,options:[],presets:[],base:{},off:[]})
 const ids=a=>[...new Set(a)]
 function assertDoc(v){
  const valid=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(k)&&!(k in Object.prototype)
  if(v?.version!==1||!Array.isArray(v.options)||!Array.isArray(v.presets)||!Array.isArray(v.off)||!v.base||typeof v.base!=='object')throw Error('不能读取这份差分配置')
  const map=new Map()
  for(const o of v.options){
   if(!valid(o.id)||map.has(o.id)||!o.name?.trim()||typeof o.slot!=='string'||![o.refs,o.needs,o.blocks].every(a=>Array.isArray(a)&&a.every(valid)))throw Error('差分编号、名称或绑定无效')
   if([...map.values()].some(b=>b.slot===o.slot&&b.name===o.name&&(!o.collection&&!b.collection||o.collection&&b.collection===o.collection)))throw Error('这一栏已有同名款式')
   map.set(o.id,o)
  }
  const done=new Set(),seen=new Set()
  function check(o){
   if(done.has(o))return
   if(seen.has(o))throw Error('循环依赖 · '+o.name)
   seen.add(o)
   for(const id of [...o.needs,...o.blocks,...(o.links||[])]){
    let t=map.get(id)
    if(!t||t===o||o.slot&&t.slot===o.slot&&!o.blocks.includes(id))throw Error('请移除无效或同栏规则 · '+o.name)
    if(o.needs.includes(id)){if(o.blocks.includes(id)||t.blocks.includes(o.id))throw Error('依赖和互斥冲突 · '+t.name);check(t)}
   }
   if(new Set(o.needs.map(id=>map.get(id).slot).filter(Boolean)).size<o.needs.filter(id=>map.get(id).slot).length)throw Error('不能同时依赖同栏的两款')
   seen.delete(o);done.add(o)
  }
  v.options.forEach(check)
  for(const p of v.presets)if(typeof p.name!=='string'||!Array.isArray(p.ids))throw Error('预设格式错误')
  return v
 }
 const mouth=o=>/^(嘴|口型|嘴型|表情|FaceFX)$/.test(o.slot)
 // A collection and a prefix may cover the same group. The collection
 // gates the prefix, while owners in the same family share that branch.
 function gates(uses,on){
  let ordinary=false,ordinaryOn=false,collection=false,collectionOn=false
  for(const o of uses){
   if(o.collection){collection=true;if(on.has(o.id))collectionOn=true}
   else{ordinary=true;if(on.has(o.id))ordinaryOn=true}
  }
  return {active:(!ordinary||ordinaryOn)&&(!collection||collectionOn),collectionOn:!collection||collectionOn,
   shared:uses.filter(o=>!o.collection).length>1||uses.filter(o=>o.collection).length>1}
 }
 function importCollections(v,sets,rows){
  const by=new Map(rows.map(r=>[r.id,r])),added=[]
  for(const c of sets){
   if(!c.uuid||!c.name?.trim())continue
   const all=new Set(c.children.map(x=>typeof x==='string'?x:x.uuid).filter(id=>by.get(id)?.group))
   const refs=[...all].filter(id=>!by.get(id).chain.slice(0,-1).some(k=>all.has(k)))
   if(!refs.length)continue
   let o=v.options.find(o=>o.collection===c.uuid)
   if(!o){
    o=option(v,'set-'+c.uuid,'')
    delete o.prefix;o.collection=c.uuid;o.name=c.name.trim()
    o.lane='@set-'+o.id
    o.on=rows.some(r=>!r.group&&r.e?.visibility!==false&&r.chain.some(id=>refs.includes(id)))
   }
   o.refs=refs
   added.push(o)
  }
  if(!added.length)throw Error('请选择包含组的集合')
  return added
 }
 function pupil(name){
  const s=String(name||'').replace(/left|right|左|右/gi,'')
  const result=/^(.*?)(?:pupil|iris|瞳孔|瞳|虹膜)(.*)$/i.exec(s)
  if(!result)return ''
  return (result[1]+' '+result[2]).replace(/[_ -]+/g,' ').trim()||'默认'
 }
 function scanPupils(v,groups,by){
  const sets=new Map()
  for(const g of groups){
   const key=pupil(g.name)
   const parent=by.get(g.chain.at(-2))
   const variantParent=parent&&pupil(parent.name)
   if(!key&&!variantParent)continue
   if(key&&groups.some(r=>r.chain.at(-2)===g.id&&pupil(r.name)))continue
   if(!key&&(!g.wrap||variantParent!=='默认'))continue
   const k=key||g.p
   if(!sets.has(k))sets.set(k,[])
   sets.get(k).push(g)
  }
  for(const o of [...v.options]){
   if(o.special==='pupil'&&!sets.has(o.pupil))drop(v,o)
   else if(['eye_open','eye_left','eye_right','eye_closed'].includes(o.id)||o.special==='face'&&o.slot==='眼睛'&&!o.prefix)drop(v,o)
  }
  for(const [k,items] of sets){
   if(items.every(r=>v.options.some(o=>o.prefix&&o.prefix===r.p&&o.slot==='眼睛')))continue
   let o=v.options.find(o=>o.special==='pupil'&&o.pupil===k)
   if(!o){
    o=option(v,'pupil-'+k,'眼睛')
    delete o.prefix;o.special='pupil';o.pupil=k;o.name=k
    o.on=!v.options.some(a=>a!==o&&a.slot==='眼睛'&&a.on)&&items.some(g=>g.e.visibility!==false)
   }
   o.refs=items.map(g=>g.id);o.named=ids(items.map(g=>g.name))
  }
 }
 function solve(v){
  assertDoc(v)
  const opts=v.options,chosen=new Map(),on=new Set(),pause=new Map(),owners=new Map()
  for(const o of opts){
   if(o.slot&&(o.on||!v.blank?.includes(o.slot)&&!chosen.has(o.slot)))chosen.set(o.slot,o)
   for(const r of o.refs){if(!owners.has(r))owners.set(r,[]);owners.get(r).push(o)}
  }
  for(const o of chosen.values())on.add(o.id)
  const conflict=(a,b)=>a.blocks.includes(b.id)||b.blocks.includes(a.id)
  const wanted=opts.filter(o=>o.slot?on.has(o.id):o.on)
  const by=id=>opts.find(o=>o.id===id)
  const add=(o,visiting=new Set())=>{
   if(pause.has(o.id))return false
   if(visiting.has(o.id))return false
   visiting.add(o.id)
   const bad=o.needs.map(by).find(t=>!wanted.includes(t)||!on.has(t.id)&&!add(t,visiting))
   const block=opts.find(t=>on.has(t.id)&&conflict(t,o))
   if(bad||block){
    const reason=bad?'需要 '+bad.name:'与 '+block.name+' 冲突'
    if(o.slot)throw Error(o.name+' · '+reason)
    pause.set(o.id,reason);return false
   }
   on.add(o.id);return true
  }
  for(const o of wanted)add(o)
  for(const k of v.forced||[])if(opts.some(o=>o.id===k)){on.add(k);pause.delete(k)}
  const mouths=new Map()
  const states=new Map()
  for(const [id,uses] of owners){
   const view=gates(uses,on)
   states.set(id,view)
   const regular=uses.filter(o=>!o.collection)
   if(regular.length&&regular.every(mouth))mouths.set(id,view.active?-1:0)
  }
  const match=chain=>{
   let last=null,shown=true
   for(const id of chain){
    const uses=owners.get(id)
    if(!uses)continue
    const view=states.get(id)
    shown=shown&&(mouths.has(id)?view.collectionOn:view.active)
    last={id,uses,active:shown&&view.active,shown,shared:view.shared}
   }
   return last
  }
  return {on,pause,owners,match,mouths,states}
 }
 function rowKey(o){return o.slot||o.lane||'@'+o.id}
 function lanes(v){
  const keys=ids(v.options.map(rowKey))
  return ids([...(v.order||[]).filter(k=>keys.includes(k)),...keys])
 }
 function conflicts(a,b){
  return a!==b&&(rowKey(a)===rowKey(b)||a.blocks.includes(b.id)||b.blocks.includes(a.id))
 }
 function enforce(v,preferred){
  const chosen=new Set(),visited=new Set(),map=new Map(v.options.map(k=>[k.id,k]))
  const list=ids([preferred,...v.options.filter(o=>o.on)].filter(Boolean))
  for(const start of list){
   if(visited.has(start))continue
   const pending=[start],group=new Set()
   while(pending.length){
    const k=pending.pop()
    if(!k||group.has(k))continue
    group.add(k)
    for(const id of k.links||[])pending.push(map.get(id))
   }
   if([...group].some(a=>[...group].some(b=>conflicts(a,b))))throw Error('联动包含互斥的差分')
   if([...group].some(a=>[...chosen].some(b=>conflicts(a,b))))continue
   for(const k of group){chosen.add(k);visited.add(k)}
  }
  for(const k of v.options)k.on=chosen.has(k)
  v.blank=ids(v.options.filter(o=>o.slot&&!v.options.some(k=>k.slot===o.slot&&k.on)).map(k=>k.slot))
 }
 function overlay(v,o){
  const set=new Set(v.forced||[])
  if(set.has(o.id))set.delete(o.id)
  else if(!solve(v).on.has(o.id))set.add(o.id)
  v.forced=[...set]
 }
 function choose(v,o,force=false){
  for(const k of v.options)if(k.autoFollow&&k!==o&&v.options.some(a=>a.slot===o.slot&&a.follow?.includes(k.id)))k.on=!!o.follow?.includes(k.id)
  const multi=!!v.forced?.length
  v.forced=[]
  if(multi)force=true
  if(!force&&o.on&&(!o.slot||v.options.filter(k=>k.slot===o.slot).length===1)){
   const removed=new Set([o.id])
   let size
   do{
    size=removed.size
    for(const k of v.options)if(k.links?.some(id=>removed.has(id)))removed.add(k.id)
   }while(size!==removed.size)
   for(const k of v.options)if(removed.has(k.id))k.on=false
   enforce(v);return
  }
  enforce(v,o)
 }
 function fix(v){
  for(const slot of ids(v.options.map(o=>o.slot).filter(Boolean))){
   const a=v.options.filter(o=>o.slot===slot),p=a.find(o=>o.on)||(!v.blank?.includes(slot)&&a[0])
   a.forEach(o=>o.on=o===p)
  }
  enforce(v)
 }
 function connect(v,id,target,type){
  const a=v.options.find(o=>o.id===id),b=v.options.find(o=>o.id===target)
  if(!a||!b||a===b)return
  if(rowKey(a)===rowKey(b)&&type==='link')throw Error('同一行互斥，请先拖到另一行')
  for(const [x,y] of [[a,b],[b,a]]){
   x.blocks=x.blocks.filter(k=>k!==y.id)
   x.links=(x.links||[]).filter(k=>k!==y.id)
   x.follow=(x.follow||[]).filter(k=>k!==y.id)
   x.needs=x.needs.filter(k=>k!==y.id)
  }
  if(type==='block')a.blocks.push(b.id)
  if(type==='link'){
   a.links.push(b.id)
   const trial=copy(v)
   enforce(trial,trial.options.find(o=>o.id===id))
  }
  enforce(v,a.on?a:null);solve(v)
 }
 function move(v,id,dest,index,before){
  const a=v.options.find(o=>o.id===id),order=lanes(v),old=rowKey(a)
  if(!dest){
   let n=1;while(order.includes('行'+n))n++
   dest='行'+n
   order.splice(index,0,dest)
  }
  const peers=v.options.filter(k=>k!==a&&rowKey(k)===dest)
  if(peers.some(k=>k.follow?.includes(id)||a.follow?.includes(k.id)||k.links?.includes(id)||a.links?.includes(k.id)||k.needs.includes(id)||a.needs.includes(k.id)))throw Error('请先解除联动或依赖')
  if(old!==dest){
   if(peers[0]&&!peers[0].slot){a.slot='';a.lane=dest}
   else{a.slot=dest;delete a.lane}
   delete a.page
   if(!peers.length&&a.slot)a.on=true
  }
  const insert=before&&before!==id?v.options.find(k=>k.id===before):null
  if(insert||peers.length&&before!==id){
   v.options.splice(v.options.indexOf(a),1)
   v.options.splice(insert?v.options.indexOf(insert):v.options.indexOf(peers.at(-1))+1,0,a)
  }
  v.order=order.filter(k=>v.options.some(o=>rowKey(o)===k))
  enforce(v,a.on?a:null);solve(v)
 }
 function catalog(m){
  const groups=new Map((m.groups||[]).map(g=>[g.uuid,g])),el=new Map((m.elements||[]).map(e=>[e.uuid,e])),rows=[]
  function walk(a,up=[]){
   for(const x of a){
    const group=typeof x!=='string',e=group?groups.get(x.uuid)||x:el.get(x)
    if(!e)continue
    const row={id:e.uuid,name:e.name,chain:[...up.map(t=>t.id),e.uuid],path:[...up.map(t=>t.name),e.name].join(' / '),group,e}
    rows.push(row)
    if(group)walk(x.children||[],[...up,row])
   }
  }
  walk(m.outliner||[]);return rows
 }
 function snapshot(v,rows){
  const sol=solve(v),off=new Set(v.off),keep=new Set(),mask=new Map(),covered=new Set()
  for(const r of rows){
   const m=sol.match(r.chain)
   if(!m)continue
   mask.set(r.id,m);covered.add(r.id)
   if(m.shown&&!off.has(r.id)&&!r.chain.some(id=>off.has(id)))for(const id of r.chain)keep.add(id)
  }
  return {sol,mask,covered,visible:id=>keep.has(id)&&!off.has(id)}
 }
 function mio(rows){
  const v=fresh(),add=(id,name,slot,on,fn)=>v.options.push({id,name,slot,on,needs:[],blocks:[],refs:rows.filter(r=>r.group&&fn(r.name,r)).map(r=>r.id)})
  const top=(p,r)=>!r.path.split(' / ').slice(0,-1).some(n=>n.startsWith(p+'_'))
  const branch=(p,n,r)=>n.startsWith(p+'_')&&top(p,r)
  add('ofi','Ofi','服装',true,(n,r)=>branch('Ofi',n,r)||branch('Nof',n,r))
  add('def','Def','服装',false,(n,r)=>branch('Def',n,r))
  add('sau','Sau','服装',false,(n,r)=>branch('Sau',n,r)||branch('Nof',n,r)||n==='Ofi_BackHair')
  add('lip_none','无','嘴型',false,()=>false)
  add('lip_custom','自然','嘴型',true,n=>n==='CustomMouth')
  for(let i=1;i<=4;i++)add('line'+i,'线 '+i,'嘴型',false,n=>n==='LineMouth'+(i===1?'':i))
  for(let i=1;i<=6;i++)add('open'+i,'张 '+i,'嘴型',false,n=>n==='OpenMouth'+(i===1?'':i))
  add('bare','无','眼镜',false,()=>false)
  add('round','圆框','眼镜',true,n=>n==='GlassCycle')
  add('drop','水滴框','眼镜',false,n=>n==='GlassrDrop')
  v.presets=[{name:'日常',scope:'expression',ids:['eye_open','lip_custom']},{name:'眨眼',scope:'expression',ids:['eye_left','line1']},{name:'笑',scope:'expression',ids:['eye_closed','open3']}]
  const snap=snapshot(v,rows)
  for(const r of rows)if(snap.mask.has(r.id))v.base[r.id]=[r.e.visibility!==false,!!r.e.locked]
  return v
 }
 const page=o=>o.page||(/眼镜|面饰|眼罩|口罩|脸饰/.test(o.slot)?'accessory':/眼|嘴|口型|眉|表情|瞳|泪|FaceFX/.test(o.slot)?'expression':'outfit')

 // Prefixes are case sensitive. The first underscore separates the entire remaining bone name.
 function prefix(name){
  const m=/^([\p{L}\p{N}-]+)_(.+)$/u.exec(name||'')
  return m?m[1]:''
 }
 function clean(name){
  const p=String(name||'').trim().replace(/_$/,'')
  if(!/^[\p{L}\p{N}-]+$/u.test(p))throw Error('前缀可用文字、数字或短横线')
  return p
 }
 function slotFor(name){
  if(/^face[ _-]?fx$/i.test(name))return 'FaceFX'
  if(/glasses|spectacle|goggle|眼镜|镜框/i.test(name))return '眼镜'
  if(/pupil|iris|虹膜|瞳/i.test(name))return '眼睛'
  if(/mouth|lips?|expression|嘴|口型|表情/i.test(name))return '嘴型'
  return '服装'
 }
 function option(v,p,slot){
  let id='p'+Array.from(p,c=>c.codePointAt(0).toString(36)).join('-').slice(0,80)
  const base=id
  for(let i=2;v.options.some(o=>o.id===id);i++)id=base+'_'+i
  const o={id,prefix:p,name:p,slot,on:false,refs:[],blocks:[],needs:[]}
  v.options.push(o);return o
 }
 function drop(v,o){
  v.options=v.options.filter(k=>k!==o)
  if(v.forced)v.forced=v.forced.filter(k=>k!==o.id)
  for(const k of v.options){
   for(const f of ['needs','blocks','links','follow'])k[f]=(k[f]||[]).filter(id=>id!==o.id)
   if(o.prefix&&k.borrow)k.borrow=k.borrow.filter(p=>p!==o.prefix)
  }
  for(const preset of v.presets)preset.ids=preset.ids.filter(id=>id!==o.id)
 }
 function rekey(v,o,p){
  const from=o.prefix
  for(const k of v.options){
   if(k.borrow)k.borrow=k.borrow.map(x=>x===from?p:x)
   if(k.named)k.named=k.named.map(n=>prefix(n)===from?p+n.slice(from.length):n)
  }
  o.name=o.prefix=p
 }
 function scan(v,rows){
  const groups=rows.filter(r=>r.group),by=new Map(groups.map(g=>[g.id,g]))
  const names=new Map(),prefixes=new Map(),confirmed=new Set(),oldNames=new Set()
  const tails=new Map(),formerly=new Map()
  for(const r of groups){
   const p=r.p=prefix(r.name),parent=by.get(r.chain.at(-2))
   r.wrap=!!p&&r.name.slice(p.length+1)===parent?.name
   if(!names.has(r.name))names.set(r.name,[])
   names.get(r.name).push(r.id)
   if(!p||pupil(r.name))continue
   if(!prefixes.has(p))prefixes.set(p,[])
   prefixes.get(p).push(r)
   const suffix=r.name.slice(p.length+1)
   if(r.wrap)confirmed.add(p)
   if(/^(Ofi|Sau|Def|Nof|[A-Z])$/.test(p)&&!['L','R'].includes(p))confirmed.add(p)
   const key=(parent?.id||'root')+'/'+suffix
   if(tails.has(key)&&tails.get(key)!==p&&![p,tails.get(key)].some(x=>/^(left|right|front|back|up|down|l|r)$/i.test(x))){confirmed.add(p);confirmed.add(tails.get(key))}
   tails.set(key,p)
  }
  scanPupils(v,groups,by)
  if(v.source==='collection')for(const r of groups)if(!v.options.some(o=>o.prefix&&o.prefix===r.p))r.wrap=false
  // Remove only the original demonstrator's built-in non-variant controls.
  if(v.options.some(o=>o.id==='ofi'&&o.name==='Ofi')&&v.options.some(o=>o.id==='sau'&&o.name==='Sau')){
   for(const k of [...v.options])if(['plain','katana','alt','blade','guides'].includes(k.id))drop(v,k)
  }
  // One-time migration of named legacy switches. A UUID never overrides a prefix.
  if(!v.prefixVersion){
   const matching=new Set(v.options.filter(o=>prefixes.has(o.name)).map(o=>o.name))
   const owners=new Map()
   for(const o of v.options)for(const id of o.refs){
    const p=by.get(id)?.p
    if(p&&!matching.has(p)&&matching.has(o.name)){
     if(!owners.has(p))owners.set(p,new Set())
     owners.get(p).add(o)
    }
   }
   for(const o of v.options){
    if(o.collection||o.special)continue
    if(matching.has(o.name))o.prefix=o.name
    const named=[],borrow=[]
    for(const id of o.refs){
     const g=by.get(id)
     if(!g||g.p&&g.p===o.prefix)continue
     if(g.p&&owners.get(g.p)?.size>1&&o.prefix)borrow.push(g.p)
     else if(!g.p||!o.prefix||matching.has(g.p)&&v.options.some(k=>k.name===g.p&&k.refs.includes(id)))named.push(g.name)
    }
    if(named.length)o.named=ids(named)
    if(borrow.length)o.borrow=ids(borrow)
    if(!o.prefix&&!o.named&&o.refs.length&&o.refs.every(id=>!by.has(id)))o.legacy=true
   }
   v.prefixVersion=1
  }
  for(const o of [...v.options]){
   if(o.collection||o.special||/^(眼|眼睛|表情|嘴|口型|嘴型|眼镜|FaceFX)$/.test(o.slot))continue
   if(!o.prefix){
    const found=ids(o.refs.map(id=>by.get(id)?.p).filter(Boolean))
    if(found.length===1&&!v.options.some(k=>k.prefix===found[0])&&o.refs.every(id=>by.get(id)?.p===found[0])){
     o.prefix=o.name=found[0];delete o.legacy;delete o.named
    }else{
     ;(v.unmarked??=[]).push(copy(o));drop(v,o);continue
    }
   }
   if(o.named)o.named=o.named.filter(n=>!!prefix(n))
  }
  // Migrate the former shared tail to a real, linked prefix once.
  if(!v.nofSplit&&prefixes.has('Nof')&&v.source!=='collection'){
   const users=v.options.filter(o=>o.borrow?.includes('Nof'))
   if(users.length){
    let n=v.options.find(o=>o.prefix==='Nof')
    if(!n){n=option(v,'Nof','');n.lane='@Nof'}
    for(const o of users){
     o.borrow=o.borrow.filter(p=>p!=='Nof')
     o.refs=o.refs.filter(id=>by.get(id)?.p!=='Nof')
     o.follow=ids([...(o.follow||[]),n.id])
    }
    n.on=users.some(o=>o.on)
    n.autoFollow=true
   }
   v.nofSplit=true
  }
  const explicit=new Map(),aliases=new Set()
  for(const o of v.options){
   if(o.prefix){
    explicit.set(o.prefix,o);confirmed.add(o.prefix)
    for(const id of o.refs)if(by.get(id)?.p&&!o.named?.includes(by.get(id).name)&&!o.borrow?.includes(by.get(id).p))formerly.set(id,o)
   }
   for(const n of o.named||[])oldNames.add(n)
   for(const p of o.borrow||[])aliases.add(p)
  }
  // Preserve existing named accessories, and detect unseen prefixes after a manual rename.
  for(const [id,o] of formerly){
   const p=by.get(id).p
   if(o.prefix!==p)confirmed.add(p)
  }
  for(const [p,list] of prefixes){
   if(v.source==='collection'||explicit.has(p)||aliases.has(p)||list.every(r=>oldNames.has(r.name)))continue
   if(!confirmed.has(p)&&!list.some(r=>formerly.has(r.id))&&!(v.source==='prefix'&&list.length>1&&!/^(left|right|front|back|up|down|l|r)$/i.test(p)))continue
   // A single prefix can describe many different branch names.
   const sample=list.find(r=>formerly.has(r.id))||list[0],previous=formerly.get(sample.id)
   let o
   if(previous&&!prefixes.has(previous.prefix)&&previous.refs.every(id=>!by.get(id)?.p||by.get(id)?.p===p||previous.named?.includes(by.get(id).name)||previous.borrow?.includes(by.get(id).p))){
    explicit.delete(previous.prefix);rekey(v,previous,p);o=previous
   }else{
    const nested=list.some(r=>r.chain.slice(0,-1).some(id=>{const a=by.get(id)?.p;return a&&a!==p&&(confirmed.has(a)||explicit.has(a))}))
    const slot=previous?.slot??(nested?'':slotFor(sample.name.slice(p.length+1)))
    o=option(v,p,slot)
    o.on=!v.options.some(k=>k!==o&&k.on&&k.slot===slot)&&list.some(r=>r.e?.visibility!==false)
   }
   explicit.set(p,o)
  }
  for(const o of [...v.options])if(o.prefix&&!prefixes.has(o.prefix))drop(v,o)
  const faceFX=groups.filter(g=>/^face[ _-]?fx$/i.test(by.get(g.chain.at(-2))?.name||'')&&!explicit.has(g.p))
  const fxNames=new Set(faceFX.map(g=>g.name))
  for(const k of [...v.options])if(k.special==='facefx'&&!fxNames.has(k.name))drop(v,k)
  if(faceFX.length&&!v.options.some(o=>o.slot==='FaceFX'))v.blank=ids([...(v.blank||[]),'FaceFX'])
  for(const g of faceFX){
   if(v.options.some(o=>o.slot==='FaceFX'&&o.name===g.name))continue
   const o=option(v,'fx-'+g.id,'FaceFX')
   delete o.prefix;o.name=g.name;o.named=[g.name];o.special='facefx'
  }
  const knownNames=new Set(v.options.flatMap(k=>k.named||[]))
  for(const [key,label,pattern] of [['palette','色板',/^(?:color_?palette|palette|色板|调色板)$/i],['frame','框架',/^(?:gui_?frame|frame|框架|边框)$/i],['fx','FX',/^(?:fx|特效)$/i]]){
   const matched=groups.filter(r=>pattern.test(r.name)&&!explicit.has(r.p)&&!knownNames.has(r.name))
   if(!matched.length)continue
   const prior=v.options.find(o=>o.special===key)
   if(prior){prior.named=ids([...prior.named,...matched.map(r=>r.name)]);continue}
   const o=option(v,'special-'+key,'')
   delete o.prefix;o.name=label;o.special=key;o.lane='@'+key
   o.named=ids(matched.map(r=>r.name));o.on=matched.some(r=>r.e?.visibility!==false)
  }
  for(const [slot,pattern] of [['嘴型',/^(?:(?:line|open|custom)?mouth|expression|表情|嘴型|嘴)(?:[ _-]?\d+)?$/i],['眼镜',/^(?:glasses|glasscycle|glassrdrop|眼镜)(?:[ _-]?\d+)?$/i]]){
   const candidates=groups.filter(r=>pattern.test(r.name)&&!explicit.has(r.p)&&!knownNames.has(r.name))
   for(const r of candidates){
    if(groups.some(g=>g!==r&&g.chain.includes(r.id)&&(pattern.test(g.name)||explicit.has(g.p)||knownNames.has(g.name))))continue
    if(v.options.some(k=>k.named?.includes(r.name)))continue
    const o=option(v,'auto-'+r.name,slot)
    delete o.prefix;o.name=r.name;o.named=[r.name];o.special='face'
    o.on=r.e?.visibility!==false&&!v.options.some(k=>k!==o&&k.slot===slot&&k.on)
    if(!o.on&&!v.options.some(k=>k.slot===slot&&k.on))v.blank=ids([...(v.blank||[]),slot])
   }
  }
  for(const k of [...v.options])if(k.special&&!k.named.some(n=>names.has(n)))drop(v,k)
  const roots=new Map()
  function branches(p){
   if(roots.has(p))return roots.get(p)
   const out=[]
   for(const r of prefixes.get(p)||[]){
    let nearest=''
    for(let i=r.chain.length-2;i>=0;i--){
     const g=by.get(r.chain[i])
     if(g?.p&&(explicit.has(g.p)||aliases.has(g.p))){nearest=g.p;break}
    }
    if(nearest!==p)out.push(r.id)
   }
   roots.set(p,out);return out
  }
  for(const o of v.options){
   if(o.special==='facefx'){o.refs=faceFX.filter(g=>g.name===o.name).map(g=>g.id);continue}
   if(o.legacy||o.collection||o.special==='pupil')continue
   o.refs=ids([...(o.prefix?branches(o.prefix):[]),...(o.borrow||[]).flatMap(branches),...(o.named||[]).flatMap(n=>names.get(n)||[])])
  }
  fix(v)
  return v
 }
 // Allocate a world-space lane for every variant. A shared group has just
 // one location. Prefer its enabled owner, then its first declared owner.
 function spreadOffsets(v,sol){
  let next=0
  const offsets=new Map(),seen=new Set(),map=new Map()
  for(const o of v.options){
   if(!o.refs.length)continue
   const row=rowKey(o),current=sol.on.has(o.id)&&!seen.has(row)
   if(current)seen.add(row)
   offsets.set(o.id,current?0:36*++next)
  }
  for(const [id,opts] of sol.owners){
   const owner=opts.find(o=>sol.on.has(o.id))||opts[0]
   map.set(id,offsets.get(owner.id)||0)
  }
  return map
 }
 // Group flags can stay on when every cube under them has been hidden.
 // Infer the first selection from the geometry only when there are no
 // saved choices. Do not treat a whole closed outfit as manual cube hides.
 function initialVisibility(v,rows){
  const sol=solve(v),live=new Set(),closed=new Set(),hidden=[]
  for(const r of rows)if(r.group&&r.e?.visibility===false)closed.add(r.id)
  for(const r of rows){
   const m=sol.match(r.chain)
   if(!m)continue
   if(r.e?.visibility===false){
    if(!r.chain.some(id=>id!==r.id&&closed.has(id)))hidden.push([r.id,m])
   }else if(!r.group&&!r.chain.some(id=>closed.has(id))){
    for(const k of r.chain)for(const o of sol.owners.get(k)||[])live.add(o.id)
   }
  }
  const occupied=new Set()
  for(const o of v.options){
   // Mouth and face effects are offsets. The file gives no indication
   // which of the overlapping meshes was meant to move forward.
   o.on=!mouth(o)&&live.has(o.id)&&!occupied.has(rowKey(o))
   if(o.on)occupied.add(rowKey(o))
  }
  enforce(v)
  const on=solve(v).on
  v.off=ids([...v.off,...hidden.filter(([,m])=>m.uses.some(o=>on.has(o.id))).map(([id])=>id)])
  return v
 }
 function fromModel(m){
  const rows=catalog(m)
  let v=m.morph_variants?copy(m.morph_variants):fresh()
  if(m.morph_variants)v.source??='prefix'
  if(v.source!=='collection'&&!v.options?.length&&['Ofi_UpBody','Sau_UpBody','Def_UpBody','Nof_Tail','GlassCycle','CustomMouth'].every(n=>rows.some(r=>r.group&&r.name===n)))v=mio(rows)
  scan(assertDoc(v),rows)
  return m.morph_variants?v:initialVisibility(v,rows)
 }
 return {importCollections,initialVisibility,spreadOffsets,mouth,overlay,move,connect,lanes,rowKey,conflicts,enforce,prefix,clean,slotFor,option,drop,rekey,scan,fromModel,fresh,copy,ids,solve,fix,choose,catalog,mio,snapshot,assertDoc,page}
}

function mountVariants(host,V,api){
 const el=(tag,p,t,c)=>{let a=document.createElement(tag);if(t!=null)a.textContent=t;if(c)a.className=c;p.append(a);return a}
 const row=p=>el('div',p,null,'mv-row')
 const btn=(p,t,fn,title)=>{const a=el('button',p,t);a.type='button';a.onclick=e=>{e.preventDefault();e.stopPropagation();try{fn(e)}catch(err){api.note(err.message)}};if(title)a.title=title;return a}
 const toggle=(b,on)=>{b.setAttribute('aria-pressed',String(!!on));return b}
 const text=(p,t)=>el('div',p,t,'mv-sub')
 const input=(p,v,h)=>{let a=el('input',p);a.type='text';a.value=v;a.placeholder=h;a.setAttribute('aria-label',h);return a}
 const opt=(p,v,t)=>{let a=el('option',p,t);a.value=v;return a}
 const {ids,solve,choose,fix}=V
 const copy=v=>v.options?{...v,options:v.options.map(o=>({...o})),presets:v.presets.slice()}:V.copy(v)
 const box=el('div',host,null,'mv')
 let dialog,section,managed,sub='',pair,picker,gesture,bypass=0
 const editor=!!api.create
 function popup(title,ok,save){
  dialog?.remove()
  const d=dialog=el('dialog',document.body,null,'mv mv-dialog')
  const top=row(d);el('strong',top,title);btn(top,'×',()=>d.close(),'关闭').className='mv-icon'
  const body=el('div',d,null,'mv-body'),msg=text(d,'')
  const confirm=()=>{try{if(save()!==false)d.close()}catch(e){msg.textContent=e.message}}
  d.onclose=()=>d.remove()
  d.onkeydown=e=>{
   e.stopPropagation()
   if(e.isComposing||e.keyCode===229)return
   if(e.key==='Escape'){e.preventDefault();d.close()}
   if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();confirm()}
  }
  for(const type of ['pointerdown','mousedown','keyup','wheel'])d.addEventListener(type,e=>e.stopPropagation())
  d.showModal()
  return {body,submit:r=>btn(r,ok,confirm).className='mv-primary',d}
 }
 function collectionIcon(node){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
  svg.classList.add('mv-collection-icon')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d','M3 6h7l2 2h9v12H3z M6 3h6l2 2h5')
  svg.append(path);node.prepend(svg)
 }
 function setsDialog(){
  const sets=api.collections()
  const fields=[]
  const {body,submit,d}=popup('导入集合','导入',()=>{
   const chosen=fields.filter(x=>x.check.checked).map(x=>x.c.uuid)
   if(!chosen.length)throw Error('请选择集合')
   api.importSets(chosen)
  })
  const list=el('div',body,null,'mv-sets')
  if(!sets.length)text(list,'此模型没有集合')
  for(const c of sets){
   const label=el('label',list),check=el('input',label)
   check.type='checkbox';check.value=c.uuid;check.disabled=!c.count
   const name=el('span',label,c.name)
   collectionIcon(name)
   el('small',label,(c.existing?'更新 · ':'')+c.count+' 组')
   fields.push({check,c})
  }
  const foot=row(d)
  const all=btn(foot,'全选',()=>{const on=fields.some(f=>!f.check.disabled&&!f.check.checked);for(const {check} of fields)check.checked=on&&!check.disabled;all.textContent=on?'全不选':'全选'})
  const cancel=btn(foot,'取消',()=>d.close());cancel.style.marginLeft='auto'
  submit(foot)
  if(!sets.some(c=>c.count))foot.lastElementChild.disabled=true
 }
 function collectionButton(r){
  if(!api.collections)return
  const b=btn(r,'',setsDialog,'导入集合')
  b.className='mv-icon mv-import';b.setAttribute('aria-label','导入集合');collectionIcon(b)
 }
 function edit(o=null,rename=false,branch=null){
  const groups=o?null:api.selection()
  if(!o&&!groups.some(g=>g.direct))throw Error('请选择含直属方块的组')
  const title=rename?(o.collection?'修改集合标签':'修改前缀'):o?'复制 '+o.name:'新建差分'
  sub='';render()
  const {body,submit,d}=popup(title,rename?'修改':o?'复制':'新建',()=>{
   const value=o?.collection?field.value.trim():V.clean(field.value)
   if(!value)throw Error('请输入名称')
   const id=rename?(api.rename(o.id,value),o.id):o?api.duplicate(o.id,value,branch):api.create(groups,value)
   const active=api.get().options.find(k=>k.id===id)
   if(active){section=active.slot;managed=id;render()}
  })
  d.classList.add('mv-compact')
  const r=row(body),field=input(r,rename?o.prefix||o.name:'',o?.collection?'集合标签':'前缀')
  field.autocomplete='off'
  if(!rename){
   const values=api.get().options.filter(k=>k.prefix&&(!o||o.id!==k.id&&k.slot===o.slot)&&(!branch||!branch.used.includes(k.prefix)))
   if(values.length){
    const list=el('datalist',body);list.id='mv-prefixes'
    for(const k of values)opt(list,k.prefix,k.prefix)
    field.setAttribute('list',list.id)
   }
  }
  submit(r);field.focus();field.select()
 }
 function rules(o){
  const v=V.copy(api.get()),a=v.options.find(k=>k.id===o.id),settings=[]
  const {body,submit,d}=popup(o.name+' · 规则','保存',()=>{
   a.slot=slot.value.trim()
   delete a.page
   a.needs=settings.filter(r=>r.s.value==='need').map(r=>r.k.id)
   a.blocks=settings.filter(r=>r.s.value==='block').map(r=>r.k.id)
   a.borrow=ids([...(a.borrow||[]).filter(p=>!v.options.some(k=>k.prefix===p)),...settings.filter(r=>r.s.value==='share').map(r=>r.k.prefix)])
   fix(v);solve(v);section=a.slot;sub='';api.set(v,'规则已更新')
  })
  const line=row(body);el('span',line,'分栏')
  const slot=input(line,a.slot,'留空为独立开关'),list=el('datalist',body)
  list.id='mv-slots';slot.setAttribute('list',list.id)
  for(const k of ids(['服装','眼睛','嘴型','眼镜',...v.options.map(x=>x.slot).filter(Boolean)]))opt(list,k,k)
  if(v.options.length>1){
   const area=el('div',body,null,'mv-rules')
   for(const k of v.options.filter(k=>k!==a)){
    const r=row(area);el('span',r,k.name)
    const s=el('select',r);opt(s,'','无')
    if(k.prefix)opt(s,'share','共用此组')
    opt(s,'need','需要');opt(s,'block','互斥')
    s.value=a.borrow?.includes(k.prefix)?'share':a.needs.includes(k.id)?'need':a.blocks.includes(k.id)?'block':''
    settings.push({s,k})
   }
  }
  submit(row(d))
 }
 function presets(v,scope){
  const matches=p=>(p.scope||'outfit')===scope
  for(const [idx,p] of v.presets.entries()){
   if(!matches(p))continue
   const r=row(box)
   btn(r,p.name,()=>{
    const t=copy(v)
    for(const k of t.options)if(!p.scope||V.page(k)===scope)k.on=p.ids.includes(k.id)
    fix(t);managed=null;sub='';api.set(t,'',true)
   }).className='mv-grow'
   if(editor)btn(r,'×',()=>{const t=copy(v);t.presets.splice(idx,1);api.set(t,'已移除预设')},'删除预设')
  }
  if(editor)btn(row(box),'＋ 保存当前组合',()=>{
   const {body,submit}=popup('保存预设','保存',()=>{
    const name=a.value.trim()
    if(!name)throw Error('请输入预设名称')
    const t=copy(v)
    t.presets=t.presets.filter(p=>!matches(p)||p.name!==name)
    t.presets.push({name,scope,ids:t.options.filter(o=>V.page(o)===scope&&o.on).map(o=>o.id)})
    api.set(t,'已保存预设')
   })
   const r=row(body),a=input(r,'','预设名称');submit(r);a.focus()
  })
 }
 function render(){
  const v=api.get(),sol=solve(v),opts=v.options
  const slots=V.lanes(v)
  if(managed&&!opts.some(k=>k.id===managed))managed=null
  if(!sub&&managed)section=V.rowKey(opts.find(k=>k.id===managed))
  if(!sub&&!managed)section=V.rowKey(opts.find(k=>sol.on.has(k.id))||opts[0]||{slot:'-'})
  if(!slots.includes(section))section=slots[0]
  const choices=opts.filter(k=>V.rowKey(k)===section)
  const o=choices.find(k=>k.id===managed)||choices.find(k=>sol.on.has(k.id))||choices[0]
  const scope=o&&V.page(o)==='expression'?'expression':'outfit'
  const sh=editor?[...sol.owners].filter(([id,os])=>os.length>1&&os.some(k=>sol.on.has(k.id)&&V.rowKey(k)===section)):[]
  const specialScroll=box.querySelector('.mv-special')?.scrollLeft||0
  box.replaceChildren()
  if(api.initialize&&!v.source){
   const r=row(box)
   btn(r,'前缀',api.initialize,'按前缀建立').className='mv-grow'
   const b=btn(r,'集合',setsDialog,'按集合建立');b.className='mv-grow';collectionIcon(b)
   return
  }
  if(!o){if(editor){const r=row(box);btn(r,'＋ 新建差分',()=>edit()).className='mv-grow';collectionButton(r)}return}
  if(api.shared?.()){btn(row(box),'结束共用编辑',()=>api.unlock('')).className='mv-primary mv-grow';return}
  if(sub==='pair'){
   const [a,b]=pair.map(id=>opts.find(o=>o.id===id))
   if(!a||!b){sub='';return render()}
   const r=row(box)
   btn(r,'‹',()=>{sub='';render()}).className='mv-icon'
   for(const [label,kind,active] of [['冲突','block',V.conflicts(a,b)],['联动','link',a.links?.includes(b.id)],['解除','',false]]){
    const item=toggle(btn(r,label,()=>{
     const t=V.copy(v)
     V.connect(t,a.id,b.id,kind)
     sub='';api.set(t,'')
    },a.name+' → '+b.name),active)
    item.disabled=V.rowKey(a)===V.rowKey(b)
   }
   return
  }
  if(sub){
   const back=row(box)
   btn(back,'‹',()=>{sub=!editor||sub==='menu'?'':'menu';render()},'返回').className='mv-icon'
   el('strong',back,sub==='shared'?'共用件':sub==='presets'?'预设':o.name)
   if(sub==='shared'){
    const names=new Map(api.rows().map(r=>[r.id,r.name]))
    for(const [id,owners] of sh)btn(row(box),names.get(id)||'组',()=>{sub='';api.unlock(id)},owners.map(k=>k.name).join(' / ')).className='mv-grow'
   }else if(sub==='presets')presets(v,scope)
   else{
    const actions=row(box)
    if(o.refs.length&&!o.collection)btn(actions,'复制',()=>edit(o))
    btn(actions,'改名',()=>edit(o,true))
    btn(actions,'规则',()=>rules(o))
    btn(actions,'删除',()=>{
     const {body,submit,d}=popup('删除 '+o.name+'？','删除',()=>{sub='';managed=null;api.remove(o.id)})
     text(body,o.prefix?'移除这个前缀，保留组和方块。':'移除这个选项，保留模型。')
     const r=row(d);btn(r,'取消',()=>d.close());submit(r)
    })
    const other=row(box)
    if(sh.length)btn(other,'共用件',()=>{sub='shared';render()})
    btn(other,'预设',()=>{sub='presets';render()})
   }
   return
  }
  if(api.title&&api.title!=='差分')el('strong',box,api.title)
  const faceSlot=s=>/^(眼|眼睛|嘴|嘴型|表情|口型|眼镜|FaceFX)$/.test(s)
  const rank=s=>s==='FaceFX'?3:s==='眼镜'?2:s.startsWith('眼')?0:1
  const facial=slots.filter(faceSlot).sort((a,b)=>rank(a)-rank(b))
  const fixed=slots.filter(s=>['@palette','@frame','@fx'].includes(s))
  const usual=slots.filter(s=>!faceSlot(s)&&!fixed.includes(s))
  const focus=(k)=>{section=V.rowKey(k);managed=k.id}
  const menu=k=>{focus(k);sub='menu';picker=null;render()}
  function pick(k,force=false,shift=false){
   const t=copy(v)
   focus(k);picker=null
   if(shift)V.overlay(t,k)
   else choose(t,t.options.find(x=>x.id===k.id),force)
   api.set(t,'',true)
  }
  const marks=new Map(),edges=new Map(opts.map(k=>[k.id,new Set()]))
  for(const a of opts)for(const b of [...a.links||[],...a.follow||[]])if(edges.has(b)){edges.get(a.id).add(b);edges.get(b).add(a.id)}
  const colors=['#f3bd32','#47c897','#ff646b','#b292ff','#70bde2','#ed8d38']
  let groupNo=0
  for(const id of [...edges.keys()].sort()){
   if(marks.has(id)||!edges.get(id).size)continue
   const todo=[id],tone=colors[groupNo++%colors.length]
   while(todo.length){
    const key=todo.pop()
    if(marks.has(key))continue
    marks.set(key,tone);todo.push(...edges.get(key))
   }
  }
  function card(parent,k,label,fn){
   const b=toggle(btn(parent,label??k.name,e=>{
    if(performance.now()<bypass)return
    if(e.shiftKey)pick(k,true,true);else if(fn)fn();else pick(k)
   },sol.pause.get(k.id)||k.name),sol.on.has(k.id))
   if(k.collection){collectionIcon(b);b.classList.add('mv-set-tag')}
   b.dataset.mvPick=k.id;b.setAttribute('aria-label',k.name)
   if(marks.has(k.id)){
    b.style.setProperty('--mv-link',marks.get(k.id));b.classList.add('mv-linked')
    b.title=k.name+' · '+[...edges.get(k.id)].map(id=>opts.find(x=>x.id===id).name).join(' / ')
   }
   if(v.forced?.includes(k.id))b.classList.add('mv-forced')
   if(sol.pause.has(k.id))b.classList.add('mv-paused')
   b.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();if(!gesture&&performance.now()>bypass&&editor)menu(k)}
   b.onpointerdown=e=>begin(e,k,b,menu)
   return b
  }
  function clearExpression(key){
   const t=copy(v);t.forced=[]
   const gone=new Set(t.options.filter(k=>V.rowKey(k)===key).map(o=>o.id))
   let size
   do{
    size=gone.size
    for(const k of t.options)if(k.links?.some(id=>gone.has(id)))gone.add(k.id)
   }while(gone.size!==size)
   for(const k of t.options)if(gone.has(k.id))k.on=false
   V.enforce(t);picker=null;api.set(t,'',true)
  }
  function lane(keys){
   const r=row(box);r.classList.add('mv-strip')
   r.dataset.mvLine=keys[0]
   if(keys.some(s=>faceSlot(s)||fixed.includes(s)))r.classList.add('mv-special')
   for(const key of keys){
    const members=opts.filter(k=>V.rowKey(k)===key)
    const list=el('div',r,null,'mv-choices');list.dataset.mvLane=key
    if(faceSlot(key)){
     list.classList.add('mv-counter')
     const eye=key.startsWith('眼')&&key!=='眼镜',blank=!eye&&members.find(k=>!k.refs.length&&/^(无|空白)$/.test(k.name))
     const sequence=eye?members:[blank||null,...members.filter(k=>k!==blank)]
     let n=sequence.findIndex(k=>k&&sol.on.has(k.id))
     if(n<0&&!eye)n=0
     const value=sequence[n],togglePicker=()=>{picker=picker===key?null:key;render()}
     el('span',list,eye?'眼':key==='眼镜'?'镜':key==='FaceFX'?'FaceFX':'嘴','mv-label')
     const step=(delta,e)=>{
      const item=sequence[((n<0&&delta<0?0:n)+delta+sequence.length)%sequence.length]
      if(item)pick(item,true,e.shiftKey);else clearExpression(key)
     }
     btn(list,'‹',e=>step(-1,e),'上一个').className='mv-step'
     const label=!eye&&n===0?'empty':value?.name
     const display=label?.replace(/^CustomMouth$/i,'自然').replace(/^LineMouth(\d*)$/i,(_,n)=>'线 '+(n||1)).replace(/^OpenMouth(\d*)$/i,(_,n)=>'张 '+(n||1)).replace(/^GlassCycle$/i,'圆框').replace(/^GlassrDrop$/i,'水滴框')
     const current=value?card(list,value,display,togglePicker):btn(list,'empty',togglePicker,'empty')
     current.classList.add('mv-value')
     if(!value)current.classList.add('mv-blank')
     current.title=label||'empty'
     current.setAttribute('aria-label',key+' · '+(label||'empty'))
     btn(list,'›',e=>step(1,e),'下一个').className='mv-step'
    }else{
     if(fixed.includes(key))list.classList.add('mv-function')
     for(const k of members)card(list,k)
     list.onwheel=e=>{if(list.scrollWidth>list.clientWidth&&e.deltaY){list.scrollLeft+=e.deltaY;e.preventDefault();e.stopPropagation()}}
     const here=list.querySelector('[aria-pressed=true]')
     if(here)queueMicrotask(()=>{if(here.isConnected&&list.scrollWidth>list.clientWidth)list.scrollLeft=Math.max(0,here.offsetLeft-list.clientWidth/2+here.offsetWidth/2)})
    }
   }
   if(r.classList.contains('mv-special'))r.scrollLeft=specialScroll
   return r
  }
  const all=usual.map(k=>[k])
  if(facial.length||fixed.length)all.push([...facial,...fixed])
  let first
  for(const keys of all){
   const r=lane(keys);first=first||r
   if(picker&&keys.includes(picker)){
    const expanded=row(box);expanded.classList.add('mv-palette');expanded.dataset.mvLane=picker
    if((!picker.startsWith('眼')||picker==='眼镜')&&!opts.some(k=>V.rowKey(k)===picker&&!k.refs.length&&/^(无|空白)$/.test(k.name)))btn(expanded,'empty',()=>clearExpression(picker))
    for(const k of opts.filter(k=>V.rowKey(k)===picker))card(expanded,k,!k.refs.length&&/^(无|空白)$/.test(k.name)?'empty':undefined,()=>pick(k,true))
   }
  }
  if(first?.classList.contains('mv-special')&&(editor||api.explode)){
   const actions=row(box);box.prepend(actions);actions.classList.add('mv-strip');first=actions
  }
  if(editor){
   collectionButton(first)
   btn(first,'＋',()=>edit(),'新建差分').className='mv-icon'
   btn(first,'⋯',()=>menu(o),'管理 '+o.name).className='mv-icon'
  }else if(v.presets.length){
   btn(first,'⋯',()=>{sub='presets';render()},'预设').className='mv-icon'
  }
  if(first&&api.explode){
   const on=api.exploded()
   if(on)for(const k of box.querySelectorAll('button'))k.disabled=true
   const label=on?'收回差分':'爆炸模式'
   const b=toggle(btn(first,'',api.explode,label),on)
   b.className='mv-icon mv-explode';b.setAttribute('aria-label',label)
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.setAttribute('viewBox','0 0 24 24')
   const draw=document.createElementNS(svg.namespaceURI,'path')
   draw.setAttribute('d',on?'M3 3l6 6M4 9h5V4m12-1-6 6m5 0h-5V4M3 21l6-6m-5 0h5v5m12 1-6-6m5 0h-5v5':'M9 9 3 3m0 5V3h5m7 6 6-6m-5 0h5v5M9 15l-6 6m5 0H3v-5m12-1 6 6m0-5v5h-5')
   svg.append(draw);b.append(svg)
  }
 }
 function begin(e,k,b,menu){
  if(gesture||![0,2].includes(e.button)||!e.isPrimary)return
  e.stopPropagation()
  const right=e.button===2,sx=e.clientX,sy=e.clientY,id=e.pointerId
  let marker,ghost,drag=false
  const rects=[...box.querySelectorAll('.mv-strip')].map(r=>[r,r.getBoundingClientRect()])
  if(!rects.length)return
  try{b.setPointerCapture(id)}catch{}
  const locate=ev=>{
   const {clientX:x,clientY:y}=ev,root=box.getBoundingClientRect(),elAt=document.elementFromPoint(x,y)
   if(x<root.left-20||x>root.right+20||y<root.top-50||y>root.bottom+50)return
   const target=elAt?.closest('[data-mv-pick]')
   if(right){
    if(target&&box.contains(target)&&target.dataset.mvPick!==k.id)return {target,kind:'pair'}
    return
   }
   if(k.special||/^(眼|眼睛|嘴|嘴型|表情|口型|眼镜|FaceFX)$/.test(k.slot))return
   const order=V.lanes(api.get())
   const inner=rects.find(([r,q])=>y>q.top+3&&y<q.bottom-3)
   if(!inner){
    const next=rects.find(([r,q])=>y<=q.top+3)
    return {kind:'new',index:next?order.indexOf(next[0].dataset.mvLine):order.length,y:next?next[1].top-4:rects.at(-1)[1].bottom+3}
   }
   if(inner[0].classList.contains('mv-special'))return
   const dest=elAt?.closest('[data-mv-lane]')||inner[0].querySelector('.mv-choices')
   const before=[...dest.querySelectorAll('[data-mv-pick]')].find(n=>{const q=n.getBoundingClientRect();return n!==b&&x<q.x+q.width/2})
   return {kind:'row',target:dest,key:dest.dataset.mvLane,before:before?.dataset.mvPick}
  }
  function clear(){
   marker?.remove()
   box.querySelectorAll('.mv-target').forEach(t=>t.classList.remove('mv-target'))
  }
  function motion(ev){
   if(ev.pointerId!==id)return
   if(!drag&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return
   ev.preventDefault();ev.stopPropagation()
   if(!drag){
    drag=true;b.classList.add('mv-origin')
    ghost=el('div',document.body,k.name,'mv-ghost')
   }
   ghost.style.left=ev.clientX+10+'px';ghost.style.top=ev.clientY+10+'px'
   clear()
   const hit=locate(ev)
   if(hit?.target)hit.target.classList.add('mv-target')
   if(hit?.kind==='new'){
    const rect=box.getBoundingClientRect()
    marker=el('div',document.body,null,'mv-gap')
    Object.assign(marker.style,{top:hit.y+'px',left:rect.left+'px',width:rect.width+'px'})
   }
  }
  function cancel(){
   clear();ghost?.remove();b.classList.remove('mv-origin')
   document.removeEventListener('pointermove',motion,true)
   document.removeEventListener('pointerup',end,true)
   document.removeEventListener('pointercancel',cancel,true)
   window.removeEventListener('blur',cancel)
   gesture=null
   if(b.hasPointerCapture(id))b.releasePointerCapture(id)
  }
  function end(ev){
   if(ev.pointerId!==id)return
   const hit=drag&&locate(ev)
   cancel()
   if(!drag&&!right)return
   ev.preventDefault();ev.stopPropagation()
   bypass=performance.now()+180
   if(!drag){if(editor)menu(k);return}
   if(!hit)return
   if(hit.kind==='pair'){pair=[k.id,hit.target.dataset.mvPick];sub='pair';render();return}
   try{
    const t=V.copy(api.get())
    V.move(t,k.id,hit.key,hit.index,hit.before)
    managed=k.id;picker=null;api.set(t,'')
   }catch(err){api.note(err.message)}
  }
  gesture=cancel
  document.addEventListener('pointermove',motion,true)
  document.addEventListener('pointerup',end,true)
  document.addEventListener('pointercancel',cancel,true)
  window.addEventListener('blur',cancel)
 }
 box.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()})
 render()
 return {render,edit,reset(){gesture?.();if(sub||picker){sub='';picker=null;render()}},destroy(){gesture?.();dialog?.remove();box.remove()}}
}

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

})()
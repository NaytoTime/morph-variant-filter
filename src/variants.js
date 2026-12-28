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

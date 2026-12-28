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

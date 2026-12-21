;(()=>{
 const el=id=>document.getElementById('dp-'+id),page=document.getElementById('dontpress')
 const form=el('form'),button=el('button'),name=form.elements.nickname,msg=form.elements.message
 const keyName='blog.press.identity'
 let key=null,model=null,anchor=0,version=0,busy=false,reading=false,connected=false
 try{
  key=localStorage.getItem(keyName)||crypto.randomUUID()
  localStorage.setItem(keyName,key)
  name.value=localStorage.getItem('blog.press.name')||'anonymous'
 }catch{key=null}
 const pad=n=>String(n).padStart(2,'0')
 function duration(ms){
  const n=Math.max(0,Math.floor(ms/1000)),days=Math.floor(n/86400)
  return (days?days+'d ':'')+pad(Math.floor(n/3600)%24)+':'+pad(Math.floor(n/60)%60)+':'+pad(n%60)
 }
 function tick(){
  if(!model||page.hidden)return
  const now=anchor+performance.now()
  el('time').textContent=duration(now-Date.parse(model.started))
  const wait=Date.parse(model.next_allowed)-now
  button.disabled=!key||busy||!connected||wait>0
  button.textContent=busy?'Resetting…':wait>0?'Ready in '+duration(wait+999):"DON'T PRESS"
 }
 const node=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e}
 function draw(data,sent){
  const changed=!model||model.started!==data.started
  model=data;connected=true
  anchor=Date.parse(data.server_time)-(performance.now()+sent)/2
  el('status').textContent='● Live'
  tick()
  if(!changed)return
  const last=data.recent[0],record=data.record
  el('last').textContent=last?'Last reset by '+last.nickname+' · '+last.message:'No resets yet. One clock for everyone.'
  if(record)el('record').replaceChildren(node('strong',duration(record.duration_ms)),node('p','Ended by '+record.nickname),node('small',record.message))
  else el('record').textContent='The first run is still going.'
  const board=el('leaders')
  board.replaceChildren()
  if(!data.leaders.length)board.textContent='No resets yet.'
  for(const p of data.leaders){
   const row=node('div','')
   row.append(node('span','#'+p.place),node('b',p.nickname+(p.mine?' (you)':'')),node('strong',p.presses))
   board.append(row)
  }
  el('me').textContent=data.me?'Your rank #'+data.me.place+' · '+data.me.presses+' total':''
  const feed=el('feed')
  feed.replaceChildren()
  if(!last)feed.textContent='No messages yet.'
  for(const r of data.recent){
   const row=node('article','')
   const t=new Date(Date.parse(r.pressed)+32400000).toISOString().slice(0,16).replace('T',' ')
   row.append(node('b',r.nickname),node('span',r.message),node('small',t+' · '+duration(r.duration_ms)))
   feed.append(row)
  }
 }
 async function refresh(){
  if(page.hidden||document.hidden||busy||reading)return
  reading=true
  const id=++version,start=performance.now()
  try{
   const data=await commentRPC('blog_press_status',{p_key:key},AbortSignal.timeout(12000))
   if(id===version)draw(data,start)
  }catch{
   if(id===version){connected=false;button.disabled=true;el('status').textContent='Reconnecting…'}
  }finally{reading=false}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(button.disabled||busy||!key)return
  const n=name.value.trim(),m=msg.value.trim()
  if(!n||!m){el('notice').textContent='Enter a nickname and message.';return}
  busy=true;version++;button.disabled=true;el('notice').textContent=''
  const start=performance.now()
  el('time').textContent='00:00:00';button.textContent='Resetting…'
  try{
   const data=await commentRPC('blog_press_reset',{p_key:key,p_name:n,p_message:m},AbortSignal.timeout(15000))
   draw(data,start);msg.value='';el('notice').textContent='Timer reset. Your message is live.'
   try{localStorage.setItem('blog.press.name',n)}catch{}
  }catch(err){
   connected=false
   el('notice').textContent=err.message.includes('press_cooldown')?'One reset per 24 hours.':'Could not confirm reset. Checking the clock…'
  }finally{busy=false;tick();if(!connected)refresh()}
 }
 if(!key)el('notice').textContent='Enable browser storage to participate.'
 new MutationObserver(refresh).observe(page,{attributes:true,attributeFilter:['hidden']})
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('online',refresh)
 setInterval(()=>{if(!busy&&!document.hidden)tick()},250)
 setInterval(refresh,5000)
 refresh()
})()

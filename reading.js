;(()=>{
 const app=document.querySelector('.app'),reader=document.getElementById('reader')
 const mobile=matchMedia('(max-width:759px)')
 const controls='button,a,input,textarea,select,label,summary,iframe,video,audio,[contenteditable],[role="button"]'
 const active=()=>mobile.matches&&app.dataset.page==='article'
 const exit=()=>app.classList.remove('reading')
 let previous=0,down=null
 reader.addEventListener('scroll',()=>{
  const top=Math.max(0,reader.scrollTop),delta=top-previous
  previous=top
  if(!active())return
  if(top<1&&delta<0&&reader.scrollHeight>reader.clientHeight+1){exit();return}
  if(delta>0&&top>=10&&!reader.querySelector('input:focus,textarea:focus,select:focus')&&!document.querySelector('dialog[open]')){
   app.classList.add('reading')
  }
 },{passive:true})
 reader.addEventListener('pointerdown',e=>{
  down={x:e.clientX,y:e.clientY,at:performance.now()}
 },{passive:true})
 reader.addEventListener('pointercancel',()=>down=null)
 reader.addEventListener('click',e=>{
  if(!active()||!down||e.target.closest(controls)||!window.getSelection().isCollapsed)return
  if(performance.now()-down.at>500||Math.hypot(e.clientX-down.x,e.clientY-down.y)>9)return
  down=null
  app.classList.toggle('reading')
 })
 mobile.addEventListener('change',exit)
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&active()&&app.classList.contains('reading')&&!document.querySelector('dialog[open]')){
   e.stopImmediatePropagation();exit()
  }
 },true)
})()

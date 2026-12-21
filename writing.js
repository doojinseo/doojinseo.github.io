;(()=>{
 const body=document.getElementById('edit-body'),split=body.closest('.term-split')
 const wrap=document.createElement('div'),bar=document.createElement('div')
 wrap.id='writing';bar.id='formatting';bar.setAttribute('role','group');bar.setAttribute('aria-label','Markdown formatting')
 split.before(wrap);wrap.append(bar,split)
 const preview=document.getElementById('toggle-body-preview')
 const count=document.createElement('output')
 count.setAttribute('aria-live','off')
 const refresh=()=>{count.textContent=body.value.trim().split(/\s+/).filter(Boolean).length+' words · '+body.value.length.toLocaleString('en-US')+' / 80,000'}
 body.addEventListener('input',refresh);body.addEventListener('focus',refresh)
 document.getElementById('post-form').addEventListener('reset',()=>requestAnimationFrame(refresh))
 const button=(label,title,click)=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.title=title;b.setAttribute('aria-label',title)
  b.onmousedown=e=>e.preventDefault();b.onclick=click;bar.append(b);return b
 }
 const ticks=String.fromCharCode(96).repeat(3)
 function format(key){
  const v=body.value
  let a=body.selectionStart,z=body.selectionEnd,sel=v.slice(a,z),text=sel,left=0,length=sel.length
  const mark={bold:'**',italic:'_',strike:'~~'}[key]
  if(mark){
   if(a>=mark.length&&v.slice(a-mark.length,a)===mark&&v.slice(z,z+mark.length)===mark){a-=mark.length;z+=mark.length}
   else{text=mark+sel+mark;left=mark.length}
  }else if(key==='link'){
   const url=prompt('Link URL','https://')
   if(!url||!/^https?:\/\/[^\s<>]+$/i.test(url))return
   const label=sel||'Link'
   text='['+label+'](<'+url+'>)';left=1;length=label.length
  }else if(key==='rule'){
   a=z;text=(a?'\n\n':'')+'---\n\n';left=text.length;length=0
  }else if(key==='code'){
   const start=(a?'\n\n':'')+ticks+'\n'
   text=start+sel+'\n'+ticks+'\n\n';left=start.length
  }else{
   a=a?v.lastIndexOf('\n',a-1)+1:0
   if(z>a&&v[z-1]==='\n')z--
   const end=v.indexOf('\n',z);z=end<0?v.length:end
   const lines=v.slice(a,z).split('\n')
   const prefix=i=>({heading:'## ',quote:'> ',list:'- ',number:(i+1)+'. '})[key]
   const remove=lines.every((line,i)=>line.startsWith(prefix(i)))
   text=lines.map((line,i)=>remove?line.slice(prefix(i).length):prefix(i)+line).join('\n')
   if(key==='quote'&&!remove){const before=a?'\n':'';const after=z<v.length?'\n':'';text=before+text+after;left=before.length;length=text.length-left-after.length}
   if(!sel){left=text.length-(key==='quote'&&text.endsWith('\n')?1:0);length=0}else if(!length||key!=='quote'||remove){left=0;length=text.length}
  }
  if(v.length+text.length-(z-a)>body.maxLength){alert('The post exceeds 80,000 characters.');return}
  body.focus({preventScroll:true});body.setSelectionRange(a,z)
  if(!document.execCommand('insertText',false,text)){
   body.setRangeText(text,a,z,'end');body.dispatchEvent(new Event('input',{bubbles:true}))
  }
  body.setSelectionRange(a+left,a+left+length)
 }
 const focus=button('Focus','Toggle focus mode',()=>toggle(!wrap.classList.contains('focused')))
 function toggle(on){
  wrap.classList.toggle('focused',on);focus.textContent=on?'Done':'Focus';focus.setAttribute('aria-pressed',String(on))
  if(on)body.focus({preventScroll:true})
  else wrap.scrollIntoView({block:'nearest'})
 }
 bar.append(preview)
 for(const [key,label,title] of [['bold','B','Bold (Ctrl+B)'],['italic','I','Italic (Ctrl+I)'],['strike','S','Strikethrough'],['heading','H2','Heading'],['quote','❝','Large quote'],['rule','―','Horizontal rule'],['list','• List','Bullet list'],['number','1.','Numbered list'],['link','Link','Link (Ctrl+K)'],['code','</>','Code block']]){
  button(label,title,()=>format(key)).dataset.format=key
 }
 wrap.append(count);refresh()
 body.addEventListener('keydown',e=>{
  if(e.isComposing||!(e.ctrlKey||e.metaKey))return
  const k={b:'bold',i:'italic',k:'link'}[e.key.toLowerCase()]
  if(k){e.preventDefault();format(k)}
 })
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&wrap.classList.contains('focused')&&!document.querySelector('dialog[open]')&&!e.isComposing){e.stopImmediatePropagation();e.preventDefault();toggle(false)}
 },true)
 new MutationObserver(()=>{if(document.getElementById('editor').hidden){wrap.classList.remove('focused');focus.textContent='Focus';focus.setAttribute('aria-pressed','false')}else refresh()}).observe(document.getElementById('editor'),{attributes:true,attributeFilter:['hidden']})
})()

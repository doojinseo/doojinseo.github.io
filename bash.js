;(()=>{
const $=id=>document.getElementById(id), q=s=>document.querySelector(s),root=document.documentElement,app=q('.app')
root.id='term'
q('.brand').textContent='~/home'
q('.mast').insertAdjacentHTML('beforeend','<select id="palette" aria-label="Theme"><option>Modern</option><option>Light</option><option>Classic</option><option>Ubuntu</option></select><button id="expand" aria-label="Maximize or restore" title="Maximize or restore">⛶</button>')
q('.mast').append($('main-auth'))
$('expand').onclick=()=>{app.classList.toggle('wide');window.dispatchEvent(new Event('resize'))}
const themes=['Modern','Light','Classic','Ubuntu']
function theme(t){
 if(!themes.includes(t))t='Modern'
 root.classList.toggle('night',t!=='Light')
 root.dataset.color=t;$('palette').value=t;localStorage.setItem('bash.color',t)
}
theme(localStorage.getItem('bash.color'))
$('palette').onchange=e=>theme(e.target.value)
const labels={continue:['journal/','Posts & photos'],profile:['about.md','Profile'],jukebox:['music/','Listening history'],guestbook:['guestbook/','Leave a message'],editor:['write.md','New post'],logs:['changelog.txt','Site updates']}
const menu=q('.start-menu')
menu.insertAdjacentHTML('beforeend','<button class="choice" data-action="logs"></button>')
menu.append(q('[data-action=profile]'),q('[data-action=logs]'),q('[data-action=editor]'))
for(const b of menu.children){
 const [name,info]=labels[b.dataset.action],dir=name.endsWith('/')
 for(const child of [...b.children])child.hidden=true
 for(const n of [...b.childNodes])if(n.nodeType===3)n.remove()
 b.insertAdjacentHTML('beforeend','<small>'+(dir?'drwxr-xr-x':'-rw-r--r--')+'</small><b class="'+(dir?'dir':'')+'">'+name+'</b><span>'+info+'</span>')
 b.setAttribute('aria-label',name);b.onclick=()=>activate(b.dataset.action)
}
menu.insertAdjacentHTML('afterend','<p style="color:var(--m);font-size:13px;margin:12px 0">Click a file or type a command.</p>')
const prompt='<b class="user"></b><span>:</span><strong>~</strong>$ '
q('#start .menu-surface').insertAdjacentHTML('afterbegin','<div class="intro"><div>'+prompt+'cat .profile</div><div class="bio"><strong>Jinseo Doo</strong><span>Seoul, KR &nbsp; / &nbsp; since 2002.02.10</span></div><div>'+prompt+'ls -l</div></div>')
q('.console').insertAdjacentHTML('afterend','<div id="stdout" role="status" hidden></div><form id="shell"><label for="cmd">'+prompt+'</label><div id="line"><input id="cmd" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Command"><i></i></div></form><div id="statusline"><span id="normal">NORMAL</span><span id="path"></span><button id="help">help</button><span id="clock"></span></div>')

const mobileShell=matchMedia('(max-width:759px)')
const toggle=document.createElement('button')
toggle.type='button'
toggle.id='shell-toggle'
toggle.setAttribute('aria-controls','shell stdout')
$('help').before(toggle)
let folded=localStorage.getItem('bash.folded')==='1'
function updateShell(){
 const closed=mobileShell.matches&&folded
 app.classList.toggle('shell-folded',closed)
 toggle.textContent=closed?'>_ +':'>_ ?'
 toggle.title=closed?'Show terminal':'Hide terminal'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.setAttribute('aria-expanded',String(!closed))
 if(closed)app.classList.remove('cleared')
}
function foldShell(value){
 folded=value
 localStorage.setItem('bash.folded',value?'1':'0')
 updateShell()
}
toggle.onclick=()=>foldShell(!folded)
mobileShell.addEventListener('change',updateShell)
updateShell()
$('help').onclick=()=>{if(mobileShell.matches&&folded)foldShell(false);run('help')}
const input=$('cmd'),out=$('stdout'),historyList=[]
let pos=0
const paths={start:'~',dex:'~/journal',article:'~/journal',profile:'~/about.md',guestbook:'~/guestbook',jukebox:'~/music',logs:'~/changelog.txt',editor:'~/write.md',login:'~/login'}
function sync(){
 const path=paths[view]||'~'
 q('.brand').textContent=(cloudOwner?'jinseo':'guest')+'@jinseo: '+path
 
 for(const b of document.querySelectorAll('.user'))b.textContent=(cloudOwner?'jinseo':'guest')+'@jinseo'
 $('path').textContent=path; q('#shell strong').textContent=path

 app.dataset.page=view
 if(view==='editor'&&photoPreview.hidden)$('toggle-body-preview').click()
}
﻿const old=renderView;renderView=function(...args){old(...args);out.hidden=true;app.classList.remove('cleared');sync()}
new MutationObserver(sync).observe($('main-auth'),{childList:true,characterData:true})
sync()
function time(){$('clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'})+' KST'}
time();setInterval(time,30000)
const commands=['pwd','cat .profile','ls','cd journal','cd music','cd guestbook','cd ..','cd ~','cat about.md','cat changelog.txt','cat 0','grep ','shuffle','neofetch','vim','sudo login','theme','clear','help','whoami','history','archive','notifications','stats']
function print(t){out.textContent=t;out.hidden=false;out.scrollTop=0}
function run(raw){
 const str=raw.trim(),[cmd,...rest]=str.split(/\s+/),arg=rest.join(' ').replace(/\/$/,'').replace(/^~\//,'')
 out.hidden=true;app.classList.remove('cleared')
 if(!str)return
 if(cmd==='pwd')return print('/home/'+(cloudOwner?'jinseo':'guest')+({dex:'/journal',article:'/journal',jukebox:'/music',guestbook:'/guestbook'}[view]||''))
 if(str==='cat .profile')return print('Jinseo Doo\nSeoul, KR · since 2002.02.10')
 if(cmd==='ls'){if(view==='dex'||arg==='journal')print(notes.map(n=>journalNumber(n)+'  '+n.date+'  '+n.title).join('\n')||'No posts');else if(view==='jukebox')print($('jukebox-list').innerText||'No tracks');else show('start');return}
 if(cmd==='cd'){const target=new Map([['','start'],['~','start'],['..',view==='article'?'dex':'start'],['journal','dex'],['music','jukebox'],['guestbook','guestbook']]).get(arg);if(target){show(target,false);input.focus({preventScroll:true});return}}
 if(cmd==='cat'){
 if(arg==='about.md')return show('profile')
 if(arg==='changelog.txt')return show('logs')
 if(/^[0-9]+$/.test(arg)){const i=notes.findIndex(n=>journalNumber(n)===Number(arg));if(i>=0){select(i);return read()}}
 return print('File not found. Try cat 0 or cat about.md.')
 }
 if(cmd==='grep'){ $('find-post').click();$('search-text').value=arg;$('search-text').dispatchEvent(new Event('input'));return}
 if(cmd==='shuffle')return $('random-post').click()
 if(cmd==='vim')return show('editor')
 if(str==='sudo login')return cloudOwner?print('Signed in as Jinseo.'):show('login')
 if(cmd==='whoami')return print(cloudOwner?'jinseo':'guest')
 if(cmd==='neofetch')return print('Jinseo Doo  /  Seoul, KR\nUptime   '+elapsedDays()+' days\nJournal  '+notes.length+' entries\nTheme    '+$('palette').value+'  •  JetBrains Mono + D2Coding')
 if(cmd==='history')return print(historyList.join('\n'))
 if(cmd==='theme'){const t=arg?themes.find(t=>t.toLowerCase()===arg.toLowerCase()):themes[($('palette').selectedIndex+1)%4];if(t)theme(t);else print(themes.join(' / '));return}
 if(cmd==='clear'){if(mobileShell.matches&&folded)foldShell(false);app.classList.add('cleared');input.focus();return}
 if(['archive','notifications','stats'].includes(cmd)){if(!cloudOwner)return print('Owner access required.');if(cmd==='stats')return show('profile');return $(cmd==='archive'?'archive-open':'inbox-open').click()}
 if(cmd==='help')return print('pwd    cat .profile    Ctrl+C cancel    Ctrl+L clear\ncd journal / music / guestbook     cd ..    cd ~\nls    cat 0    cat about.md    cat changelog.txt\ngrep <text>    shuffle    neofetch    whoami\ntheme [modern|light|classic|ubuntu]    clear    history\nsudo login    vim    archive    notifications    stats\nTab completes · ↑ ↓ history · Esc closes')
 print('Command not found. Type help.')
}
function cursor(){q('#line i').style.left=input.value.length+'ch'}
input.oninput=cursor
$('shell').onsubmit=e=>{e.preventDefault();const v=input.value;if(v.trim())historyList.push(v);pos=historyList.length;input.value='';cursor();run(v)}
document.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.altKey||e.metaKey||e.isComposing||q('dialog[open]')||!['c','l'].includes(e.key.toLowerCase()))return
 if(e.target!==input&&(view!=='start'||e.target.closest('input,textarea,select,[contenteditable]')))return
 if(e.key.toLowerCase()==='c'&&(window.getSelection().toString()||input.selectionStart!==input.selectionEnd))return
 e.preventDefault();e.stopImmediatePropagation()
 if(e.key.toLowerCase()==='l')run('clear')
 else {input.value='';cursor();pos=historyList.length;app.classList.remove('cleared');out.hidden=true;input.focus()}
},true)
input.onkeydown=e=>{
 e.stopPropagation();if(e.isComposing)return
 if(e.key==='Escape'){out.hidden=true;app.classList.remove('cleared');input.blur()}
 if(e.key==='Tab'&&!e.shiftKey){const matches=commands.filter(c=>c.startsWith(input.value));if(matches.length){e.preventDefault();if(matches.length===1)input.value=matches[0];else print(matches.join('   '))}}
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();pos=Math.max(0,Math.min(historyList.length,pos+(e.key==='ArrowUp'?-1:1)));input.value=historyList[pos]||''}
 cursor()
}
document.addEventListener('keydown',e=>{
 if(q('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]')||e.ctrlKey||e.altKey||e.metaKey)return
 if(!out.hidden&&e.key==='Escape'){out.hidden=true;e.stopImmediatePropagation();return}
 if(view!=='start')return
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){
 e.preventDefault();e.stopImmediatePropagation();const list=[...menu.querySelectorAll('button:not([hidden])')],i=list.indexOf(document.activeElement)
 list[i<0?0:(i+(e.key==='ArrowUp'?list.length-1:1))%list.length].focus()
 }else if(e.key.length===1&&e.key!==' '){if(mobileShell.matches&&folded)foldShell(false);input.focus()}
},true)
if(!localStorage.getItem('bash.boot')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 localStorage.setItem('bash.boot','yes');app.insertAdjacentHTML('beforeend','<div id="boot">[ OK ] mounting ~/journal<br>[ OK ] starting shell…</div>');setTimeout(()=>$('boot')?.remove(),850)
}
})()
;(()=>{
const split=document.createElement('div'),field=document.querySelector('.body-field')
split.className='term-split'
field.before(split);split.append(field,document.getElementById('body-preview'))
window.addEventListener('keydown',e=>{
 const modal=document.querySelector('dialog[open]')
 if(e.key==='Escape'&&modal){e.preventDefault();e.stopImmediatePropagation();modal.close()}
},true)
})()

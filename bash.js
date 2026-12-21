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
 const [name]=labels[b.dataset.action],dir=name.endsWith('/')
 for(const child of [...b.children])child.hidden=true
 for(const n of [...b.childNodes])if(n.nodeType===3)n.remove()
 b.insertAdjacentHTML('beforeend','<small>'+(dir?'drwxr-xr-x':'-rw-r--r--')+'</small><span>jinseo</span><time>—</time><b class="'+(dir?'dir':'')+'">'+name+'</b>')
 b.setAttribute('aria-label',name);b.onclick=()=>activate(b.dataset.action)
}
const prompt='<b class="user"></b><span>:</span><strong>~</strong>$ '
q('#start .menu-surface').insertAdjacentHTML('afterbegin','<div class="intro"><div>'+prompt+'cat .profile</div><div class="bio"><strong>Jinseo Doo</strong><span>Seoul, KR &nbsp; / &nbsp; since 2002.02.10</span></div><div>'+prompt+'ls -l</div></div>')
q('.console').insertAdjacentHTML('afterend','<div id="stdout" role="status" hidden></div><form id="shell"><label for="cmd">'+prompt+'</label><div id="line"><input id="cmd" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Command"><i></i></div></form><div id="statusline"><span id="normal">NORMAL</span><span id="path"></span><button id="help">help</button><span id="clock"></span></div>')

$('help').onclick=()=>run('help')
const input=$('cmd'),out=$('stdout'),historyList=[]
let pos=0
const paths={start:'~',dex:'~/journal',article:'~/journal',profile:'~/about.md',guestbook:'~/guestbook',jukebox:'~/music',logs:'~/changelog.txt',editor:'~/write.md',login:'~/login'}
function sync(){
 const path=paths[view]||'~'
 q('.brand').textContent=(cloudOwner?'jinseo':'guest')+'@jinseo: '+path
 if(view==='start')refreshDates()
 for(const b of document.querySelectorAll('.user'))b.textContent=(cloudOwner?'jinseo':'guest')+'@jinseo'
 $('path').textContent=path; q('#shell strong').textContent=path

 app.dataset.page=view
 if(view==='editor'&&photoPreview.hidden)$('toggle-body-preview').click()
}
﻿const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',month:'short',day:'2-digit'})
function stamp(action,dates){
 const node=menu.querySelector('[data-action="'+action+'"] time')
 const ms=Math.max(...dates.filter(Boolean).map(v=>new Date(v).getTime()).filter(Number.isFinite))
 if(!Number.isFinite(ms)){node.textContent='—';node.removeAttribute('datetime');node.title='Date unavailable';return}
 node.dateTime=new Date(ms).toISOString();node.textContent=fmt.format(ms);node.title=new Date(ms).toLocaleString('en-US',{timeZone:'Asia/Seoul'})+' KST'
}
function posts(){
 const live=notes.filter(n=>n.cloud&&n.status==='published')
 const modified=n=>n.updated||n.created||n.iso
 stamp('continue',live.map(modified))
 stamp('jukebox',live.filter(n=>n.body.split(/\r?\n/).some(line=>line.trim().startsWith('https://')&&parseMusicURL(line.trim()))).map(modified))
 stamp('editor',notes.filter(n=>n.status==='draft').map(modified))
}
function profile(){stamp('profile',[window.profileDate])}
window.addEventListener('shellposts',posts)
window.addEventListener('shellprofile',profile)
let requestId=0
async function refreshDates(){
 posts();profile();stamp('logs',logEvents().map(e=>e.date))
 const id=++requestId
 try{
 const args={p_post_id:'guestbook',p_offset:0}
 const rows=await commentRPC('blog_threads',args).catch(e=>{if(String(e.message).includes('PGRST202'))return commentRPC('blog_comments_list',args);throw e})
 if(id===requestId)stamp('guestbook',rows.map(r=>r.created_at))
 }catch{}
}

const old=renderView;renderView=function(...args){old(...args);out.hidden=true;app.classList.remove('cleared');sync()}
new MutationObserver(sync).observe($('main-auth'),{childList:true,characterData:true})
sync()
function time(){$('clock').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'})+' KST'}
time();setInterval(time,30000)
const commands=['pwd','cat .profile','ls','cd journal','cd music','cd guestbook','cd ..','cd ~','cat about.md','cat changelog.txt','cat 1','grep ','shuffle','neofetch','vim','sudo login','theme','clear','help','whoami','history','archive','notifications','stats']
function print(t){out.textContent=t;out.hidden=false;out.scrollTop=0}
function run(raw){
 const str=raw.trim(),[cmd,...rest]=str.split(/\s+/),arg=rest.join(' ').replace(/\/$/,'').replace(/^~\//,'')
 out.hidden=true;app.classList.remove('cleared')
 if(!str)return
 if(cmd==='pwd')return print('/home/'+(cloudOwner?'jinseo':'guest')+({dex:'/journal',article:'/journal',jukebox:'/music',guestbook:'/guestbook'}[view]||''))
 if(str==='cat .profile')return print('Jinseo Doo\nSeoul, KR · since 2002.02.10')
 if(cmd==='ls'){if(view==='dex'||arg==='journal')print(notes.map((n,i)=>(i+1)+'  '+n.date+'  '+n.title).join('\n')||'No posts');else if(view==='jukebox')print($('jukebox-list').innerText||'No tracks');else show('start');return}
 if(cmd==='cd'){const target=new Map([['','start'],['~','start'],['..',view==='article'?'dex':'start'],['journal','dex'],['music','jukebox'],['guestbook','guestbook']]).get(arg);if(target){show(target,false);input.focus({preventScroll:true});return}}
 if(cmd==='cat'){
 if(arg==='about.md')return show('profile')
 if(arg==='changelog.txt')return show('logs')
 if(/^[0-9]+$/.test(arg)&&notes[+arg-1]){select(+arg-1);return read()}
 return print('File not found. Try cat 1 or cat about.md.')
 }
 if(cmd==='grep'){ $('find-post').click();$('search-text').value=arg;$('search-text').dispatchEvent(new Event('input'));return}
 if(cmd==='shuffle')return $('random-post').click()
 if(cmd==='vim')return show('editor')
 if(str==='sudo login')return cloudOwner?print('Signed in as Jinseo.'):show('login')
 if(cmd==='whoami')return print(cloudOwner?'jinseo':'guest')
 if(cmd==='neofetch')return print('Jinseo Doo  /  Seoul, KR\nUptime   '+elapsedDays()+' days\nJournal  '+notes.length+' entries\nTheme    '+$('palette').value+'  •  JetBrains Mono + D2Coding')
 if(cmd==='history')return print(historyList.join('\n'))
 if(cmd==='theme'){const t=arg?themes.find(t=>t.toLowerCase()===arg.toLowerCase()):themes[($('palette').selectedIndex+1)%4];if(t)theme(t);else print(themes.join(' / '));return}
 if(cmd==='clear'){app.classList.add('cleared');input.focus();return}
 if(['archive','notifications','stats'].includes(cmd)){if(!cloudOwner)return print('Owner access required.');if(cmd==='stats')return show('profile');return $(cmd==='archive'?'archive-open':'inbox-open').click()}
 if(cmd==='help')return print('pwd    cat .profile    Ctrl+C cancel    Ctrl+L clear\ncd journal / music / guestbook     cd ..    cd ~\nls    cat 1    cat about.md    cat changelog.txt\ngrep <text>    shuffle    neofetch    whoami\ntheme [modern|light|classic|ubuntu]    clear    history\nsudo login    vim    archive    notifications    stats\nTab completes · ↑ ↓ history · Esc closes')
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
 }else if(e.key.length===1&&e.key!==' '){input.focus()}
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

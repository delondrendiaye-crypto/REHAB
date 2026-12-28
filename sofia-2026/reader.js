'use strict';
(function(){
const $=id=>document.getElementById(id), pages=SOFIA_PAGES, total=pages.length;
const key='rehab.sofia2026.bookmark.v1';
let current=1,zoomed=false,textMode=false,saved=0,revision=0;
try{saved=Number(localStorage.getItem(key))||0}catch{}
const valid=n=>Number.isInteger(n)&&n>=1&&n<=total;
function setBookmark(){const active=saved===current;$('bookmark').textContent=active?'★ Signet':'☆ Signet';$('bookmark').setAttribute('aria-pressed',String(active));$('bookmark').title=active?'Supprimer le signet de cette double page':'Enregistrer cette double page comme signet'}
function href(n){return '?page='+n}
function chapterLink(b,p){
const el=document.createElement('a');el.href=href(b.target);el.className='hotspot';el.title=b.label;el.setAttribute('aria-label',b.label);
Object.assign(el.style,{left:b.x/p.width*100+'%',top:b.y/p.height*100+'%',width:b.w/p.width*100+'%',height:b.h/p.height*100+'%'});
el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();show(b.target)});return el;
}
function show(n,{scroll=true,historyMode='push'}={}){
if(!valid(n))return;
current=n;const p=pages[n-1],ticket=++revision;
$('counter').textContent='Double page '+n+' / '+total;
$('prev').disabled=n===1;$('next').disabled=n===total;
$('spread').width=p.width;$('spread').height=p.height;$('spread').alt=p.title;
$('spread').src='pages/'+String(n).padStart(2,'0')+'.jpg?v=20261228-7';
$('hotspots').replaceChildren(...p.buttons.map(b=>chapterLink(b,p)));
$('texttitle').textContent=p.title;$('textcontent').textContent=p.text;
$('chapterlinks').replaceChildren(...p.buttons.map(b=>{const a=document.createElement('a');a.href=href(b.target);a.textContent=b.label;a.onclick=e=>{e.preventDefault();show(b.target)};return a}));
for(const dot of $('dots').children){if(+dot.dataset.page===n)dot.setAttribute('aria-current','page');else dot.removeAttribute('aria-current')}
setBookmark();$('status').textContent='';
$('spread').onerror=()=>{if(ticket===revision)$('status').textContent='Impossible de charger cette page. Actualisez la lecture.'};
if(historyMode==='push'&&new URLSearchParams(location.search).get('page')!==String(n))history.pushState({page:n},'',href(n));else if(historyMode==='replace')history.replaceState({page:n},'',href(n));
if(scroll){window.scrollTo({top:0,behavior:'instant'});$('viewport').scrollLeft=0}
for(const k of [n-1,n+1])if(valid(k)){const img=new Image();img.src='pages/'+String(k).padStart(2,'0')+'.jpg?v=20261228-7'}
}
for(const p of pages){const d=document.createElement('button');d.type='button';d.className='dot';d.dataset.page=p.n;d.title='Double page '+p.n+' — '+p.title;d.setAttribute('aria-label',d.title);d.onclick=()=>show(p.n);$('dots').append(d)}
$('prev').onclick=()=>show(current-1);$('next').onclick=()=>show(current+1);
$('contents').onclick=()=>show(3);
$('book').addEventListener('click',e=>{if(e.target.closest('a,button')||zoomed)return;const rect=$('book').getBoundingClientRect();show(current+(e.clientX-rect.left<rect.width/2?-1:1))});
$('zoom').onclick=()=>{zoomed=!zoomed;$('book').classList.toggle('zoomed',zoomed);$('zoom').setAttribute('aria-pressed',String(zoomed));$('zoom').textContent=zoomed?'Ajuster':'Agrandir';if(zoomed&&textMode)$('textmode').click()};
$('textmode').onclick=()=>{textMode=!textMode;$('transcript').hidden=!textMode;$('viewport').hidden=textMode;$('textmode').textContent=textMode?'Illustrations':'Texte';$('textmode').setAttribute('aria-pressed',String(textMode));window.scrollTo(0,0)};
$('bookmark').onclick=()=>{saved=saved===current?0:current;try{if(saved)localStorage.setItem(key,String(saved));else localStorage.removeItem(key)}catch{}setBookmark();$('status').textContent=saved?'Signet enregistré — double page '+saved:'Signet supprimé';setTimeout(()=>$('status').textContent='',2200)};
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,button,a')||zoomed)return;if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}});
window.addEventListener('popstate',()=>{let n=Number(new URLSearchParams(location.search).get('page'));show(valid(n)?n:1,{historyMode:'none'})});
let explicit=Number(new URLSearchParams(location.search).get('page'));show(valid(explicit)?explicit:valid(saved)?saved:1,{scroll:false,historyMode:'replace'});
})();

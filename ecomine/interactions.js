(()=>{
"use strict";
const home=document.body.classList.contains("home-page");
const $=id=>document.getElementById(id);
const make=(tag,cls,label)=>{const e=document.createElement(tag);e.className=cls;if(label!=null)e.textContent=label;return e};
const btn=(cls,label)=>{const b=make("button",cls,label);b.type="button";return b};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const day=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
const fmt=(d,opt)=>d.toLocaleDateString("fr-FR",opt);
const clean=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
const calendar="ecomine_calendar_v1";
const read=()=>{try{const rows=JSON.parse(localStorage.getItem(calendar)??"[]");return Array.isArray(rows)&&rows.every(e=>e&&typeof e.date==="string"&&typeof e.title==="string")?rows:null}catch{return null}};
const actions=[
["Observation faunique","Espèce, photo et position GPS","terrain.html#form","faune animaux incident"],
["Mortalité faunique","Fauna Dead · causes et mesures","terrain.html?type=mortality#form","décès collision"],
["Réhabilitation","Travaux et suivi des surfaces","operations.html?tab=rehab#tabs","plantation érosion revégétalisation"],
["Biodiversité","Inventaire et suivi des espèces","operations.html?tab=bio#tabs","flore"],
["Défrichement","Land clearance","operations.html?tab=clear#tabs","land disturbance"],
["Feux de brousse","Prévention et interventions","operations.html?tab=fire#tabs","bushfire"],
["Pépinière","Mouvement de stock","nursery.html#nursery","plants"],
["Émissions de carbone","Inventaire des émissions","nursery.html#carbon","co2"],
["PTA et budget","Registre des activités","operations.html?tab=pta#tabs","plan"],
["Créer un rapport","Période, site et formats","reports.html#studio","reporting export"]
];
const icons=["🐾","◇","↗","❧","◫","♨","⚘","◎","▤","▥"];
const dialog=make("dialog","eco-sheet");
dialog.setAttribute("aria-labelledby","eco-title");
dialog.innerHTML='<header class="eco-top"><div><small>ECOMINE AI &nbsp; / &nbsp; TERRAIN</small><h2 id="eco-title"></h2></div><button type="button" aria-label="Fermer" class="eco-close">×</button></header><div class="eco-body"></div>';
document.body.append(dialog);
const content=dialog.lastElementChild;
dialog.querySelector("button").onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function open(title){$("eco-title").textContent=title;content.replaceChildren();if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function commands(){
 open("Que souhaitez-vous faire ?");
 const q=make("input","eco-query");q.type="search";q.placeholder="Rechercher une action ou un module…";q.setAttribute("aria-label","Rechercher une action ou un module");
 const list=make("div","eco-results");content.append(q,list);
 const items=actions.map((a,i)=>[...a,icons[i]]);
 if(home)document.querySelectorAll(".entry .module").forEach(a=>items.push([a.querySelector("b").textContent,a.querySelector("span:not(.num)").textContent,a.href,a.dataset.group,"↗"]));
 function show(){
 list.replaceChildren();const terms=clean(q.value).split(/\s+/);
 const filter=items.filter(a=>terms.every(w=>clean([a[0],a[1],a[3]].join(" ")).includes(w)));
 if(!q.value.trim()||"agenda calendrier planifier activité".includes(clean(q.value))){
 const plan=btn("eco-plan","＋  Planifier une activité");plan.onclick=()=>agenda(new Date());list.append(plan)}
 for(const a of filter){
 const link=make("a","eco-item");link.href=a[2];link.onclick=()=>dialog.close();
 const desc=make("span","");desc.append(make("strong","",a[0]),make("small","",a[1]));
 const sym=make("span","eco-symbol",a[4]);sym.setAttribute("aria-hidden","true");link.append(sym,desc,make("span","eco-dir","→"));list.append(link)
 }
 if(!list.children.length)list.append(make("p","","Aucun résultat. Essayez « faune » ou « rapport »."))
 }
 q.oninput=show;q.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)list.querySelector("a,button")?.click();if(e.key==="ArrowDown"){e.preventDefault();list.querySelector("a,button")?.focus()}};
 list.onkeydown=e=>{if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();const a=[...list.querySelectorAll("a,button")],i=a.indexOf(document.activeElement);(e.key==="ArrowUp"?a[i-1]||q:a[i+1]||a[i]).focus()}};
 show();q.focus()
}
const launcher=btn("eco-new","Nouvelle saisie");launcher.setAttribute("aria-keyshortcuts","Control+k Meta+k");launcher.title="Actions rapides · Ctrl ou ⌘ + K";launcher.onclick=commands;
const launch=document.querySelector(home?".cover .launch":"body.dashboard-page>header .wrap>div:last-child");
if(!launch)return;
launch.prepend(launcher);
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!e.altKey&&!dialog.open&&!document.querySelector("dialog[open]")&&!e.target.closest("input,textarea,select,[contenteditable]")){e.preventDefault();commands()}});
const dock=make("div","eco-dock"),jump=btn("","↑"),access=btn("","☰  Navigation");
jump.setAttribute("aria-label","Retour en haut");jump.onclick=()=>{window.scrollTo(0,0);launcher.focus({preventScroll:true})};
access.onclick=()=>{open("Navigation");const links=make("div","eco-jumps");
 const sections=home?[["#modules","Modules"],["#fieldCenter","Centre opérationnel"],["#private360","Registres et indicateurs"],["#annualFold","Bilan documentaire"]]:[...document.querySelectorAll("#dashboard-navigation a")].map(a=>[a.hash,a.textContent]);
 for(const [hash,title] of sections){const dest=$(hash.slice(1));if(!dest)continue;const a=make("a","",title);a.href=hash;a.onclick=()=>{dialog.close();if(dest.tagName==="DETAILS")dest.open=true;dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:"start"})};links.append(a)}
 const quick=btn("eco-add","＋ Nouvelle saisie");quick.onclick=commands;content.append(quick,links);quick.focus()};
dock.append(access,jump);document.body.append(dock);
const onScroll=()=>{dock.hidden=scrollY<500};window.addEventListener("scroll",onScroll,{passive:true});onScroll();
let selected=new Date(),draft="",refreshEvents=null;dialog.addEventListener("close",()=>{refreshEvents=null;draft=""});window.addEventListener("storage",e=>{if(e.key===calendar)refreshEvents?.()});
const week=make("aside","eco-week");
function days(date,place,cb){
 const today=dateKey(new Date()),first=day(date,-((date.getDay()+6)%7)),rows=read()||[];
 const bar=make("div","eco-days");
 for(let n=0;n<7;n++){
 const d=day(first,n),key=dateKey(d),count=rows.filter(e=>e.date===key).length;
 const b=btn("eco-day","");b.setAttribute("aria-label",fmt(d,{dateStyle:"full"})+" · "+count+" activité(s)");
 b.setAttribute("aria-pressed",String(key===dateKey(date)));if(key===today)b.setAttribute("aria-current","date");
 b.append(make("small","",fmt(d,{weekday:"short"}).slice(0,2)),make("b","",d.getDate()));if(count)b.classList.add("has-task");b.onclick=()=>cb(d);bar.append(b)
 }
 place.append(bar)
}
function weekView(){
 if(!home)return;
 week.replaceChildren();
 const title=btn("eco-week-title","Mon agenda");title.append(make("span","",fmt(selected,{month:"short",year:"numeric"})+" ↗"));title.onclick=()=>agenda(selected);week.append(title);
 days(selected,week,agenda);
 const rows=read()?.filter(e=>e.date===dateKey(selected)),b=btn("eco-summary",rows?.length?(rows.every(r=>r.done)?"✓ Journée terminée":rows.filter(r=>!r.done).length+" à faire · "+rows.find(r=>!r.done).title):"＋  Planifier une activité");b.onclick=()=>agenda(selected);week.append(b)
}
function agenda(d){
 selected=day(d,0);weekView();open("Agenda terrain");
 const top=make("div","eco-dates"),prev=btn("","‹"),next=btn("","›"),today=btn("","Aujourd’hui");
 prev.setAttribute("aria-label","Semaine précédente");next.setAttribute("aria-label","Semaine suivante");prev.onclick=()=>agenda(day(d,-7));next.onclick=()=>agenda(day(d,7));today.onclick=()=>agenda(new Date());
 top.append(prev,today,next);content.append(top);days(d,content,agenda);
 const form=make("form","eco-form"),date=make("input",""),name=make("input",""),add=make("button","eco-add","Ajouter"),info=make("p","eco-info","");
 date.type="date";date.required=true;date.value=dateKey(d);date.setAttribute("aria-label","Date de l’activité");
 date.onchange=()=>{if(date.value&&date.validity.valid)agenda(new Date(date.value+"T12:00:00"))};
 name.value=draft;name.oninput=()=>draft=name.value;name.placeholder="Ex. Inspection des plantations à Sofia";name.setAttribute("aria-label","Activité");name.maxLength=150;name.required=true;info.setAttribute("role","status");
 const items=make("div","eco-events"),all=make("a","eco-all","Voir tout le calendrier →");all.href="./tools.html#tool-4";
 const render=()=>{items.replaceChildren();const rows=read()?.filter(x=>x.date===date.value);if(!rows){info.textContent="Agenda inaccessible. Vérifiez le stockage du navigateur.";add.disabled=true;return}
 if(!rows.length)items.append(make("p","eco-empty","Aucune activité prévue pour cette date."));
 rows.forEach(e=>{
 const line=make("div","eco-event"),toggle=btn("eco-check",e.done?"✓":"○"),label=make("span","",e.title);
 toggle.setAttribute("aria-label","Activité terminée · "+e.title);toggle.setAttribute("aria-pressed",String(!!e.done));
 toggle.onclick=()=>{const data=read(),found=data?.filter(r=>r.date===e.date&&r.title===e.title);if(found?.length!==1){info.textContent="Activité modifiée ou en double. Vérifiez le calendrier.";render();return}
 try{found[0].done=!e.done;localStorage.setItem(calendar,JSON.stringify(data))}catch{info.textContent="Stockage indisponible.";return}
 render();weekView();info.textContent=e.done?"Activité à faire.":"Activité terminée.";items.querySelectorAll("button")[rows.indexOf(e)]?.focus()};
 line.append(toggle,label);items.append(line)
 })};
 form.append(date,name,add);content.append(make("h3","",fmt(d,{dateStyle:"full"})),items,form,info,all,make("small","eco-local","Agenda partagé avec Outils terrain sur ce navigateur uniquement."));
 form.onsubmit=e=>{e.preventDefault();const title=name.value.trim(),rows=read();if(!title||!rows){info.textContent=rows?"Saisissez une activité.":"Stockage local indisponible.";return}
 if(rows.some(x=>x.date===date.value&&clean(x.title)===clean(title))){info.textContent="Cette activité existe déjà pour cette date.";return}
 try{localStorage.setItem(calendar,JSON.stringify([...rows,{date:date.value,title}]))}catch{info.textContent="Enregistrement impossible. Vérifiez le stockage local.";return}
 draft="";name.value="";render();info.textContent="Activité enregistrée sur cet appareil.";weekView();const bar=content.querySelector(".eco-days");bar.remove();days(d,content,agenda);top.after(content.lastElementChild);name.focus()};
 render();refreshEvents=render
}
if(home){
 launch.querySelector('a[href="#modules"]').hidden=true;
 document.querySelector(".cover").append(week);weekView();
 const pref="eco_layout_v1",m=$("modules"),switcher=make("div","eco-views");
 const grid=btn("","Grille"),list=btn("","Liste");switcher.append(grid,list);
 const row=make("div","eco-modebar");$("searchCount").before(row);row.append($("searchCount"),switcher);
 function view(l){m.classList.toggle("eco-list",l);grid.setAttribute("aria-pressed",String(!l));list.setAttribute("aria-pressed",String(l));try{localStorage.setItem(pref,l?"list":"grid")}catch{}}
 grid.onclick=()=>view(false);list.onclick=()=>view(true);let l=false;try{l=localStorage.getItem(pref)==="list"}catch{}view(l);
 window.addEventListener("storage",weekView);window.addEventListener("pageshow",weekView)
}else{
 const calendarBtn=btn("eco-open","Mon agenda");calendarBtn.onclick=()=>agenda(new Date());launch.append(calendarBtn)
}
})();
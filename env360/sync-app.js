/* Uses the configured private Supabase API; local storage is the offline copy. */
(()=>{
 if(!window.HSESyncCore||!window.HSECloud){if($('cloudLabel'))$('cloudLabel').textContent='Cloud indisponible · enregistrement local';if($('cloudSync'))$('cloudSync').onclick=()=>toast('Rechargez l’application en ligne pour utiliser le cloud.');return;}
 const cloud=window.HSECloud;let nextCheck=0;
 const {equal,plan}=window.HSESyncCore, metaKey=storageKey+'_meta_v1';
 const baseLocalSave=save;let base={},initialized=false,lastSync='',running=false,again=false,timer=null,pendingConflict=null;
 try{const m=JSON.parse(localStorage.getItem(metaKey)||'null');if(m&&m.version===1&&m.base&&typeof m.base==='object'){base=m.base;initialized=!!m.initialized;lastSync=typeof m.lastSync==='string'?m.lastSync:'';}}catch{}
 function mapData(d){const x=validateData(JSON.parse(JSON.stringify(d))),out={};for(const [date,day] of Object.entries(x.days))for(const s of SECTIONS)if(day[s.id])out[`report:${date}:${s.id}`]=day[s.id];for(const [date,values] of Object.entries(x.envAbs||{}))out['action:env-absence:'+date]={kind:'env-absence',values};for(const [date,values] of Object.entries(x.envLead||{}))out['action:env-leading:'+date]={kind:'env-leading',values};for(const [d,values] of Object.entries(x.envHighlights||{}))out['action:env-highlights:'+d]={kind:'env-highlights',values};for(const [key,values] of Object.entries(x.envWeekly||{}))out['action:env-weekly:'+key]={kind:'env-weekly',values};for(const a of x.actions)if(/^[a-zA-Z0-9_.:-]{1,130}$/.test(a.id))out[`action:${a.id}`]=a;return out;}
 function fromMap(map){const out={version:2,days:{},actions:[],envAbs:{},envLead:{}};for(const [k,v] of Object.entries(map)){if(!v)continue;if(k.startsWith('report:')){const [,date,section]=k.split(':');(out.days[date]??={})[section]=v;}else if(k.startsWith('action:env-absence:')&&v.kind==='env-absence')out.envAbs[k.slice('action:env-absence:'.length)]=v.values;else if(k.startsWith('action:env-leading:')&&v.kind==='env-leading')out.envLead[k.slice('action:env-leading:'.length)]=v.values;else if(k.startsWith('action:env-highlights:')&&v.kind==='env-highlights')(out.envHighlights??={})[k.slice('action:env-highlights:'.length)]=v.values;else if(k.startsWith('action:env-weekly:')&&v.kind==='env-weekly')(out.envWeekly??={})[k.slice('action:env-weekly:'.length)]=v.values;else if(k.startsWith('action:'))out.actions.push(v);}return validateData(JSON.parse(JSON.stringify(out)));}
 const seed=mapData(initial());
 function persistMeta(){try{localStorage.setItem(metaKey,JSON.stringify({version:1,base,initialized,lastSync}));return true;}catch{return false;}}
 function state(kind,msg){let bar=$('cloudStatus');bar.dataset.state=kind;$('cloudLabel').textContent=(cloud.signedIn()?(cloud.team?'Équipe ENV · ':'Privé · '):'')+msg;$('cloudDetail').textContent=lastSync?'Dernière synchronisation : '+new Date(lastSync).toLocaleString('fr-FR',{timeZone:'Africa/Dakar'}):'Cloud privé indépendant · REHAB';$('cloudResolve').hidden=kind!=='conflict';}
 function saveData(newData){const previous=data;data=newData;if(!baseLocalSave()){data=previous;throw Error('LOCAL_STORAGE')}if(!dirty)render();}
 function label(key){if(key.startsWith('action:env-weekly:'))return 'Highlights · '+key.slice('action:env-weekly:'.length);if(key.startsWith('action:env-highlights:'))return 'Env Highlights · '+key.split(':')[2];if(key.startsWith('action:env-absence:'))return 'Absences ENV · '+key.split(':')[2];if(key.startsWith('action:env-leading:'))return 'Leading ENV · '+key.split(':')[2];if(key.startsWith('report:')){const [,date,id]=key.split(':');return `${SECTIONS.find(s=>s.id===id)?.name||id} · ${weekNo(date)}`;}return 'Action · '+key.slice(7);}
 function describe(v){if(v?.kind==='env-weekly')return JSON.stringify(v.values);if(v?.kind==='env-highlights')return [v.values.high,v.values.low,v.values.next].join('\n');if(v?.kind==='env-absence'||v?.kind==='env-leading')return JSON.stringify(v.values);if(!v)return 'Supprimé / absent';if(v.activities){return (v.received?(v.coverage==='complete'?'Complet':'Partiel'):'Brouillon')+' · '+v.activities.length+' activité(s)\n'+v.activities.join('\n')+'\nIndicateurs : '+JSON.stringify(v.indicators)+'\nAbsences : '+JSON.stringify(v.absences)+'\nSpécifiques : '+JSON.stringify(v.extra)+'\nIndicateurs libres : '+JSON.stringify(v.customMetrics||[])+'\nSite : '+v.site+'\nRédacteur : '+v.reporter+'\nPériode : '+v.coverageNote+'\nObservations : '+v.notes;}return (v.title||'Action')+'\nResponsable : '+v.owner+'\nÉchéance : '+v.due+'\nStatut : '+v.status+'\nPriorité : '+v.priority+'\n'+v.note;}
 function openConflicts(){if(!pendingConflict){schedule(0);return;}if(dirty){toast('Enregistrez ou abandonnez le formulaire avant de résoudre le conflit.');return;}const c=pendingConflict;modal('Modifications concurrentes',`<p>Le même rapport ou la même action a été modifié sur deux appareils. Choisissez la version à conserver. Les autres données ont été rapprochées. Sauvegardez les deux versions si nécessaire.</p><form id="conflictForm">${c.plan.conflicts.map((x,i)=>`<section class="sync-conflict"><b>${esc(label(x.key))}</b><div class="sync-choices"><label><input type="radio" name="c${i}" value="local" required> Cet appareil<pre>${esc(describe(x.local))}</pre></label><label><input type="radio" name="c${i}" value="remote" required> Cloud<pre>${esc(describe(x.remote))}</pre></label></div></section>`).join('')}<div class="form-actions"><button class="btn" type="button" id="conflictBackup">Sauvegarder les deux versions</button><button class="btn primary" type="submit">Appliquer et synchroniser</button></div></form>`);$('conflictBackup').onclick=()=>download('ENV360_conflits_'+today()+'.json',JSON.stringify({local:data,cloud:fromMap(Object.fromEntries(Object.entries(c.remote).map(([k,r])=>[k,r.value])))},null,2),'application/json');$('conflictForm').onsubmit=e=>{e.preventDefault();if(!equal(mapData(data),c.localMap)){closeModal();pendingConflict=null;schedule(0);toast('Des données ont changé. Vérification des conflits.');return;}const f=new FormData(e.target),desired={...c.plan.desired};c.plan.conflicts.forEach((x,i)=>{const v=f.get('c'+i)==='remote'?x.remote:x.local;if(v===null)delete desired[x.key];else desired[x.key]=v;});try{saveData(fromMap(desired))}catch{state('offline','Sauvegarde locale refusée · choix non appliqué');toast('Les données initiales ont été conservées. Libérez de l’espace ou sauvegardez les deux versions.');return}for(const {key} of c.plan.conflicts){if(c.remote[key])base[key]=c.remote[key];else delete base[key]}initialized=true;persistMeta();pendingConflict=null;closeModal();schedule(0);};}
 function schedule(ms=500){clearTimeout(timer);timer=setTimeout(sync,ms);}
 async function request(method,body){return window.HSECloud.request(method,body);}

 async function sync(){
  if(running){again=true;return;}
  if(document.getElementById?.('conflictForm'))return;
  if(!window.HSECloud.configured()){state('auth','Cloud non configuré · mode local');return;}if(!window.HSECloud.signedIn()){state('auth','Mode local · Rejoindre l’équipe avec le code');return;}if(!navigator.onLine){state('offline','Hors ligne · reprise automatique à la reconnexion');return;}
  if(dirty||document.getElementById?.('actionForm')){state('pending','Synchronisation après enregistrement du formulaire');return;}
  running=true;again=false;state('syncing','Synchronisation…');
  try{
    if(cloud.scope&&!cloud.team&&!cloud.scope()&&Date.now()>nextCheck){
      nextCheck=Date.now()+60000;
      if(await request('MEMBER')===true){
        if(dirty||$('modalRoot').children.length||!cloud.signedIn()){nextCheck=0;return}
        cloud.chooseScope('team');location.reload();return;
      }
    }
    const result=await request('GET');
    if(cloud.team&&result.member!==true){state('auth','Accès équipe indisponible · vérifiez le compte');return}
    if(!cloud.signedIn())return;if(!Array.isArray(result.rows))throw Error('INVALID');
    if(dirty||document.getElementById?.('actionForm')){state('pending','Synchronisation après enregistrement du formulaire');return;}
    const remote={};for(const x of result.rows){if(typeof x.key==='string'&&Number.isSafeInteger(x.rev)&&x.rev>0)remote[x.key]={rev:x.rev,value:x.value??null,updatedAt:x.updatedAt};}
    const localMap=mapData(data);
    // Never erase a daily absence record just because an older backup/client lacks the field.
    for(const [key,row] of Object.entries(remote))if(key.startsWith('action:env-absence:')||key.startsWith('action:env-leading:')||key.startsWith('action:env-highlights:')||key.startsWith('action:env-weekly:')){
      if(!row.value&&localMap[key])delete base[key];
      if(row.value&&!localMap[key])delete base[key];
    }
    const p=plan(localMap,remote,base,seed,initialized);
    // Keep the last common revision for conflicting keys only.
    const blocked=new Set(p.conflicts.map(x=>x.key));
    p.ops=p.ops.filter(x=>!blocked.has(x.key));
    const nextBase={...remote};
    for(const k of blocked){if(base[k])nextBase[k]=base[k];else delete nextBase[k]}
    pendingConflict=null;
    const pulled=!equal(localMap,p.desired);
    if(pulled)saveData(fromMap(p.desired));
    base=nextBase;initialized=true;persistMeta();
    // Process bounded batches. Only acknowledge successful CAS writes; failed records are re-read.
    let rejected=false;
    for(let i=0;i<p.ops.length;){
      let ops=[],bytes=0;while(i<p.ops.length&&ops.length<35){let op=p.ops[i],n=JSON.stringify(op).length;if(ops.length&&bytes+n>800000)break;ops.push(op);bytes+=n;i++;}
      const wr=await request('PUT',{ops});if(!Array.isArray(wr.results))throw Error('INVALID');
      for(const op of ops){let ack=wr.results.find(x=>x.key===op.key);if(ack?.applied){base[op.key]={rev:ack.rev,value:op.value,updatedAt:ack.updatedAt};}else rejected=true;}
      persistMeta();
    }
    if(rejected){state('pending','Nouvelle modification distante · vérification');again=true;return;}
    // New local changes during the request still need to be uploaded.
    if(!equal(mapData(data),p.desired)){state('pending','Modifications à synchroniser');again=true;return;}
    lastSync=new Date().toISOString();if(!persistMeta()){state('offline','Cloud mis à jour · métadonnées locales non sauvegardées');return}if(blocked.size){
      pendingConflict={plan:p,remote,localMap:mapData(data)};
      state('conflict',blocked.size+' conflit(s) à résoudre · autres données synchronisées');return
    }
    state('ok',cloud.guest?'Saisie et synchronisation actives':'Synchronisation automatique active');
    if(pulled&&!dirty)toast('Mise à jour reçue · '+(cloud.team?'Équipe ENV':'Espace privé'));
    else if(p.ops.length&&!dirty)toast(cloud.team?'Enregistrement partagé avec l’équipe':'Enregistrement synchronisé');
  }catch(e){if(e.message==='REVOKED'){state('auth','Accès désactivé · déconnectez cet appareil et saisissez le nouveau code');return}state(['AUTH','CONFIG'].includes(e.message)?'auth':'offline',e.message==='CONFIG'?'Cloud non configuré · mode local':e.message==='AUTH'?'Connexion au compte ENV requise':e.message==='LOCAL_STORAGE'?'Échec de sauvegarde locale · données conservées':'Synchronisation indisponible · données locales');}
  finally{running=false;if(again)schedule(300);}
 }
 // Save locally immediately, then send the record changes in background.
 save=function(){const ok=baseLocalSave();if(!ok){state('offline','Échec de sauvegarde locale');return false}if(window.HSECloud.configured()&&window.HSECloud.signedIn()){state(navigator.onLine?'pending':'offline',navigator.onLine?'Envoi automatique en cours…':'Enregistré hors ligne · envoi à la reconnexion');schedule(100)}else state('auth',window.HSECloud.configured()?'Enregistré localement · saisissez le code pour rejoindre l’équipe':'Enregistré localement · cloud non configuré');return true;};
 $('cloudSync').onclick=()=>schedule(0);$('cloudResolve').onclick=openConflicts;
 window.addEventListener('online',()=>schedule(0));window.addEventListener('offline',()=>state('offline','Hors ligne · données locales'));
 window.addEventListener('pageshow',()=>schedule(0));window.addEventListener('focus',()=>schedule(100));document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')schedule(0);});
 // Keep an open second tab in the same browser aware of saved local edits.
 window.addEventListener('storage',e=>{if(e.key==='env360_device_v1'&&!dirty){location.reload();return}if(e.key===storageKey&&e.newValue&&!dirty&&!running){try{data=validateData(JSON.parse(e.newValue));render();schedule(0);}catch{}}});
 setInterval(()=>{if(document.visibilityState==='visible'&&!$('conflictForm')&&!running)schedule(0);},5000);schedule(0);
})();

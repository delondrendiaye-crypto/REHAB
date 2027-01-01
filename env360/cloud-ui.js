(()=>{
const c=window.HSECloud;
if(!c?.join){$('cloudConnect').onclick=()=>location.reload();return}
const t=(a,b)=>$('hseLanguage')?.value==='en'?b:a;
const err=e=>({CODE:t('Code incorrect ou renouvelé. Demandez le code actuel au responsable.','Invalid or replaced code. Ask for the current code.'),AUTH:t('Connexion refusée. Vérifiez vos identifiants.','Sign-in failed. Check your credentials.'),MEMBER:t('Compte responsable requis.','Owner account required.'),LOCAL_STORAGE:t('Activez le stockage sur cet appareil.','Enable storage on this device.'),CONFIG:t('Configuration ENV indisponible. Rechargez l’application.','Reload ENV 360.'),'HTTP 429':t('Veuillez patienter avant de réessayer.','Please wait before retrying.')})[e.message]||t('Vérifiez la connexion Internet puis réessayez.','Check your connection and retry.');
function restart(){dirty=false;history.replaceState(null,'',location.pathname+location.search);location.reload()}
function bind(id,action){
 const b=$(id);if(!b)return;
 const form=b.tagName==='FORM';
 b[form?'onsubmit':'onclick']=async e=>{
   e.preventDefault();const button=form?b.querySelector('button'):b;
   if(button.disabled)return;button.disabled=true;
   const st=$('envMsg');st.textContent=t('Vérification…','Checking…');
   try{st.textContent=await action()||''}catch(e){st.textContent=err(e)}finally{button.disabled=false}
 };
}
function panel(){
 const join=`<form id="teamJoin"><label class="field">${t('Code commun de l’équipe','Team access code')}<input type="password" autocomplete="off" required id="envJoinCode" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" maxlength="40" style="font-size:17px;letter-spacing:1px"></label>
 <p>${t('Saisissez le code une fois sur cet appareil. Vous pourrez saisir et modifier les rapports, brouillons, absences et actions partagés.','Enter the code once on this device. Team reports, drafts and actions are shared.')}</p>
 <button class="btn primary">${t('Rejoindre et synchroniser','Join and sync')}</button></form>
 <p class="note">${t('Les anciennes saisies locales restent sur cet appareil. Pour travailler sans partage, fermez cette fenêtre.','Local entries stay on this device. Close to work locally.')}</p>
 <details ${location.hash==='#gestion'?'open':''}><summary>${t('Accès du responsable','Owner sign-in')}</summary>
 <form id="ownerLogin"><label class="field">Gmail<input id="envOwnerMail" type="email" autocomplete="username" required></label><label class="field">${t('Mot de passe ENV 360','ENV 360 password')}<input type="password" autocomplete="current-password" id="ownerPass" required></label>
 <button class="btn primary">${t('Connexion responsable','Sign in as owner')}</button></form>
 <button type="button" class="btn" id="mailOwner">${t('Recevoir un lien sur mon Gmail','Email me a sign-in link')}</button></details>`;
 const owner=`<p>${esc(c.account())}</p><button class="btn primary" id="envShow">${t('Afficher le code équipe','Show team code')}</button><div id="envSecret" hidden style="padding:14px 0"><b id="envCode" style="font-size:19px;overflow-wrap:anywhere"></b><p id="deviceCount"></p><button class="btn" id="envCopy">${t('Copier le code','Copy code')}</button> <button class="btn" id="envRotate">${t('Renouveler le code','Rotate code')}</button></div><p class="note">${t('Communiquez uniquement le code aux membres de votre équipe.','Share the code only with your team.')}</p>
 <button class="btn" id="envSwitch">${c.team?t('Espace privé','Private workspace'):t('Équipe ENV','ENV team')}</button>`;
 const signed=(c.guest?'<p>'+t('Vous pouvez saisir et modifier les rapports, absences et actions. Chaque enregistrement est transmis automatiquement aux autres appareils de l’équipe.','You can edit reports, absences and actions. Saved changes sync automatically with other team devices.')+'</p>':owner)+` <button class="btn" id="envLeave">${t('Déconnecter cet appareil','Disconnect device')}</button>`;
 modal(t('ENV 360 · Accès équipe','ENV 360 · Team access'),(c.signedIn()?signed:join)+'<p role="status" id="envMsg" style="line-height:1.5"></p>');
 bind('teamJoin',async()=>{if(!confirmDiscard())return;await c.join($('envJoinCode').value.trim().replace(/[\s\u2010-\u2015\u2212]/g,''));restart()});
 bind('ownerLogin',async()=>{if(!confirmDiscard())return;await c.login($('envOwnerMail').value.trim(),$('ownerPass').value,false);
 try{if(await c.request('MEMBER')!==true)throw Error('MEMBER');c.chooseScope('team')}catch(e){await c.logout();throw e}restart()});
 bind('mailOwner',async()=>{if(!$('envOwnerMail').reportValidity())return;await c.requestMail($('envOwnerMail').value,false);return t('Consultez votre Gmail.','Check your Gmail.')});
 async function reveal(mode){
 const r=await c.manage(mode);if(!r?.code)throw Error('MEMBER');
 $('envCode').textContent=r.code.match(/.{1,5}/g).join('-');$('deviceCount').textContent=t('Appareils associés · ','Linked devices · ')+r.devices;$('envSecret').hidden=false
 }
 bind('envShow',()=>reveal('show'));bind('envCopy',async()=>{await navigator.clipboard.writeText($('envCode').textContent);return t('Code copié','Code copied')});
 bind('envRotate',()=>{if(confirm(t('Les appareils devront saisir le nouveau code. Les copies déjà téléchargées resteront sur les appareils. Continuer ?','All devices will need the new code. Downloaded copies remain on devices. Continue?')))return reveal('rotate')});
 bind('envSwitch',async()=>{if(!confirmDiscard())return;if(!c.team&&await c.request('MEMBER')!==true)throw Error('MEMBER');c.chooseScope(c.team?'private':'team');restart()});
 bind('envLeave',async()=>{if(!confirmDiscard()||!confirm(t('Sauvegardez toute saisie hors ligne avant de quitter. Déconnecter cet appareil ?','Back up offline changes before leaving. Disconnect?')))return;if(c.guest)await c.leave();else await c.logout();restart()});
}
$('cloudConnect').onclick=panel;
$('cloudConnect').textContent=c.signedIn()?t('Mon équipe','My team'):t('Code équipe','Team code');
if(!c.signedIn())$('cloudSync').onclick=panel;
if(c.returning&&!c.signedIn())c.completeMail().then(restart).catch(e=>{panel();$('envMsg').textContent=err(e)});
else if(location.hash==='#gestion'||(location.hash==='#equipe'&&!c.team))panel();
})();
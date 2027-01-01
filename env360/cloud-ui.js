(()=>{
 const cloud=window.HSECloud;if(!cloud){$('cloudConnect').onclick=()=>toast('Module cloud indisponible. Rechargez l’application en ligne.');return;}
 async function register(form){
 const f=new FormData(form),email=String(f.get('email')).trim().toLowerCase(),password=String(f.get('password'));
 const cfg=window.HSE_REHAB_CONFIG;
 if(!cfg||f.get('url')!==cfg.url||f.get('key')!==cfg.publishableKey)throw Error('Utilisez le projet ENV 360 configuré par défaut.');
 if(!email.endsWith('@endeavourmining.com'))throw Error('Utilisez votre adresse professionnelle autorisée.');
 if(password.length<10)throw Error('Choisissez un mot de passe personnel d’au moins 10 caractères.');
 const headers={apikey:cfg.publishableKey,'Content-Type':'application/json'};
 const settings=await fetch(cfg.url+'/auth/v1/settings',{headers,cache:'no-store',redirect:'error'});
 if(!settings.ok)throw Error('Vérification du service impossible. Réessayez plus tard.');
 const options=await settings.json();
 if(options.disable_signup||options.mailer_autoconfirm!==false||options.external?.email===false)throw Error('Inscription avec vérification par e-mail indisponible. Contactez le responsable ENV.');
 const response=await fetch(cfg.url+'/auth/v1/signup',{method:'POST',headers,cache:'no-store',redirect:'error',body:JSON.stringify({email,password})});
 if(response.status===429)throw Error('Limite d’envoi atteinte. Réessayez ultérieurement.');
 if(!response.ok)throw Error('Inscription impossible. Vérifiez votre adresse et votre mot de passe ou contactez le responsable ENV.');
 form.elements.password.value='';
 return 'Si votre compte est nouveau, ouvrez le lien reçu par e-mail puis revenez dans ENV 360 et connectez-vous. Si vous avez déjà un compte, utilisez Se connecter et synchroniser.';
 }
 const en=()=>$('hseLanguage')?.value==='en',t=(fr,eng)=>en()?eng:fr;
 function feedback(err){
 const messages={
 DOMAIN:t('Utilisez votre adresse professionnelle Endeavour Mining.','Use your Endeavour Mining email address.'),
 MEMBER:t('Adresse confirmée mais accès équipe non reconnu. Contactez le responsable ENV.','Email verified but team access not found. Contact the ENV manager.'),
 MAIL:t('Envoi refusé par le service de messagerie. Signalez-le au responsable ENV.','Email delivery refused. Contact the ENV manager.'),
 CONFIG:t('Rétablissez la configuration ENV 360.','Restore the ENV 360 configuration.'),
 SIGNED:t('Une session est déjà ouverte. Vérifiez le compte actif.','Already signed in. Check the active account.'),
 CANCEL:t('Connexion annulée.','Sign-in cancelled.'),
 'HTTP 429':t('Limite d’envoi atteinte. Patientez avant de réessayer.','Email limit reached. Please try later.'),
 EXPIRED:t('Lien ou code expiré. Demandez un nouvel e-mail.','Expired link or code. Request another email.'),
 AUTH:t('Lien ou code non valide. Demandez un nouvel e-mail.','Invalid link or code. Request another email.')};
 return messages[err.message]||t('Connexion impossible. Vérifiez le réseau ou utilisez votre mot de passe. ','Unable to connect. Check the network or use your password. ')+err.message;
 }
 function restart(){dirty=false;location.replace(location.pathname+location.search)}
 function wireMail(){
 const form=$('envEmailForm'),status=$('envHelp'),email=$('envAddress'),button=$('envSend'),pin=$('envPin');
 if(!cloud.requestMail){status.textContent='Actualisez ENV 360';button.disabled=true;return}
 email.oninput=()=>{pin.value='';$('envCodeBox').hidden=true;status.textContent=''};
 form.onsubmit=async e=>{
 e.preventDefault();if(!confirmDiscard())return;
 const verify=e.submitter?.id==='envCheck'||!!pin.value;
 button.disabled=$('envCheck').disabled=true;
 status.textContent=t('Veuillez patienter…','Please wait…');
 try{
 if(verify){
 if(!/^\d{6,10}$/.test(pin.value.trim()))throw Error('AUTH');
 await cloud.completeMail(pin.value,email.value,$('envStay').checked);restart();return;
 }
 await cloud.requestMail(email.value,$('envStay').checked);
 status.textContent=t('Ouvrez le lien reçu sur cet appareil. Vérifiez les courriers indésirables. Si le message contient un code, saisissez-le ci-dessous.','Open the link on this device. Check spam. If the message includes a code, enter it below.');
 $('envCodeBox').hidden=false;
 }catch(err){status.textContent=feedback(err)}
 finally{button.disabled=$('envCheck').disabled=false}
 };
 }
 function panel(){const config=cloud.config(),signed=cloud.signedIn();modal('ENV 360 · Synchronisation automatique',`<p>Vous utilisez ENV 360 sur REHAB, sans connexion ChatGPT. Les données professionnelles ne sont pas contenues dans le site public. ${signed?'Connecté : '+esc(cloud.account()):'Connectez votre compte ENV. Les membres autorisés rejoignent automatiquement l’espace de l’équipe.'}</p>${signed?`<div class="statusbox">${esc(cloud.account())} · ${cloud.team?'Espace équipe. Les rapports, brouillons et actions de cet espace sont partagés entre les membres autorisés.':'Espace privé. Les données de ce compte restent séparées de celles de l’équipe.'} Sauvegardez un JSON avant toute déconnexion si des modifications sont encore hors ligne.</div><button class="btn primary" id="envSpace">${cloud.team?"Ouvrir mon espace privé":"Accéder à l’équipe ENV"}</button> <button class="btn" id="cloudLogout">Se déconnecter de cet appareil</button>`:`<form id="envEmailForm"><div class="field"><label for="envAddress">${t('Adresse e-mail professionnelle','Work email')}</label><input type="email" id="envAddress" autocomplete="email" placeholder="prenom.nom@endeavourmining.com" required></div><p class="note">${t('Première connexion ou compte existant. Le lien ouvre votre espace équipe sans mot de passe.','New or existing account. Open your team workspace without a password.')}</p><label><input type="checkbox" id="envStay"> ${t('Rester connecté sur cet appareil privé','Stay signed in on this private device')}</label><div class="form-actions"><button class="btn primary" type="submit" id="envSend">${t('Recevoir mon lien de connexion','Email me a sign-in link')}</button></div><p id="envHelp" role="status" style="line-height:1.5"></p><div id="envCodeBox" hidden><label for="envPin">${t('Code facultatif reçu par e-mail','Optional email code')}</label><input id="envPin" inputmode="numeric" autocomplete="one-time-code" maxlength="10"><button class="btn" type="submit" id="envCheck">${t('Vérifier le code','Verify code')}</button></div></form><details style="margin-top:18px"><summary>${t('Connexion avec mot de passe','Sign in with a password')}</summary><form id="cloudSetup"><details ${config?'':'open'}><summary>Configuration cloud avancée</summary><div class="field"><label>URL de projet Supabase</label><input type="url" name="url" required placeholder="https://votre-projet.supabase.co" value="${esc(config?.url||'')}"></div><div class="field"><label>Clé publique publishable ou anon</label><input name="key" required autocomplete="off" placeholder="sb_publishable_…" value="${esc(config?.publishableKey||'')}"></div><p class="note">${config?'Projet cloud configuré. Ne modifiez ces paramètres que si votre administrateur vous le demande.':'Le projet et le script de configuration doivent être installés par votre administrateur.'} N’utilisez jamais de clé service_role ou secrète.</p></details><div class="field"><label>Adresse e-mail du compte ENV</label><input type="email" name="email" autocomplete="username" required></div><div class="field"><label>Mot de passe</label><input type="password" name="password" autocomplete="current-password" required></div><label><input type="checkbox" name="remember"> Rester connecté sur cet appareil privé</label><div class="form-actions"><button type="submit" class="btn primary">Se connecter et synchroniser</button><button type="submit" value="register" class="btn">Première inscription</button></div><p class="note">Première inscription · Utilisez votre adresse professionnelle autorisée et choisissez un mot de passe personnel de 10 caractères minimum. Confirmez votre adresse avant la connexion.</p><p role="status" id="configError" class="note" role="alert"></p></form></details><p class="note">L’accès sans compte est possible en mode local, mais sans synchronisation. Pour transférer ces données après connexion, exportez un JSON puis restaurez-le depuis Rapports enregistrés.</p><button type="button" class="btn" data-export="json">Sauvegarder mes rapports locaux avant connexion</button>`}`);
 if(!signed)wireMail();
 if(signed){
 $('envSpace').onclick=async()=>{if(!confirmDiscard())return;try{
 if(!cloud.team&&await cloud.request('MEMBER')!==true){toast('Ce compte ne figure pas encore dans la liste des membres ENV.');return}
 cloud.chooseScope(cloud.team?'private':'team');dirty=false;location.reload()
 }catch{toast('Connexion requise pour changer d’espace.')}};
 $('cloudLogout').onclick=async()=>{if(!confirmDiscard()||!confirm('Déconnecter cet appareil ? Les données locales du compte restent sur cet appareil, mais ne seront plus affichées en mode local.'))return;await cloud.logout();dirty=false;location.reload();};}
 else $('cloudSetup').onsubmit=async e=>{e.preventDefault();if(!confirmDiscard())return;const f=new FormData(e.target),buttons=e.target.querySelectorAll('button[type=submit]');buttons.forEach(b=>b.disabled=true);$('configError').textContent='Connexion en cours…';try{if(e.submitter?.value==='register'){
 const status=$('configError');status.textContent='Inscription en cours…';status.textContent=await register(e.target);return;
 }cloud.configure(f.get('url'),f.get('key'));await cloud.login(f.get('email'),f.get('password'),f.has('remember'));if(cloud.scope&&!cloud.scope()){try{if(await cloud.request('MEMBER')===true)cloud.chooseScope('team')}catch{}}dirty=false;location.reload();}catch(err){if(!$('configError'))return;$('configError').textContent=e.submitter?.value==='register'?err.message:err.message==='AUTH'?'Identification refusée. Vérifiez le compte Supabase et le mot de passe.':err.message==='CONFIG'?'Configurez d’abord le projet.':'Connexion impossible : '+err.message;}finally{buttons.forEach(b=>b.disabled=false)}};
 }
 $('cloudConnect').onclick=panel;if(cloud.returning&&!cloud.signedIn()){
 modal('ENV 360','<p role="status" id="envCompleting">'+t('Vérification de votre adresse…','Verifying your address…')+'</p>');
 cloud.completeMail().then(restart).catch(err=>{panel();$('envHelp').textContent=feedback(err)});
 }else if(location.hash==='#equipe'&&!cloud.signedIn())panel();
 if(!cloud.signedIn())$('cloudConnect').textContent=t('Connexion par e-mail','Email sign-in');
 window.addEventListener('storage',e=>{if(e.key==='rehab_env_cloud_session_v1'&&!dirty&&!cloud.signedIn()&&e.newValue)location.reload()});
})();

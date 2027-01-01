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
 function panel(){const config=cloud.config(),signed=cloud.signedIn();modal('ENV 360 · Synchronisation automatique',`<p>Vous utilisez ENV 360 sur REHAB, sans connexion ChatGPT. Les données professionnelles ne sont pas contenues dans le site public. ${signed?'Connecté : '+esc(cloud.account()):'Connectez votre compte ENV. Les membres autorisés rejoignent automatiquement l’espace de l’équipe.'}</p>${signed?`<div class="statusbox">${esc(cloud.account())} · ${cloud.team?'Espace équipe. Les rapports, brouillons et actions de cet espace sont partagés entre les membres autorisés.':'Espace privé. Les données de ce compte restent séparées de celles de l’équipe.'} Sauvegardez un JSON avant toute déconnexion si des modifications sont encore hors ligne.</div><button class="btn primary" id="envSpace">${cloud.team?"Ouvrir mon espace privé":"Accéder à l’équipe ENV"}</button> <button class="btn" id="cloudLogout">Se déconnecter de cet appareil</button>`:`<form id="cloudSetup"><details ${config?'':'open'}><summary>Configuration cloud avancée</summary><div class="field"><label>URL de projet Supabase</label><input type="url" name="url" required placeholder="https://votre-projet.supabase.co" value="${esc(config?.url||'')}"></div><div class="field"><label>Clé publique publishable ou anon</label><input name="key" required autocomplete="off" placeholder="sb_publishable_…" value="${esc(config?.publishableKey||'')}"></div><p class="note">${config?'Projet cloud configuré. Ne modifiez ces paramètres que si votre administrateur vous le demande.':'Le projet et le script de configuration doivent être installés par votre administrateur.'} N’utilisez jamais de clé service_role ou secrète.</p></details><div class="field"><label>Adresse e-mail du compte ENV</label><input type="email" name="email" autocomplete="username" required></div><div class="field"><label>Mot de passe</label><input type="password" name="password" autocomplete="current-password" required></div><label><input type="checkbox" name="remember"> Rester connecté sur cet appareil privé</label><div class="form-actions"><button type="submit" class="btn primary">Se connecter et synchroniser</button><button type="submit" value="register" class="btn">Première inscription</button></div><p class="note">Première inscription · Utilisez votre adresse professionnelle autorisée et choisissez un mot de passe personnel de 10 caractères minimum. Confirmez votre adresse avant la connexion.</p><p role="status" id="configError" class="note" role="alert"></p></form><p class="note">L’accès sans compte est possible en mode local, mais sans synchronisation. Pour transférer ces données après connexion, exportez un JSON puis restaurez-le depuis Rapports enregistrés.</p><button type="button" class="btn" data-export="json">Sauvegarder mes rapports locaux avant connexion</button>`}`);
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
 $('cloudConnect').onclick=panel;if(location.hash==='#equipe')panel();
})();

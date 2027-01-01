/* User-owned Supabase project, password auth, private RLS storage. No ChatGPT dependency. */
(()=>{
 const configKey='rehab_env_cloud_config_v1',sessionKey='rehab_env_cloud_session_v1';
 const read=(storage,key)=>{try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}};
 const store=(storage,key,value)=>{try{if(value===null)storage.removeItem(key);else storage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 function validateConfig(u,k){u=String(u||'').trim().replace(/\/+$/,'');k=String(k||'').trim();if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(u))throw Error('Indiquez une URL de projet HTTPS Supabase valide.');let ok=/^sb_publishable_[A-Za-z0-9_-]+$/.test(k);if(!ok&&k.split('.').length===3){try{const b=k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');ok=JSON.parse(atob(b)).role==='anon';}catch{}}if(!ok)throw Error('Utilisez uniquement la clé publishable ou anon. Ne saisissez jamais une clé secrète.');return {url:u,publishableKey:k};}
 let cfg=null;try{const x=read(localStorage,configKey)||window.HSE_REHAB_CONFIG;cfg=validateConfig(x.url,x.publishableKey)}catch{}
 let session=read(sessionStorage,sessionKey)||read(localStorage,sessionKey);if(!cfg||!session||session.project!==cfg.url||!session.userId||!session.access||!session.refresh)session=null;let refreshing=null;
 async function send(path,{method='POST',body,bearer}={}){if(!cfg)throw Error('CONFIG');const h={'apikey':cfg.publishableKey,'Content-Type':'application/json','Accept':'application/json'};if(bearer)h.Authorization='Bearer '+bearer;const r=await fetch(cfg.url+path,{signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(20000):undefined,method,headers:h,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',redirect:'error'});let j=null;try{j=await r.json()}catch{}if(!r.ok){if(j?.code==='email_address_not_authorized'||j?.code==='unexpected_failure'&&/sending/i.test(j?.msg||''))throw Error('MAIL');if(j?.code==='otp_expired')throw Error('EXPIRED');if(r.status===401||r.status===403)throw Error('AUTH');throw Error('HTTP '+r.status);}return j;}
 function setSession(result,remember,previous){let userId=result?.user?.id||previous?.userId;if(!userId||!result?.access_token||!result?.refresh_token)throw Error('AUTH');session={project:cfg.url,userId,email:result.user?.email||previous?.email||'',access:result.access_token,refresh:result.refresh_token,expires:Date.now()+Number(result.expires_in||3600)*1000,remember:!!remember};store(localStorage,sessionKey,null);store(sessionStorage,sessionKey,null);if(!store(remember?localStorage:sessionStorage,sessionKey,session))throw Error('Stockage de session indisponible.');}
 async function refresh(force=false){if(!session)throw Error('AUTH');if(!force&&session.expires>Date.now()+60000)return session.access;if(refreshing)return refreshing;refreshing=(async()=>{const current=session;const fresh=await send('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:current.refresh}});if(session!==current)throw Error('AUTH');setSession(fresh,current.remember,current);return session.access;})();try{return await refreshing}finally{refreshing=null;}}
 const scopeKey=()=>session?'env360_scope_'+cfg.url+'_'+session.userId:'';
 const scope=()=>session?read(localStorage,scopeKey()):null;
 const deviceKey='env360_device_v1',device=!session&&cfg?.url===window.HSE_REHAB_CONFIG?.url&&read(localStorage,deviceKey);
 const team=!!device||scope()==='team';
 async function deviceRequest(mode,credential='',ops=null){
   checkProject();
   const bearer=['show','rotate'].includes(mode)?await refresh():undefined;
   const r=await send('/rest/v1/rpc/env_device_v1',{bearer,body:{p_mode:mode,p_credential:credential,p_ops:ops}});
   if(r?.member===false)throw Error(mode==='join'?'CODE':'REVOKED');
   return r;
 }
 async function join(code){
   if(session||device)throw Error('SIGNED');
   const r=await deviceRequest('join',code);
   if(!r?.device||!store(localStorage,deviceKey,r.device))throw Error('LOCAL_STORAGE');
 }
 async function leave(){
   if(device)try{await deviceRequest('leave',device)}catch(e){if(e.message!=='REVOKED')throw e}
   store(localStorage,deviceKey,null);
 }
 function chooseScope(v){if(!session||!store(localStorage,scopeKey(),v))throw Error('LOCAL_STORAGE')}
 async function rpc(method,body){
 if(device){
  if(read(localStorage,deviceKey)!==device)throw Error('REVOKED');
  return deviceRequest(method==='GET'?'read':'write',device,body?.ops);
 }
 if(!cfg)throw Error('CONFIG');if(!session)throw Error('AUTH');let access=await refresh(),path='/rest/v1/rpc/'+(method==='MEMBER'?'env_team_member_v1':(team?'env_team':'env_rehab')+'_sync_'+(method==='GET'?'read':'write')+'_v1'),payload=method==='PUT'?{p_ops:body.ops}:{};try{return await send(path,{body:payload,bearer:access})}catch(e){if(e.message!=='AUTH')throw e;access=await refresh(true);return send(path,{body:payload,bearer:access})}}

 const emailKey='env360_pending_email_v1';
 const fragment=new URLSearchParams(location.hash.slice(1));
 const returning=fragment.has('access_token')||fragment.has('error_description');
 if(returning)history.replaceState(null,'',location.pathname+location.search);
 function checkProject(){
   if(!cfg||cfg.url!==window.HSE_REHAB_CONFIG?.url||cfg.publishableKey!==window.HSE_REHAB_CONFIG?.publishableKey)throw Error('CONFIG');
 }
 async function requestMail(address,remember){
   checkProject();
   const email=address.trim().toLowerCase();
   if(!/^[^@\s]+@gmail\.com$/.test(email))throw Error('DOMAIN');
   const redirect=new URL('./',location.href).href;
   await send('/auth/v1/otp?redirect_to='+encodeURIComponent(redirect),{body:{email,create_user:false}});
   store(localStorage,emailKey,{email,at:Date.now(),remember});
 }
 async function completeMail(code,typedEmail,remember){
   checkProject();
   if(session)throw Error('SIGNED');
   let result;
   if(code){
     result=await send('/auth/v1/verify',{body:{type:'email',email:typedEmail.trim().toLowerCase(),token:code.trim()}});
   }else{
     if(!fragment.get('access_token')||!fragment.get('refresh_token')||!['signup','magiclink','email'].includes(fragment.get('type')))throw Error('EXPIRED');
     const user=await send('/auth/v1/user',{method:'GET',bearer:fragment.get('access_token')});
     if(!user?.email_confirmed_at||!user.email)throw Error('EXPIRED');
     const pending=read(localStorage,emailKey);
     const expected=pending?.email===user.email.toLowerCase()&&Date.now()-pending.at<3600000;
     if(!expected&&!confirm('Ouvrir ENV 360 avec '+user.email+' sur cet appareil ?'))throw Error('CANCEL');
     remember=expected&&pending.remember;
     result=await send('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:fragment.get('refresh_token')}});
     if(!user.id||result?.user?.id!==user.id)throw Error('EXPIRED');
   }
   if(!result?.user?.email_confirmed_at||!result.access_token)throw Error('EXPIRED');
   const member=await send('/rest/v1/rpc/env_team_member_v1',{body:{},bearer:result.access_token});
   if(member!==true)throw Error('MEMBER');
   setSession(result,!!remember);
   chooseScope('team');store(localStorage,emailKey,null);
 }
 window.HSECloud={guest:!!device,join,leave,manage:mode=>deviceRequest(mode),returning,requestMail,completeMail,team,scope,chooseScope,configured:()=>!!cfg,signedIn:()=>!!device||!!session,config:()=>cfg?{...cfg}:null,account:()=>session?.email||'',cacheKey:()=>device?'env360_shared_device_v1_'+device.slice(0,12):session?(team?'rehab_env_team_'+cfg.url+'_':'rehab_env_private_')+session.userId:'rehab_env_local_v1',configure(u,k){const x=validateConfig(u,k);if(!store(localStorage,configKey,x))throw Error('Stockage local indisponible.');if(cfg?.url!==x.url){store(localStorage,sessionKey,null);store(sessionStorage,sessionKey,null);session=null;}cfg=x;},async login(email,password,remember){const r=await send('/auth/v1/token?grant_type=password',{body:{email,password}});setSession(r,remember);},async logout(){const s=session;session=null;store(localStorage,sessionKey,null);store(sessionStorage,sessionKey,null);if(s){try{await send('/auth/v1/logout?scope=local',{bearer:s.access})}catch{}}},request:rpc};
})();

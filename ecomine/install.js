(()=>{"use strict";
const root=new URL("./",document.currentScript.src),installURL=new URL("install.html",root);
let promptEvent=null, installedSignal=false, busy=false, swState="initialisation", message="";
const mode=matchMedia("(display-mode: standalone)");
const standalone=()=>mode.matches||navigator.standalone===true;
const ua=navigator.userAgent||"";
const ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const android=/Android/i.test(ua);
const recommended=ios?"ios":android?"android":"desktop";
const $=id=>document.getElementById(id);
function announce(t){message=t;render()}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;message="Votre navigateur propose l’installation.";render()});
window.addEventListener("appinstalled",()=>{promptEvent=null;installedSignal=true;announce("Installation confirmée par le navigateur. Retrouvez EcoMine AI dans vos applications.")});
if(mode.addEventListener)mode.addEventListener("change",()=>render());
function render(){
 const installed=standalone()||installedSignal;
 const b=$("ecomineInstallButton");
 if(b){b.disabled=busy;b.hidden=installed;b.textContent=promptEvent?"Installer EcoMine AI":"Afficher les étapes d’installation";b.setAttribute("aria-label",b.textContent)}
 const status=$("ecomineInstallStatus");
 if(status)status.textContent=standalone()?"EcoMine AI est ouvert en mode application.":message||(promptEvent?"Prêt à installer avec votre navigateur.":"Si aucune fenêtre d’installation n’apparaît, suivez les étapes de votre appareil.");
 const worker=$("ecomineWorkerStatus");
 if(worker)worker.textContent=swState;
 const direct=$("ecomineDirectInstall");if(direct)direct.textContent=promptEvent?"Installer EcoMine AI":"Installer / télécharger →";
 const compact=$("ecomineCompactInstall");
 if(compact){compact.hidden=installed;compact.style.display=installed?"none":"flex";}
}
function showPlatform(platform,move=false){
 const tabs=[...document.querySelectorAll("[data-platform]")],panes=[...document.querySelectorAll("[data-platform-panel]")];
 tabs.forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.platform===platform)));
 panes.forEach(x=>x.hidden=x.dataset.platformPanel!==platform);
 if(move)$("deviceSteps")?.scrollIntoView({behavior:"smooth",block:"start"});
}
async function install(){
 if(standalone()||installedSignal)return;
 if(!promptEvent){showPlatform(recommended,true);announce("Installation manuelle : suivez les étapes ci-dessous. Si vous venez d’un lecteur QR ou d’une messagerie, ouvrez le lien dans votre navigateur principal.");return}
 const p=promptEvent;promptEvent=null;busy=true;render();
 try{await p.prompt();const choice=await p.userChoice;announce(choice.outcome==="accepted"?"Demande d’installation acceptée. Attendez la confirmation du navigateur.":"Installation annulée. Vous pouvez réessayer depuis le menu du navigateur.")}
 catch(e){announce("Le navigateur n’a pas ouvert la fenêtre. Suivez les étapes manuelles.");showPlatform(recommended,true)}
 finally{busy=false;render()}
}
async function register(){
 if(!("serviceWorker" in navigator)||!window.isSecureContext){swState="Cache hors connexion indisponible dans ce navigateur.";render();return}
 try{let reg=await navigator.serviceWorker.register(new URL("sw.js",root).href,{scope:root.pathname,updateViaCache:"none"});swState=reg.active?"Service worker actif.":"Préparation des ressources locales…";render();navigator.serviceWorker.ready.then(()=>{swState="Service worker actif. Les ressources locales déjà mises en cache sont réutilisables hors connexion.";render()}).catch(()=>{});}
 catch(e){swState="Cache hors connexion indisponible. L’utilisation en ligne reste possible.";render()}
}
async function copyLink(){
 const link=installURL.href;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(link);$("copyStatus").textContent="Lien copié."}else throw Error()}
 catch{$("installLink").focus();$("installLink").select();$("copyStatus").textContent="Sélectionnez et copiez le lien."}
}
function init(){
 if($("installCenter")){
  $("ecomineInstallButton").onclick=install;
  document.querySelectorAll("[data-platform]").forEach(b=>b.onclick=()=>showPlatform(b.dataset.platform));
  showPlatform(recommended);
  $("installLink").value=installURL.href;
  $("copyInstallLink").onclick=copyLink;
  if(navigator.share){$("shareInstallLink").hidden=false;$("shareInstallLink").onclick=async()=>{try{await navigator.share({title:"Installer EcoMine AI",url:installURL.href})}catch(e){if(e.name!=="AbortError")$("copyStatus").textContent="Partage indisponible ; copiez le lien."}}}
 }else if(!document.querySelector(".pro-top a[href='./install.html']")){
  const target=document.querySelector("main")||document.body;
  const box=document.createElement("div");box.id="ecomineCompactInstall";box.style.cssText="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 20px;padding:14px 16px;border:1px solid #c4d6ca;background:#f5faf5;border-radius:12px;color:#103b34";
  const text=document.createElement("span");text.textContent="EcoMine AI sur ordinateur, tablette et smartphone";
  const a=document.createElement("a");a.href=installURL.href;a.textContent=promptEvent?"Installer EcoMine AI":"Installer / télécharger →";a.id="ecomineDirectInstall";a.addEventListener("click",async e=>{if(!promptEvent)return;e.preventDefault();await install()});a.style.cssText="display:inline-block;background:#17654d;color:#fff;padding:10px 14px;border-radius:8px;text-decoration:none;font-weight:700";box.append(text,a);target.prepend(box);
 }
 render();register();
}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

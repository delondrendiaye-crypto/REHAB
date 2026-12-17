(()=>{"use strict";
let deferred=null;
const box=document.createElement("section");box.style.cssText="padding:20px;margin:16px;background:#fff;border:1px solid #dce3dc;border-radius:14px;color:#102e28";
const title=document.createElement("h2");title.textContent="Installation & état de connexion";title.style.fontSize="20px";
const button=document.createElement("button");button.type="button";button.textContent="Installer EcoMine AI";button.style.cssText="background:#e5c98e;color:#102e28;border:0;border-radius:10px;padding:14px 20px;font-weight:700;cursor:pointer";
const info=document.createElement("p"),status=document.createElement("p"),cache=document.createElement("p");for(const p of [info,status,cache]){p.style.cssText="font-size:13px;line-height:1.5";p.setAttribute("role","status")}
const backup=document.createElement("a");backup.href="./hub.html";backup.textContent="Ouvrir le centre de sauvegarde";
box.append(title,button,info,status,cache,backup);
const installed=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function update(){button.hidden=installed();info.textContent=installed()?"EcoMine AI est ouvert en mode application.":deferred?"Installation proposée par votre navigateur.":"Android : menu Chrome → Installer ou Ajouter à l’écran d’accueil. iPhone/iPad : Safari → Partager → Sur l’écran d’accueil. Ordinateur : Chrome ou Edge → Installer si disponible.";status.textContent=navigator.onLine?"Réseau détecté (accès au serveur non vérifié).":"Hors connexion : seules les ressources déjà mises en cache sont disponibles."}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;update()});
button.onclick=async()=>{if(!deferred){update();return}const p=deferred;deferred=null;try{await p.prompt();const choice=await p.userChoice;update();if(choice.outcome==="dismissed")info.textContent="Installation annulée. Vous pouvez réessayer depuis le menu du navigateur."}catch{update();info.textContent+=" Invitation indisponible : utilisez le menu du navigateur."}};
window.addEventListener("appinstalled",()=>{deferred=null;update();button.hidden=true;info.textContent="Installation signalée par le navigateur."});
window.addEventListener("online",update);window.addEventListener("offline",update);
function init(){(document.querySelector("main")||document.body).prepend(box);update();cache.textContent="Les données restent dans ce navigateur. Exportez régulièrement une sauvegarde ; ne supprimez pas les données du site.";if("serviceWorker" in navigator){navigator.serviceWorker.register("./sw.js").then(()=>{cache.textContent+=" Service worker enregistré ; disponibilité hors ligne non garantie."}).catch(()=>{cache.textContent+=" Enregistrement du cache hors connexion indisponible."})}else{cache.textContent+=" Ce navigateur ne prend pas en charge le service worker."}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
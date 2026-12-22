(()=>{"use strict";
const KEY="ecomine.documentary.annual2026.v1",MAX=750000;const fmt=v=>v===null?"Non renseigné":typeof v==="number"?v.toLocaleString("fr-FR",{maximumFractionDigits:2}):String(v??"");
function valid(p){const plain=x=>x&&typeof x==="object"&&!Array.isArray(x),str=x=>typeof x==="string"&&x.length<=5000,cell=x=>x===null||str(x)||(typeof x==="number"&&Number.isFinite(x));if(!plain(p)||p.format!=="EcoMineAI-BilanAnnuel"||p.version!==1||p.year!==2026||!str(p.title)||!str(p.asOf)||!str(p.status)||!Array.isArray(p.cards)||!p.cards.length||p.cards.length>24||!p.cards.every(c=>plain(c)&&str(c.label)&&cell(c.value)&&str(c.unit)&&str(c.note))||!Array.isArray(p.sections)||!p.sections.length||p.sections.length>40||!p.sections.every(s=>plain(s)&&str(s.title)&&str(s.note)&&str(s.source)&&Array.isArray(s.columns)&&s.columns.length>=1&&s.columns.length<=12&&s.columns.every(str)&&Array.isArray(s.rows)&&s.rows.length<=500&&s.rows.every(r=>Array.isArray(r)&&r.length===s.columns.length&&r.every(cell)))||!Array.isArray(p.sources)||p.sources.length>80||!p.sources.every(str))throw new Error("Fichier de bilan incompatible ou incomplet.");return p}
const PUBLISHED="./bilan-2026-chiffre.json", BILAN_AAD="EcoMineAI-Bilan2026-v1";
function decode64(x){return Uint8Array.from(atob(x),c=>c.charCodeAt(0))}
async function decryptPublished(code,doc){
 const normalized=String(code||"").trim();
 if(!/^EM26-[A-Za-z0-9_-]{43}$/.test(normalized))throw new Error("Clé privée invalide. Sélectionnez le fichier de clé fourni.");
 if(!globalThis.crypto?.subtle)throw new Error("L’ouverture sécurisée nécessite HTTPS et un navigateur récent.");
 if(!doc||doc.format!=="EcoMineAI-Bilan-Chiffre"||doc.version!==1||doc.algorithm!=="AES-256-GCM"||typeof doc.iv!=="string"||typeof doc.ciphertext!=="string"||doc.ciphertext.length>MAX*2)throw new Error("Publication chiffrée incompatible.");
 const bytes=decode64(normalized.slice(5).replace(/-/g,"+").replace(/_/g,"/")+"=");
 const iv=decode64(doc.iv),encrypted=decode64(doc.ciphertext);if(bytes.length!==32||iv.length!==12||encrypted.length<16)throw new Error("Publication chiffrée invalide.");
 try{
  const key=await crypto.subtle.importKey("raw",bytes,{name:"AES-GCM"},false,["decrypt"]);
  const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:new TextEncoder().encode(BILAN_AAD),tagLength:128},key,encrypted);
  return valid(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(plain)));
 }catch{throw new Error("Clé incorrecte ou publication illisible. Vérifiez le fichier de clé.")}
 finally{bytes.fill(0)}
}
const $=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};function button(label,cls){const b=$("button",cls,label);b.type="button";return b}
const css=".annual-2026{margin:12px 0;background:#fff;border:1px solid #cdded4;border-radius:12px;padding:16px;color:#20342f;scroll-margin-top:15px}.annual-2026 *{box-sizing:border-box}.annual-2026 h2{font-size:19px!important;margin:0 0 5px!important;color:#155e46}.annual-2026 .annual-sub{font-size:12px;color:#53695f;margin:3px 0 9px}.annual-2026 .annual-status{font-size:12px;background:#edf5ef;border-left:3px solid #287458;padding:8px 10px;border-radius:5px;margin:8px 0}.annual-2026 .annual-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:8px 0}.annual-2026 .annual-controls button,.annual-2026 .annual-file-label{border:0;border-radius:7px;background:#145b47;color:#fff;min-height:40px;padding:9px 12px;font-size:12px;font-weight:650;text-decoration:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;margin:0}.annual-2026 .annual-controls .annual-secondary{background:#eaf1eb;color:#145b47}.annual-2026 .annual-file-label:focus-within{outline:3px solid #c6a66a;outline-offset:2px}.annual-2026 .annual-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}.annual-2026 .annual-paste textarea{display:block;width:100%;padding:10px;min-height:90px;resize:vertical;border:1px solid #cbdad0;border-radius:7px;font:12px monospace;margin:8px 0}.annual-2026 .annual-cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:12px 0}.annual-2026 .annual-card{border:1px solid #d9e6de;border-top:3px solid #2d7c57;background:#f8fbf8;border-radius:9px;padding:11px;min-width:0}.annual-2026 .annual-card small{font-size:12px;display:block;font-weight:650;color:#455f52;line-height:1.3}.annual-2026 .annual-value{display:block;font-size:clamp(18px,2vw,25px);font-weight:750;line-height:1.2;margin:6px 0;color:#075e46;overflow-wrap:anywhere}.annual-2026 .annual-note{font-size:11px;color:#596c63;margin:4px 0;line-height:1.35}.annual-2026 details.annual-section{border:1px solid #dce5df;border-radius:8px;margin:7px 0;background:#fff}.annual-2026 details.annual-section>summary{padding:10px 12px;color:#28584b;font-weight:700;font-size:13px;background:#f1f6f2;cursor:pointer;border-radius:8px}.annual-2026 .annual-content{padding:9px 12px}.annual-2026 .annual-scroll{overflow:auto}.annual-2026 table{width:100%;border-collapse:collapse;font-size:12px}.annual-2026 td,.annual-2026 th{text-align:left;padding:8px;border-bottom:1px solid #dce6df;vertical-align:top;white-space:normal;overflow-wrap:anywhere}.annual-2026 th{background:#e7f0ea;color:#294f40}.annual-2026 tr:nth-child(even){background:#f9fbf9}.annual-2026 .annual-source{font-size:11px;color:#64756d;margin:9px 0 3px}.annual-2026 [hidden]{display:none!important}.annual-2026 .annual-summary-label{font-weight:600}.annual-2026 .annual-error{color:#a52620}.annual-2026 .annual-placeholder{margin:6px 0;color:#64756d;font-size:13px}.annual-2026 .annual-source-list{font-size:12px;padding-left:18px;overflow-wrap:anywhere}.annual-2026 .annual-privacy{font-size:11px;color:#64756d;line-height:1.4}@media(max-width:900px){.annual-2026 .annual-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:480px){.annual-2026{padding:11px}.annual-2026 .annual-card{padding:9px}.annual-2026 .annual-cards{gap:6px}}@media print{.annual-2026 .annual-controls,.annual-2026 .annual-paste,.annual-2026 .annual-status{display:none!important}body.annual-print> :not(main):not(.wrap):not(.annual-2026){display:none!important}body.annual-print main> :not(.annual-2026),body.annual-print .wrap> :not(.annual-2026){display:none!important}body.annual-print{padding:0!important;background:white!important}body.annual-print main,body.annual-print .wrap{padding:0!important;margin:0!important;max-width:none!important}body.annual-print .annual-2026{border:0;padding:0}.annual-2026 details.annual-section{break-inside:auto}.annual-2026 tr{break-inside:avoid}.annual-2026 thead{display:table-header-group}.annual-2026 .annual-scroll{overflow:visible}.annual-2026 .annual-card{break-inside:avoid}}";
const richerCss=`
.annual-2026{position:relative}
.annual-2026 .annual-hero{background:linear-gradient(120deg,#154d40,#176f55);color:#fff;border-radius:12px;padding:16px 18px;margin:9px 0 13px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.annual-hero h3{color:white!important;margin:0 0 4px!important;font-size:clamp(17px,2vw,21px)!important}.annual-hero p{color:#e0eee7;margin:0;font-size:12px;line-height:1.4}.annual-hero b{color:#fff}.annual-hero-label{font-size:11px;color:#d8ece0;font-weight:650;margin-bottom:5px;letter-spacing:.04em}
.annual-2026 .annual-quick{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}.annual-2026 .annual-quick a{display:inline-block;max-width:100%;padding:7px 10px;border-radius:7px;border:1px solid #bbd4c5;background:#f6fbf7;color:#145940;font-size:12px;font-weight:700;text-decoration:none}.annual-2026 .annual-quick a:hover{background:#dcece0}
.annual-2026 .annual-visuals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0 16px}
.annual-2026 .annual-viz{border-radius:10px;border:1px solid #d4e4da;background:#fbfdfb;padding:13px;min-width:0;overflow:hidden}.annual-2026 .annual-viz h3{font-size:14px!important;color:#225f4b;margin:0 0 10px!important}
.annual-2026 .annual-bar-row{display:grid;grid-template-columns:minmax(95px,1fr) minmax(50px,1.2fr) auto;gap:9px;align-items:center;margin:8px 0;font-size:12px}.annual-2026 .annual-bar-label{overflow-wrap:anywhere;color:#344f42}.annual-2026 .annual-bar-track{height:12px;background:#e2eae4;overflow:hidden;border-radius:4px;display:block}.annual-2026 .annual-bar-segment{display:block;height:100%;border-radius:4px;background:#2d8966}.annual-2026 .annual-bar-value{font-weight:700;color:#184f3d;white-space:nowrap;font-variant-numeric:tabular-nums}
.annual-2026 .annual-legend{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:#526a5c;margin-top:7px}.annual-2026 .annual-chart-note{font-size:11px;line-height:1.45;color:#54695c;margin-top:9px}
.annual-2026 .annual-doc-controls{position:relative;display:flex;align-items:end;justify-content:space-between;flex-wrap:wrap;gap:8px;background:#edf5ef;border-radius:10px;padding:11px;margin:14px 0 10px}.annual-2026 .annual-doc-controls label{display:flex;flex-direction:column;gap:4px;color:#375348;font-size:12px;font-weight:600;flex:1;min-width:150px}.annual-2026 .annual-doc-controls input,.annual-2026 .annual-doc-controls select{width:100%;padding:8px;border:1px solid #b7cdbf;border-radius:6px;color:#20342e;background:white;font-size:12px;min-height:37px;max-width:100%}.annual-2026 .annual-doc-controls .annual-controls{margin:0;flex-wrap:wrap}.annual-2026 .annual-doc-count{width:100%;font-size:12px;color:#3f6251;margin:0;font-weight:650}
.annual-2026 .annual-section{scroll-margin-top:18px}.annual-2026 details.annual-section>summary{padding:11px 13px;font-size:14px;background:#e8f3ea;color:#1d5f47}.annual-2026 details.annual-section[open]>summary{border-bottom:1px solid #d4e4d8}.annual-2026 .annual-content table th{font-weight:700}.annual-2026 .annual-source{font-style:normal;border-top:1px solid #dee8df;padding-top:8px;color:#3f5c50}.annual-2026 .annual-module-link{display:block;text-decoration:none;background:#ebf5ee;border-radius:7px;padding:10px 12px;color:#176047;font-weight:700;margin:8px 0;font-size:13px}
.annual-2026 .annual-key-toggle{margin:0;display:inline-flex}.annual-2026 .annual-loaded-note{color:#315c4a;font-size:12px;background:#edf5ee;padding:6px 9px;border-radius:6px;margin:5px 0}
.annual-2026 .annual-empty-note{padding:10px 12px;background:#fff6e6;border-radius:8px;border-left:4px solid #be8b35;color:#604f30;font-size:12px}
@media(max-width:800px){.annual-2026 .annual-visuals{grid-template-columns:1fr}}@media(max-width:480px){.annual-2026 .annual-bar-row{grid-template-columns:minmax(80px,1fr) minmax(35px,.7fr) auto;gap:5px;font-size:11px}.annual-2026 .annual-viz{padding:9px}.annual-2026 .annual-hero{padding:12px}.annual-2026 .annual-doc-controls label{flex:1 1 100%}}
@media print{.annual-2026 .annual-quick,.annual-2026 .annual-doc-controls,.annual-2026 .annual-key-toggle,.annual-2026 .annual-module-link{display:none!important}.annual-2026 .annual-visuals{grid-template-columns:repeat(2,minmax(0,1fr))}.annual-2026 .annual-viz{break-inside:avoid}.annual-2026 .annual-hero{background:#fff!important;color:#234e3b!important;border:1px solid #ccc}.annual-2026 .annual-hero h3,.annual-2026 .annual-hero p,.annual-2026 .annual-hero b{color:#234e3b!important}}
`;
const st=$("style");st.textContent=css+richerCss+`
.annual-key-panel{border:1px solid #c3dbce;background:#f3f9f4;padding:13px;border-radius:10px;margin:9px 0 12px}
.annual-key-panel h3{font-size:14px;margin:0 0 7px;color:#145b47}
.annual-key-panel p{margin:6px 0;font-size:12px;line-height:1.5;color:#455f52}
.annual-key-row{display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin:8px 0}
.annual-key-field{display:flex;flex-direction:column;gap:4px;flex:1;min-width:200px;font-size:12px}
.annual-key-field input{display:block;padding:10px;border:1px solid #a8c4b3;border-radius:6px;min-width:0;width:100%;font:13px monospace;background:white;color:#20342f}
.annual-key-panel .annual-controls{margin:0}.annual-key-remember{display:flex;align-items:center;gap:6px;color:#455f52;font-size:12px}
.annual-key-panel [role=status]{font-size:12px;font-weight:600;margin-top:7px}
@media print{.annual-key-panel{display:none!important}}`;document.head.append(st);
const views={
 dashboard:{name:"Bilan annuel 2026 — Pilotage intégral",sections:null,charts:["rehab","method","nursery","species","bushfire","distribution","budget","pta"],all:true,nav:true},
 reports:{name:"Rapport annuel documentaire 2026",sections:null,charts:["rehab","nursery","bushfire","budget","pta"],all:true,nav:true},
 home:{name:"Performance environnementale 2026",sections:[],charts:["rehab","nursery","budget"],home:true},
 operations:{name:"Bilan 2026 — Réhabilitation, opérations et biodiversité",sections:[0,1,2,3,7,8,9,10,11,13],cards:[0,1,2,3,6],charts:["rehab","method","bushfire"],all:true},
 nursery:{name:"Bilan 2026 — Pépinières, plantation et distribution",sections:[2,3,4,5,6],cards:[3,4,5],charts:["nursery","species","distribution"],all:true},
 documents:{name:"Bilan 2026 — Documents de référence",sections:[13],cards:[],charts:[],all:true,documents:true},
 intelligence:{name:"Bilan 2026 — Performance et contrôles à finaliser",sections:[0,9,12,13],charts:["rehab","nursery","bushfire","budget","pta"],all:true},
 compliance:{name:"Bilan 2026 — Contrôles et conformité",sections:[9,11,13],cards:[],charts:[],all:true},
 gis:{name:"Bilan 2026 — Surfaces documentées et SIG",sections:[1,3,13],cards:[0,1,2],charts:["rehab","method"],all:true,note:"Les surfaces proviennent des rapports SIG ; aucun polygone ni point GPS n’est inventé. La carte ci-dessous reste réservée aux objets géographiques saisis."},
 hub:{name:"Bilan 2026 — Restauration et génie écologique",sections:[1,3,9,11,13],cards:[0,1,2,3],charts:["rehab","method"],all:true,note:"Les données d’eau et de fermeture absentes des documents consolidés ne sont pas présentées comme des mesures réalisées."},
 data:{name:"Bilan 2026 — Sauvegarde documentaire",sections:[],cards:[],charts:[],documents:true,home:true,note:"Exportez le fichier JSON du bilan consolidé pour votre sauvegarde. Les registres opérationnels sont indépendants."},
 fauna:{name:"Bilan 2026 — Biodiversité et suivi faunique",sections:[9,11,13],cards:[],charts:[],all:true,note:"Les incidents fauniques et le suivi avifaune 2026 ne sont pas consolidés dans les sources disponibles ; aucune observation individuelle n’a été créée."}
};
const groups=["PTA & objectifs","Réhabilitation","Réhabilitation","Réhabilitation","Pépinières","Pépinières","Distribution","Feux","Feux","Biodiversité","Biodiversité","Biodiversité","Budget","Contrôles","Registres de terrain","Registres de terrain"];
const normalize=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const number=v=>{if(typeof v==="number")return Number.isFinite(v)?v:null;if(typeof v!=="string")return null;const m=v.trim().match(/^-?\d[\d\s\u202f\u00a0]*(?:[,.]\d+)?/);if(!m)return null;const n=Number(m[0].replace(/[\s\u202f\u00a0]/g,"").replace(",","."));return Number.isFinite(n)?n:null};
const matching=(rows,pattern,col)=>{const r=rows.find(a=>pattern.test(normalize(a[0])));return r?number(r[col]):null};
function chartData(p){const sec=i=>p.sections[i]?.rows||[];const cards=p.cards,rehab=sec(1),nursery=sec(4),species=sec(5),distribution=sec(6),fire=sec(7),bud=sec(12),pta=sec(0);
 const extract=(rows,filter,col)=>rows.filter(filter).map(r=>[String(r[0]),number(r[col])]).filter(r=>r[1]!==null);
 const usable=(label,value)=>value!==null&&Number.isFinite(value)?[label,value]:null;
 const target1=number(pta[0]?.[1]),target2=number(pta[1]?.[1]),target3=number(pta[2]?.[1]);
 const result1=number(pta[0]?.[2]),result2=number(pta[1]?.[2]),result3=number(pta[2]?.[2]);
 const ratios=[[pta[0]?.[0],target1,result1],[pta[1]?.[0],target2,result2],[pta[2]?.[0],target3,result3]].filter(r=>r[0]&&r[1]>0&&r[2]!==null).map(r=>[String(r[0]),Math.round(r[2]/r[1]*10000)/100]);
 const budget=matching(bud,/enveloppe initiale/,2),spent=matching(bud,/total depense actualise/,2),balance=matching(bud,/^solde provisoire/,2),programmed=matching(fire,/sites programmes/,1),treated=matching(fire,/traites/,1);
 return {
 rehab:{title:"Surfaces restaurées par unité SIG",unit:"ha",rows:extract(rehab,r=>!/total/i.test(String(r[0])),4),note:p.sections[1]?.note},
 method:{title:"Modalités de restauration",unit:"ha",rows:[usable(cards[1]?.label||"Revégétalisation active",number(cards[1]?.value)),usable(cards[2]?.label||"RNA",number(cards[2]?.value))].filter(Boolean),note:"La surface reprofilée est un indicateur technique distinct ; elle ne s’ajoute pas à la surface restaurée."},
 nursery:{title:"Production par pépinière",unit:"gaines",rows:extract(nursery,r=>!/total|objectif|diversite/i.test(normalize(r[0])),1),note:"Gaines produites selon le bilan consolidé, non assimilées au stock viable."},
 species:{title:"Principales espèces produites",unit:"gaines",rows:extract(species,r=>!/total/i.test(normalize(r[0])),3).sort((a,b)=>b[1]-a[1]).slice(0,8),note:"Les 31 espèces ou libellés sont détaillés dans le tableau de production."},
 bushfire:{title:"Bushfire — programme et réalisation",unit:"sites",rows:[usable("Programmés",programmed),usable("Traités (déclarés)",treated)].filter(Boolean),note:p.sections[7]?.note},
 distribution:{title:"Distribution officielle par village",unit:"plants",rows:extract(distribution,r=>normalize(r[2]).includes("journee officielle")&&!/total/i.test(normalize(r[0])),1),note:"Le complément annuel non ventilé figure dans le tableau de distribution."},
 budget:{title:"Exécution financière — USD",unit:"USD",rows:[usable("Budget initial",budget),usable("Dépensé actualisé",spent),usable("Solde provisoire",balance)].filter(Boolean),note:"Montants consolidés provisoires, à valider avec Finance ; les sous-totaux ne sont pas additionnés une seconde fois."},
 pta:{title:"Taux de réalisation des objectifs",unit:"%",rows:ratios,note:"Objectifs et réalisation du bilan consolidé ; un taux supérieur à 100 % est conservé sans plafonnement."}
 };
}
function renderViz(data){if(!data||!data.rows.length)return null;const el=$("section","annual-viz"),h=$("h3","",data.title);el.append(h);const max=Math.max(...data.rows.map(r=>r[1]),data.unit==="%"?100:0,1);data.rows.forEach((row,i)=>{const box=$("div","annual-bar-row"),label=$("span","annual-bar-label",row[0]),track=$("div","annual-bar-track"),seg=$("span","annual-bar-segment"),value=$("strong","annual-bar-value",fmt(row[1])+" "+data.unit);track.setAttribute("aria-hidden","true");seg.style.width=Math.max(0,Math.min(100,row[1]/max*100))+"%";if(i%3===1)seg.style.background="#c09a46";if(i%3===2)seg.style.background="#4b7990";track.append(seg);box.append(label,track,value);el.append(box)});if(data.note)el.append($("p","annual-chart-note",data.note));return el}
function sectionId(i){return "annual-section-"+String(i+1).padStart(2,"0")}
function makeLink(text,href){const a=$("a","annual-module-link",text);a.href=href;return a}
function installPtaCalibration(){
 "use strict";
 const section=document.getElementById("pta"),body=document.getElementById("rows"),compare=document.getElementById("ptaBudgetCompare");
 if(!section||!body||!compare||typeof rows==="undefined"||section.dataset.calibration==="1")return;
 section.dataset.calibration="1";
 const key=PTA_KEY+"_calibration_v1",lim=Number.MAX_SAFE_INTEGER,finite=(n)=>typeof n==="number"&&Number.isFinite(n)&&Math.abs(n)<=lim;
 const money=n=>finite(n)?Math.round(n):null;
 const num=(n,d=2)=>finite(n)?n.toLocaleString("fr-FR",{maximumFractionDigits:d}):"—";
 const pct=n=>finite(n)?num(n,1)+" %":"—";
 const fcfa=n=>finite(n)?num(n,0)+" FCFA":"—";
 const ratio=(a,b)=>b>0&&finite(a)&&finite(b)?a/b*100:null;
 const parseFr=t=>{const m=String(t??"").match(/[-+]?\s*\d[\d\s\u00a0\u202f]*(?:,\d+)?/);return m?Number(m[0].replace(/[\s\u00a0\u202f]/g,"").replace(",",".")):null};
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const originalBase=parseFr(compare.querySelector(".ptaCompare .metric")?.textContent);
 const originalGrowth=parseFr(compare.querySelector("h2")?.textContent?.split("%")[0].split(":").pop());
 const fxMatch=compare.textContent.match(/1 USD\s*=\s*([\d\s\u00a0\u202f,]+)\s*FCFA/i);
 const defaults={base:originalBase,growth:originalGrowth,fx:fxMatch?parseFr(fxMatch[1]):null};
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{}
 const validBase=(id,n)=>finite(n)&&(id==="growth"?n>=-100:n>=0)&&(id!=="fx"||n>0);
 const params={};for(const id of ["base","growth","fx"])params[id]=saved.params?.[id]===null?null:validBase(id,saved.params?.[id])?saved.params[id]:validBase(id,defaults[id])?defaults[id]:null;
 const states=rows.map((r,i)=>{
  const qty=Number(r[2]),budget=Number(r[4]),prior=saved.lines?.[i],same=prior?.name===r[0];
  const mode=same&&["auto","fixed"].includes(prior.mode)?prior.mode:(qty>0&&String(r[1]).trim()?"auto":"fixed");
  let unit=qty>0?budget/qty:null;
  if(same&&finite(prior.unit)&&prior.unit>=0&&(mode==="fixed"||money(qty*prior.unit)===budget))unit=prior.unit;
  return {name:r[0],mode,unit};
 });
 const ref=()=>Object.values(params).every(n=>n!==null&&finite(n))?money(params.base*params.fx*(1+params.growth/100)):null;
 const cells=[],pinputs={},tiles={};
 const style=make("style");style.textContent="#pta .cal-params{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:12px 0}#pta .cal-params label{display:grid;gap:5px;font-weight:650;color:#29483d}#pta .cal-params input{width:100%}#pta .cal-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px;margin:14px 0}#pta .cal-tile{border:1px solid #d7e5d9;background:#f7faf7;padding:12px;border-radius:10px}#pta .cal-tile strong{display:block;font-size:clamp(18px,2.1vw,26px);color:#145b47;margin-top:7px;overflow-wrap:anywhere}#pta .cal-tile.warn strong,#pta .cal-negative{color:#9b3b28}#pta .cal-table{min-width:1520px}#pta .cal-table td,#pta .cal-table th{vertical-align:middle;padding:9px}#pta .cal-table td:first-child{font-weight:650;min-width:135px}#pta .cal-table input{width:116px;background:#fff}#pta .cal-table select{font:inherit;padding:8px;background:#fff;border:1px solid #bacbc0;border-radius:6px;width:115px}#pta .cal-table input:disabled{background:#f2f4ef;color:#436459}#pta .cal-out{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;background:#f0f6f0}#pta .cal-table tfoot .cal-out{background:#103b34;color:white}#pta .cal-note{font-size:13px;color:#50695b;line-height:1.5}#pta .cal-actions{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}#pta .cal-actions button{min-height:44px}#pta [aria-invalid=true]{border:2px solid #a9382c!important}#pta .cal-scroll{max-width:100%;overflow:auto;border:1px solid #d9e5dc;border-radius:12px}#pta .cal-scroll:focus{outline:2px solid #b79a5b}#pta .cal-table th:first-child,#pta .cal-table td:first-child{position:sticky;left:0;z-index:1}#pta .cal-table td:first-child{background:#fff}#pta .cal-table th:first-child{background:#103b34}#pta details.cal-history{border-top:1px solid #d7e5d9;margin-top:12px;padding-top:10px}#pta details.cal-history summary{cursor:pointer;font-weight:650}@media(max-width:720px){#pta .cal-params,#pta .cal-kpis{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}#pta .cal-table th:first-child,#pta .cal-table td:first-child{position:static}}";
 document.head.append(style);
 const historical=make("details",undefined,"cal-history");historical.append(make("summary","Hypothèse initiale du PTA — historique"));
 while(compare.firstChild)historical.append(compare.firstChild);
 compare.append(make("h2","Enveloppe et recalibrage 2027"));
 compare.append(make("p","Les paramètres modifient l’enveloppe de référence. Les budgets par programme restent ajustables séparément.","cal-note"));
 const paramBox=make("div",undefined,"cal-params");
 const saveStatus=document.getElementById("status");
 const showStatus=(t)=>{saveStatus.textContent=t};
 function persist(){
  try{localStorage.setItem(PTA_KEY,JSON.stringify(rows));localStorage.setItem(key,JSON.stringify({version:1,params,lines:states}));showStatus("Modifications enregistrées sur cet appareil.")}
  catch{showStatus("Stockage local indisponible : exportez les données avant de fermer le PTA.")}
 }
 function inputNumber(label,value,step="any",min=0){
  const input=make("input");input.type="number";input.min=String(min);input.step=step;input.setAttribute("aria-label",label);input.value=value===null?"":String(value);return input;
 }
 for(const [id,label,min] of [["base","Budget de référence 2026 (USD)",0],["growth","Variation 2027 (%)",-100],["fx","Taux de conversion (FCFA / USD)",0.000001]]){
  const l=make("label",label),inp=inputNumber(label,params[id],"any",min);
  inp.id="cal-"+id;pinputs[id]=inp;l.append(inp);paramBox.append(l);
  inp.addEventListener("input",()=>{
   const v=inp.valueAsNumber;if(inp.value===""&&!inp.validity.badInput){params[id]=null;inp.removeAttribute("aria-invalid");refresh();persist();return}
   if(!validBase(id,v)||!inp.checkValidity()){inp.setAttribute("aria-invalid","true");showStatus("Valeur invalide : vérifiez "+label+".");return}
   inp.removeAttribute("aria-invalid");params[id]=v;refresh();persist();
  });
  inp.addEventListener("change",()=>{inp.value=params[id]===null?"":String(params[id]);inp.removeAttribute("aria-invalid")});
 }
 compare.append(paramBox);
 const kpis=make("div",undefined,"cal-kpis");kpis.setAttribute("aria-label","Indicateurs financiers calculés");
 for(const [id,label] of [["base","Référence 2026 (FCFA)"],["increase","Variation (FCFA)"],["envelope","Enveloppe cible 2027"],["usd","Équivalent prévisionnel (USD)"],["planned","Budget planifié"],["variance","Écart à l’enveloppe"],["spent","Dépenses réelles saisies"],["balance","Solde disponible"],["execution","Exécution financière"],["estimate","Coût estimé des réalisations"]]){
  const t=make("div",undefined,"cal-tile"),v=make("strong","—");v.id="cal-kpi-"+id;t.append(make("small",label),v);tiles[id]=v;kpis.append(t);
 }
 compare.append(kpis);
 const actions=make("div",undefined,"cal-actions"),rebalance=make("button","Recalibrer les postes calculés");rebalance.type="button";rebalance.id="cal-rebalance";actions.append(rebalance);compare.append(actions,make("p","Le recalibrage répartit l’enveloppe disponible entre les lignes en mode Quantité × PU, au prorata de leurs budgets actuels. Les postes forfaitaires restent inchangés.","cal-note"),historical);
 const help=compare.nextElementSibling;if(help?.tagName==="P")help.textContent="Saisissez les cibles, les coûts unitaires (PU) et les réalisations. Les cellules vert pâle sont calculées. Le coût estimé des réalisations n’est pas une dépense réelle ; les dépenses engagées restent saisies manuellement.";
 const table=body.closest("table");table.classList.add("cal-table");const scroll=table.parentElement;scroll.classList.add("cal-scroll");scroll.tabIndex=0;scroll.setAttribute("aria-label","Tableau détaillé du PTA 2027, défilement horizontal");
 const heads=["Programme","Unité","Cible","Réalisé","Mode budget","PU (FCFA)","Budget (FCFA)","Dépensé réel (FCFA)","Coût réalisé estimé (FCFA)","Reste à faire","Réalisation (%)","Solde (FCFA)","Exécution (%)"];
 const head=make("tr");for(const h of heads)head.append(make("th",h));table.tHead.replaceChildren(head);body.replaceChildren();
 function stats(i){
  const r=rows[i],s=states[i],target=Number(r[2]),actual=Number(r[3]),budget=Number(r[4]),spent=Number(r[5]);
  return {target,actual,budget,spent,estimate:s.unit!==null&&s.mode==="auto"?money(actual*s.unit):null,remain:target>0?Math.max(0,target-actual):null,progress:ratio(actual,target),balance:budget-spent,execution:ratio(spent,budget)};
 }
 function updateMode(i){const s=states[i],el=cells[i];el.pu.disabled=s.mode==="fixed";el.pu.value=s.unit===null?"":String(s.unit);el.mode.value=s.mode;}
 function render(){
  for(let i=0;i<rows.length;i++){
   const x=stats(i),el=cells[i];el.est.textContent=num(x.estimate,0);el.remain.textContent=num(x.remain,3);el.progress.textContent=pct(x.progress);el.balance.textContent=num(x.balance,0);el.balance.classList.toggle("cal-negative",x.balance<0);el.execution.textContent=pct(x.execution);
  }
 }
 function totals(){
  const x=rows.map((_,i)=>stats(i)),sum=k=>x.reduce((a,v)=>a+v[k],0);
  const planned=sum("budget"),spent=sum("spent"),envelope=ref(),base=finite(params.base)&&finite(params.fx)?money(params.base*params.fx):null;
  const known=x.filter(v=>v.estimate!==null),est=known.length?known.reduce((a,v)=>a+v.estimate,0):null;
  const values={base:fcfa(base),increase:base!==null&&envelope!==null?fcfa(envelope-base):"—",envelope:fcfa(envelope),usd:envelope!==null&&params.fx>0?num(envelope/params.fx,2)+" USD":"—",planned:fcfa(planned),variance:envelope===null?"—":fcfa(envelope-planned),spent:fcfa(spent),balance:fcfa(planned-spent),execution:pct(ratio(spent,planned)),estimate:fcfa(est)};
  for(const [k,v] of Object.entries(values))tiles[k].textContent=v;
  tiles.variance.parentElement.classList.toggle("warn",envelope!==null&&planned>envelope);tiles.balance.parentElement.classList.toggle("warn",spent>planned);
  document.getElementById("ptaTotalFCFA").textContent=num(planned,0);document.getElementById("ptaSpentFCFA").textContent=num(spent,0);
  document.getElementById("cal-foot-est").textContent=num(est,0);document.getElementById("cal-foot-balance").textContent=num(planned-spent,0);document.getElementById("cal-foot-exec").textContent=pct(ratio(spent,planned));
  const text="Budget total saisi : "+fcfa(planned)+" · "+(envelope===null?"Enveloppe de référence non renseignée.":planned===envelope?"Conforme à l’enveloppe de référence.":(planned>envelope?"Dépassement de ":"Disponible à répartir : ")+fcfa(Math.abs(envelope-planned)))+" · "+known.length+"/"+rows.length+" postes avec coût réalisé estimable.";
  const notice=document.getElementById("ptaBudgetTotal");notice.textContent=text;notice.style.borderLeft="5px solid "+(envelope!==null&&planned>envelope?"#a9382c":"#17654d");
 }
 function refresh(){render();totals();metrics()}
 function onEdit(inp,i,field,apply){
  const get=()=>field==="pu"?states[i].unit:rows[i][field];
  inp.addEventListener("input",()=>{
   const blank=inp.value===""&&!inp.validity.badInput;
   // Empty numeric cells are treated as zero; an empty PU is unspecified.
   const n=blank?(field==="pu"?null:0):inp.valueAsNumber;
   if((n!==null&&(!finite(n)||n<0))||(!blank&&!inp.checkValidity())||!apply(n)){
    inp.setAttribute("aria-invalid","true");showStatus("Valeur invalide ou hors limites. La dernière valeur valide est conservée.");return
   }
   inp.removeAttribute("aria-invalid");refresh();persist();
  });
  inp.addEventListener("change",()=>{let v=get();inp.value=v===null?"":String(v);inp.removeAttribute("aria-invalid")});
 }
 rows.forEach((r,i)=>{
  const s=states[i],tr=make("tr"),label=String(r[0]),el={};cells.push(el);
  tr.append(make("td",label),make("td",r[1]||"—"));
  function numeric(k,id,desc,step){const td=make("td"),input=inputNumber(label+" — "+desc,r[k],step);input.id="cal-"+id+"-"+i;td.append(input);tr.append(td);el[id]=input;return input}
  const target=numeric(2,"target","Cible","any"),actual=numeric(3,"actual","Réalisé","any");
  const md=make("td"),mode=make("select");mode.id="cal-mode-"+i;mode.setAttribute("aria-label",label+" — Mode budget");
  mode.add(new Option("Quantité × PU","auto"));mode.add(new Option("Forfait","fixed"));md.append(mode);tr.append(md);el.mode=mode;
  const pd=make("td"),pu=inputNumber(label+" — Prix unitaire",s.unit);pu.id="cal-pu-"+i;pd.append(pu);tr.append(pd);el.pu=pu;
  const budget=numeric(4,"budget","Budget prévisionnel (FCFA)","1"),spent=numeric(5,"spent","Dépenses réelles (FCFA)","1");
  for(const name of ["est","remain","progress","balance","execution"]){const td=make("td","—","cal-out");td.id="cal-"+name+"-"+i;tr.append(td);el[name]=td}
  body.append(tr);updateMode(i);
  onEdit(target,i,2,n=>{
   if(s.mode==="auto"&&s.unit!==null){const b=money(n*s.unit);if(b===null)return false;r[4]=b;budget.value=String(b)}
   r[2]=n;return true
  });
  onEdit(actual,i,3,n=>{if(s.mode==="auto"&&s.unit!==null&&money(n*s.unit)===null)return false;r[3]=n;return true});
  onEdit(pu,i,"pu",n=>{
   const b=n===null?null:money(Number(r[2])*n);if(n!==null&&(b===null||money(Number(r[3])*n)===null))return false;
   s.unit=n;if(n!==null){r[4]=b;budget.value=String(b)}return true
  });
  onEdit(budget,i,4,n=>{
   const b=money(n);if(b===null)return false;
   if(s.mode==="auto"&&Number(r[2])>0){s.unit=b/Number(r[2]);pu.value=String(s.unit)}
   else if(s.mode==="auto"&&Number(r[2])===0){s.mode="fixed";s.unit=null;updateMode(i)}
   r[4]=b;return true
  });
  onEdit(spent,i,5,n=>{const a=money(n);if(a===null)return false;r[5]=a;return true});
  mode.addEventListener("change",()=>{
   s.mode=mode.value;
   if(s.mode==="auto"){s.unit=Number(r[2])>0?Number(r[4])/Number(r[2]):null}
   updateMode(i);refresh();persist();
  });
 });
 const foot=make("tr"),lab=make("th","TOTAL FINANCIER");lab.colSpan=6;foot.append(lab);
 for(const id of ["ptaTotalFCFA","ptaSpentFCFA","cal-foot-est",null,null,"cal-foot-balance","cal-foot-exec"]){const th=make("th","—","cal-out");if(id)th.id=id;foot.append(th)}
 table.tFoot.replaceChildren(foot);
 rebalance.onclick=()=>{
  const envelope=ref();if(envelope===null){showStatus("Renseignez les paramètres de l’enveloppe de référence.");return}
  const indices=states.map((s,i)=>s.mode==="auto"&&Number(rows[i][2])>0&&Number(rows[i][4])>0?i:-1).filter(i=>i>=0);
  const fixed=rows.reduce((a,r,i)=>a+(indices.includes(i)?0:Number(r[4])),0),available=envelope-fixed,base=indices.reduce((a,i)=>a+Number(rows[i][4]),0);
  if(available<0||!base){showStatus("Recalibrage impossible : l’enveloppe est insuffisante ou aucun poste calculé positif.");return}
  // Allocation by largest remainder guarantees that the integer FCFA total matches the envelope exactly.
  const alloc=indices.map(i=>{const raw=available*Number(rows[i][4])/base;return {i,b:Math.floor(raw),frac:raw-Math.floor(raw)}});
  let rest=available-alloc.reduce((a,x)=>a+x.b,0);alloc.sort((a,b)=>b.frac-a.frac||a.i-b.i);for(let j=0;j<rest;j++)alloc[j%alloc.length].b++;
  if(alloc.some(({i,b})=>money(Number(rows[i][3])*b/Number(rows[i][2]))===null)){showStatus("Recalibrage hors limites : vérifiez les quantités.");return}
  alloc.forEach(({i,b})=>{rows[i][4]=b;states[i].unit=b/Number(rows[i][2]);cells[i].budget.value=String(b);updateMode(i)});
  refresh();persist();showStatus("Budgets recalibrés sur l’enveloppe de référence et enregistrés sur cet appareil.");
 };
 document.getElementById("save").onclick=persist;
 // Preserve the existing six-column JSON for compatibility; a separate export includes all calculations.
 const full=make("button","Exporter JSON complet");full.type="button";document.getElementById("export").after(full);
 full.onclick=()=>download("PTA2027_calibre.json",JSON.stringify({format:"EcoMineAI-PTA2027",version:1,params,referenceFCFA:ref(),lines:rows.map((r,i)=>({programme:r[0],unite:r[1],...states[i],...stats(i)}))},null,2),"application/json");
 document.getElementById("csv").onclick=()=>{
  const csvCell=v=>{let t=v===null||v===undefined?"":typeof v==="number"?String(v).replace(".",","):String(v);if(typeof v==="string"&&/^[=+@\-\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
  const data=[heads,...rows.map((r,i)=>{let v=stats(i),s=states[i];return [r[0],r[1],v.target,v.actual,s.mode==="auto"?"Quantité × PU":"Forfait",s.mode==="auto"?s.unit:null,v.budget,v.spent,v.estimate,v.remain,v.progress,v.balance,v.execution]})];
  download("PTA2027_calibre.csv","\uFEFF"+data.map(r=>r.map(csvCell).join(";")).join("\r\n"),"text/csv;charset=utf-8");
 };
 // Original page navigation can still call the totals routine, now using the calibrated reference.
 ptaTotals=totals;
 refresh();
}
function mount(root){root.classList.add("annual-2026");const view=views[root.dataset.annualView]||views.dashboard;let pack=null;const title=$("h2","",view.name),sub=$("p","annual-sub","Réhabilitation, pépinières, biodiversité, Bushfire, PTA et exécution financière — indépendant des registres terrain et de leurs filtres."),status=$("p","annual-status","Bilan 2026 publié et protégé — ouvrez-le avec votre clé.");status.setAttribute("role","status");const controls=$("div","annual-controls"),file=$("input","annual-file");file.type="file";file.accept=".json,application/json";file.id=root.id+"-file";const fileLabel=$("label","annual-file-label","Importer le bilan 2026");fileLabel.htmlFor=file.id;fileLabel.append(file);const paste=button("Coller le bilan","annual-secondary"),exportBtn=button("Exporter le bilan JSON","annual-secondary"),csvBtn=button("Exporter toutes les données CSV","annual-secondary"),printBtn=button("Imprimer le bilan / PDF","annual-secondary");const clearBtn=button("Retirer de cet appareil","annual-secondary");exportBtn.hidden=csvBtn.hidden=printBtn.hidden=clearBtn.hidden=true;controls.append(fileLabel,paste,exportBtn,csvBtn,printBtn,clearBtn);const pasteBox=$("div","annual-paste");pasteBox.hidden=true;const label=$("label","","Contenu JSON du bilan privé");const input=$("textarea");input.id=root.id+"-json";input.placeholder="Collez ici le contenu du fichier JSON";input.spellcheck=false;label.htmlFor=input.id;const load=button("Importer les données","");pasteBox.append(label,input,load);const content=$("div","annual-body");const privacy=$("p","annual-privacy","Le bilan en ligne est chiffré. La clé est utilisée uniquement dans votre navigateur ; si vous mémorisez le bilan, les résultats sont conservés localement en clair dans ce navigateur. Évitez cette option sur un appareil partagé. Les registres terrain ne sont pas modifiés.");const keyPanel=$("section","annual-key-panel");const keyHeading=$("h3","","Bilan documentaire publié — accès privé"),keyHelp=$("p","","Ouvrez la publication avec votre clé EcoMine AI 2026. Choisissez son fichier texte ou collez votre code privé.");
 const keyRow=$("div","annual-key-row"),keyField=$("label","annual-key-field","Clé privée 2026"),keyInput=$("input");keyInput.type="password";keyInput.autocomplete="off";keyInput.spellcheck=false;keyInput.placeholder="EM26-…";keyField.append(keyInput);
 const keyActions=$("div","annual-controls"),keyFile=$("input","annual-file");keyFile.type="file";keyFile.accept=".txt,text/plain";keyFile.id=root.id+"-keyfile";const keyFileLabel=$("label","annual-file-label","Choisir le fichier de clé");keyFileLabel.htmlFor=keyFile.id;keyFileLabel.append(keyFile);
 const unlockBtn=button("Ouvrir le bilan publié",""),rememberLabel=$("label","annual-key-remember"),remember=$("input");remember.type="checkbox";remember.checked=false;rememberLabel.append(remember,document.createTextNode(" Mémoriser le bilan sur cet appareil"));
 const keyStatus=$("p");keyStatus.setAttribute("role","status");keyActions.append(keyFileLabel,unlockBtn);keyRow.append(keyField,keyActions);keyPanel.append(keyHeading,keyHelp,keyRow,rememberLabel,keyStatus);const keyToggle=button("Afficher / gérer la clé privée","annual-secondary");keyToggle.hidden=true;controls.prepend(keyToggle);keyToggle.onclick=()=>{keyPanel.hidden=!keyPanel.hidden;keyToggle.textContent=keyPanel.hidden?"Afficher / gérer la clé privée":"Masquer la gestion de la clé"};root.append(title,sub,status,keyPanel,controls,pasteBox,content,privacy);
 const pane=document.getElementById('private360');let session=0;
async function land(k,current){
const box=document.getElementById("land26");if(!box)return;
try{
const response=await fetch('./land26.txt');if(!response.ok)throw Error();
const b=decode64(await response.text());
const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode('Land2026')},k,b.subarray(12));
const {rows,book}=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
if(!current())return;
box.innerHTML=`<details><summary>Land Disturbance 2026 · Registre et fichier Excel</summary>
<h3>Surfaces perturbées et pieds coupés</h3><button type="button">Télécharger le classeur Excel original</button>
<div class="fdFilters"><select aria-label="Année du registre"></select><select aria-label="Site"><option value="">Tous les sites</option></select><input aria-label="Rechercher dans Land Disturbance" type="search" placeholder="Localité, promoteur, responsable…"><button type="button" class="resetLand">Réinitialiser · 2026</button></div>
<div class="fdNumbers"></div>
<p>Sommes des cellules numériques, comme dans Excel. Les surfaces en texte et les cases vides restent visibles dans le registre. Les lignes sont comptées dès qu’une demande ou une intervention est renseignée, même sans numéro ou date.</p>
<h4>Superficies par année (ha) · Site et recherche appliqués</h4><div class="fdBars"></div>
<p>En 2026, le n° 8 indique 0,18 km² (18 ha) en texte. Vérifier le recoupement avec le n° 6, également à Kawsara, blocs C et D. Le n° 30 ne précise aucune surface. Le cumul ne déduit pas les recoupements géographiques. Les cellules en jaune indiquent une surface non numérique ou une validation antérieure à la demande.</p>
<details><summary>Contrôles historiques</summary><p>Les feuilles 2020, 2021 et 2022 contiennent respectivement 30, 61 et 43 lignes renseignées contre 31, 62 et 42 demandes dans le tableau de bord Excel. Plusieurs surfaces de 2022 et une de 2023 sont en texte. Les données originales sont conservées. Un tiret indique une valeur indisponible, distincte d’un zéro.</p></details>
<div class="fdScroll"><table><thead><tr></tr></thead><tbody></tbody></table></div></details>`;
const [year,site]=box.querySelectorAll('select'),q=box.querySelector('input'),bars=box.querySelector('.fdBars'),nums=box.querySelector('.fdNumbers'),body=box.querySelector('tbody');
const years=[...new Set(rows.map(r=>r[0]))],fmt=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:6}),norm=x=>String(x??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
year.add(new Option('Toutes les années',''));for(const y of years)year.add(new Option(y,y));year.value='2026';
for(const s of [...new Set(rows.map(r=>norm(r[6])))].filter(Boolean).sort())site.add(new Option(String(rows.find(r=>norm(r[6])===s)[6]).trim(),s));
function add(el,t,v){const e=document.createElement(t);e.textContent=v;el.append(e);return e}
for(const col of ['Année','Ligne','N°','Demande','Validation','Localité','Site','Surface (ha ou texte source)','Pieds coupés','Topsoil (m³)','Description','Aspects significatifs','Atténuation','Responsable','Promoteur','Suivi','Réhabilitation'])add(box.querySelector('tr'),'th',col);
function stamp(s){const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);if(!m)return NaN;return Date.UTC(+m[3],+m[2]-1,+m[1])}
const early=r=>stamp(r[4])<stamp(r[3]);
function sum(a,j){const v=a.map(r=>r[j]).filter(Number.isFinite);return v.length?v.reduce((n,x)=>n+x,0):null}
function draw(){
const a=rows.filter(r=>(!site.value||norm(r[6])===site.value)&&norm(r.join(' ')).includes(norm(q.value))),f=a.filter(r=>!year.value||year.value===r[0]);
for(const el of [bars,nums,body])el.replaceChildren();
for(const [label,n] of [['Lignes',f.length],['Superficie (ha)',sum(f,7)],['Pieds coupés renseignés',sum(f,8)],['Lignes sans décompte numérique',f.filter(r=>!Number.isFinite(r[8])).length],['Validations antérieures à la demande',f.filter(early).length],['Surfaces non chiffrées ou en texte',f.filter(r=>!Number.isFinite(r[7])).length]]){const d=add(nums,'div','');add(d,'strong',n==null?'—':fmt(n));add(d,'span',label)}
const vals=years.map(y=>sum(a.filter(r=>r[0]===y),7));years.forEach((y,i)=>{const v=vals[i],t=add(bars,'button',v==null?'—':v.toLocaleString('fr-FR',{maximumFractionDigits:2}));t.style.minWidth='90px';t.type='button';t.setAttribute('aria-pressed',year.value===y);add(t,'i','').style.height=(v*76/Math.max(1,...vals))+'px';add(t,'span',y);t.onclick=()=>{year.value=year.value===y?'':y;draw()}});
for(const r of f){const tr=add(body,'tr','');r.forEach((v,i)=>{const td=add(tr,'td',v==null?'—':typeof v==='number'?fmt(v):v);if((i===7&&!Number.isFinite(v))||(i===4&&early(r)))td.style.background='#ffefbf';if(i>=10)td.style.cssText='white-space:normal;min-width:240px'})}
if(!f.length)add(add(body,'tr',''),'td','Aucune ligne pour cette sélection').colSpan=17
}
box.querySelector('.resetLand').onclick=()=>{year.value='2026';site.value=q.value='';draw()};year.onchange=site.onchange=q.oninput=draw;draw();
box.querySelector('button').onclick=()=>{if(!current())return;const url=URL.createObjectURL(new Blob([decode64(book)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download='Registre Land dusturbance 2026 dashboard.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)};
box.querySelector('details').open=location.hash==='#land26';
}catch{if(current())box.textContent='Chargement du registre impossible. Actualisez la page et réessayez.'}
}
async function fauna(k,current){
const old=document.getElementById('fd26');if(!old)return;const box=document.createElement('details');box.id='fd26';box.innerHTML='<summary>Chargement du registre…</summary>';old.replaceWith(box);
if(!box)return;
const get=async p=>{const r=await fetch('./'+p);if(!r.ok)throw Error();return r};
const decrypt=(b,tag)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode('Fauna2026-'+tag)},k,b.subarray(12));
try{
const rows=JSON.parse(new TextDecoder().decode(await decrypt(decode64(await (await get('fd26.txt')).text()),'data')));
if(!current())return;
box.innerHTML=`<summary>Fauna Dead 2026 · Registre et fichier Excel</summary><div class="fdBody">
<h3>Mortalité faunique</h3><a href="./terrain.html?type=mortality#form" style="display:inline-block;background:#145b47;color:white;padding:12px 16px;border-radius:10px;text-decoration:none;margin:8px 6px 8px 0;font-weight:650">＋ Enregistrer un décès</a><p>Source • Fauna Death 2026, lignes 4 à 58. Les synthèses mensuelles et par corridor du classeur sont partielles. Chaque ligne du registre est comptée une fois.</p>
<button type="button">Télécharger le classeur Excel original (28,3 Mo)</button><div role="status"></div>
<div class="fdFilters"><select aria-label="Année"><option value="2026">2026</option><option value="">Toutes les années</option><option value="2022">2022 · à vérifier</option></select><select aria-label="Lieu"><option value="">Tous les lieux</option></select><select aria-label="Cause"><option value="">Toutes les causes</option></select><input type="search" placeholder="Espèce, lieu, responsable…" aria-label="Rechercher dans le registre"><button type="button" class="resetFauna">Réinitialiser · 2026</button></div>
<div class="fdNumbers"></div><h4>Signalements par mois</h4><div class="fdBars"></div>
<p>Le tiret indique l’absence de ligne pour la sélection. Cliquez sur un mois pour le filtrer ou recliquez pour l’effacer.</p>
<details><summary>Qualité des données · 55 lignes sources</summary><p>Le n° 22 est daté du 29/03/2022 et exclu de la sélection 2026. Le n° 50 figure sur deux lignes distinctes, les 4 et 9 septembre. La date « 21-sertembre-26 » est interprétée comme le 21 septembre pour le graphique. Les variantes de libellés des causes sont regroupées. Les lieux conservent leur orthographe source. Le statut de protection est celui déclaré.</p></details>
<div class="fdScroll"><table><thead><tr></tr></thead><tbody></tbody></table></div></div>`;
const [yr,loc,cause]=box.querySelectorAll('select'),q=box.querySelector('input'),dl=box.querySelector('button'),progress=box.querySelector('[role=status]');
for(const [el,i] of [[loc,5],[cause,6]])for(const x of [...new Set(rows.map(r=>r[i]))].sort((a,b)=>a.localeCompare(b,'fr')))el.add(new Option(x,x));
const add=(el,t,v)=>{const n=document.createElement(t);n.textContent=v;el.append(n);return n};
for(const h of ['Ligne','N°','Date source','Faune','Lieu','Cause','Libellé initial','Protégée','Action','Correction','Responsable','Observation'])add(box.querySelector('tr'),'th',h);
let month=0;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function draw(){
const a=rows.filter(r=>r[2].startsWith(yr.value)&&(!loc.value||r[5]===loc.value)&&(!cause.value||r[6]===cause.value)&&norm(r.join(' ')).includes(norm(q.value.trim())));
const mm=r=>+r[2].slice(5,7),b=a.filter(r=>!month||mm(r)===month);
const bars=box.querySelector('.fdBars'),num=box.querySelector('.fdNumbers'),body=box.querySelector('tbody');[bars,num,body].forEach(n=>n.replaceChildren());
for(const [label,n] of [['Signalements',b.length],['Collisions',b.filter(r=>r[6]==='Collision routière').length],['Morts naturelles',b.filter(r=>r[6]==='Mort naturelle').length],['Capture au filet',b.filter(r=>r[6]==='Capture au filet').length]]){const tile=add(num,'div','');add(tile,'strong',n);add(tile,'span',label)}
const counts=Array.from({length:12},(_,i)=>a.filter(r=>mm(r)===i+1).length);
counts.forEach((n,i)=>{const t=add(bars,'button',n||'–');t.type='button';t.setAttribute('aria-pressed',month===i+1);add(t,'i','').style.height=(n*76/Math.max(1,...counts))+'px';add(t,'span','Jan Fév Mar Avr Mai Juin Juil Août Sep Oct Nov Déc'.split(' ')[i]);t.onclick=()=>{month=month===i+1?0:i+1;draw()}});
for(const r of b){const tr=add(body,'tr','');for(const v of [r[0],r[1],...r.slice(3)])add(tr,'td',v||'—')}
if(!b.length)add(add(body,'tr',''),'td','Aucune ligne pour cette sélection.').colSpan=12
}
box.querySelector('.resetFauna').onclick=()=>{yr.value='2026';loc.value=cause.value=q.value='';month=0;draw()};for(const el of [yr,loc,cause,q])el.oninput=()=>{month=0;draw()};draw();
dl.onclick=async()=>{dl.disabled=true;try{
const parts=[];let done=0;
for(let i=0;i<45;i+=5){if(!current())return;await Promise.all(Array.from({length:5},async(_,j)=>{const res=await get('fauna26/part-'+(i+j)+'.bin');parts[i+j]=await res.arrayBuffer();progress.textContent='Chargement du classeur • '+(++done)+' / 45'}))}
const raw=await decrypt(new Uint8Array(await new Blob(parts).arrayBuffer()),'xlsx');if(!current())return;
const url=URL.createObjectURL(new Blob([raw],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download='2026 Fauna death register ameliore FINAL.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);progress.textContent='Classeur vérifié. Téléchargement lancé.';
}catch{progress.textContent='Téléchargement interrompu. Vérifiez votre connexion puis réessayez.'}finally{dl.disabled=false}};
box.open=location.hash==='#fd26';
}catch{if(current())box.textContent='Registre indisponible. Vérifiez votre connexion puis rechargez la page.'}
}
if(pane){
 const op=document.getElementById('exOpen'),msg=document.getElementById('exMsg'),close=document.getElementById('exClose'),full=document.getElementById('exFull');
 unlockBtn.textContent="Déverrouiller les espaces privés";
 op.onclick=()=>{keyPanel.hidden=false;keyInput.focus();keyPanel.scrollIntoView({block:"center"})};
 full.onclick=()=>document.fullscreenElement?document.exitFullscreen():pane.requestFullscreen();
 close.onclick=()=>{session++;if(document.fullscreenElement)document.exitFullscreen();library.onclick=null;pane.querySelector('iframe')?.remove();for(const name of ['land26','fd26'])document.getElementById(name)?.replaceChildren();content.replaceChildren();location.reload()};
window.addEventListener('pageshow',e=>{if(e.persisted&&session)location.reload()});
 pane.launch=async code=>{
 const id=++session, target=location.hash, quick=['#land26','#fd26'].includes(target), library=document.getElementById('exLibrary')||$('button','','Charger Executive 360°');if(!library.parentNode)pane.append(library);
library.hidden=true;pane.querySelector("iframe")?.remove();full.hidden=true;
msg.textContent="Chargement sécurisé de la bibliothèque…";pane.scrollIntoView();op.hidden=true;close.hidden=false;
 try{
 const bytes=decode64(code.trim().slice(5).replace(/-/g,"+").replace(/_/g,"/")+"=");
 const k=await crypto.subtle.importKey("raw",bytes,"AES-GCM",false,["decrypt"]);bytes.fill(0);if(id!==session)return;
const ready=Promise.all([land(k,()=>id===session),fauna(k,()=>id===session)]);
const showLibrary=async()=>{
if(id!==session)return;
library.disabled=true;msg.textContent='Ouverture de la bibliothèque…';
try{
 const parts=await Promise.all(Array.from({length:18},async(_,i)=>{const r=await fetch("./ex-"+String(i).padStart(2,"0"));if(!r.ok)throw Error();return r.text()}));
 const buf=decode64(parts.join(""));
 const raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:buf.slice(0,12),additionalData:new TextEncoder().encode("EcoMineAI-Executive-v1")},k,buf.subarray(12));
 const html=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
 if(id!==session)return;
 const frame=document.createElement("iframe");frame.title="Executive 360°";frame.srcdoc=html.replace("</style>","body{background:#f3f5ef;font-family:system-ui,sans-serif}aside{background:linear-gradient(155deg,#082c26,#174f40)}aside h2{color:#dcef9f;letter-spacing:-1px}aside button{border-radius:12px}main h1{letter-spacing:-.045em}main .card,main article{border-radius:19px;box-shadow:0 8px 28px #122e240a}main button{border-radius:11px}@media(max-width:760px){aside{position:static!important;width:100%!important}main{margin:0!important;padding:12px!important}section{overflow:auto}img{max-width:100%}}</style>");const ptaDirect=new URLSearchParams(location.search).get("module")==="pta2027";if(ptaDirect)frame.addEventListener("load",()=>{if(id===session){frame.contentDocument?.querySelector('[data-page="pta"]')?.click();pane.scrollIntoView({block:"start"})}},{once:true});frame.srcdoc=frame.srcdoc.replace(/<\/html>\s*$/i,()=>"<script>("+installPtaCalibration.toString()+")();<"+"/script></html>");pane.querySelector("iframe")?.remove();pane.append(frame);full.hidden=!document.fullscreenEnabled;msg.textContent="Espace ouvert • Le verrouillage conserve le bilan mémorisé et les modifications du PTA enregistrées sur cet appareil.";library.hidden=true;
}catch{if(id===session){msg.textContent="Bibliothèque indisponible. Les registres restent accessibles.";library.hidden=false}}
finally{library.disabled=false}
};
library.onclick=showLibrary;
if(quick){library.hidden=false;msg.textContent="La bibliothèque se charge sur demande. Tout bilan mémorisé reste sur cet appareil."}
else showLibrary();
await ready;
if(id!==session)return;
const jump=()=>{const el=document.getElementById(location.hash.slice(1));if(el&&['land26','fd26'].includes(el.id)){const d=el.tagName==='DETAILS'?el:el.querySelector('details');if(d)d.open=true;el.scrollIntoView({block:'start'})}};
window.addEventListener('hashchange',()=>{if(id===session)jump()});
if(quick&&location.hash===target)jump();
 }catch{msg.textContent="Bilan ouvert. Pour charger Executive 360°, vérifiez la connexion et réessayez avec un navigateur récent.";op.hidden=false}
 };
}
async function openPublished(code){if(unlockBtn.disabled)return;unlockBtn.disabled=true;keyInput.disabled=true;keyFile.disabled=true;keyStatus.classList.remove("annual-error");keyStatus.textContent="Ouverture du bilan chiffré…";
 try{const r=await fetch(PUBLISHED,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok)throw new Error("Publication indisponible. Vérifiez la connexion Internet.");const doc=await r.json();const p=await decryptPublished(code,doc);if(pane)pane.launch(code);
 if(remember.checked){importText(JSON.stringify(p));}else{display(p);status.textContent+=" Non mémorisé pour cette session."}
 keyStatus.textContent="Publication vérifiée et déverrouillée. Les résultats sont affichés ci-dessous.";status.textContent+=" Publication en ligne vérifiée et déverrouillée.";keyInput.value="";
 }catch(e){keyStatus.classList.add("annual-error");keyStatus.textContent=e.message||"Impossible d’ouvrir le bilan."}
 finally{unlockBtn.disabled=false;keyInput.disabled=false;keyFile.disabled=false;keyInput.value=""}}
 unlockBtn.onclick=()=>openPublished(keyInput.value);keyInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();openPublished(keyInput.value)}});
 keyFile.addEventListener("change",async()=>{const f=keyFile.files[0];if(!f)return;try{if(f.size>1000)throw new Error("Sélectionnez uniquement le petit fichier texte de votre clé.");await openPublished(await f.text())}catch(e){keyStatus.classList.add("annual-error");keyStatus.textContent=e.message}finally{keyFile.value=""}});
 function resetDisplay(){session++;if((pane&&session>1)||pane?.querySelector("iframe")||document.querySelector("details#fd26,#land26 details"))location.reload();pack=null;content.replaceChildren($("p","annual-placeholder","Ouvrez le bilan publié avec votre clé privée ou importez votre fichier JSON."));clearBtn.hidden=exportBtn.hidden=csvBtn.hidden=printBtn.hidden=keyToggle.hidden=true;keyPanel.hidden=false;status.textContent="Aucun bilan chargé sur cet appareil.";status.classList.remove("annual-error");keyStatus.textContent=""}
 clearBtn.onclick=()=>{try{localStorage.removeItem(KEY);resetDisplay()}catch{keyStatus.textContent="Le stockage local n’a pas pu être effacé. Utilisez les paramètres du navigateur."}};
function display(p){
if(p.asOf==="2026-12-21"&&p.sections[14]?.title==="Bilan trimestriel des registres"){
const row=p.sections[9]?.rows.find(r=>r[0]==="Incidents fauniques, land clearance"&&r[1]==="Non consolidés");
if(row){row[1]="Registres partiels";row[2]="Voir les deux tableaux en fin de bilan"}
}
pack=p;content.replaceChildren();
 const total=p.sections.reduce((a,x)=>a+x.rows.length,0),chosen=(view.sections===null?p.sections.map((_,i)=>i):view.sections).filter(i=>p.sections[i]);const currentCards=view.cards===undefined?p.cards:view.cards.map(i=>p.cards[i]).filter(Boolean);
 const hero=$("div","annual-hero"),heroText=$("div"),over=$("div","annual-hero-label","EXERCICE 2026 · CONSOLIDATION DOCUMENTAIRE"),head=$("h3","",p.title),meta=$("p","",p.status+" · Actualisation : "+p.asOf),stats=$("b","",p.cards.length+" indicateurs · "+p.sections.length+" rubriques · "+total+" lignes");
 heroText.append(over,head,meta);hero.append(heroText,stats);content.append(hero);
 if(view.note)content.append($("p","annual-empty-note",view.note));
 if(currentCards.length){const cards=$("div","annual-cards");for(const c of currentCards){const card=$("div","annual-card"),lab=$("small","",c.label),value=$("strong","annual-value",fmt(c.value)+(c.unit?" "+c.unit:"")),note=$("p","annual-note",c.note);card.append(lab,value,note);cards.append(card)}content.append(cards)}
 const nav=$("nav","annual-quick");nav.setAttribute("aria-label","Accès aux modules du bilan 2026");
 [["Tableau de bord","./dashboard.html#annual-2026"],["Réhabilitation & biodiversité","./operations.html#annual-2026"],["Pépinières","./nursery.html#annual-2026"],["Cartographie SIG","./gis.html#annual-2026"],["Rapports & budget","./reports.html#annual-2026"],["Documents et contrôles","./documents.html#annual-2026"],["Intelligence","./intelligence.html#annual-2026"]].forEach(([label,href])=>{const a=$("a","",label);a.href=href;nav.append(a)});content.append(nav);
 if(view.charts.length){const charts=$("div","annual-visuals");charts.id="annual-visuals";const data=chartData(p);view.charts.forEach(id=>{const chart=renderViz(data[id]);if(chart)charts.append(chart)});if(charts.childElementCount)content.append(charts)}
 const detailNodes=[];
 if(chosen.length){const title=$("h3","","Données détaillées — "+chosen.length+" rubriques");content.append(title);
  const tools=$("div","annual-doc-controls"),searchLabel=$("label","","Rechercher un site, une espèce ou un indicateur"),search=$("input"),groupLabel=$("label","","Thème"),group=$("select"),actions=$("div","annual-controls"),expand=button("Tout afficher",""),collapse=button("Tout replier","annual-secondary"),reset=button("Réinitialiser","annual-secondary"),count=$("p","annual-doc-count");search.type="search";search.placeholder="Ex. Sofia, Mamakhono, budget…";searchLabel.append(search);groupLabel.append(group);const all=$("option","","Toutes les rubriques");all.value="";group.append(all);
  [...new Set(chosen.map(i=>groups[i]||"Autres"))].forEach(g=>{const op=$("option","",g);op.value=g;group.append(op)});count.setAttribute("role","status");actions.append(expand,collapse,reset);tools.append(searchLabel,groupLabel,actions,count);content.append(tools);
  const quick=$("nav","annual-quick");quick.setAttribute("aria-label","Sommaire des rubriques");content.append(quick);
  for(const i of chosen){const s=p.sections[i],details=$("details","annual-section"),summary=$("summary","",s.title+" ("+s.rows.length+")"),inner=$("div","annual-content"),note=$("p","annual-note",s.note),scroll=$("div","annual-scroll"),table=$("table"),thead=$("thead"),tr=$("tr"),body=$("tbody");
   details.id=sectionId(i);details.open=!!view.all;const jump=$("a","",s.title);jump.href="#"+details.id;jump.onclick=()=>{details.open=true;details.hidden=false};
   s.columns.forEach(c=>{const th=$("th","",c);th.scope="col";tr.append(th)});thead.append(tr);table.append(thead,body);const tableRows=[];
   s.rows.forEach(row=>{const t=$("tr");row.forEach(c=>t.append($("td","",fmt(c))));body.append(t);tableRows.push({node:t,text:normalize(row.map(fmt).join(" "))})});
   scroll.append(table);inner.append(note,scroll,$("p","annual-source","Source : "+s.source));details.append(summary,inner);content.append(details);quick.append(jump);detailNodes.push({details,jump,group:groups[i]||"Autres",title:normalize(s.title+" "+s.note+" "+s.source),rows:tableRows})
  }
  function filter(){const query=normalize(search.value.trim()),g=group.value;let rub=0,n=0;for(const x of detailNodes){const themeOK=!g||g===x.group;const broad=!query||x.title.includes(query);let visible=0;for(const row of x.rows){const match=themeOK&&(broad||row.text.includes(query));row.node.hidden=!match;if(match)visible++}x.details.hidden=!themeOK||!visible;x.jump.hidden=x.details.hidden;if(!x.details.hidden){rub++;n+=visible;if(query||g)x.details.open=true}}count.textContent=rub+" rubrique(s) · "+n+" ligne(s) affichée(s).";}
  search.oninput=filter;group.onchange=filter;expand.onclick=()=>{detailNodes.forEach(x=>{if(!x.details.hidden)x.details.open=true});};collapse.onclick=()=>{detailNodes.forEach(x=>{x.details.open=false})};reset.onclick=()=>{search.value="";group.value="";filter();detailNodes.forEach(x=>x.details.open=true)};filter();
 } else if(view.home){content.append(makeLink("Voir les "+p.sections.length+" rubriques et "+total+" lignes du bilan complet →","./dashboard.html#annual-2026"))}
 const src=$("details","annual-section"),sum=$("summary","","Documents de référence ("+p.sources.length+")"),ul=$("ul","annual-source-list");src.id="annual-sources";src.open=!!view.documents||view.nav||view===views.reports;p.sources.forEach(s=>ul.append($("li","",s)));src.append(sum,ul);if(view.documents)src.append($("p","annual-note","Références bibliographiques des sources consolidées ; les fichiers originaux ne sont pas publiés."));content.append(src);
 exportBtn.hidden=csvBtn.hidden=printBtn.hidden=clearBtn.hidden=keyToggle.hidden=false;keyPanel.hidden=true;keyToggle.textContent="Afficher / gérer la clé privée";status.classList.remove("annual-error");status.textContent="Bilan 2026 chargé • "+p.cards.length+" indicateurs • "+p.sections.length+" rubriques • "+total+" lignes. Données documentaires locales.";
if(p.asOf<"2026-12-21"&&/^2026-\d\d-\d\d$/.test(p.asOf)){
status.textContent+=" Cette copie précède le bilan du 21 décembre. Utilisez votre clé 2026 pour charger la mise à jour. Exportez vos modifications avant de mémoriser une nouvelle version.";
keyPanel.hidden=false;keyToggle.textContent="Masquer la gestion de la clé";
}}
function importText(raw){if(raw.length>MAX)throw new Error("Fichier trop volumineux.");const p=valid(JSON.parse(raw));let saved=true;try{localStorage.setItem(KEY,JSON.stringify(p))}catch{saved=false}display(p);if(!saved)status.textContent+=" Stockage local indisponible : réimporter après fermeture.";input.value="";pasteBox.hidden=true}
function error(e){status.classList.add("annual-error");status.textContent="Import impossible : "+e.message+" Le bilan existant n’a pas été modifié."}
file.addEventListener("change",async()=>{const f=file.files[0];if(!f)return;try{if(f.size>MAX)throw new Error("Fichier trop volumineux.");importText(await f.text())}catch(e){error(e)}finally{file.value=""}});paste.onclick=()=>{pasteBox.hidden=!pasteBox.hidden;if(!pasteBox.hidden)input.focus()};load.onclick=()=>{try{importText(input.value)}catch(e){error(e)}};exportBtn.onclick=()=>{if(!pack)return;const url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="EcoMine_AI_Bilan_2026.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};csvBtn.onclick=()=>{if(!pack)return;const width=Math.max(...pack.sections.map(s=>s.columns.length));const header=["Rubrique","Ligne",...Array.from({length:width},(_,i)=>["Champ "+(i+1),"Valeur "+(i+1)]).flat(),"Source","Précaution"];const quote=v=>{let x=v===null?"Non renseigné":String(v??"");if(/^[\s]*[=+@-]/.test(x)&&typeof v!=="number")x="'"+x;return '"'+x.replace(/"/g,'""')+'"'};const rows=pack.sections.flatMap(s=>s.rows.map((r,i)=>[s.title,i+1,...Array.from({length:width},(_,j)=>[s.columns[j]||"",j<r.length?r[j]:""]).flat(),s.source,s.note]));const csv=[header,...rows].map(r=>r.map(quote).join(";")).join("\r\n");const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="EcoMine_AI_Bilan_2026_Complet.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};printBtn.onclick=()=>{if(!pack)return;const details=[...root.querySelectorAll("details")],old=details.map(d=>d.open),hidden=[...root.querySelectorAll("details[hidden],tr[hidden]")];details.forEach(d=>d.open=true);hidden.forEach(el=>el.hidden=false);document.body.classList.add("annual-print");try{window.print()}finally{document.body.classList.remove("annual-print");details.forEach((d,i)=>d.open=old[i]);hidden.forEach(el=>el.hidden=true)}};
try{const raw=localStorage.getItem(KEY);if(raw)display(valid(JSON.parse(raw)));else{const embedded=document.getElementById("annual-embedded-data");if(embedded){display(valid(JSON.parse(embedded.textContent)));status.textContent="Bilan documentaire intégré à ce fichier privé."}else content.append($("p","annual-placeholder","Ouvrez le bilan publié avec votre clé privée, ou importez votre sauvegarde JSON."))}}catch(e){error(e)}
window.addEventListener("storage",e=>{if(e.key===KEY){if(e.newValue){try{display(valid(JSON.parse(e.newValue)))}catch{}}else resetDisplay()}});}
document.querySelectorAll("[data-annual-bilan]").forEach(mount);
})();
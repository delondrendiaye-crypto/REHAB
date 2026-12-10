import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, Droplets, Flame, Leaf, MapPin, QrCode, ShieldCheck, Sprout, TriangleAlert, Users } from 'lucide-react';
import coverUrl from 'container:///mnt/data/src/assets/ec46b034a852f74d-img-u7536632350123604894-1.png';
import { makeQrMatrix } from './qr';

const chapters = [
  { n:'I', title:'Introduction et diagnostic initial', desc:'État des lieux, sol et point de départ mesurable.' },
  { n:'II', title:'Mise en défens', desc:'Protéger le site avant toute plantation.' },
  { n:'III', title:'Ouvrages anti-érosifs', desc:'Ralentir l’eau, retenir la terre et les semences.' },
  { n:'IV', title:'Semis herbacés et vétiver', desc:'Couvrir vite, stabiliser, préparer le sol.' },
  { n:'V', title:'Plantation', desc:'Planter au bon moment, au bon trou, avec compost.' },
  { n:'VI', title:'Suivi post-plantation', desc:'Mesurer la survie et regarnir sans attendre.' },
  { n:'VII', title:'Pare-feux et feux précoces', desc:'Anticiper le feu, protéger les jeunes plants.' },
  { n:'VIII', title:'Autres activités très pertinentes', desc:'Pépinière, semences, compost, drone, communautés.' },
  { n:'IX', title:'Performance', desc:'Objectifs SMART, KPI, risques, HSE et genre.' },
  { n:'X', title:'Conclusion', desc:'Consolider, transmettre et pérenniser.' },
];

function SectionHead({ no, kicker, title, children }: { no:string; kicker:string; title:string; children?:React.ReactNode }) {
  return <div className="mb-6 sm:mb-8">
    <div className="flex items-baseline gap-3"><span className="font-serif-display text-[var(--gold)] text-3xl sm:text-4xl font-black">{no}</span><span className="text-[11px] sm:text-xs font-extrabold tracking-[0.22em] uppercase text-[var(--muted)] [overflow-wrap:anywhere]">{kicker}</span></div>
    <h2 className="font-serif-display text-3xl sm:text-5xl leading-[1.05] font-bold mt-2 [overflow-wrap:anywhere]">{title}</h2>
    {children ? <p className="mt-3 max-w-3xl text-[15px] sm:text-base leading-relaxed text-[#4b574e]">{children}</p> : null}
    <div className="gold-rule mt-5 max-w-[220px]" />
  </div>;
}
function Card({ icon, title, children, gold=false }: { icon:React.ReactNode; title:string; children:React.ReactNode; gold?:boolean }) {
  return <article className={`rounded-2xl border p-5 sm:p-6 ${gold ? 'border-[var(--gold)] bg-[#fffaf0]' : 'border-[var(--line)] bg-white'}`}>
    <div className="flex items-center gap-2 text-[var(--green)]"><span className="text-[var(--gold)]">{icon}</span><h3 className="font-bold text-base sm:text-lg [overflow-wrap:anywhere]">{title}</h3></div>
    <div className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#435049]">{children}</div>
  </article>;
}
function Stat({ v, l }: { v:string; l:string }) {
  return <div className="rounded-2xl bg-[var(--green)] text-white p-4 sm:p-5 min-w-0"><div className="font-serif-display text-2xl sm:text-4xl text-[var(--gold-2)] leading-none [overflow-wrap:anywhere]">{v}</div><p className="mt-2 text-xs sm:text-sm leading-snug text-white/80 [overflow-wrap:anywhere]">{l}</p></div>;
}
function Chapter({ id, no, kicker, title, intro, children }: { id:string; no:string; kicker:string; title:string; intro:string; children:React.ReactNode }) {
  return <section id={id} className="chapter-anchor py-10 sm:py-14 border-t border-[var(--line)]">
    <SectionHead no={no} kicker={kicker} title={title}>{intro}</SectionHead>
    {children}
  </section>;
}

export default function App(){
  const [link,setLink]=useState('');
  const [qr,setQr]=useState<boolean[][]|null>(null);
  const [qrError,setQrError]=useState('');
  const [active,setActive]=useState('sommaire');
  const sommaireRef=useRef<HTMLDivElement>(null);
  const go=(id:string)=>{ setActive(id); document.getElementById(id)?.scrollIntoView({behavior:'smooth'}); };
  const matrix = useMemo(()=>qr, [qr]);
  const generate=()=>{
    const value=link.trim();
    if(!value){ setQrError('Collez d’abord le lien de partage.'); setQr(null); return; }
    if(!/^https?:\/\//i.test(value)){ setQrError('Le lien doit commencer par https:// ou http://.'); setQr(null); return; }
    const m=makeQrMatrix(value);
    if(!m){ setQrError('Lien trop long pour ce QR. Utilisez le lien court de partage.'); setQr(null); return; }
    setQrError(''); setQr(m);
  };
  const size = matrix ? matrix.length : 0;
  return <div data-safe-area-inset-root style={{boxSizing:'border-box', paddingTop:'var(--safe-area-inset-top)'}} className="min-h-screen bg-[var(--surface)] overflow-x-clip">
    {/* PAGE DE GARDE */}
    <header id="garde" className="relative min-h-[100svh] w-full overflow-hidden bg-[#0b1a11] text-white flex">
      <img src={coverUrl} alt="Paysage verdoyant en cours de revégétalisation" className="absolute inset-0 h-full w-full object-contain object-center" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35" aria-hidden="true" />
      <div className="relative z-10 flex min-h-[100svh] w-full max-w-6xl mx-auto flex-col justify-end px-5 pb-7 pt-10 sm:px-10 sm:pb-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-[var(--gold)] px-4 py-2 text-[11px] sm:text-xs font-extrabold tracking-[0.14em] text-[#12261a] uppercase [overflow-wrap:anywhere]">Édition très premium + Recueil complet</span>
          <h1 className="font-serif-display mt-5 text-[clamp(2.2rem,8.5vw,5.2rem)] leading-[0.98] font-black drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)] [overflow-wrap:anywhere]">Les Différentes Phases de la Revégétalisation d’un Site Minier</h1>
          <p className="mt-4 text-[var(--gold-2)] text-base sm:text-xl font-semibold leading-snug max-w-2xl [overflow-wrap:anywhere]">De la préparation à la restauration durable des écosystèmes — 8 phases, Chapitre VIII premium, outils &amp; KPI</p>
          <div className="my-5 h-px w-full max-w-xl bg-white/40" />
          <p className="text-sm sm:text-base">Présenté par <strong className="text-lg sm:text-xl">Serigne Mot Ndiaye</strong></p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button onClick={()=>go('sommaire')} className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-6 py-3.5 font-extrabold text-[#12261a] hover:bg-[var(--gold-2)]">Entrer dans le recueil <ArrowRight size={18}/></button>
            <button onClick={()=>go('sommaire')} className="inline-flex items-center gap-2 text-sm font-bold text-white/90">Sommaire · 8 phases · Chapitres I — IX <ArrowDown size={17} className="animate-bounce"/></button>
          </div>
        </div>
      </div>
    </header>

    {/* NAVIGATION CHAPITRES */}
    <nav data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <span className="hidden sm:flex items-center gap-2 text-xs font-extrabold tracking-widest uppercase"><Leaf size={16} className="text-[var(--gold)]"/> Recueil</span>
        <div className="flex flex-1 gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none]">
          {[{id:'sommaire',label:'Sommaire'},...chapters.map(c=>({id:'chap-'+c.n.toLowerCase(),label:c.n})),{id:'qr',label:'QR'}].map(x=><button key={x.id} onClick={()=>go(x.id)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${active===x.id?'bg-[var(--green)] text-white':'bg-white border border-[var(--line)]'}`}>{x.label}</button>)}
        </div>
      </div>
    </nav>

    <main className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
      {/* SOMMAIRE */}
      <div id="sommaire" ref={sommaireRef} className="chapter-anchor py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold tracking-[0.22em] uppercase text-[var(--muted)]">Lire le recueil</p><h2 className="font-serif-display text-4xl sm:text-6xl font-bold mt-2">Sommaire</h2></div><p className="max-w-md text-sm leading-relaxed text-[#4b574e]">Chaque chapitre se lit dans l’ordre du terrain : protéger, retenir l’eau, couvrir, planter, suivre, prévenir, puis piloter.</p></div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {chapters.map((c,i)=><button key={c.n} onClick={()=>go('chap-'+c.n.toLowerCase())} className="toc-link flex gap-4 rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5 text-left transition">
            <span className="toc-num font-serif-display text-3xl font-black text-[var(--gold)]">{c.n}</span>
            <span className="min-w-0"><span className="block font-bold leading-tight [overflow-wrap:anywhere]">{c.title}</span><span className="mt-1 block text-sm text-[#5b675e] leading-snug [overflow-wrap:anywhere]">{c.desc}</span><span className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-[var(--gold)]">Lire <ArrowRight size={13}/></span></span>
            <span className="ml-auto hidden sm:block text-xs font-bold text-[#8a938b]">{String(i+1).padStart(2,'0')}</span>
          </button>)}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <Stat v="0–30 cm" l="Profondeur du prélèvement de sol au diagnostic"/><Stat v="3 m" l="Profondeur maximale des racines du vétiver"/><Stat v="≥ 80 %" l="Objectif de survie à 12 mois"/><Stat v="≥ 60 %" l="Objectif de couverture à 24 mois"/>
        </div>
      </div>

      <Chapter id="chap-i" no="I" kicker="Introduction et diagnostic" title="Introduction et diagnostic initial" intro="On ne revégétalise pas à l’aveugle. Le diagnostic décrit le site avant d’agir et crée la référence contre laquelle on mesurera la restauration.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card icon={<MapPin size={19}/>} title="Prélèvement de sol : 0–30 cm">Prélever dans la couche 0–30 cm, la plus active pour la germination et l’enracinement. Noter le point GPS, la pente, l’exposition et l’historique du site.</Card>
          <Card icon={<BookOpen size={19}/>} title="Photo avant / après géolocalisée">Photographier le même point, dans la même direction, avant les travaux puis à chaque suivi. La photo géolocalisée devient une preuve et un outil de comparaison.</Card>
          <Card icon={<Droplets size={19}/>} title="pH et matière organique">Mesurer le pH et la matière organique. Ces deux paramètres orientent le choix des espèces, le besoin d’amendement et le compostage.</Card>
          <Card icon={<ClipboardCheck size={19}/>} title="Fiche de diagnostic">Noter chaque observation sur une fiche unique par parcelle : date, opérateur, coordonnées, pH, matière organique et photo de référence.</Card>
        </div>
        <p className="sr-only">Fin chapitre I</p>
      </Chapter>

      <Chapter id="chap-ii" no="II" kicker="Protéger d’abord" title="Mise en défens" intro="Sans protection, les jeunes plants sont piétinés, broutés ou arrachés. La mise en défens crée les conditions calmes dont la végétation a besoin.">
        <div className="grid gap-4 md:grid-cols-3">
          <Card icon={<ShieldCheck size={19}/>} title="Clôture">Délimiter la zone, poser une clôture adaptée, contrôler les passages et réparer rapidement toute brèche.</Card>
          <Card icon={<Users size={19}/>} title="Gardiennage">Organiser une présence et des rondes. Le gardiennage dissuade les intrusions et signale les dégâts ou les feux à temps.</Card>
          <Card icon={<BookOpen size={19}/>} title="Sensibilisation">Expliquer aux riverains et aux usagers pourquoi le site est protégé, ce qui est interdit et comment chacun peut contribuer.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-iii" no="III" kicker="Retenir l’eau et la terre" title="Ouvrages anti-érosifs" intro="L’eau qui ruisselle emporte la terre fine et les semences. Les ouvrages cassent la vitesse de l’eau et la laissent infiltrer.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card icon={<Droplets size={19}/>} title="Demi-lunes : 3 à 5 m" gold>Demi-lunes de 3 à 5 m, disposées en quinconce sur les pentes. Elles captent l’eau, concentrent l’humidité et créent des micro-sites favorables aux semis.</Card>
          <Card icon={<Leaf size={19}/>} title="Cordons pierreux">Aligner les pierres perpendiculairement à la pente. Les cordons ralentissent le ruissellement, retiennent les sédiments et protègent les semis en aval.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-iv" no="IV" kicker="Couvrir et stabiliser" title="Semis herbacés et vétiver" intro="La couverture herbacée protège le sol du soleil, du vent et de la pluie, pendant que les ligneux s’installent.">
        <div className="grid gap-4 md:grid-cols-3">
          <Stat v="20 cm" l="Espacement recommandé pour le vétiver"/><Stat v="≈ 3 000" l="Tiges de vétiver à prévoir"/><Stat v="3 m" l="Racines du vétiver jusqu’à 3 m de profondeur"/>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Card icon={<Sprout size={19}/>} title="Semis herbacés">Semer avant ou dès le début des pluies, couvrir légèrement les graines et protéger les parcelles semées. Les herbacées installent vite une couverture vivante.</Card>
          <Card icon={<Leaf size={19}/>} title="Vétiver, plante structurante">Planter le vétiver tous les 20 cm en lignes de niveau. Ses racines profondes, jusqu’à 3 m, ancrent le sol et filtrent le ruissellement.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-v" no="V" kicker="Planter juste" title="Plantation" intro="La qualité de la plantation décide de la survie. Un trou bien préparé, un compost mûr et un arrosage de reprise valent mieux qu’un grand nombre de plants mal installés.">
        <div className="grid gap-4 md:grid-cols-3">
          <Card icon={<MapPin size={19}/>} title="Trous : 30–50 cm sur 40–60 cm">Creuser des trous de 30–50 cm de profondeur sur 40–60 cm de largeur. Ameublir les parois, retirer pierres et racines gênantes.</Card>
          <Card icon={<Leaf size={19}/>} title="Compost mûr : 2 à 3 kg par trou">Mélanger 2 à 3 kg de compost mûr par trou avec la terre. Le compost nourrit, retient l’eau et relance la vie du sol.</Card>
          <Card icon={<Droplets size={19}/>} title="Arrosage de reprise">Arroser à la plantation, tasser doucement, pailler si possible. Planter en début de pluies pour profiter de l’eau du ciel.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-vi" no="VI" kicker="Ne pas planter puis oublier" title="Suivi post-plantation" intro="Le suivi transforme une plantation en résultat. Il repère tôt les plants en difficulté et déclenche le regarnissage.">
        <div className="grid gap-4 md:grid-cols-3">
          <Card icon={<ClipboardCheck size={19}/>} title="Suivre la survie">Compter les plants vivants par parcelle, noter la vigueur, la croissance et les causes visibles de dépérissement.</Card>
          <Card icon={<TriangleAlert size={19}/>} title="Mortalité : 10–20 %" gold>Une mortalité de 10–20 % est un signal d’alerte, pas une fatalité. Identifier la cause — eau, feu, bétail, qualité des plants — puis corriger.</Card>
          <Card icon={<Sprout size={19}/>} title="Regarnissage">Remplacer les plants morts dans la même saison favorable, au même emplacement préparé, avec le même soin qu’à la première plantation.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-vii" no="VII" kicker="Anticiper le feu" title="Pare-feux et feux précoces" intro="Le feu peut effacer en une heure plusieurs mois de travail. La prévention se prépare avant la saison sèche, pas pendant l’incendie.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card icon={<Flame size={19}/>} title="Pare-feux : 10 à 50 m" gold>Ouvrir des pare-feux de 10 à 50 m selon le risque, le vent et la végétation voisine. Les entretenir : fauche, débroussaillage, enlèvement des herbes sèches.</Card>
          <Card icon={<CalendarDays size={19}/>} title="Feux précoces">Réaliser les feux précoces tôt, avec une équipe formée, des outils et une surveillance. Ils réduisent la biomasse combustible avant les grands feux de fin de saison.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-viii" no="VIII" kicker="Chapitre premium" title="Autres activités très pertinentes" intro="La revégétalisation réussit quand elle s’appuie sur des activités complémentaires : produire, recycler, mesurer, associer et apprendre.">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card icon={<Sprout size={19}/>} title="Pépinière">Produire localement des plants adaptés, suivre la germination, la croissance et la qualité avant la sortie en plantation.</Card>
          <Card icon={<Leaf size={19}/>} title="Semences">Collecter, trier, conserver et tester les semences locales. Tracer l’origine, la date et le taux de germination.</Card>
          <Card icon={<Droplets size={19}/>} title="Compostage">Compostage suivi : humidité 50–60 %, retournement tous les 7–10 jours, maturation en 6–8 semaines. Utiliser uniquement un compost mûr, sans odeur forte.</Card>
          <Card icon={<MapPin size={19}/>} title="Suivi drone / GPS">Cartographier les parcelles, géolocaliser les points de suivi et comparer les images pour mesurer la reprise et la couverture.</Card>
          <Card icon={<Leaf size={19}/>} title="Biodiversité">Observer le retour des herbacées, des insectes et des oiseaux. La biodiversité est un signe que l’écosystème se remet en marche.</Card>
          <Card icon={<Users size={19}/>} title="Communautés">Associer les communautés aux choix, aux travaux et aux bénéfices. Une restauration acceptée est une restauration entretenue.</Card>
          <Card icon={<Droplets size={19}/>} title="Analyse sol et eau">Comparer les analyses avant et après : pH, matière organique, et qualité de l’eau quand c’est pertinent. Les chiffres valident le terrain.</Card>
          <Card icon={<BookOpen size={19}/>} title="Outils : QGIS, Google Earth, KoboToolbox / ODK, Excel / Power BI" gold>QGIS et Google Earth pour cartographier. KoboToolbox / ODK pour collecter sur le terrain. Excel / Power BI pour calculer les KPI et présenter les résultats.</Card>
        </div>
      </Chapter>

      <Chapter id="chap-ix" no="IX" kicker="Piloter par les résultats" title="Performance" intro="La performance se prouve. Des objectifs précis, un calendrier calé sur les pluies, des indicateurs suivis et des risques anticipés.">
        <div className="rounded-2xl border border-[var(--gold)] bg-[#fffaf0] p-5 sm:p-6"><h3 className="font-bold">Objectifs SMART</h3><ul className="mt-3 grid gap-2 sm:grid-cols-3 text-sm leading-relaxed"><li>• Survie <strong>≥ 80 % à 12 mois</strong></li><li>• Couverture <strong>≥ 60 % à 24 mois</strong></li><li>• Mortalité <strong>≤ 20 %</strong></li></ul></div>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-[var(--green)] text-white"><tr><th className="p-3">Indicateur (KPI)</th><th className="p-3">Cible</th><th className="p-3">Quand mesurer</th></tr></thead><tbody className="[&>tr]:border-t [&>tr]:border-[var(--line)]"><tr><td className="p-3 font-semibold">Taux de survie</td><td className="p-3">≥ 80 %</td><td className="p-3">À 12 mois</td></tr><tr><td className="p-3 font-semibold">Couverture végétale</td><td className="p-3">≥ 60 %</td><td className="p-3">À 24 mois</td></tr><tr><td className="p-3 font-semibold">Mortalité</td><td className="p-3">≤ 20 %</td><td className="p-3">Chaque suivi</td></tr><tr><td className="p-3 font-semibold">Regarnissage réalisé</td><td className="p-3">100 % des manquants</td><td className="p-3">Saison favorable</td></tr><tr><td className="p-3 font-semibold">Pare-feux entretenus</td><td className="p-3">100 % avant saison sèche</td><td className="p-3">Avant les feux</td></tr></tbody></table></div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Card icon={<CalendarDays size={19}/>} title="Calendrier">Saison sèche : préparation, pépinière, ouvrages, pare-feux. Début des pluies, fin juin – début juillet : semis et plantation.</Card>
          <Card icon={<TriangleAlert size={19}/>} title="Risques">Sécheresse, feu, bétail, érosion, manque d’eau, qualité des plants. Pour chaque risque : une action, un responsable, une échéance.</Card>
          <Card icon={<Users size={19}/>} title="HSE et genre">Sécurité, hygiène et environnement sur chaque chantier. Participation équilibrée, rôles visibles et accès équitable aux opportunités.</Card>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-[var(--gold)] bg-white p-5"><h3 className="font-bold">Budget — à compléter</h3><p className="mt-2 text-sm leading-relaxed text-[#4b574e]">Budget à compléter avec les coûts réels du site : plants, compost, clôture, main-d’œuvre, gardiennage, suivi et outils.</p></div>
          <div className="rounded-2xl border border-[var(--line)] bg-white p-5"><h3 className="font-bold flex items-center gap-2"><CheckCircle2 size={18} className="text-[var(--gold)]"/> Fiche de contrôle</h3><ul className="mt-2 space-y-1.5 text-sm"><li>☐ Diagnostic et photo de référence</li><li>☐ Mise en défens vérifiée</li><li>☐ Ouvrages et pare-feux entretenus</li><li>☐ Survie comptée et regarnissage fait</li></ul></div>
        </div>
      </Chapter>

      <Chapter id="chap-x" no="X" kicker="Consolider" title="Conclusion" intro="Restaurer un site minier, c’est redonner au sol sa couverture, à l’eau son chemin et aux communautés un paysage vivant. La méthode compte autant que la plantation : protéger, retenir, couvrir, planter, suivre, prévenir et piloter. Quand chaque phase est tenue, la végétation reprend — et elle reste.">
        <div className="rounded-2xl bg-[var(--green)] text-white p-6 sm:p-8"><p className="font-serif-display text-xl sm:text-3xl leading-snug">La restauration durable ne se déclare pas : elle se mesure, saison après saison.</p><p className="mt-4 text-sm text-white/80">Recueil présenté par <strong className="text-white">Serigne Mot Ndiaye</strong> — Les Différentes Phases de la Revégétalisation d’un Site Minier.</p></div>
      </Chapter>

      {/* QR */}
      <section id="qr" className="chapter-anchor border-t border-[var(--line)] py-10 sm:py-14">
        <SectionHead no="QR" kicker="Partage" title="Code QR de partage">Générez un QR à partir du vrai lien de partage de cette page.</SectionHead>
        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="rounded-2xl border border-[var(--gold)] bg-white p-5 sm:p-6">
            <label htmlFor="share-link" className="text-sm font-bold">Collez ici le lien de partage obtenu via le bouton Partager de la page</label>
            <input id="share-link" value={link} onChange={e=>{setLink(e.target.value); setQrError('');}} placeholder="https://…" inputMode="url" autoComplete="off" className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm [overflow-wrap:anywhere]" />
            <div className="mt-4 flex flex-wrap gap-3"><button onClick={generate} className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-5 py-3 font-extrabold text-[#12261a]"><QrCode size={18}/> Générer le QR valide</button>{qr && <button onClick={()=>{setLink(''); setQr(null);}} className="rounded-full border border-[var(--line)] px-4 py-3 text-sm font-bold">Effacer</button>}</div>
            {qrError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{qrError}</p>}
            <p className="mt-4 text-sm leading-relaxed text-[#4b574e]">Pour que le QR ouvre la page sur mobile, collez le vrai lien de partage.</p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-white p-5 text-center">
            <p className="text-xs font-extrabold tracking-widest uppercase text-[var(--muted)]">Aperçu du QR</p>
            {matrix ? <div className="mx-auto mt-4 w-fit bg-white p-3 shadow-sm ring-1 ring-[var(--line)]"><svg role="img" aria-label="Code QR généré à partir du lien collé" viewBox={`0 0 ${size} ${size}`} className="h-44 w-44 sm:h-52 sm:w-52">{matrix.flatMap((row,y)=>row.map((v,x)=> v ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#12261a"/> : null))}</svg><p className="mt-3 max-w-[220px] mx-auto text-xs leading-snug text-[#5b675e] [overflow-wrap:anywhere]">{link}</p></div> : <div className="mt-4 flex h-44 sm:h-52 items-center justify-center rounded-xl bg-[var(--surface)] px-4 text-sm text-[#6a766d]">Le QR apparaîtra ici après génération.</div>}
          </div>
        </div>
      </section>
      <footer className="border-t border-[var(--line)] pt-6 flex flex-wrap justify-between gap-3 text-xs text-[#6a766d]"><span>Recueil complet — Serigne Mot Ndiaye</span><button onClick={()=>go('garde')} className="font-bold text-[var(--green)]">Retour à la page de garde ↑</button></footer>
    </main>
  </div>;
}

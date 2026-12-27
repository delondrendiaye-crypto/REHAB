"use strict";
const Edition = (()=>{
  let meta;
  async function manifest(){
    if(!meta) {
      const r=await fetch("manifest.json",{cache:"no-cache"});
      if(!r.ok)throw Error("Catalogue indisponible.");
      meta=await r.json();
    }
    return meta;
  }
  async function check(data, rec){
    if(data.byteLength!==rec.size)throw Error("Taille du fichier incorrecte.");
    if(globalThis.crypto?.subtle) {
      const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",data));
      if(Array.from(digest,x=>x.toString(16).padStart(2,"0")).join("")!==rec.sha256)throw Error("Vérification du fichier échouée.");
    }
    return data;
  }
  async function load(format, progress=()=>{}){
    const rec=(await manifest())[format];
    if(!rec)throw Error("Format inconnu.");
    // Use the complete static file when available. Fall back to exact,
    // verified chunks if the site is deployed without the assembly step.
    let direct;
    try{
      direct=await fetch(rec.name,{cache:"no-cache"});
      if(direct.ok && (!direct.headers.get("content-type")?.includes("text/html") || format==="html")){
        const data=await direct.arrayBuffer();
        await check(data,rec);
        progress(1);
        return {data,rec};
      }
    }catch(e){ /* fallback to source parts */ }
    const result=new Uint8Array(rec.size);
    let done=0;
    const offsets=rec.parts.map((part,i)=>rec.parts.slice(0,i).reduce((sum,p)=>sum+p.size,0));
    let next=0;
    async function worker(){
      while(next<rec.parts.length){
        const i=next++,part=rec.parts[i];
        const r=await fetch(part.path,{cache:"force-cache"});
        if(!r.ok)throw Error("Le document est temporairement indisponible.");
        const b=new Uint8Array(await r.arrayBuffer());
        if(b.length!==part.size)throw Error("Le téléchargement est incomplet.");
        result.set(b,offsets[i]);done+=b.length;progress(done/rec.size);
      }
    }
    await Promise.all(Array.from({length:3},()=>worker()));
    return {data:await check(result.buffer,rec),rec};
  }
  async function download(format,progress){
    const {data,rec}=await load(format,progress);
    const url=URL.createObjectURL(new Blob([data],{type:rec.mime}));
    const a=document.createElement("a");a.href=url;a.download=rec.name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  return {load,download};
})();

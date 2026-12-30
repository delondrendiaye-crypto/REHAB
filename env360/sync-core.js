/* Pure record-level three-way merge. Null is a deletion (tombstone). */
(function(root){
 const stable=x=>x===null?'null':Array.isArray(x)?'['+x.map(stable).join(',')+']':typeof x==='object'&&x!==null?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}':JSON.stringify(x);
 const equal=(a,b)=>stable(a??null)===stable(b??null);
 function plan(local,remote,base,seed,initialized){
  const desired={},conflicts=[];
  for(const k of new Set([...Object.keys(local),...Object.keys(remote),...Object.keys(base)])){
   const l=local[k]??null,r=remote[k]?.value??null,b=initialized?(base[k]?.value??null):(seed[k]??null);
   let choice;
   if(equal(l,r))choice=l;
   else if(!initialized&&!remote[k])choice=l;
   else if(!initialized&&l===null)choice=r; // First connection from a fresh device may not have remote records.
   else if(equal(l,b))choice=r;
   else if(equal(r,b))choice=l;
   else{conflicts.push({key:k,local:l,remote:r,rev:remote[k]?.rev??0});choice=l;}
   if(choice!==null)desired[k]=choice;
  }
  const ops=[];for(const k of new Set([...Object.keys(desired),...Object.keys(remote)])){const value=desired[k]??null,rv=remote[k]?.value??null;if(!equal(value,rv))ops.push({key:k,rev:remote[k]?.rev??0,value});}
  return {desired,conflicts,ops};
 }
 root.HSESyncCore={equal,plan};
})(typeof globalThis!=='undefined'?globalThis:this);

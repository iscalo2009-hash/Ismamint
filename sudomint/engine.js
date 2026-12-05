"use strict";
// Sudomint procedural engine v0.1. No external dependencies.
function createSudomintEngine(){
  "use strict";
  const variants={classic:[9,3,3],mini:[4,2,2],six:[6,2,3],diagonal:[9,3,3],irregular:[9,3,3],giant:[16,4,4]};
  const count=x=>{let n=0;while(x){x&=x-1;n++}return n};
  const bit=v=>1<<(v-1), val=b=>32-Math.clz32(b), range=n=>Array.from({length:n},(_,i)=>i);
  function random(seed){let a=2166136261;for(const c of String(seed)){a=Math.imul(a^c.charCodeAt(0),16777619)}return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
  function shuffle(a,rng){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function model(variant,regions){
    if(!Object.hasOwn(variants,variant))throw Error("Variante no implementada");
    const [n,h,w]=variants[variant], len=n*n;
    const reg=regions?[...regions]:range(len).map(i=>Math.floor(Math.floor(i/n)/h)*(n/w)+Math.floor(i%n/w));
    if(reg.length!==len||reg.some(x=>!Number.isInteger(x)||x<0||x>=n)||range(n).some(r=>reg.filter(x=>x===r).length!==n))throw Error("Regiones inválidas");
    const units=[...range(n).map(r=>range(n).map(c=>r*n+c)),...range(n).map(c=>range(n).map(r=>r*n+c)),...range(n).map(r=>range(len).filter(i=>reg[i]===r))];
    if(variant==="diagonal")units.push(range(n).map(i=>i*(n+1)),range(n).map(i=>i*n+n-1-i));
    const membership=range(len).map(i=>units.flatMap((u,j)=>u.includes(i)?[j]:[]));
    const peers=membership.map(us=>[...new Set(us.flatMap(u=>units[u]))]);
    return {variant,n,h,w,len,regions:reg,units,membership,peers,full:(1<<n)-1};
  }
  function solve(board,m,limit=2,rng=null,budget=250000){
    if(board.length!==m.len||board.some(x=>!Number.isInteger(x)||x<0||x>m.n))throw Error("Tablero inválido");
    const b=[...board], masks=m.units.map(()=>0);let nodes=0,found=0,solution=null,aborted=false;
    for(let i=0;i<b.length;i++){if(!b[i])continue;const k=bit(b[i]);if(m.membership[i].some(u=>masks[u]&k))return {count:0,solution:null,aborted:false,nodes};for(const u of m.membership[i])masks[u]|=k}
    function rec(){if(++nodes>budget){aborted=true;return}let pos=-1,opts=0,best=Infinity;
      for(let i=0;i<b.length;i++)if(!b[i]){let mask=m.full;for(const u of m.membership[i])mask&=~masks[u];const c=count(mask);if(!c)return;if(c<best){best=c;pos=i;opts=mask;if(c===1)break}}
      if(pos<0){found++;if(!solution)solution=[...b];return}
      let choices=[];while(opts){const k=opts&-opts;opts^=k;choices.push(k)}if(rng)choices=shuffle(choices,rng);
      for(const k of choices){b[pos]=val(k);for(const u of m.membership[pos])masks[u]|=k;rec();for(const u of m.membership[pos])masks[u]&=~k;b[pos]=0;if(aborted||found>=limit)return}
    }rec();return {count:found,solution,aborted,nodes}
  }
  function candidates(board,m){return board.map((v,i)=>v?0:m.peers[i].reduce((mask,j)=>board[j]?mask&~bit(board[j]):mask,m.full))}
  function nextStep(board,m,cs=candidates(board,m)){
    for(let i=0;i<m.len;i++)if(!board[i]&&count(cs[i])===1)return {technique:"naked-single",rank:1,cell:i,value:val(cs[i]),reason:"Solo queda un candidato posible en esta casilla."};
    for(let u=0;u<m.units.length;u++)for(let v=1;v<=m.n;v++){const k=bit(v),cells=m.units[u].filter(i=>cs[i]&k);if(cells.length===1)return {technique:"hidden-single",rank:2,cell:cells[0],value:v,unit:u,reason:"Este número solo puede colocarse en una casilla de esta región, fila, columna o diagonal."}}
    for(let u=0;u<m.units.length;u++)for(let v=1;v<=m.n;v++){const k=bit(v),cells=m.units[u].filter(i=>cs[i]&k);if(cells.length<2)continue;
      for(const t of m.membership[cells[0]])if(t!==u&&cells.every(i=>m.membership[i].includes(t))){const remove=m.units[t].filter(i=>!m.units[u].includes(i)&&(cs[i]&k)).map(cell=>({cell,mask:k}));if(remove.length)return {technique:"locked-candidates",rank:3,unit:u,otherUnit:t,value:v,cells,remove,reason:"Todos los lugares posibles de este número coinciden en dos grupos; se elimina de las demás casillas del segundo grupo."}}
    }
    for(let u=0;u<m.units.length;u++){const cells=m.units[u].filter(i=>count(cs[i])===2);for(let a=0;a<cells.length;a++)for(let b=a+1;b<cells.length;b++){const x=cells[a],y=cells[b];if(cs[x]!==cs[y])continue;const mask=cs[x];const remove=m.units[u].filter(i=>i!==x&&i!==y&&(cs[i]&mask)).map(cell=>({cell,mask:cs[cell]&mask}));if(remove.length)return {technique:"naked-pair",rank:4,unit:u,cells:[x,y],remove,reason:"Estas dos casillas contienen los mismos dos candidatos; ningún otro lugar del grupo puede contenerlos."}}}
    return null;
  }
  function analyze(board,m){
    const b=[...board],cs=candidates(b,m);let rank=0,steps=0,score=0,trace=[];
    while(b.includes(0)&&steps<10000){
      if(b.some((v,i)=>!v&&!cs[i]))break;
      const s=nextStep(b,m,cs);if(!s)break;steps++;rank=Math.max(rank,s.rank);score+=s.rank;trace.push(s);
      if(s.cell!==undefined){b[s.cell]=s.value;cs[s.cell]=0;for(const i of m.peers[s.cell])cs[i]&=~bit(s.value)}
      else for(const e of s.remove)cs[e.cell]&=~e.mask;
    }
    const complete=!b.includes(0)&&solve(b,m,1).count===1;
    return {complete,rank,score,steps,trace,remaining:b.filter(v=>!v).length};
  }
  function pattern(m,rng){const {n,h,w}=m,rows=shuffle(range(n/h),rng).flatMap(g=>shuffle(range(h),rng).map(i=>g*h+i)),cols=shuffle(range(n/w),rng).flatMap(g=>shuffle(range(w),rng).map(i=>g*w+i)),nums=shuffle(range(n).map(i=>i+1),rng);return rows.flatMap(r=>cols.map(c=>nums[(r*w+Math.floor(r/h)+c)%n]))}
  function irregular(m,solution,rng){
    const reg=[...m.regions],n=m.n;
    const neighbors=i=>[i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(j=>j>=0&&j<m.len);
    const connected=k=>{const cells=range(m.len).filter(i=>reg[i]===k),seen=new Set([cells[0]]),queue=[cells[0]];for(let p=0;p<queue.length;p++)for(const j of neighbors(queue[p]))if(reg[j]===k&&!seen.has(j)){seen.add(j);queue.push(j)}return seen.size===n};
    let accepted=0;for(let t=0;t<250&&accepted<18;t++){const a=Math.floor(rng()*m.len),ra=reg[a],other=shuffle([...new Set(neighbors(a).map(j=>reg[j]).filter(x=>x!==ra))],rng);for(const rb of other){const b=range(m.len).find(i=>reg[i]===rb&&solution[i]===solution[a]&&neighbors(i).some(j=>reg[j]===ra));if(b===undefined)continue;reg[a]=rb;reg[b]=ra;if(connected(ra)&&connected(rb)){accepted++;break}reg[a]=ra;reg[b]=rb}}
    return {reg,accepted};
  }
  function generate({variant="classic",seed="1",targetRank=1}={}){
    if(!Number.isInteger(targetRank)||targetRank<1||targetRank>4)throw Error("Dificultad fuera del rango implementado");
    const rng=random(seed);let best=null;
    for(let attempt=0;attempt<8;attempt++){
      let m=model(variant),solution;
      if(variant==="diagonal"){const r=solve(Array(m.len).fill(0),m,1,rng);if(!r.solution)continue;solution=r.solution}
      else solution=pattern(m,rng);
      if(variant==="irregular"){const r=irregular(m,solution,rng);if(!r.accepted)continue;m=model(variant,r.reg)}
      const board=[...solution],minClues=Math.max(m.n,Math.floor(m.len*(targetRank===1?.40:targetRank===2?.34:.26)));
      let clues=m.len;
      for(const i of shuffle(range(m.len),rng)){if(clues<=minClues)break;const v=board[i];board[i]=0;
        const result=solve(board,m,2,null,30000);if(result.aborted||result.count!==1){board[i]=v;continue}
        const a=analyze(board,m);if(!a.complete||a.rank>targetRank){board[i]=v;continue}clues--;
      }
      const a=analyze(board,m),candidate={version:1,variant,seed:String(seed),size:m.n,regions:m.regions,board,solution,clues,rank:a.rank,score:a.score,targetRank,exactDifficulty:a.rank===targetRank};
      if(!best||candidate.rank>best.rank||(candidate.rank===best.rank&&candidate.score>best.score))best=candidate;
      if(candidate.exactDifficulty)break;
    }
    if(!best)throw Error("No se pudo generar un tablero válido");
    return best;
  }
  return {model,solve,candidates,nextStep,analyze,generate,variants:Object.keys(variants)};
}
const SudomintEngine=createSudomintEngine();
if(typeof module!=="undefined"&&module.exports)module.exports=SudomintEngine;
if(typeof globalThis!=="undefined")globalThis.SudomintEngine=SudomintEngine;

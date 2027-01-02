(()=>{
'use strict';
const player=null/*PLAYER*/,native=window.NativeChat,uid=()=>native?.annualUser?.()||'',yr=()=>Number(new Intl.DateTimeFormat('en-US',{year:'numeric',timeZone:'America/Bogota'}).format(new Date())),unlock=y=>Date.UTC(y,0,1,5);
let user=uid(),seq=0,year=yr(),peer=false,author='',other='',who='',frame=null,epoch=0,playing=null;
const requests=new Map(),el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
window.annualReply=(id,data,ok)=>{requests.get(id)?.(data,ok);requests.delete(id)};
function db(k,v,date=0){
 const id='a'+(++seq),me=user;
 return new Promise((resolve,reject)=>{
 if(!me||uid()!==me)return reject(Error('Inicia sesión en el chat.'));
 const timer=setTimeout(()=>{requests.delete(id);reject(Error('Sin confirmación de Firebase. Revisa tu conexión.'))},18000);
 requests.set(id,(data,ok)=>{clearTimeout(timer);try{if(!ok||me!==user)throw Error('No se pudo sincronizar. Revisa permisos o si la edición ya se publicó.');resolve(JSON.parse(data))}catch(e){reject(e)}});
 if(k.endsWith('/identity'))return native.annualIdentity(id,me,k.startsWith('peer/'),v?JSON.stringify(v):'');
 native.annual(id,me,k,v===undefined?'':JSON.stringify(v),date)
 })
}
const root=el('div');root.hidden=true;root.id='annualRoot';document.body.append(root);
const style=el('style');style.textContent=`
#annualRoot:not([hidden]){position:fixed;inset:0;z-index:2147483630;background:radial-gradient(ellipse at top,#532554,#180f25 63%);overflow:auto;color:#fff1df;padding:calc(14px + env(safe-area-inset-top)) 16px 42px;box-sizing:border-box;font:16px/1.45 GamePixel,monospace;text-align:left;touch-action:pan-y;overscroll-behavior:contain}
#annualRoot *{box-sizing:border-box;max-width:100%;white-space:normal;overflow-wrap:anywhere}
#annualRoot section{max-width:680px;margin:auto}
#annualRoot h2,#annualRoot h3{color:#ffda6d;margin:16px 0 10px;font:inherit;font-size:21px}
#annualRoot article,#annualRoot details{background:#2c1938;border:2px solid #a45886;padding:14px;margin:13px 0;box-shadow:4px 4px #100919}
#annualRoot button,#annualRoot input,#annualRoot textarea,#annualRoot select{display:block;position:static;min-height:42px;border:2px solid #974d82;margin:8px 0;padding:10px;font:inherit;color:#fff;background:#1b1227;width:100%;user-select:text}
#annualRoot button{background:#ffda70;color:#271430;box-shadow:3px 3px #a34472;cursor:pointer;user-select:none}
#annualRoot button:disabled{opacity:.6}
#annualRoot nav{display:flex;gap:9px;position:static}
#annualRoot nav button{background:#42234d;color:#ffaacf;font-size:14px}
#annualRoot p{color:#efc7e1;margin:9px 0;white-space:pre-wrap}
#annualRoot iframe{width:100%;height:calc(100dvh - 104px);border:0;display:block}
#annualRoot aside{color:#ffda70;position:sticky;bottom:0;background:#211630}
`;document.head.append(style);
let main,status;
function note(t){if(status){status.textContent=t;if(t)status.scrollIntoView?.({block:'nearest'})}}
function action(parent,t,fn){let b=el('button',t);b.type='button';b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){note(e.message)}finally{b.disabled=false}};parent.append(b);return b}
function field(box,label,val,cb,multi=false){const l=el('label',label),f=el(multi?'textarea':'input');f.value=val??'';f.oninput=()=>cb(f.value);l.append(f);box.append(l);return f}
function card(t){const b=el('article');b.append(el('h3',t));main.append(b);return b}
// Shared Ismamint controls. Native keyboard and photo permissions stay with the OS.
let dismissPanel=null;
function panel(title,setup){
 dismissPanel?.();
 return new Promise(resolve=>{
 const prior=document.activeElement,host=el('dialog');host.className='mintPicker';host.setAttribute('aria-label',title);
 const top=el('div'),body=el('div'),foot=el('div');top.className='mpTop';body.className='mpBody';foot.className='mpFoot';
 top.append(el('h2',title));host.append(top,body,foot);document.body.append(host);
 let closed=false;
 const finish=result=>{if(closed)return;closed=true;dismissPanel=null;host.close();host.remove();prior?.focus?.({preventScroll:true});resolve(result)};
 dismissPanel=()=>finish(null);
 action(top,'×',()=>finish(null)).setAttribute('aria-label','Cerrar');
 host.addEventListener('cancel',e=>{e.preventDefault();finish(null)});
 host.addEventListener('click',e=>{if(e.target===host)finish(null)});
 setup(body,foot,finish);host.showModal();
 })
}
function ask(message,ok='Confirmar'){return panel('Confirmar', (b,f,end)=>{b.append(el('p',message));action(f,'Cancelar',()=>end(null));action(f,ok,()=>end(true)).className='mpApply'})}
function pickOne(title,items,value){
 return panel(title,(body,foot,end)=>{
 const search=el('input');search.value='';search.placeholder='Buscar…';search.type='search';
 if(items.length>6)body.append(search);
 const group=el('div');group.className='mpList';body.append(group);
 const drawList=()=>{group.replaceChildren();for(const [key,t,disabled] of items){
 if(!String(t).toLowerCase().includes(search.value.trim().toLowerCase()))continue;
 const button=action(group,t,()=>end(key));button.disabled=!!disabled;button.setAttribute('aria-pressed',String(key)===String(value))}
 if(!group.children.length)group.append(el('p','Sin coincidencias.'))};search.oninput=drawList;drawList();
 })
}
const paintOptions=['#ffe36b','#ffaf62','#ff80bd','#ff526d','#bc9aff','#8194ff','#86d5ff','#7de9d6','#62ef8c','#fff2dd','#71466e','#482f5e','#31203d','#24213a','#160e23','#100f19'];
const validPaint=v=>/^#[a-f0-9]{6}$/i.test(v);
function paintPanel(title,original){
 return panel(title,(b,f,end)=>{
 let value=validPaint(original)?original:'#ff80bd';
 const sample=el('div'),hex=el('input'),colors=el('div'),bars=el('div');sample.className='mpSample';colors.className='mpColors';hex.maxLength=7;hex.setAttribute('aria-label','Código hexadecimal');hex.spellcheck=false;
 b.append(sample,colors,bars,hex);
 const controls=[],keys=[];
 const update=v=>{value=v.toLowerCase();sample.textContent='';sample.style.backgroundColor=value;hex.value=value.toUpperCase();controls.forEach(([bar,out],j)=>{bar.value=parseInt(value.slice(1+j*2,3+j*2),16);out.textContent=bar.value});keys.forEach(([k,c])=>k.setAttribute('aria-pressed',c===value))};
 for(const c of paintOptions){const k=action(colors,'',()=>update(c));keys.push([k,c]);k.style.backgroundColor=c;k.setAttribute('aria-label',c)}
 for(const name of ['Rojo','Verde','Azul']){
 const l=el('label',name),bar=el('input'),out=el('span');bar.type='range';bar.min=0;bar.max=255;l.append(bar,out);bars.append(l);controls.push([bar,out]);bar.oninput=()=>update('#'+controls.map(([v])=>Number(v.value).toString(16).padStart(2,'0')).join(''))}
 hex.oninput=()=>{const v='#'+hex.value.replace(/^#/,'');if(validPaint(v))update(v)};
 action(f,'Cancelar',()=>end(null));action(f,'Aplicar',()=>{if(!validPaint('#'+hex.value.replace(/^#/,''))){hex.focus();sample.textContent='Usa 6 dígitos hexadecimales';return}end(value)}).className='mpApply';update(value)
 })
}
function paintField(parent,label,value,apply){
 const btn=action(parent,'',async()=>{const next=await paintPanel(label,value);if(!next||!btn.isConnected)return;value=next;render();apply(value)});
 btn.className='paintField';const swatch=el('i'),code=el('small');btn.append(swatch,el('span',label),code);
 function render(){swatch.style.backgroundColor=value;code.textContent=value.toUpperCase()}render()
}
const baseBack=window.__goBack;
window.__goBack=function(...args){if(dismissPanel){dismissPanel();return true}if(!root.hidden){const btn=main?.querySelector('nav button');if(btn)btn.click();else close();return true}return baseBack?.apply(this,args)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dismissPanel&&!root.hidden){e.preventDefault();window.__goBack()}});
// Cover other sections that use standard single-selection/color fields too.
document.addEventListener('click',async e=>{
 const t=e.target;if(!t?.matches?.('select:not([multiple]),input[type=color]')||t.disabled||dismissPanel||t.closest('.mintPicker')||t.size>1)return;
 e.preventDefault();e.stopImmediatePropagation();
 const title=t.getAttribute('aria-label')||t.labels?.[0]?.firstChild?.textContent?.trim()?.slice(0,48)||'Personalizar';
 if(t.type==='color'){const v=await paintPanel(title,t.value);if(!v||!t.isConnected||v===t.value)return;t.value=v}
 else{const j=await pickOne(title,Array.from(t.options,(o,i)=>[i,o.text,o.disabled||o.parentElement.disabled]),t.selectedIndex);if(j==null||!t.isConnected||t.selectedIndex===j)return;t.selectedIndex=j}
 for(const k of ['input','change'])t.dispatchEvent(new Event(k,{bubbles:true}))
},true);

function close(){dismissPanel?.();epoch++;frame=playing=null;root.hidden=true;root.replaceChildren();playing=null}
function screen(title,back=home){
 dismissPanel?.();
 epoch++;frame=playing=null;root.hidden=false;root.replaceChildren();root.scrollTop=0;
 main=el('section');status=el('aside');status.setAttribute('role','status');const nav=el('nav');action(nav,'‹ Volver',back);action(nav,'Cerrar',close);main.append(nav,el('h2',title));root.append(main,status);return epoch
}

const sk=()=> 'ismamint.sudomint.v1.'+(user||'guest');
let sudokuTimer;
window.annualSudokuRead=()=>localStorage.getItem(sk());
window.annualStartSudoku=async start=>{
 const id=user;
 if(!id||window.annualSudokuRead())return start();
 let data;
 try{data=await db('me/sudoku_0000')}catch{if(id===user)await ask('No se pudo comprobar tu partida guardada. Intenta de nuevo con conexión.');return}
 if(id!==user)return;
 const legacy=localStorage.getItem('ismamint.sudomint.v1');
 if(data)localStorage.setItem(sk(),JSON.stringify(data));
 else if(legacy&&await ask('¿La partida anterior de Sudoku es tuya?')){window.annualSudokuSave(legacy);localStorage.removeItem('ismamint.sudomint.v1')}
 start()
};
window.annualSudokuSave=raw=>{
 localStorage.setItem(sk(),raw);clearTimeout(sudokuTimer);
 if(user)sudokuTimer=setTimeout(()=>backupSudoku(raw),1800)
};
let lastBackup='';
function backupSudoku(raw){
 const id=user;if(!id||!raw||lastBackup===id+raw)return;
 if(new Blob([raw]).size>=900000){console.warn('Sudomint: copia local, excede el tamaño remoto');return}
 db('me/sudoku_0000',JSON.parse(raw)).then(()=>{if(id===user)lastBackup=id+raw}).catch(()=>console.warn('Sudomint: copia local pendiente'))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)backupSudoku(window.annualSudokuRead())});
window.addEventListener('online',()=>backupSudoku(window.annualSudokuRead()));
window.annualSession=id=>{if(user===id)return;clearTimeout(sudokuTimer);close();user=id||'';year=yr();window.IsmaSudomint?.reset();inbox(true)};
async function profile(){
 const e=screen(peer?'Perfil':'Mi perfil',close),side=peer?'peer':'me';
 main.className='passport';
 main.querySelector('nav button:last-child').remove();
 const heading=main.querySelector('h2');main.querySelector('nav').append(heading);
 const [identity,p]=await Promise.all([db(side+'/identity'),db(side+'/profile_0000').then(v=>v||{})]);if(e!==epoch)return;
 const person=identity||{},display=person.name||who;
 let b=card('');b.replaceChildren();b.className='theme';
 b.style.setProperty('--tint',/^#[a-f0-9]{6}$/i.test(p.color)?p.color:'#ff94c7');
 const banner=el('div',p.banner||'');banner.className='cover';
 const pic=el('div',display.slice(0,1));pic.className='portrait';
 let photo=person.photo||'';
 function portrait(){pic.style.backgroundImage=/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(photo)?'url('+photo+')':'';pic.textContent=pic.style.backgroundImage?'':display.slice(0,1)}
 portrait();
 const title=el('h3',display);title.className='who';const mood=el('p',p.status||'');mood.className='mood';
 const identityBlock=el('div');identityBlock.className='identityBlock';
 const aurora=peer?user!=='MCbwjlCpBnhTHxfQTuvcOVWLN3w2':user==='MCbwjlCpBnhTHxfQTuvcOVWLN3w2';
 const city=aurora?'México':'Colombia';
 const time=new Intl.DateTimeFormat('es-CO',{timeZone:aurora?'America/Mexico_City':'America/Bogota',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
 const meta=el('div',city+'  ·  '+time);meta.className='place';
 identityBlock.append(title,meta);if(p.status)mood.textContent=p.status;
 b.append(banner,pic,identityBlock);if(p.status)b.append(mood);if(person.bio||p.about)b.append(el('p',person.bio||p.about));
 const facts=el('div');facts.className='facts';
 const now=new Date(Date.now()-5*3600000);
 const days=Math.floor((Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())-Date.UTC(2025,10,3))/86400000);
 for(const [label,value] of [['Cumpleaños',aurora?'20 de agosto':'26 de diciembre'],['Juntos desde','3 nov 2025'],['Nos conocimos','11 sep 2025'],['Tiempo juntos',days+' días']]){
 const item=el('div');item.append(el('small',label),el('span',value));facts.append(item)}
 b.append(facts);
 const links=el('nav');links.className='profileLinks';b.append(links);const details=el('details');details.className='knowledge';const header=el('summary','Conocimiento sobre '+(peer?author:other));details.append(header);b.append(details);const meter=el('strong','Consultando…');header.append(meter);const bar=el('div');bar.className='level';header.append(bar);
 if(peer){action(links,'Mi perfil',()=>openAnnual(false));action(links,'Archivos y chat',()=>{close();window.chatExtras()});action(links,'Test de '+other,()=>{year=yr();home()})}
 if(!peer){action(links,'Ver perfil de '+other,()=>openAnnual(true));action(links,'Mis tests',()=>{year=yr();home()});
 const d=el('details');d.className='editMe';d.append(el('summary','Editar mi perfil'));main.append(d);action(links,'Editar perfil',()=>{d.open=true;d.scrollIntoView?.({behavior:'smooth',block:'start'})});
 const name=field(d,'Nombre',display,()=>{});name.maxLength=40;name.addEventListener('input',()=>{title.textContent=name.value.trim()||display;pic.textContent=photo?'':title.textContent.slice(0,1)});
 const bio=field(d,'Descripción',person.bio||p.about||'',()=>{},true);bio.maxLength=160;
 field(d,'Estado',p.status,v=>{p.status=v;mood.textContent=v;if(!mood.isConnected)identityBlock.append(mood)}).maxLength=90;
 field(d,'Texto del banner',p.banner,v=>banner.textContent=p.banner=v).maxLength=42;
 paintField(d,'Color de perfil',p.color||'#ff94c7',v=>b.style.setProperty('--tint',p.color=v));
 const file=el('input');file.type='file';file.accept='image/*';d.append(el('p','Foto de perfil'),file);
 const save=action(d,'Guardar cambios',async()=>{
 if(!name.value.trim())throw Error('Escribe un nombre.');
 const payload={name:name.value.trim(),bio:bio.value,photo,style:{banner:p.banner||'',status:p.status||'',color:p.color||'#ff94c7'}};
 await db('me/identity',payload);if(e!==epoch)return;who=author=payload.name;await profile();note('Perfil actualizado')
 });
 file.onchange=async()=>{if(!file.files.length)return;save.disabled=true;try{photo=await window.annualPhoto(file.files[0]);portrait()}catch{note('No se pudo preparar la imagen.')}finally{save.disabled=false}};
 action(d,'Quitar foto',()=>{photo='';portrait()});
 }
 let found=false,unavailable=false;
 for(let y=yr();y>=2027;y--){
 const attempt=await db(side+'/attempt_'+y).catch(()=>{unavailable=true;return null});
 if(e!==epoch)return;
 if(!attempt?.done||!attempt.state?.answers?.length)continue;
 const n=attempt.state.answers.length,pct=Math.round(attempt.score*1000/n)/10;
 if(!found){
 meter.textContent=pct.toLocaleString('es-CO')+'%';
 bar.style.setProperty('--pct',pct+'%');
 header.append(el('small',attempt.score+' de '+n+' aciertos · '+y+'  ▾'));found=true;
 }
 const row=el('article');row.className='yearline';row.append(el('h3','Edición '+y+' · '+pct+'%'));for(const line of attempt.summary||[]){const r=el('p',line);row.append(r)}details.append(row);if(!peer){action(details,'Repetir '+y+' · sin cambiar la nota',async()=>{const q=await db('peer/test_'+y);year=y;if(q)play(q,null,false)});action(details,'Resultado de '+y,async()=>{const q=await db('peer/test_'+y);year=y;if(q)play(q,attempt.state,false)})}
 }
 if(!found){meter.textContent=unavailable?'Sin resultado disponible':'Sin evaluar';details.append(el('p','Aún no hay resultados oficiales disponibles.'))}
}
const calendar=()=>window.demoCalendar||new Date(Date.now()-18000000).toISOString().slice(0,7);
const allowed=y=>y===yr()+1||(y===yr()&&calendar().endsWith('-01'));
function arrows(box,y,years,change){
 const n=el('nav');n.className='yearSwitch';box.append(n);
 const j=years.indexOf(y);action(n,'◀',()=>change(years[j-1])).disabled=j<=0;n.append(el('strong',String(y)));action(n,'▶',()=>change(years[j+1])).disabled=j>=years.length-1
}
const backupKey=y=>'annual-attempt:'+user+':'+y;
function progress(y,remote){let local;try{local=JSON.parse(localStorage.getItem(backupKey(y))||'null')}catch{};if(remote?.done)return remote;if(!local)return remote;return local.done||!remote||local.state.answers.filter(v=>v!==null).length>=remote.state.answers.filter(v=>v!==null).length?local:remote}
const counts=q=>q.groups.reduce((s,g)=>s+g[1].length,0);
let ticket=0;
async function inbox(show=false){
 const id=++ticket,me=user,host=document.getElementById('p1');
 if(!host)return;
 document.getElementById('pendingQuiz')?.remove();
 if(!me)return;
 const box=el('div');box.id='pendingQuiz';host.prepend(box);
 for(let y=yr();y>=2027;y--){
 try{
 const [q,remote]=await Promise.all([db('peer/test_'+y),db('me/attempt_'+y)]);
 if(id!==ticket||me!==user)return;const a=progress(y,remote);
 if(!q)continue;
 if(a?.done){if(!remote?.done){const panel=el('article');panel.className='letterEvent';panel.append(el('h3','Resultado pendiente de sincronizar'));action(panel,'Guardar resultado',async()=>{await db('me/attempt_'+y,a);localStorage.removeItem(backupKey(y));inbox(false)});box.append(panel)}continue;}
 const seen='opened:'+me+':'+y;
 function paint(panel){
 panel.classList.add('letterEvent');
 const letter=el('div');letter.className='envelope';panel.append(letter,el('small','PARA TI  /  '+y),el('h3',q.author+' preparó un test para ti'),el('p',q.title),el('p',counts(q)+' preguntas · '+q.groups.length+' categorías'));
 if(a)panel.append(el('p',a.state.answers.filter(v=>v!==null).length+' de '+counts(q)+' respondidas'));
 action(panel,a?'Continuar':'Comenzar',async()=>{if(user!==me)return;year=y;await openAnnual(false,'launch')})
 }
 const tile=el('article');paint(tile);box.append(tile);
 if(show&&!localStorage.getItem(seen)&&!a&&root.hidden&&!document.hidden){
 screen('Nueva edición',close);main.replaceChildren();main.className='invitation';const panel=card('');panel.replaceChildren();paint(panel);action(panel,'Después',close);localStorage.setItem(seen,'1');show=false
 }
 }catch(err){console.warn('Edición no disponible',y)}
 }
}
window.checkInvitations=()=>inbox(true);setTimeout(()=>{if(user)inbox(true)},650);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)inbox(true)});window.addEventListener('focus',()=>inbox(true));
function home(){
 const e=screen('¿Cuánto me conoces?',close);if(!user){note('Inicia sesión en el chat para continuar.');return}
 year=Math.min(year,yr());
 arrows(main,year,Array.from({length:yr()-2026},(_,i)=>2027+i),v=>{year=v;home()});
 const b=card('Edición '+year),y=year;
 b.append(el('p','Consultando edición…'));
 Promise.all([db('peer/test_'+y),db('me/attempt_'+y)]).then(([q,remote])=>{const a=progress(y,remote);
 if(e!==epoch)return;b.querySelector('p').textContent=q?q.title:'No hay un test para ti en esta edición.';
 if(!q)return;
 if(a?.done){
 b.append(el('p','Resultado oficial · '+a.score+' de '+counts(q)));
 action(b,'Ver resultado',()=>play(q,a.state,false));
 action(b,'Repetir sin cambiar mi nota',()=>play(q,null,false))
 }else action(b,a?'Continuar':'Comenzar',()=>play(q,a?.state,true))
 }).catch(()=>{if(e===epoch)note('No se pudo consultar esta edición.')})
}
const draftKey=(y,me=user)=>'annual:'+me+':'+y;
const localDraft=y=>{try{return JSON.parse(localStorage.getItem(draftKey(y))||'null')}catch{return null}};
function newerDraft(a,b){return a&&(!b||(a._savedAt||0)>=(b._savedAt||0))?a:b}
const draftJobs=new Map();
function showSaved(key,t){const label=document.getElementById('draftSyncLabel');if(label?.draftKey===key)label.textContent=t}
function syncDraft(y,q,force=false){
 const me=user,key=draftKey(y),snapshot=JSON.stringify(q);let j=draftJobs.get(key);
 if(!j){j={queue:Promise.resolve(),timer:null};draftJobs.set(key,j)}
 clearTimeout(j.timer);
 function run(){j.queue=j.queue.catch(()=>{}).then(async()=>{if(user!==me||uid()!==me)throw Error('Sesión cambiada');await db('me/draft_'+y,JSON.parse(snapshot));});return j.queue}
 if(force)return run();
 j.timer=setTimeout(()=>{run().then(()=>{if(user===me&&localStorage.getItem(key)===snapshot)showSaved(key,window.demoCalendar?'Guardado en la demo':'Guardado en la nube')}).catch(()=>{if(user===me)showSaved(key,'Copia local · pendiente de sincronización')})},850)
}
function creator(){
 const e=screen('Hacer test',close);main.className='workshop yearChooser';
 const intro=card('Tus tests');intro.className='frontCover';
 intro.append(el('p','Prepara un test para '+other+'.'));
 for(const y of [yr(),yr()+1].filter(allowed)){
 const item=el('div');item.className='draftTile';intro.append(item);
 const info=el('div');info.className='draftTop';info.append(el('strong',String(y)),el('small',y===yr()?'Disponible en enero':'Abre el 1 de enero'));item.append(info);
 const name=el('h3','Nuevo test'),meta=el('p','Empieza con tus propias preguntas.');item.append(name,meta);
 const b=action(item,'Crear test ›',()=>edit(y));b.className='primaryStep';
 function render(q,p){if(e!==epoch)return;const locked=p&&y<=yr();const test=locked?p:q||p;
 if(test){name.textContent=test.title||'Sin título';meta.textContent=(locked?'Publicado':p?'Programado': 'Borrador')+' · '+test.groups.length+' categorías · '+counts(test)+' preguntas';b.textContent=locked?'Ver mi test ›':p?'Editar edición ›':'Continuar ›';if(test._savedAt){const when=el('small','Último cambio · '+new Date(test._savedAt).toLocaleString('es-CO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));meta.append(when)}}
 }
 render(localDraft(y),null);
 Promise.all([db('me/test_'+y).catch(()=>null),db('me/draft_'+y).catch(()=>null)]).then(([pub,remote])=>render(newerDraft(localDraft(y),remote),pub))
 }
 const archive=card('Ediciones anteriores');archive.className='pastTests';archive.hidden=true;
 for(let y=yr();y>=2027;y--)db('me/test_'+y).then(q=>{if(e===epoch&&q&&![yr(),yr()+1].filter(allowed).includes(y)){archive.hidden=false;action(archive,y+' · '+q.title,()=>play(q,null,false,creator))}}).catch(()=>{});
}
async function launch(){
 const y=year,e=epoch,[q,remote]=await Promise.all([db('peer/test_'+y),db('me/attempt_'+y)]);
 if(e!==epoch)return;const a=progress(y,remote);if(!q||a?.done)return home();play(q,a?.state,true)
}
async function openAnnual(view,tests=false){
 window.annualSession(uid());if(!user){home();return}
 const e=screen('Cargando perfil…',close);
 try{
 const [a,b]=await Promise.all([db('me/identity'),db('peer/identity')]);
 if(e!==epoch)return;
 author=a?.name||(user===A?'Aurora':'Ismael');other=b?.name||(user===A?'Ismael':'Aurora');
 peer=view;who=view?other:author;if(tests==='launch')await launch();else if(tests==='creator')creator();else if(tests)home();else await profile()
 }catch(err){note(err.message)}
}
window.annualOpen=openAnnual;
document.getElementById('quickGift').onclick=()=>window.IsmaGiftStudio.newGift();document.getElementById('annualCreator').onclick=()=>openAnnual(false,'creator');

document.getElementById('chat-profile-menu').onclick=()=>{if(!uid()){document.querySelector('[data-root=chat]')?.click();return}openAnnual(false)};
let lastPanel='';
new MutationObserver(()=>{
 const panel=document.querySelector('section.panel.on');
 if(!panel||lastPanel===panel.id)return;lastPanel=panel.id;
 if(panel.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 panel.animate([{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
}).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
function validate(q){
 const valid=s=>typeof s==='string'&&s.trim()&&s.length<=500;
 if(!valid(q.title)||!valid(q.author)||!q.groups.length||q.categoryMessages.length!==11||q.globalMessages.length!==22||![...q.categoryMessages,...q.globalMessages].every(s=>typeof s==='string'&&s.length<=500))throw Error('Revisa título, categorías y mensajes.');
 for(const [label,rows] of q.groups){
 if(!valid(label)||!rows.length)throw Error('Falta el nombre o una pregunta de categoría.');
 for(const row of rows)if(row.length<3||row.length>5||!row.every(valid)||new Set(row.slice(1).map(x=>x.trim().toLowerCase())).size!==row.length-1)throw Error('Revisa las opciones de '+row[0]+'. Deben ser distintas y estar completas.')
 }
 for(const [,rows,meta] of q.groups)if(meta?.some((x,j)=>x&&(x.right===0||x.right>=rows[j]?.length)))throw Error('Marca la respuesta correcta.');
 if(new TextEncoder().encode(JSON.stringify(q)).length>930000)throw Error('El test supera el espacio de almacenamiento de Firebase. Reduce la extensión de los textos.');
 for(const [m,n] of [[q.messages,counts(q)],...q.groups.map(g=>[g[3],g[1].length])])if(m?.mode==='range'){
 let last=-1;for(const r of [...(m.range||[])].sort((a,b)=>a.min-b.min)){if(r.min===''||r.max===''||!Number.isInteger(+r.min)||!Number.isInteger(+r.max)||+r.min<=last||+r.max>n||+r.max<+r.min)throw Error('Revisa los rangos de mensajes. No deben cruzarse.');last=+r.max}}
 
}
async function edit(y){
 if(!allowed(y))return creator();
 const back=()=>creator(y),e=screen('Mi test · '+y,back),key='me/draft_'+y,local='annual:'+user+':'+y;
 const existing=await db('me/test_'+y).catch(()=>null);
 if(epoch!==e)return;
 if(existing&&y<=yr()){const c=card(existing.title);c.append(el('p','Edición abierta. Las preguntas ya están fijas.'));action(c,'Ver mi test',()=>play(existing,null,false,back));return}
 const blank=()=>({author,title:'¿Cuánto me conoces?',groups:[],categoryMessages:Array(11).fill(''),globalMessages:Array(22).fill(''),custom:true,design:{},messages:{}});
 let q=newerDraft(localDraft(y),await db(key).catch(()=>null))||existing||blank();
 if(epoch!==e)return;
 
 let page=0,g=0,i=0,target=-1,folderView='grid',moveFrom=-1,suppressed=-1,messageOffset=0;const editOwner=user;
 const folderStyle=cat=>{const x=cat[4]||{};return {color:/^#[0-9a-f]{6}$/i.test(x.color||'')?x.color:'#ffdc79',icon:['plain','heart','star','game','book','plus'].includes(x.icon)?x.icon:'plain'}};
 function folderArt(icon){const a=el('span');a.className='folderPixel';a.setAttribute('aria-hidden','true');const x=el('i');x.className='folderSymbol '+icon;a.append(x);return a}
 function openFolder(j){g=j;i=0;moveFrom=-1;folderView='folder';save();draw()}
 function questionProblem(cat,k){
 const r=cat[1][k],right=cat[2]?.[k]?.right??1;
 if(!r||r.some(v=>!v.trim()))return 'Completa la pregunta y todas sus opciones.';
 if(new Set(r.slice(1).map(v=>v.trim().toLowerCase())).size!==r.length-1)return 'Hay dos opciones iguales. Cambia una.';
 if(!Number.isInteger(right)||right<1||right>=r.length)return 'Elige la respuesta correcta.';
 return ''
 }
 function backStep(){if(page===0)return back();if(page===1){if(folderView==='question'){folderView='folder';save();draw();return}if(folderView==='folder'||moveFrom>=0){folderView='grid';moveFrom=-1;save();draw();return}return go(0)}if(page===2||page===3)return go(5);if(page===4){folderView='grid';return go(1)}return go(1)}
 
 const fold=(b,t)=>{const f=el('details');f.append(el('summary',t));b.append(f);return f};
 function go(v){save();page=v;moveFrom=-1;draw()}
 function problem(){
 if(!q.title.trim())return [0,0,0,'Escribe un título.'];
 if(!q.groups.length)return [1,0,0,'Crea una categoría para empezar.','grid'];
 for(const [j,cat] of q.groups.entries()){
 if(!cat[0].trim())return [1,j,0,'Ponle nombre a la categoría.','folder'];
 if(!cat[1].length)return [1,j,0,'Agrega una pregunta.','folder'];
 for(const [k,row] of cat[1].entries()){
 const issue=questionProblem(cat,k);if(issue)return [1,j,k,issue,'question'];
 }}}
 function review(){const issue=problem();if(issue){[page,g,i]=issue;folderView=issue[4]||'grid';draw();note(issue[3]);return}go(4)}

 let lastVersion=JSON.stringify(q);
 const save=()=>{if(user!==editOwner)return;q.author=author;const before=JSON.stringify(q);if(before===lastVersion)return;q._savedAt=Date.now();const next=JSON.stringify(q);try{localStorage.setItem(local,next);lastVersion=next;showSaved(local,'Guardando…')}catch{note('Sin espacio local. Guarda el borrador antes de salir.')}syncDraft(y,q)};
 function redrawHere(){const pos=root.scrollTop;const open=[...main.querySelectorAll('details')].map(d=>d.open);draw();main.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);root.scrollTop=pos}
 function choose(b,label,items,value,cb){
 const group=el('div');group.className='mintChoice';group.append(el('small',label));b.append(group);
 if(items.length>4){const current=items.find(it=>String(it[0])===String(value));action(group,(current?.[1]||'Elegir')+'  ›',async()=>{const v=await pickOne(label,items,value);if(v==null||!group.isConnected)return;cb(String(v));save();redrawHere()});return}
 const buttons=el('div');group.append(buttons);
 for(const [v,name] of items){const btn=action(buttons,name,()=>{if(String(value)===String(v))return;cb(String(v));save();redrawHere()});btn.setAttribute('aria-pressed',String(value)===String(v))}
 }
 function input(b,t,o,k,m=false){const f=field(b,t,o[k],v=>o[k]=v,m);f.maxLength=500;f.placeholder=({'Nombre de la categoría':'Ej. Nuestra historia','Enunciado':'¿Dónde nos conocimos?','Dedicatoria':'Algo que quieras decirle…','Bienvenida':'¿Cuánto me conoces?','Texto del botón':'Jugar'})[t]||'';return f}
 function group(){return ['',[],[],{}]}
 function move(arr,j,d){arr.splice(j+d,0,arr.splice(j,1)[0])}
 function draw(){
 screen('Mi test · '+y,backStep);main.className='workshop';main.oninput=save;
 const tabs=el('nav');tabs.className='workTabs';main.append(tabs);
 for(const [j,t] of [[0,'Portada'],[1,'Categorías'],[5,'Estilo'],[4,'Revisar']]){const z=action(tabs,t,()=>{if(j===4)return review();if(j===1)folderView='grid';go(j)});if(page===j||j===5&&[2,3].includes(page))z.className='chosen'}
 const info=el('small',q.groups.length+(q.groups.length===1?' categoría':' categorías')+' · '+counts(q)+(counts(q)===1?' pregunta':' preguntas'));info.className='draftCount';main.append(info);const sync=el('small','Guardado automático');sync.draftKey=local;sync.id='draftSyncLabel';sync.className='syncLabel';main.append(sync);
 q.design??={};q.messages??={};const d=q.design;
 if(!page){
 const cover=card('Para '+other);cover.className='frontCover';
 input(cover,'Título',q,'title');input(cover,'Dedicatoria',q,'dedication',true);
 const extra=fold(cover,'Personalizar bienvenida');input(extra,'Bienvenida',q,'intro');input(extra,'Texto del botón',q,'start');
 action(cover,q.groups.length?'Continuar con las categorías ›':'Crear mis categorías ›',()=>{folderView='grid';go(1)}).className='primaryStep';
 const b=fold(cover,'Opciones del borrador');
 if(y>2027)for(const full of [false,true])action(b,full?'Copiar mi test anterior':'Usar solo mi diseño anterior',async()=>{
 const old=await db('me/test_'+(y-1));if(!old)throw Error('No tienes una edición anterior.');
 if(full){if(!await ask('¿Reemplazar el borrador con tu edición anterior?'))return;q=structuredClone(old);g=i=0;target=-1}else q.design=old.design||{};save();draw()});
 action(b,'Empezar desde cero',async()=>{if(await ask('¿Borrar este borrador?')){q=blank();g=i=0;target=-1;save();draw()}})
 }
 if(page===1&&folderView==='grid'){
 const b=card('Categorías');b.className='foldersPanel';
 if(!q.groups.length)b.append(el('p','Crea tu primera carpeta y agrega las preguntas que quieras.'));
 else b.append(el('p',moveFrom>=0?'Elige la nueva posición de la carpeta seleccionada.':'Abre una carpeta para editarla. Mantén presionado para moverla.'));
 if(moveFrom>=0)action(b,'Cancelar cambio de orden',()=>{moveFrom=-1;draw()});
 const list=el('div');list.className='folderGrid';b.append(list);
 q.groups.forEach((cat,j)=>{
 const [t,r]=cat,complete=r.filter((_,k)=>!questionProblem(cat,k)).length,style=folderStyle(cat);
 const button=action(list,'',()=>{if(suppressed===j){suppressed=-1;return}if(moveFrom>=0){const from=moveFrom;moveFrom=-1;if(from!==j){move(q.groups,from,j-from);target=-1;save()}draw();return}openFolder(j)});
 button.className='folderTile'+(moveFrom===j?' moving':'');button.style.setProperty('--folder-ink',style.color);
 const art=folderArt(style.icon);const badge=el('span',!t.trim()?'Sin nombre':r.length?complete===r.length?'Completa':(r.length-complete)+' pendientes':'Vacía');badge.className='folderStatus '+(t.trim()&&r.length&&complete===r.length?'ready':'');
 button.append(art,el('strong',t||'Sin nombre'),el('small',r.length+' '+(r.length===1?'pregunta':'preguntas')),badge);
 button.setAttribute('aria-label',(t||'Sin nombre')+', '+r.length+' preguntas'+(moveFrom>=0?', mover aquí':''));
 let timer=null,sx=0,sy=0,held=false;
 const cancel=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
 button.addEventListener('pointerdown',ev=>{if(moveFrom>=0||ev.button>0)return;sx=ev.clientX;sy=ev.clientY;held=false;timer=setTimeout(()=>{held=true;moveFrom=j;suppressed=j;button.classList.add('moving');const p=b.querySelector('p');if(p)p.textContent='Toca otra carpeta para mover esta a su posición.';},480)});
 button.addEventListener('pointermove',ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>12)cancel()});
 button.addEventListener('pointerup',()=>{cancel();if(held)setTimeout(()=>{if(suppressed===j)suppressed=-1},350)});
 button.addEventListener('pointercancel',cancel);button.addEventListener('pointerleave',cancel);button.addEventListener('contextmenu',ev=>ev.preventDefault());
 });
 const add=action(list,'',()=>{moveFrom=-1;g=q.groups.push(['',[],[],{},{}])-1;i=0;folderView='folder';save();draw();main.querySelector('input')?.focus?.()});
 add.className='folderTile addFolder';add.setAttribute('aria-label','Crear categoría');add.append(folderArt('plus'),el('strong','Crear categoría'),el('small','Nueva carpeta'));
 if(q.groups.length)action(main,'Revisar test ›',review).className='primaryStep';
 }
 if(page===1&&folderView!=='grid'){
 const cat=q.groups[g];
 if(!cat){folderView='grid';draw();return}
 const rows=cat[1],meta=cat[2]??=[];rows.forEach((r,j)=>meta[j]??={});
 const strip=el('div');strip.className='folderPath';main.append(strip);action(strip,'‹ Categorías',()=>{folderView='grid';moveFrom=-1;draw()});
 if(folderView==='question')action(strip,'‹ '+(cat[0]||'Carpeta'),()=>{folderView='folder';save();draw()});
 const add=()=>{i=rows.push(['','',''])-1;meta[i]={right:0};folderView='question';save();draw();main.querySelector('textarea')?.focus?.()};
 if(folderView==='folder'){
 const b=card('');b.className='folderDetail';
 const hero=el('div');hero.className='folderHero';const config=folderStyle(cat);hero.style.setProperty('--folder-ink',config.color);hero.append(folderArt(config.icon),el('div'));const text=hero.children[1];text.append(el('h3',cat[0]||'Nueva categoría'),el('small',rows.length+' '+(rows.length===1?'pregunta':'preguntas')));b.replaceChildren(hero);
 const name=input(b,'Nombre de la categoría',cat,0);name.addEventListener('input',()=>text.children[0].textContent=name.value||'Nueva categoría');
 const settings=fold(b,'Personalizar carpeta');const colours=el('div');colours.className='folderSwatches';settings.append(el('p','Color'),colours);
 for(const [label,color] of [['Amarillo','#ffdc79'],['Rosa','#ff9fcb'],['Lavanda','#b8a1f5'],['Durazno','#ffb29a'],['Azul','#91c5ed'],['Blanco','#f6e5ce']]){
 const k=action(colours,label,()=>{cat[4]??={};cat[4].color=color;save();redrawHere()});k.className='folderSwatch'+(config.color===color?' chosen':'');k.style.setProperty('--swatch',color);k.setAttribute('aria-label',label);k.textContent=config.color===color?'✓':''
 }
 const icons=el('div');icons.className='folderIcons';settings.append(el('p','Sprite'),icons);
 for(const [label,id] of [['Carpeta','plain'],['Corazón','heart'],['Estrella','star'],['Juego','game'],['Libro','book']]){
 const k=action(icons,label,()=>{cat[4]??={};cat[4].icon=id;save();redrawHere()});k.className=config.icon===id?'chosen':'';k.replaceChildren(folderArt(id),el('small',label));k.style.setProperty('--folder-ink',config.color)
 }
 const tools=el('nav');fold(b,'Organizar categoría').append(tools);
 for(const [delta,label] of [[-1,'Mover antes'],[1,'Mover después']])if(q.groups[g+delta])action(tools,label,()=>{move(q.groups,g,delta);g+=delta;target=-1;save();draw()});
 if(q.groups.length>1)action(tools,'Cambiar posición',()=>{moveFrom=g;folderView='grid';draw()});
 action(tools,'Duplicar',()=>{const copy=structuredClone(cat);copy[0]+=' (copia)';g=q.groups.push(copy)-1;i=0;save();draw()});
 action(tools,'Eliminar carpeta',async()=>{if(await ask('¿Eliminar la categoría y todas sus preguntas?')){q.groups.splice(g,1);target=-1;g=i=0;folderView='grid';moveFrom=-1;save();draw()}});
 const list=card('Preguntas');list.className='folderQuestionList';
 if(!rows.length)list.append(el('p','Esta carpeta todavía está vacía.'));
 const search=el('input');search.type='search';search.placeholder='Buscar pregunta';search.setAttribute('aria-label','Buscar preguntas en esta carpeta');if(rows.length>5)list.append(search);
 const items=el('div');items.className='questionFiles';list.append(items);
 function renderFiles(filter=''){
 items.replaceChildren();let visible=0;const needle=filter.trim().toLowerCase();
 rows.forEach((r,j)=>{if(needle&&!r[0].toLowerCase().includes(needle))return;visible++;const complete=!questionProblem(cat,j);const button=action(items,'',()=>{i=j;folderView='question';draw()});button.className='questionFile';const art=el('span');art.className='filePixel';const name=el('div');name.append(el('strong',(j+1)+'. '+(r[0]||'Pregunta sin título')),el('small',(r.length-1)+' opciones · '+(complete?'Completa':'Pendiente')));const flag=el('span',complete?'✓':'!');flag.className=complete?'fileReady':'filePending';button.append(art,name,flag);button.setAttribute('aria-label',(r[0]||'Pregunta '+(j+1))+(complete?', completa':', pendiente'))});
 if(needle&&!visible)items.append(el('p','No encontramos preguntas con esa búsqueda.'));
 }
 search.oninput=event=>{event?.stopPropagation?.();renderFiles(search.value)};renderFiles();
 action(list,'+ Agregar pregunta',add).className='primaryStep';
 action(main,'Volver a categorías',()=>{folderView='grid';save();draw()});
 }else{
 if(!rows[i]){folderView='folder';draw();return}
 const row=rows[i],x=meta[i],c=card('Pregunta '+(i+1)+' de '+rows.length);c.className='questionCard';input(c,'Enunciado',row,0,true);
 const pager=el('nav');pager.className='filePager';c.append(pager);
 action(pager,'‹ Anterior',()=>{i--;save();draw()}).disabled=i===0;
 pager.append(el('strong',(i+1)+' / '+rows.length));action(pager,'Siguiente ›',()=>{i++;save();draw()}).disabled=i===rows.length-1;
 c.append(el('p','Escribe las opciones y toca la letra de la correcta.'));
 const keys=[];
 for(let j=1;j<row.length;j++){
 const line=el('div');line.className='optionLine';c.append(line);
 const k=action(line,String.fromCharCode(64+j),()=>{x.right=j;save();mark()});keys.push(k);const opt=input(line,'Opción '+j,row,j);opt.placeholder='Opción '+j;k.setAttribute('aria-label','Marcar opción '+j+' como correcta');
 if(row.length>3)action(line,'×',()=>{row.splice(j,1);if(x.right===j)x.right=0;else if(x.right>j)x.right--;save();redrawHere()})
 }
 function mark(){keys.forEach((k,j)=>{const on=(x.right??1)===j+1;k.className=on?'chosen':'';k.setAttribute('aria-pressed',on);k.textContent=String.fromCharCode(65+j)+(on?' ✓':'')})}mark();
 if(row.length<5)action(c,'+ Opción',()=>{row.push('');save();redrawHere();main.querySelectorAll('.optionLine input')[row.length-2]?.focus()});
 const more=fold(c,'Mensaje y explicación opcionales');input(more,'Mensaje al responder',x,'note');input(more,'Explicación',x,'why',true);
 const organize=fold(c,'Organizar pregunta'),n=el('nav');organize.append(n);
 for(const delta of [-1,1])if(rows[i+delta])action(n,delta<0?'Mover antes':'Mover después',()=>{for(const arr of [rows,meta])move(arr,i,delta);i+=delta;save();draw()});
 action(n,'Duplicar pregunta',()=>{rows.splice(i+1,0,structuredClone(row));meta.splice(i+1,0,structuredClone(x));i++;save();draw()});
 if(q.groups.length>1){action(organize,'Mover a otra carpeta ›',async()=>{const j=await pickOne('Mover a carpeta',q.groups.map(([title],j)=>[j,title||'Carpeta sin nombre']).filter(([j])=>j!==g),null);if(j==null||!organize.isConnected)return;if(j===g||!q.groups[j])return;const next=q.groups[j];next[2]??=[];next[1].forEach((_,k)=>next[2][k]??={});const idx=next[1].length;next[1].push(row);next[2][idx]=x;rows.splice(i,1);meta.splice(i,1);g=j;i=idx;save();draw()})}

 action(n,'Eliminar pregunta',async()=>{if(await ask('¿Eliminar esta pregunta?')){rows.splice(i,1);meta.splice(i,1);i=0;folderView='folder';save();draw()}});
 const done=()=>{const issue=questionProblem(cat,i);if(issue){note(issue);return false}return true};
 action(c,'Guardar y volver a carpeta',()=>{if(!done())return;save();folderView='folder';draw()}).className='primaryStep';
 action(c,'Guardar y agregar otra',()=>{if(done())add()});
 }
 }
 if(page===4){
 const b=card(q.title);b.className='frontCover';
 b.append(el('p',y===yr()?'Para '+other+' · Disponible al publicar':'Para '+other+' · 1 de enero de '+y));
 q.groups.forEach(([t,r],j)=>{action(b,t+' · '+r.length+' ›',()=>{g=j;i=0;folderView='folder';go(1)}).className='reviewItem'});
 }
 if(page===5){const b=card('Personalización');action(b,'Colores, sonidos y efectos ›',()=>go(2)).className='designChoice';action(b,'Mensajes según el puntaje ›',()=>go(3)).className='designChoice';action(main,'Revisar test ›',review).className='primaryStep'}
 if(page===2){
 const b=card('Vista previa'),demo=el('div');b.className='liveCard';demo.className='miniScene';b.append(demo);
 let hit=true;
 function refresh(){
 demo.className='miniScene '+(d.scene||'ciudad');demo.style.setProperty('--accent',d.primary||'#ffe36b');demo.style.setProperty('--second',d.secondary||'#ff80bd');demo.style.setProperty('--sky',d.background||'#160e23');
 const seal=el('b',hit?d.yes||'TRUE':d.no||'FALSE');seal.style.color=hit?d.ink||'#62ef8c':d.bad||'#ff626f';
 const level=el('div');level.className='level';level.style.setProperty('--pct',hit?'75%':'45%');level.classList.add(d.meter==='continuo'?'solidBar':'pixelBar');
 demo.replaceChildren(el('strong',q.intro||q.title),el('p','Medidor de conocimiento'),level,seal)
 }
 refresh();
 const tryRow=el('nav');b.append(tryRow);
 for(const [t,v] of [['Acierto',true],['Error',false]])action(tryRow,t,()=>{hit=v;refresh();if(d.motion!=='reducido'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)demo.querySelector('b').animate([{transform:'scale(2.5) rotate(-8deg)',opacity:0},{transform:'scale(.8)'},{transform:'scale(1) rotate(-6deg)'}],d.speed==='rápido'?180:360)});
 const theme=card('Paletas');const palettes=el('div');palettes.className='themeRow';theme.append(palettes);
 for(const [t,primary,secondary,background] of [['Ismamint','#ffe36b','#ff80bd','#160e23'],['Cerezo','#ffc9e5','#ffa4cd','#35152e'],['Lunar','#b7e5ff','#c1a1ff','#111531'],['Ocaso','#ffce72','#ff927a','#301730']]){
 const k=action(palettes,'',()=>{Object.assign(d,{primary,secondary,background});save();redrawHere()});const strip=el('i');strip.style.background='linear-gradient(90deg,'+primary+' 33%,'+secondary+' 33% 66%,'+background+' 66%)';k.append(strip,el('span',t));k.setAttribute('aria-pressed',(d.primary||'#ffe36b')===primary&&(d.secondary||'#ff80bd')===secondary&&(d.background||'#160e23')===background)}
 for(const [k,t,v] of [['primary','Principal','#ffe36b'],['secondary','Secundario','#ff80bd'],['background','Fondo','#160e23']])paintField(theme,t,d[k]||v,c=>{d[k]=c;save();refresh();for(const btn of palettes.children)btn.setAttribute('aria-pressed','false')});
 const stamps=card('Sellos');
 for(const [k,t,color,defaultColor,txt] of [['yes','Acierto','ink','#62ef8c','TRUE'],['no','Error','bad','#ff626f','FALSE']]){
 const f=input(stamps,'Texto de '+t.toLowerCase(),d,k);f.placeholder=txt;f.maxLength=9;f.addEventListener('input',()=>{hit=k==='yes';refresh()});paintField(stamps,'Color de '+t.toLowerCase(),d[color]||defaultColor,c=>{hit=k==='yes';d[color]=c;save();refresh()})}
 const prefs=card('Experiencia');
 for(const [k,t,opts] of [['scene','Escenario',['Ciudad','Espacio','Atardecer','Noche']],['meter','Medidor',['Segmentos','Continuo']],['sound','Sonido',['Arcade','Suave','Silencio']],['motion','Movimiento',['Normal','Reducido']],['speed','Ritmo',['Normal','Rápido']],['order','Opciones',['Aleatorias','En orden']]])choose(prefs,t,opts.map(v=>[v.toLowerCase(),v]),d[k]||opts[0].toLowerCase(),v=>d[k]=v);
 action(prefs,'Restablecer diseño',async()=>{if(await ask('¿Volver al diseño original? Las preguntas y mensajes se conservan.','Restablecer')){q.design={};save();draw()}})
 }
 if(page===3){
 const b=card('Mensajes personales');
 choose(b,'Resultados',[[-1,'Todo el test'],...q.groups.map(([t],j)=>[j,t||'Categoría '+(j+1)])],target,v=>{target=+v;messageOffset=0});
 const m=target<0?q.messages:(q.groups[target][3]??={}),total=target<0?counts(q):q.groups[target][1].length;
 choose(b,'Tipo',[['simple','Por porcentaje'],['exact','Por aciertos'],['range','Mis rangos']],m.mode||'simple',v=>{m.mode=v;messageOffset=0});
 b.append(el('p','Si dejas un espacio vacío, solo se mostrará el puntaje.'));
 const mode=m.mode||'simple',arr=m[mode]??=[];
 if(mode==='range'){
 arr.forEach((r,j)=>{const line=el('nav');b.append(line);for(const [k,t] of [['min','Desde'],['max','Hasta']]){const f=input(line,t,r,k);f.type='number';f.min=0;f.max=total}input(b,'Mensaje',r,'text');action(b,'Eliminar rango',()=>{arr.splice(j,1);save();draw()})});
 action(b,'+ Rango de aciertos',()=>{const min=arr.length?+arr.at(-1).max+1:0;if(min>total)throw Error('Ajusta el rango anterior.');arr.push({min,max:total,text:''});save();draw()})
 }else if(mode==='exact'){
 messageOffset=Math.max(0,Math.min(messageOffset,Math.floor(total/20)*20));const till=Math.min(total,messageOffset+19);
 b.append(el('p','Mensajes '+messageOffset+' a '+till+' de '+total+' aciertos'));
 for(let j=messageOffset;j<=till;j++)input(b,j+' de '+total,arr,j);
 if(total>19){const n=el('nav');n.className='filePager';b.append(n);action(n,'‹ Anterior',()=>{messageOffset-=20;draw()}).disabled=messageOffset===0;n.append(el('strong',(Math.floor(messageOffset/20)+1)+' / '+(Math.floor(total/20)+1)));action(n,'Siguiente ›',()=>{messageOffset+=20;draw()}).disabled=till===total}
 }else ['0–24 %','25–49 %','50–74 %','75–99 %','100 %'].forEach((t,j)=>input(b,t,arr,j))
 }
 if(page===2||page===3)action(main,'Guardar y volver a personalización',()=>go(5)).className='primaryStep';
 const foot=el('nav');foot.className='actions';main.append(foot);
 action(foot,'Guardar borrador',async()=>{save();await syncDraft(y,q,true);showSaved(local,window.demoCalendar?'Guardado en la demo':'Borrador guardado en la nube')});
 if(page!==4)return; action(foot,'Probar',()=>{validate(q);save();play(q,null,false,()=>edit(y))});
 action(main,y>yr()?'Programar para enero de '+y:'Publicar para '+other,async()=>{
 if(!allowed(y)||existing&&y===yr())throw Error('Esta edición ya se cerró.');
 validate(q);save();if(!await ask(y===yr()?'Se abrirá ahora y quedará fija. ¿Publicar?':'¿Guardar esta versión para enero de '+y+'?'))return;
 await syncDraft(y,q,true);await db('me/test_'+y,q,unlock(y));back();note(y===yr()?'Test publicado':'Edición programada')
 })
 }
 draw()
}
function play(q,resume,official,back=home){
 validate(q);screen(q.title+(official?'':' · Vista sin puntaje oficial'),back);
 main.className='playing';frame=el('iframe');frame.title=q.title;frame.setAttribute('sandbox','allow-scripts');main.append(frame);
 playing=official?{q,year,owner:user,queue:Promise.resolve()}:null;
 const pack=JSON.stringify({...q,author:q.author||author,resume}).replace(/</g,'\\u003c');
 frame.srcdoc=player.replace('__PACK__',()=>pack)
}
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow)return;
 if(e.data?.annualExit){main.querySelector('nav button').click();return}
 if(!playing||!e.data?.annual)return;
 const session=playing,{q,year:y}=session,state=e.data.state;
 const done=state.page==='result',score=state.answers.filter(v=>v===0).length;
 let off=0;const summary=q.groups.map(([name,rows])=>{let c=state.answers.slice(off,off+rows.length).filter(x=>x===0).length;off+=rows.length;return name+' · '+c+'/'+rows.length});
 const data={state,done,score,summary},current=frame;
 const backup='annual-attempt:'+user+':'+y;
 try{localStorage.setItem(backup,JSON.stringify(data))}catch{}
 if(done)playing=null;
 session.queue=session.queue.catch(()=>{}).then(()=>{if(user!==session.owner||uid()!==session.owner)throw Error('La sesión cambió.');return db('me/attempt_'+y,data)}).then(()=>{inbox(false);if(localStorage.getItem(backup)===JSON.stringify(data))localStorage.removeItem(backup)}).catch(err=>{if(current===frame)note(err.message)})
});
})();

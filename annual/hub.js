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
function note(t){if(status)status.textContent=t}
function action(parent,t,fn){let b=el('button',t);b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){note(e.message)}finally{b.disabled=false}};parent.append(b);return b}
function field(box,label,val,cb,multi=false){const l=el('label',label),f=el(multi?'textarea':'input');f.value=val??'';f.oninput=()=>cb(f.value);l.append(f);box.append(l);return f}
function card(t){const b=el('article');b.append(el('h3',t));main.append(b);return b}
function close(){epoch++;frame=playing=null;root.hidden=true;root.replaceChildren();playing=null}
function screen(title,back=home){
 epoch++;frame=playing=null;root.hidden=false;root.replaceChildren();root.scrollTop=0;
 main=el('section');status=el('aside');const nav=el('nav');action(nav,'‹ Volver',back);action(nav,'Cerrar',close);main.append(nav,el('h2',title));root.append(main,status);return epoch
}
const prev=window.__goBack;window.__goBack=()=>{if(root.hidden)return prev?.();main.querySelector('nav button').click();return true};
const sk=()=> 'ismamint.sudomint.v1.'+(user||'guest');
let sudokuTimer;
window.annualSudokuRead=()=>localStorage.getItem(sk());
window.annualStartSudoku=async start=>{
 const id=user;
 if(!id||window.annualSudokuRead())return start();
 let data;
 try{data=await db('me/sudoku_0000')}catch{if(id===user)alert('No se pudo comprobar tu partida guardada. Intenta de nuevo con conexión.');return}
 if(id!==user)return;
 const legacy=localStorage.getItem('ismamint.sudomint.v1');
 if(data)localStorage.setItem(sk(),JSON.stringify(data));
 else if(legacy&&confirm('¿La partida anterior de Sudoku es tuya?')){window.annualSudokuSave(legacy);localStorage.removeItem('ismamint.sudomint.v1')}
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
window.annualSession=id=>{if(user===id)return;document.getElementById('annualNotice')?.setAttribute('hidden','');document.getElementById('annualPending')?.setAttribute('hidden','');clearTimeout(sudokuTimer);close();user=id||'';year=yr();window.IsmaSudomint?.reset()};
async function profile(){
 const e=screen(peer?'Perfil':'Mi perfil',close),side=peer?'peer':'me';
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
 b.append(banner,pic,title,mood,el('p',person.bio||p.about||''));
 const links=el('nav');b.append(links);const details=el('details');details.className='knowledge';const header=el('summary','Conocimiento sobre '+(peer?author:other));details.append(header);b.append(details);const meter=el('strong','Consultando…');header.append(meter);const bar=el('div');bar.className='level';header.append(bar);
 if(peer){action(links,'Archivos y chat',()=>{close();window.chatExtras()});action(links,'Tests anuales',()=>home(true))}
 if(!peer){
 const d=el('details');d.append(el('summary','Editar perfil'));main.append(d);
 const name=field(d,'Nombre',display,()=>{});name.maxLength=40;
 const bio=field(d,'Descripción',person.bio||p.about||'',()=>{},true);bio.maxLength=160;
 field(d,'Estado',p.status,v=>p.status=v).maxLength=90;
 field(d,'Texto del banner',p.banner,v=>banner.textContent=p.banner=v).maxLength=42;
 const color=field(d,'Color',p.color||'#ff94c7',v=>b.style.setProperty('--tint',p.color=v));color.type='color';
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
 const row=el('p',y+' · '+pct+'%\n'+attempt.summary.join('\n'));row.className='yearline';details.append(row)
 }
 if(!found){meter.textContent=unavailable?'Sin resultado disponible':'Sin evaluar';details.append(el('p','Aún no hay resultados oficiales disponibles.'))}
}
function home(practiceOnly=false){
 const e=screen('¿Cuánto me conoces?',close);if(!user){note('Inicia sesión en el chat para continuar.');return}
 year=Math.min(year,yr());
 const select=el('nav');select.className='annual-years';const prev=action(select,'◀',()=>{year--;home(practiceOnly)});prev.disabled=year<=2027;select.append(el('strong',String(year)));const next=action(select,'▶',()=>{year++;home(practiceOnly)});next.disabled=year>=yr();main.append(select);
 const b=card('Edición '+year),y=year;b.className='edition';
 if(y>yr())b.append(el('p','Se abre el 1 de enero a medianoche, hora de Colombia.'));
 else{
 b.append(el('p','Consultando edición…'));
 Promise.all([db('peer/test_'+y),db('me/attempt_'+y)]).then(([q,a])=>{
 if(e!==epoch)return;b.querySelector('p').textContent=q?q.title:'Todavía no hay un test para ti.';
 if(q){
 if(practiceOnly){if(a?.done)action(b,'Repetir sin cambiar la nota',()=>play(q,null,false,()=>home(true)));else b.append(el('p','Completa primero el intento oficial desde Inicio.'));return}
 const backup='annual-attempt:'+user+':'+y,local=JSON.parse(localStorage.getItem(backup)||'null');
 if(local&&!a?.done&&local.state.answers.filter(x=>x!==null).length>=(a?.state.answers.filter(x=>x!==null).length||0)){
 a=local;action(b,'Sincronizar avance local',async()=>{await db('me/attempt_'+y,local);localStorage.removeItem(backup);home()})
 }
 action(b,a?.done?'Ver resultado oficial':a?'Continuar':'Jugar',()=>play(q,a?.state,!a?.done));if(a?.done)action(b,'Practicar sin cambiar la nota',()=>play(q,null,false))}
 }).catch(err=>{if(e===epoch)b.querySelector('p').textContent=err.message});
 }
}
function creator(){
 screen('Crear un test',close);
 const box=card('Para '+other);
 for(const y of (new Date().getTime()<Date.UTC(yr(),1,1,5)?[yr(),yr()+1]:[yr()+1]))action(box,'Edición '+y,()=>edit(y));
}
async function openAnnual(view,tests=false){
 window.annualSession(uid());if(!user){home();return}
 const e=screen('Cargando perfil…',close);
 try{
 const [a,b]=await Promise.all([db('me/identity'),db('peer/identity')]);
 if(e!==epoch)return;
 author=a?.name||'Yo';other=b?.name||'Mi pareja';
 peer=view;who=view?other:author;if(tests==='creator')creator();else if(tests)home();else await profile()
 }catch(err){note(err.message)}
}
window.annualOpen=openAnnual;
document.getElementById('annualCreator').onclick=()=>openAnnual(false,'creator');
const pending=el('div');pending.id='annualPending';pending.hidden=true;
const notice=el('div');notice.id='annualNotice';notice.hidden=true;document.body.append(notice);
const ns=el('style');ns.textContent='#annualPending{margin:12px 0;padding:14px;border:2px solid #a45886;background:#2c1938;color:#ffda70}#annualNotice:not([hidden]){position:fixed;inset:0;z-index:2147483629;display:grid;place-items:center;background:#100919dd;padding:20px}#annualNotice article{max-width:480px;padding:24px;background:#2c1938;border:2px solid #a45886;color:#ffda70;text-align:center;font:18px/1.5 GamePixel,monospace}#annualNotice button,#annualPending button{display:block;width:100%;margin:10px 0;padding:12px;background:#ffda70;color:#271430;border:2px solid #a45886;border-radius:4px;font:inherit}';document.head.append(ns);
let checking=false;
function isHome(panel){const active=document.querySelector('[data-root].on,[data-root].active,[data-root][aria-selected=true]');return ['home','inicio','main'].includes(active?.dataset.root)||['p0','home','inicio','pHome'].includes(panel.id)}
async function refreshPending(){
 if(checking)return;checking=true;
 try{
 window.annualSession(uid());const me=user;
 const panel=document.querySelector('section.panel.on');
 if(!me||!panel||!isHome(panel)){pending.hidden=true;notice.hidden=true;return}
 if(pending.parentElement!==panel)panel.prepend(pending);
 let y=yr(),q=null,a=null;for(;y>=2027;y--){const pair=await Promise.all([db('peer/test_'+y).catch(()=>null),db('me/attempt_'+y)]);if(pair[0]&&!pair[1]?.done){const raw=localStorage.getItem('annual-attempt:'+me+':'+y);let local=null;try{local=JSON.parse(raw||'null')}catch{}if(local?.done){try{await db('me/attempt_'+y,local);if(localStorage.getItem('annual-attempt:'+me+':'+y)===raw)localStorage.removeItem('annual-attempt:'+me+':'+y);continue}catch{}}[q,a]=pair;break}}
 if(me!==user||!panel.classList.contains('on')||!isHome(panel))return;
 pending.hidden=!q||!!a?.done;if(pending.hidden){notice.hidden=true;return}
 const seen='annual-notice:'+me+':'+y;const dismiss=()=>{localStorage.setItem(seen,'1');notice.hidden=true};const go=()=>{dismiss();year=y;openAnnual(false,true)};
 const envelope=el('div');envelope.className='annual-envelope';pending.replaceChildren(envelope,el('h3','¿CUÁNTO ME CONOCES? · '+y),el('p',q.title),el('p',q.groups.reduce((n,g)=>n+g[1].length,0)+' preguntas · '+q.groups.length+' categorías'));action(pending,a?'Continuar test':'Comenzar test',go);
 if(!localStorage.getItem(seen)&&root.hidden&&notice.hidden){const box=el('article');const icon=el('div');icon.className='annual-envelope';box.append(icon,el('h2','¡Nuevo test anual!'),el('p',q.title));action(box,'Comenzar',go);action(box,'Más tarde',dismiss);notice.replaceChildren(box);notice.hidden=false;}
 }catch(e){console.warn('Test anual',e.message)}finally{checking=false}
}
setInterval(refreshPending,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPending()});
document.getElementById('annualMenu')?.remove();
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
 if(!valid(q.title)||!valid(q.author)||!q.groups.length||q.groups.length>50||q.categoryMessages.length!==11||q.globalMessages.length!==22||![...q.categoryMessages,...q.globalMessages].every(s=>typeof s==='string'&&s.length<=500))throw Error('Revisa título, categorías y mensajes.');
 for(const [label,rows] of q.groups){
 if(!valid(label)||!rows.length)throw Error('Falta el nombre o una pregunta de categoría.');
 for(const row of rows)if(row.length<3||row.length>5||!row.every(valid)||new Set(row.slice(1).map(x=>x.trim().toLowerCase())).size!==row.length-1)throw Error('Revisa las opciones de '+row[0]+'. Deben ser distintas y estar completas.')
 }
 for(const cfg of Object.values(q.results||{}))if(cfg.mode==='custom'){const ranges=[...(cfg.ranges||[])].sort((a,b)=>a.min-b.min);if(ranges.some((r,i)=>!Number.isFinite(r.min)||!Number.isFinite(r.max)||r.min<0||r.max>100||r.min>r.max||(i>0&&r.min<=ranges[i-1].max)))throw Error('Revisa los rangos: deben estar entre 0 y 100 y no solaparse.')}
 const total=q.groups.reduce((n,g)=>n+g[1].length,0);if(total>150)throw Error('Máximo 150 preguntas.')
}
async function edit(y){
 const e=screen('Mi test · '+y,creator),key='me/draft_'+y,local='annual:'+user+':'+y;
 const existing=await db('me/test_'+y);
 if(epoch!==e)return;
 if(!existing&&y===yr()&&Date.now()>=Date.UTC(y,1,1,5)){note('La creación de esta edición cerró el 31 de enero.');return}
 if(existing&&Date.now()>=unlock(y)){const cardView=card(existing.title);cardView.append(el('p','Edición publicada para '+other+'. Las respuestas ya están fijas.'));action(cardView,'Ver mi test',()=>play(existing,null,false,()=>edit(y)));return}
 let q=JSON.parse(localStorage.getItem(local)||'null')||existing||await db(key)||{title:'Edición '+y,author,groups:[],categoryMessages:Array(11).fill(''),globalMessages:Array(22).fill('')};
 if(e!==epoch)return;
 let selected=0,idx=0,step=0;
 const save=()=>localStorage.setItem(local,JSON.stringify(q));
 function draw(){
 screen('Mi test · '+y,creator);
 const tabs=el('nav');tabs.className='annual-steps';main.append(tabs);
 ['Información','Preguntas','Resultados','Diseño','Publicar'].forEach((label,i)=>{const btn=action(tabs,(i+1)+'. '+label,()=>{step=i;draw()});btn.setAttribute('aria-current',i===step?'step':'false')});
 const box=card('Para '+other);
 q.author=author;q.meta=q.meta||{};q.visual=q.visual||{};q.feedback=q.feedback||{};
 
 field(box,'Título',q.title,v=>q.title=v);
 for(const [k,label] of [['welcome','Mensaje de bienvenida'],['dedication','Dedicatoria'],['start','Texto del botón de inicio']])field(box,label,q.meta[k],v=>q.meta[k]=v,true);
 const visual=el('details');visual.open=true;visual.append(el('summary','Diseño del test'));main.append(visual);box.hidden=step!==0;visual.hidden=step!==3;
 for(const [k,label,def] of [['primary','Color principal','#ffda70'],['secondary','Color secundario','#ff94c7'],['background','Fondo','#191324']]){const c=field(visual,label,q.visual[k]||def,v=>q.visual[k]=v);c.type='color'}
 for(const [k,label,options] of [
 ['scene','Escenario',[['auto','Automático'],['city','Ciudad'],['space','Espacio'],['sunset','Atardecer'],['night','Noche']]],
 ['seal','Estilo del sello',[['solid','Clásico'],['double','Doble'],['dashed','Discontinuo']]],
 ['meterStyle','Medidor',[['pixel','Segmentado'],['smooth','Continuo']]],
 ['sound','Sonidos',[['classic','Original'],['soft','Suave'],['arcade','Arcade'],['silent','Silencio']]],
 ['speed','Velocidad',[['normal','Normal'],['fast','Rápida']]],
 ['motion','Intensidad',[['normal','Normal'],['low','Reducida']]]]){
 const l=el('label',label),sel=el('select');for(const [v,t] of options){const o=el('option',t);o.value=v;o.selected=(q.visual[k]||options[0][0])===v;sel.append(o)}sel.onchange=()=>{q.visual[k]=sel.value;save();preview()};l.append(sel);visual.append(l)}
 for(const [k,label,def] of [['correctColor','Sello correcto','#62ef8c'],['wrongColor','Sello incorrecto','#ff626f'],['meter','Color del medidor','#ffe36b']]){const c=field(visual,label,q.visual[k]||def,v=>{q.visual[k]=v;preview()});c.type='color'}
 for(const [k,label,def] of [['correctText','Texto correcto','TRUE'],['wrongText','Texto incorrecto','FALSE']])field(visual,label,q.visual[k]||def,v=>{q.visual[k]=v;preview()}).maxLength=16;
 const demo=el('div');demo.style.cssText='padding:18px;text-align:center;background:#1b1227;border:2px solid #a45886';visual.append(demo);
 function preview(){demo.replaceChildren();const stamp=el('strong',q.visual.correctText||'TRUE');stamp.style.cssText='display:inline-block;padding:8px;border:4px '+(q.visual.seal||'solid')+' '+(q.visual.correctColor||'#62ef8c')+';color:'+(q.visual.correctColor||'#62ef8c');const meter=el('div');meter.style.cssText='height:16px;margin-top:14px;background:#483054';const fill=el('div');fill.style.cssText='height:100%;width:72%;background:'+(q.visual.meter||'#ffe36b');meter.append(fill);demo.append(stamp,meter);if(q.visual.motion!=='low')stamp.animate?.([{transform:'scale(1.4)',opacity:.3},{transform:'scale(1)',opacity:1}],{duration:220})}
 preview();
 action(visual,'Probar escenario y sonidos',()=>{save();const sample={...q,groups:[['Vista previa',[['¿Cómo se ve el test?','Correcta','Incorrecta'],['Prueba el medidor','Correcta','Incorrecta']]]]};play(sample,null,false,draw)});
 const random=el('input');random.type='checkbox';random.checked=q.meta.shuffle!==false;random.onchange=()=>{q.meta.shuffle=random.checked;save()};const randomLabel=el('label','Mezclar respuestas');randomLabel.append(random);visual.append(randomLabel);
 if(y>2027)action(visual,'Usar diseño de mi edición anterior',async()=>{const old=await db('me/test_'+(y-1));if(!old)throw Error('No hay edición anterior');q.visual={...old.visual};save();draw()});
 if(y>2027)action(box,'Reutilizar mi test anterior',async()=>{const old=await db('me/test_'+(y-1));if(!old)throw Error('No hay edición anterior');if(confirm('¿Reemplazar el borrador?')){q=JSON.parse(JSON.stringify(old));selected=idx=0;save();draw()}});box.append(el('p','Cada pregunta vale un punto. Las opciones se mezclan al responder.'));
 box.append(el('p','Los cambios se guardan en este dispositivo.'));
 action(box,'Guardar borrador en Firebase',async()=>{save();await db(key,q);note('Borrador sincronizado')});
 box.append(el('p','Crea tus propias categorías y preguntas desde cero. La interfaz del test se aplica automáticamente.'));
 const b=card('Preguntas');b.hidden=step!==1;if(!q.groups.length){action(b,'+ Crear categoría',()=>{q.groups.push(['',[['','','']]]);save();draw()});if(step===2||step===4){const empty=card('Primero crea una categoría');action(empty,'Crear preguntas',()=>{step=1;draw()})}main.oninput=save;return}const select=el('select');q.groups.forEach(([name,rows],i)=>{const o=el('option',name+' · '+rows.length);o.selected=selected===i;select.append(o)});select.onchange=()=>{selected=select.selectedIndex;idx=0;draw()};b.append(select);
 const group=q.groups[selected],rows=group[1],row=rows[idx];
 field(b,'Categoría',group[0],v=>group[0]=v);
 const nav=el('nav');b.append(nav);
 if(q.groups.length<50)action(nav,'+ Categoría',()=>{selected=q.groups.push(['Nueva categoría',[['','','']]])-1;idx=0;save();draw()});
 if(q.groups.length>0)action(nav,'Eliminar categoría',()=>{if(confirm('¿Eliminar toda la categoría?')){q.groups.splice(selected,1);selected=idx=0;save();draw()}});
 for(const [delta,t] of [[-1,'Subir categoría'],[1,'Bajar categoría']])if(q.groups[selected+delta])action(nav,t,()=>{[q.groups[selected],q.groups[selected+delta]]=[q.groups[selected+delta],q.groups[selected]];selected+=delta;save();draw()});
 action(nav,'Duplicar categoría',()=>{if(q.groups.length>=50)throw Error('Máximo 50 categorías');q.groups.splice(selected+1,0,JSON.parse(JSON.stringify(group)));selected++;idx=0;save();draw()});
 const list=el('select');rows.forEach((r,i)=>{const o=el('option',(i+1)+'. '+r[0]);o.selected=i===idx;list.append(o)});list.onchange=()=>{idx=list.selectedIndex;draw()};b.append(list);
 row.forEach((v,j)=>{field(b,j===0?'Pregunta':'Opción '+String.fromCharCode(64+j)+(j===1?' · Correcta':''),v,t=>row[j]=t);if(j>1)action(b,'Marcar opción '+String.fromCharCode(64+j)+' como correcta',()=>{[row[1],row[j]]=[row[j],row[1]];save();draw()})});
 field(b,'Mensaje después de responder',q.feedback[row[0]]||'',v=>q.feedback[row[0]]=v,true);
 const opts=el('nav');b.append(opts);
 if(row.length<5)action(opts,'+ Opción',()=>{row.push('');save();draw()});
 if(row.length>3)action(opts,'Quitar última',()=>{row.pop();save();draw()});
 action(b,'+ Pregunta',()=>{idx=rows.push(['','',''])-1;save();draw()});
 if(rows.length>1)action(b,'Eliminar pregunta',()=>{if(confirm('¿Eliminar pregunta?')){rows.splice(idx,1);idx=0;save();draw()}});
 q.results=q.results||{};
 for(const [scope,label,total] of [['global','Resultado global',q.groups.reduce((n,g)=>n+g[1].length,0)],['category','Resultados por categoría',10]]){
 const d=el('details');d.hidden=step!==2;d.open=true;d.append(el('summary',label));main.append(d);
 const config=q.results[scope]||(q.results[scope]={mode:'simple',messages:{},ranges:[]});
 const mode=el('select');for(const [v,t] of [['simple','Por porcentaje'],['exact','Por aciertos exactos'],['custom','Rangos personalizados']]){const o=el('option',t);o.value=v;o.selected=config.mode===v;mode.append(o)}mode.onchange=()=>{config.mode=mode.value;save();draw()};d.append(mode);
 if(config.mode==='custom'){
 config.ranges.forEach((r,i)=>{const box=el('article');d.append(box);for(const [k,t] of [['min','Desde %'],['max','Hasta %']]){const n=field(box,t,String(r[k]),v=>r[k]=Number(v));n.type='number';n.min=0;n.max=100}field(box,'Mensaje',r.text,v=>r.text=v,true);action(box,'Eliminar rango',()=>{config.ranges.splice(i,1);save();draw()})});
 action(d,'+ Rango',()=>{config.ranges.push({min:0,max:100,text:''});save();draw()});
 }else{
 const limit=config.mode==='simple'?10:scope==='global'?total:Math.max(...q.groups.map(g=>g[1].length));
 for(let i=0;i<=limit;i++)field(d,config.mode==='simple'?i*10+'%':i+' aciertos',config.messages[config.mode+':'+i],v=>config.messages[config.mode+':'+i]=v,true);
 }
 }
 main.oninput=save;
 const reorder=el('nav');b.append(reorder);
 for(const [delta,t] of [[-1,'Subir pregunta'],[1,'Bajar pregunta']])if(rows[idx+delta])action(reorder,t,()=>{[rows[idx],rows[idx+delta]]=[rows[idx+delta],rows[idx]];idx+=delta;save();draw()});
 if(step===1&&(idx||selected))requestAnimationFrame(()=>b.scrollIntoView({block:'start'}));
 const publish=card('Revisar y publicar');publish.hidden=step!==4;publish.append(el('p',q.groups.length+' categorías · '+q.groups.reduce((n,g)=>n+g[1].length,0)+' preguntas'));action(publish,'Probar test completo',()=>{save();play(q,null,false,draw)});action(publish,'Guardar borrador',async()=>{save();await db(key,q);note('Borrador sincronizado')});
 action(publish,(y>yr()?'Programar para ':'Publicar para ')+other,async()=>{if(y===yr()&&Date.now()>=Date.UTC(y,1,1,5))throw Error('La edición actual cerró el 31 de enero.');validate(q);save();if(confirm(y>yr()?'Podrás editar hasta el 1 de enero. ¿Programar?':'La edición quedará congelada. ¿Publicar?')){await db('me/test_'+y,q,unlock(y));creator();note('Publicado para '+other)}});
 }
 draw()
}
function play(q,resume,official,back=home){
 validate(q);screen(q.title+(official?'':' · Vista sin puntaje oficial'),back);
 main.className='playing';frame=el('iframe');frame.title=q.title;frame.setAttribute('sandbox','allow-scripts');main.append(frame);
 playing=official?{q,year}:null;
 const pack=JSON.stringify({...q,author:q.author||author,resume}).replace(/</g,'\\u003c');
 frame.srcdoc=player.replace('__PACK__',()=>pack)
}
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow)return;
 if(e.data?.annualExit){main.querySelector('nav button').click();return}
 if(!playing||!e.data?.annual)return;
 const {q,year:y}=playing,state=e.data.state;
 const done=state.page==='result',score=state.answers.filter(v=>v===0).length;
 let off=0;const summary=q.groups.map(([name,rows])=>{let c=state.answers.slice(off,off+rows.length).filter(x=>x===0).length;off+=rows.length;return name+' · '+c+'/'+rows.length});
 const data={state,done,score,summary},current=frame;
 const backup='annual-attempt:'+user+':'+y;
 try{localStorage.setItem(backup,JSON.stringify(data))}catch{}
 if(done)playing=null;
 db('me/attempt_'+y,data).then(()=>{if(localStorage.getItem(backup)===JSON.stringify(data))localStorage.removeItem(backup)}).catch(err=>{if(current===frame)note(err.message)})
});
})();

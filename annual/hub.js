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
function field(box,label,val,cb,multi=false){const l=el('label',label),f=el(multi?'textarea':'input');f.value=val||'';f.oninput=()=>cb(f.value);l.append(f);box.append(l);return f}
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
window.annualSudokuSave=raw=>{
 localStorage.setItem(sk(),raw);clearTimeout(sudokuTimer);
 if(user)sudokuTimer=setTimeout(()=>{if(raw.length<800000)db('me/sudoku_0000',JSON.parse(raw)).catch(()=>note('Sudoku guardado solo en este dispositivo.'))},1500)
};
window.annualSession=id=>{if(user===id)return;clearTimeout(sudokuTimer);close();user=id||'';year=yr();window.IsmaSudomint?.reset()};
function stats(data){
 const all=Object.values(data?.stats||{}),best=all.map(x=>x.best).filter(x=>x>0);
 return all.reduce((a,x)=>a+x.wins,0)+' victorias · '+Object.keys(data?.daily||{}).length+' diarios'+(best.length?' · Mejor tiempo sin ayudas: '+Math.floor(Math.min(...best))+' s':'')
}
async function profile(){
 const e=screen(peer?'Perfil':'Mi perfil'),side=peer?'peer':'me';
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
 const links=el('nav');b.append(links);action(links,'Tests anuales',home);
 if(peer)action(links,'Archivos y chat',()=>{close();window.chatExtras()});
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
 if(!peer){
 let game=card('Sudomint'),local=window.annualSudokuRead();
 game.append(el('p',stats(JSON.parse(local||'null'))));
 const old=localStorage.getItem('ismamint.sudomint.v1');
 if(old&&!local)action(game,'Importar partida anterior de este dispositivo',()=>{if(confirm('¿Esta partida es tuya?')){window.annualSudokuSave(old);localStorage.removeItem('ismamint.sudomint.v1');window.IsmaSudomint.reset();profile()}});
 action(game,'Guardar copia en Firebase',async()=>{const data=window.annualSudokuRead();if(!data)throw Error('Sin partida local');await db('me/sudoku_0000',JSON.parse(data));note('Copia guardada')});
 action(game,'Recuperar copia de Firebase',async()=>{let data=await db('me/sudoku_0000');if(data&&confirm(stats(data)+' ¿Reemplazar los datos locales?')){window.annualSudokuSave(JSON.stringify(data));window.IsmaSudomint.reset();profile()}else if(!data)note('Sin copia')})
 }
 await historyPanel(side,e)
}
async function historyPanel(side,e){
 const b=card('Historial oficial'),years=Array.from({length:Math.max(1,yr()-2026)},(_,i)=>2027+i);
 for(const y of years.reverse()){
 const a=await db(side+'/attempt_'+y).catch(()=>null);if(epoch!==e)return;
 if(a?.done){const row=el('p',y+' · '+a.score+' de '+a.state.answers.length+' · '+Math.round(a.score*100/a.state.answers.length)+'%\n'+a.summary.join('\n'));row.className='yearline';b.append(row)}
 }
 if(!b.querySelector('p'))b.append(el('p','Sin resultados disponibles'))
}
function home(){
 const e=screen('Tests anuales',close);if(!user){note('Inicia sesión en el chat para continuar.');return}
 const nav=el('nav');main.append(nav);action(nav,'Mi perfil',()=>{peer=false;who=author;return profile()});action(nav,'Historial',()=>{let n=screen('Mis resultados');return historyPanel('me',n)});
 const select=el('select');select.setAttribute('aria-label','Año de la edición');for(let y=yr()+1;y>=2027;y--){const op=el('option',String(y));op.selected=y===year;select.append(op)}select.onchange=()=>{year=+select.value;home()};main.append(select);
 const b=card('Edición '+year),y=year;b.className='edition';
 if(y>yr())b.append(el('p','Se abre el 1 de enero a medianoche, hora de Colombia.'));
 else{
 b.append(el('p','Consultando edición…'));
 Promise.all([db('peer/test_'+y),db('me/attempt_'+y)]).then(([q,a])=>{
 if(e!==epoch)return;b.querySelector('p').textContent=q?q.title:'Todavía no hay un test para ti.';
 if(q){
 const backup='annual-attempt:'+user+':'+y,local=JSON.parse(localStorage.getItem(backup)||'null');
 if(local&&!a?.done&&local.state.answers.filter(x=>x!==null).length>=(a?.state.answers.filter(x=>x!==null).length||0)){
 a=local;action(b,'Sincronizar avance local',async()=>{await db('me/attempt_'+y,local);localStorage.removeItem(backup);home()})
 }
 action(b,a?.done?'Ver resultado oficial':a?'Continuar':'Jugar',()=>play(q,a?.state,!a?.done));if(a?.done)action(b,'Practicar sin cambiar la nota',()=>play(q,null,false))}
 }).catch(err=>{if(e===epoch)b.querySelector('p').textContent=err.message});
 db('peer/letter_'+y).then(l=>{if(l&&e===epoch){const c=card('Cápsula de '+y);c.append(el('p',l.text));if(/^data:(image\/(png|jpeg|webp)|audio\/(mpeg|mp4|ogg));base64,/.test(l.attachment)){const m=el(l.attachment.startsWith('data:image')?'img':'audio');m.src=l.attachment;m.controls=true;c.append(m)}}}).catch(()=>{})
 }
 action(b,'Crear o editar mi test',()=>edit(y));action(b,'Ver el resultado de mi pareja',()=>{let n=screen('Resultados de mi pareja');return historyPanel('peer',n)});
 const box=card('Cápsula para enero de '+(yr()+1));let letter='',attachment='';
 const media=el('input');media.type='file';media.accept='image/jpeg,image/png,image/webp,audio/mpeg,audio/mp4,audio/ogg';box.append(el('p','Foto o audio opcional · hasta 550 KB'),media);
 media.onchange=()=>{attachment='';const f=media.files[0];if(!f)return;if(f.size>550000||!media.accept.split(',').includes(f.type)){media.value='';note('Usa una foto o un audio de hasta 550 KB.');return}const reader=new FileReader();reader.onload=()=>attachment=reader.result;reader.readAsDataURL(f)};
 field(box,'Carta para tu pareja','',v=>letter=v,true);
 action(box,'Sellar carta',async()=>{if((letter.trim()||attachment)&&confirm('Una vez sellada no podrás cambiarla.')){await db('me/letter_'+(yr()+1),{text:letter,attachment},unlock(yr()+1));note('Carta sellada')}})
}
async function openAnnual(view,tests=false){
 window.annualSession(uid());if(!user){home();return}
 const e=screen('Cargando perfil…',close);
 try{
 const [a,b]=await Promise.all([db('me/identity'),db('peer/identity')]);
 if(e!==epoch)return;
 author=a?.name||(user===A?'Aurora':'Ismael');other=b?.name||(user===A?'Ismael':'Aurora');
 peer=view;who=view?other:author;if(tests)home();else await profile()
 }catch(err){note(err.message)}
}
window.annualOpen=openAnnual;
document.getElementById('annualMenu').onclick=()=>openAnnual(false,true);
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
 if(!valid(q.title)||!valid(q.author)||!q.groups.length||q.groups.length>10||q.categoryMessages.length!==11||q.globalMessages.length!==22||![...q.categoryMessages,...q.globalMessages].every(s=>typeof s==='string'&&s.length<=500))throw Error('Revisa título, categorías y mensajes.');
 for(const [label,rows] of q.groups){
 if(!valid(label)||!rows.length)throw Error('Falta el nombre o una pregunta de categoría.');
 for(const row of rows)if(row.length<3||row.length>5||!row.every(valid)||new Set(row.slice(1).map(x=>x.trim().toLowerCase())).size!==row.length-1)throw Error('Revisa las opciones de '+row[0]+'. Deben ser distintas y estar completas.')
 }
 const total=q.groups.reduce((n,g)=>n+g[1].length,0);if(total>150)throw Error('Máximo 150 preguntas.')
}
async function edit(y){
 const e=screen('Mi test · '+y),key='me/draft_'+y,local='annual:'+user+':'+y;
 const existing=await db('me/test_'+y);
 if(epoch!==e)return;
 if(existing){const cardView=card(existing.title);cardView.append(el('p','Edición publicada para '+other+'. Las respuestas ya están fijas.'));action(cardView,'Ver mi test',()=>play(existing,null,false,()=>edit(y)));return}
 let q=JSON.parse(localStorage.getItem(local)||'null')||await db(key)||{title:'Edición '+y,author,groups:[['Sobre mí',[['','','']]]],categoryMessages:Array(11).fill(''),globalMessages:Array(22).fill('')};
 if(e!==epoch)return;
 let selected=0,idx=0;
 const save=()=>localStorage.setItem(local,JSON.stringify(q));
 function draw(){
 screen('Mi test · '+y);
 const box=card('Para '+other);
 q.author=author;
 
 field(box,'Título',q.title,v=>q.title=v);
 box.append(el('p','Los cambios se guardan en este dispositivo.'));
 action(box,'Guardar borrador en Firebase',async()=>{save();await db(key,q);note('Borrador sincronizado')});
 const file=el('input');file.type='file';file.accept='.html,text/html';box.append(el('p','Importar el HTML original del test'),file);
 file.onchange=async()=>{try{
 const f=file.files[0];if(!f||f.size>600000)throw Error();
 const html=await f.text(),read=name=>JSON.parse(html.split('const '+name+'=')[1]?.split(';\n')[0]||'null');
 const imported={author,title:q.title,groups:JSON.parse(html.split('const groups = ')[1].split(';\nconst questions=')[0]),categoryMessages:read('categoryMessages'),globalMessages:read('globalMessages'),note:true};
 validate(imported);if(confirm('¿Reemplazar el borrador con el test importado?')){q=imported;selected=idx=0;save();draw()}
 }catch{note('No se pudo importar. Elige el HTML del test original.')}}
 if(y>2027)action(box,'Duplicar la edición anterior',async()=>{const old=await db('me/test_'+(y-1));if(!old)throw Error('No hay edición anterior');if(confirm('¿Reemplazar este borrador?')){q={...old,title:'Edición '+y};selected=idx=0;save();draw()}});
 const b=card('Preguntas'),select=el('select');q.groups.forEach(([name,rows],i)=>{const o=el('option',name+' · '+rows.length);o.selected=selected===i;select.append(o)});select.onchange=()=>{selected=select.selectedIndex;idx=0;draw()};b.append(select);
 const group=q.groups[selected],rows=group[1],row=rows[idx];
 field(b,'Categoría',group[0],v=>group[0]=v);
 const nav=el('nav');b.append(nav);
 if(q.groups.length<10)action(nav,'+ Categoría',()=>{selected=q.groups.push(['Nueva categoría',[['','','']]])-1;idx=0;save();draw()});
 if(q.groups.length>1)action(nav,'Eliminar categoría',()=>{if(confirm('¿Eliminar toda la categoría?')){q.groups.splice(selected,1);selected=idx=0;save();draw()}});
 const list=el('select');rows.forEach((r,i)=>{const o=el('option',(i+1)+'. '+r[0]);o.selected=i===idx;list.append(o)});list.onchange=()=>{idx=list.selectedIndex;draw()};b.append(list);
 row.forEach((v,j)=>field(b,j===0?'Pregunta':j===1?'Correcta':'Incorrecta '+(j-1),v,t=>row[j]=t));
 const opts=el('nav');b.append(opts);
 if(row.length<5)action(opts,'+ Opción',()=>{row.push('');save();draw()});
 if(row.length>3)action(opts,'Quitar última',()=>{row.pop();save();draw()});
 action(b,'+ Pregunta',()=>{idx=rows.push(['','',''])-1;save();draw()});
 if(rows.length>1)action(b,'Eliminar pregunta',()=>{if(confirm('¿Eliminar pregunta?')){rows.splice(idx,1);idx=0;save();draw()}});
 for(const [label,arr] of [['Mensajes por nota',q.categoryMessages],['Mensajes globales sobre 99',q.globalMessages]]){
 const d=el('details');d.append(el('summary',label));main.append(d);arr.forEach((m,j)=>field(d,arr.length===11?j+'/10':j===0?'0':j===21?'99':(5*j-4)+'–'+Math.min(98,5*j),m,v=>arr[j]=v))
 }
 main.oninput=save;
 const reorder=el('nav');b.append(reorder);
 for(const [delta,t] of [[-1,'Subir pregunta'],[1,'Bajar pregunta']])if(rows[idx+delta])action(reorder,t,()=>{[rows[idx],rows[idx+delta]]=[rows[idx+delta],rows[idx]];idx+=delta;save();draw()});
 if(idx||selected)requestAnimationFrame(()=>b.scrollIntoView({block:'start'}));
 action(main,'Probar test',()=>{save();play(q,null,false,()=>edit(y))});
 action(main,'Publicar para '+other,async()=>{validate(q);save();if(confirm('Solo una publicación por año. No podrás editar la edición publicada. ¿Continuar?')){await db('me/test_'+y,q,unlock(y));home();note('Publicado para '+other)}});
 }
 draw()
}
function play(q,resume,official,back=home){
 validate(q);screen(q.title+(official?'':' · Vista sin puntaje oficial'),back);
 main.className='playing';frame=el('iframe');frame.title=q.title;frame.setAttribute('sandbox','allow-scripts');main.append(frame);
 playing=official?{q,year}:null;
 const pack=JSON.stringify({...q,author:back===home?other:author,resume}).replace(/</g,'\\u003c');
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

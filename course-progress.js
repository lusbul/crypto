(() => {
'use strict';
const BASE = new URL('.', document.currentScript.src), DB='lusbul-crypto-progress-v1', TAB=DB+'-active';
const groups=[
['Вступ',[['intro','Таємне повідомлення','mission01/mission-01.html']]],
['Шифри минулого',[
 ['1.1','Графічні шифри','mission02/mission-02.html'],['1.2','Таємниці Біблії · Атбаш','mission21/mission-21.html'],['1.3','Шифр Цезаря','mission03/mission-03.html'],['1.4','Кейс «Ключі»','mission04/mission-04.html'],['1.5','Шифр Віженера','mission05/mission-05.html'],['1.6','Енігма','mission51/mission-51.html']]],
['Як працює сучасна криптографія',[
 ['2.1','Повідомлення стає числом'],['2.2','Арифметика по колу'],['2.3','Вернам і секрет одного використання'],['2.4','Криптоаналіз'],['2.5','Lucifer і конструкція Фейстеля'],['2.6','DES'],['2.7','AES'],['2.8','Шифрування й цілісність'],['2.9','ChaCha20'],['2.10','Математика двох ключів'],['2.11','Діффі-Геллман'],['2.12','RSA'],['2.13','Еліптичні криві'],['2.14','Гібридний захист'],['2.15','Фінальна криптолабораторія']].map(([id,n])=>[id,n,'mission-'+id.replace('.','-')+'/index.html'])],
['Ключі та довіра',[
 ['3.1','Цифрові відбитки','mission11/mission-11.html'],['3.2','Куди зникає пароль?','mission12/mission-12.html'],['3.3','Доказ авторства','mission13/mission-13.html']]],
['Таємниці навколо нас і попереду',[
 ['4.1','Картинка має секрет','mission14/mission-14.html'],['4.2','Захищене листування','mission15/mission-15.html'],['4.3','Чи витримають шифри майбутнє?','mission16/mission-16.html']]]];
const missions=groups.flatMap(g=>g[1]), required=missions.filter(([id])=>id!=='intro'), valid=new Set(missions.map(([id])=>id));
const path=new Map(missions.map(([id,,p])=>[new URL(p,BASE).pathname,id]));
const nameOf=s=>typeof s==='string'?s.trim().replace(/\s+/g,' ').slice(0,60):'';
const goodId=s=>typeof s==='string'&&/^[a-f0-9-]{24,48}$/.test(s);
const iso=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT/.test(s)&&Number.isFinite(Date.parse(s))?new Date(s).toISOString():null;
const now=()=>new Date().toISOString(), blank=()=>({version:1,active:null,profiles:[]});
let warning=false, dirty=false, memory=blank(), activeId=null, notice='', pending=Object.create(null);
function cleanProfile(p){
 if(!p||!goodId(p.id)||!nameOf(p.name))return null;
 const records=Object.create(null);
 for(const id of valid){
  const v=p.records&&Object.hasOwn(p.records,id)?p.records[id]:null;
  if(!v)continue;
  const completed=iso(v.completed), started=iso(v.started)||completed;
  if(started)records[id]={started,completed};
 }
 return {id:p.id,name:nameOf(p.name),records};
}
function read(){
 if(dirty)return memory;
 try{
  const raw=localStorage.getItem(DB);
  if(!raw)return warning?memory:blank();
  const d=JSON.parse(raw);
  if(!d||d.version!==1||!Array.isArray(d.profiles))throw Error();
  const seen=new Set();
  memory={version:1,active:goodId(d.active)?d.active:null,profiles:d.profiles.map(cleanProfile).filter(p=>p&&!seen.has(p.id)&&seen.add(p.id))};
  return memory;
 }catch{warning=true;return memory;}
}
function save(d){memory=d;try{localStorage.setItem(DB,JSON.stringify(d));warning=false;dirty=false;return true;}catch{warning=true;dirty=true;return false;}}
try{ activeId=sessionStorage.getItem(TAB)||read().active; }catch{activeId=read().active;}
function profile(d=read()){return d.profiles.find(p=>p.id===activeId)||null;}
function merge(a,b){
 const out=Object.create(null);
 for(const id of valid){
  const x=a[id],y=b[id];
  if(x||y)out[id]={started:[x?.started,y?.started].filter(Boolean).sort()[0],completed:[x?.completed,y?.completed].filter(Boolean).sort()[0]||null};
 }
 return out;
}
function select(d,p){
 const old=activeId; activeId=p.id; d.active=p.id;
 try{sessionStorage.setItem(TAB,p.id)}catch{}
 if(!old){p.records=merge(p.records,pending);pending=Object.create(null);}
 save(d); redraw();
 if(old!==activeId)document.dispatchEvent(new CustomEvent('crypto:profile-change',{detail:{id:p.id,name:p.name}}));
}
function uuid(){
 if(typeof crypto.randomUUID==='function')return crypto.randomUUID();
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
}
function record(id,done){
 if(!valid.has(id))return false;
 const d=read(),p=profile(d),records=p?.records||pending;
 const prev=records[id]||{started:now(),completed:null};
 records[id]={started:prev.started,completed:prev.completed||(done?now():null)};
 if(p){save(d);}
 else if(done){notice='Результат зафіксовано. Створіть або виберіть свій профіль на цій сторінці, щоб зберегти його.';}
 redraw();return Boolean(p)&&!warning;
}
function fromEvent(e){return e.detail?.id||document.body?.dataset.missionId;}
const api=Object.freeze({
 active:()=>{const p=profile();return p?{id:p.id,name:p.name}:null;},
 start:id=>record(id,false),
 complete:id=>record(id,true)
});
window.CryptoProgress=api;
document.addEventListener('crypto:mission-start',e=>record(fromEvent(e),false));
document.addEventListener('crypto:mission-complete',e=>record(fromEvent(e),true));
window.addEventListener('storage',e=>{if(e.key===DB)redraw();});
function count(p){return required.filter(([id])=>p?.records[id]?.completed).length;}
function status(v){return v?.completed?'Зараховано':v?.started?'Розпочато':'Не розпочато';}
function cssStatus(v){return v?.completed?'cp-done':v?.started?'cp-started':'cp-new';}
function E(tag,cls,s){const e=document.createElement(tag);if(cls)e.className=cls;if(s)e.textContent=s;return e;}
function A(s,url,cls=''){const a=E('a',cls,s);a.href=new URL(url,BASE);return a;}
function B(s,fn){const b=E('button','cp-btn',s);b.type='button';b.addEventListener('click',fn);return b;}
function createPicker(root,d,p){
 const lookup=E('select','cp-input');
 lookup.setAttribute('aria-label','Профіль на цьому пристрої');
 const empty=E('option','','Оберіть свій профіль');empty.value='';lookup.append(empty);
 for(const row of d.profiles){
  const o=E('option','',row.name+(d.profiles.some(q=>q.id!==row.id&&q.name===row.name)?' · '+row.id.slice(0,5):''));
  o.value=row.id;lookup.append(o);
 }
 lookup.value=p?.id||'';
 const form=E('form','cp-actions');
 const input=E('input','cp-input'); input.placeholder='Ім’я або псевдонім';input.maxLength=60;input.required=true;input.autocomplete='off';input.setAttribute('aria-label','Ім’я або псевдонім нового профілю');
 const add=E('button','cp-btn cp-primary','Створити профіль');add.type='submit';
 const feedback=E('span','cp-help');feedback.setAttribute('role','status');
 form.append(input,add,feedback);
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const n=nameOf(input.value), latest=read();
  if(!n){feedback.textContent='Введіть ім’я або псевдонім.';return;}
  if(latest.profiles.some(q=>q.name.toLocaleLowerCase('uk')===n.toLocaleLowerCase('uk'))){feedback.textContent='Такий профіль уже є. Виберіть його зі списку або додайте до імені відмінну позначку.';return;}
  const q={id:uuid(),name:n,records:Object.create(null)};latest.profiles.push(q);
  notice='Профіль «'+n+'» створено.';select(latest,q);
 });
 const actions=E('div','cp-actions');
 if(d.profiles.length){
  actions.append(lookup,B('Вибрати',()=>{
   const latest=read(),q=latest.profiles.find(row=>row.id===lookup.value);
   if(q){notice='Активний профіль: '+q.name+'.';select(latest,q);}
   else feedback.textContent='Спочатку виберіть свій профіль зі списку.';
  }));
  root.append(actions);
 }
 root.append(form,E('p','cp-help','Профіль зберігається лише у цьому браузері. Це не вхід в обліковий запис.'));
}
function backup(p){
 const b=new Blob([JSON.stringify({format:'lusbul-crypto-progress',version:1,profile:p},null,2)],{type:'application/json'}),u=URL.createObjectURL(b);
 const a=E('a');a.href=u;a.download='crypto-progress.json';a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
async function restore(file,feedback){
 try{
  if(!file||file.size>128000)throw Error();
  const v=JSON.parse(await file.text());if(v?.format!=='lusbul-crypto-progress'||v.version!==1)throw Error();
  const q=cleanProfile(v.profile);if(!q)throw Error();
  const d=read(),p=d.profiles.find(row=>row.id===q.id);
  if(p){p.records=merge(p.records,q.records);notice='Додано прогрес із файлу до профілю «'+p.name+'».';select(d,p);}
  else {d.profiles.push(q);notice='Відновлено профіль «'+q.name+'».';select(d,q);}
 }catch{feedback.textContent='Не вдалося відкрити файл. Виберіть JSON, завантажений зі сторінки «Мій прогрес».';}
}
let hud=null,dash=null,mounted=false;
function redraw(){
 if(!mounted)return;
 const d=read(),p=profile(d),done=count(p),total=required.length;
 if(hud){
  const opened=hud.querySelector('details')?.open,focus=hud.contains(document.activeElement);
  const oldAction=document.activeElement?.dataset?.cpFocus;
  const top=E('div','cp-actions cp-hud-top'),label=E('strong','',p?p.name+' · '+done+' / '+total:'Збережіть свій прогрес');
  const jump=A('Мій прогрес','progress/','cp-btn');jump.dataset.cpFocus='dashboard';top.append(label,jump);
  const target=document.getElementById('crypto-checkpoint')||document.getElementById('laboratory');
  if(target){const act=E('a','cp-btn','До перевірки дією ↓');act.href='#'+target.id;top.append(act);}

  const pick=E('details','cp-picker'),summary=E('summary','',p?'Змінити профіль':'Створити або вибрати профіль');
  summary.dataset.cpFocus='summary';pick.open=Boolean(opened)||(!p&&Object.values(pending).some(m=>m.completed));
  pick.append(summary);createPicker(pick,d,p);
  const feedback=E('p','cp-help',warning?'Не вдається зберегти дані. Не закривайте вкладку, перш ніж завантажите копію.':notice);
  feedback.setAttribute('role','status');feedback.hidden=!feedback.textContent;
  hud.replaceChildren(top,pick,feedback);
  if(focus&&oldAction)hud.querySelector('[data-cp-focus="'+oldAction+'"]')?.focus();
 }
 if(dash){
  const picker=E('section','cp-box'), heading=E('h2','','Місцевий профіль');
  picker.append(heading);
  if(p)picker.append(E('p','cp-current','Активний профіль: '+p.name));
  createPicker(picker,d,p);
  const tools=E('div','cp-actions');
  if(p)tools.append(B('Завантажити копію прогресу',()=>backup(profile())));
  const imp=E('input','cp-input');imp.type='file';imp.accept='.json,application/json';imp.hidden=true;
  const feedback=E('p','cp-help',warning?'Збереження в браузері недоступне. Завантажте копію, поки вкладка відкрита.':notice);feedback.setAttribute('role','status');
  imp.addEventListener('change',()=>{if(imp.files[0])restore(imp.files[0],feedback);});
  tools.append(B('Відновити з файлу',()=>imp.click()),imp);
  picker.append(tools,feedback,E('p','cp-help','Файл містить ім’я профілю і стан місій. Зберігайте його для перенесення на інший пристрій.'));
  const overview=E('section','cp-box'), line=E('p','cp-score',done+' із '+total+' місій зараховано'),bar=E('progress','cp-bar');
  bar.value=done;bar.max=total;bar.setAttribute('aria-label','Зараховано обов’язкових місій');overview.append(line,bar);
  const next=required.find(([id])=>p?.records[id]?.started&&!p.records[id].completed)||required.find(([id])=>!p?.records[id]?.completed);
  if(next)overview.append(A('Продовжити: '+next[0]+' · '+next[1],next[2],'cp-btn cp-primary'));
  const fin=E('section','cp-box'); fin.append(E('h2','','Сертифікат'));
  const complete=p&&done===total;
  if(complete){
   fin.append(E('p','','Усі обов’язкові місії зараховано. У вікні друку виберіть «Зберегти як PDF».'),
    B('Надрукувати або зберегти PDF',()=>{if(count(profile())===total){document.body.classList.add('cp-printing');window.addEventListener('afterprint',()=>document.body.classList.remove('cp-printing'),{once:true});window.print();}}));
  }else{fin.append(E('p','cp-help','Сертифікат відкриється після зарахування всіх '+total+' місій. Вступ не обов’язковий.'));}
  const list=E('div','cp-groups');
  for(const [name,items] of groups){
   const section=E('section','cp-box'),ul=E('ul','cp-list');section.append(E('h2','',name),ul);
   for(const [id,n,url] of items){const v=p?.records[id],li=E('li');li.append(A((id==='intro'?'':id+' · ')+n,url),E('span','cp-badge '+cssStatus(v),status(v)));ul.append(li);}
   list.append(section);
  }
  dash.replaceChildren(picker,overview,fin,list);
  const old=document.getElementById('cp-certificate');if(old)old.remove();
  if(complete){
   const d=required.map(([id])=>p.records[id].completed).sort().at(-1);
   const cert=E('section','cp-certificate');cert.id='cp-certificate';
   cert.append(E('p','cp-cert-label','СЕРТИФІКАТ ПРОХОДЖЕННЯ'),E('h1','','Криптографія. Подорож у часі'),E('p','','Цим підтверджено, що'),E('p','cp-cert-name',p.name),E('p','','завершив(-ла) усі '+total+' обов’язкові місії.'),E('p','','Дата завершення: '+new Date(d).toLocaleDateString('uk-UA',{timeZone:'UTC'})),E('p','cp-cert-note','Навчальна відзнака · результати з локального профілю'));
   document.body.append(cert);
  }
 }
 for(const item of document.querySelectorAll('.topic')){
  const anchor=item.querySelector('a[href]'), id=anchor&&path.get(new URL(anchor.href,BASE).pathname);
  if(!id)continue;
  const v=p?.records[id],existing=item.querySelector('.cp-topic-status'),badge=existing||E('small');
  badge.className='cp-topic-status cp-badge '+cssStatus(v);badge.textContent=status(v);
  if(!existing)(item.querySelector('.topic-copy')||item).append(badge);
 }
}
function mount(){
 if(mounted)return;mounted=true;
 if(!document.querySelector('link[data-cp-style]')){const l=E('link');l.rel='stylesheet';l.href=new URL('course-progress.css',BASE);l.dataset.cpStyle='';document.head.append(l);}
 dash=document.querySelector('[data-crypto-progress-dashboard]');
 if(!dash){hud=E('aside','cp-hud');hud.setAttribute('aria-label','Мій прогрес');const host=document.querySelector('[data-crypto-progress-mount]')||document.querySelector('main')||document.body;if(host.hasAttribute('data-crypto-progress-mount'))host.append(hud);else if(host===document.body&&document.body.querySelector('header'))document.body.querySelector('header').after(hud);else host.prepend(hud);}
 redraw();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();

(() => {
'use strict';
const id=document.body.dataset.missionId;
const root=document.getElementById('lab-controls'), notice=document.getElementById('lab-feedback');
if(!root||!notice)return;
let startSent=false;
const trackStart=()=>{if(startSent)return;startSent=true;document.dispatchEvent(new CustomEvent('crypto:mission-start',{detail:{id}}));};
root.addEventListener('click',trackStart,{once:true});
root.addEventListener('dragstart',trackStart,{once:true});

const e=(tag,text='',className='')=>{
 const element=document.createElement(tag);
 if(text)element.textContent=text;
 if(className)element.className=className;
 return element;
};
const add=(parent,...children)=>{parent.append(...children);return parent;};
const block=(className)=>e('div','',className);
const line=(text,cl='')=>e('p',text,cl);
const button=(label,action,cl='',key='')=>{
 const b=e('button',label,'lab-btn '+cl); b.type='button'; if(key)b.dataset.action=key;
 b.addEventListener('click',action);return b;
};
const setFeedback=(text='',ok=true)=>{notice.textContent=text;notice.dataset.ok=String(ok);};
const card=(title,content)=>{
 const c=block('lab-card'); return add(c,e('strong',title),line(content));
};
const pick=(items)=>items[Math.floor(Math.random()*items.length)];
const shuffle=(items)=>{
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
};
const mark=(round,total)=>line('Випробування '+round+' з '+total,'lab-progress');
const focus=(node)=>node?.focus({preventScroll:true});
let awarded=false, run;
function finish(text) {
 root.replaceChildren(line('Практику завершено','lab-progress'),line(text),
 button('Новий набір',()=>{setFeedback();run();focus(root.querySelector('button'));},'','restart'));
 setFeedback('Усі дії цієї практики виконано.');
 if(!awarded){
  awarded=true;
  document.dispatchEvent(new CustomEvent('crypto:mission-complete',{detail:{id,source:'simulation'}}));
 }
 focus(root.querySelector('button'));
}
const encoder=new TextEncoder();
const hasCrypto=()=>Boolean(globalThis.crypto?.subtle);
const readableHex=(arr)=>Array.from(new Uint8Array(arr),n=>n.toString(16).padStart(2,'0')).join('');
const digest=async(s)=>readableHex(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
function roundFinish(valid,good,bad,advance){
 if(!valid){setFeedback(bad,false);return;}
 setFeedback(good);
 let next=root.querySelector('[data-action="advance"]');
 if(next){focus(next);return;}
 root.querySelectorAll('button').forEach(b=>{b.disabled=true;});
 next=button('Наступний крок →',advance,'lab-primary','advance');root.append(next);focus(next);
}
function hashLab(){
 const sets=shuffle([true,false]);
 const label=pick(['Код стенда','Кількість деталей','Номер сектора','Номер шафи']);
 const seed=24+Math.floor(Math.random()*55);
 let idx=0;
 function render(){
  setFeedback();root.replaceChildren(mark(idx+1,2),line('Чи отримав одержувач ті самі байти? Порівняйте SHA-256 двох записів.'));
  if(!hasCrypto()){root.append(line('Для реального обчислення відкрийте цю місію за HTTPS.'));return;}
  const original=label+': '+(seed+idx);
  const received=sets[idx]?original:label+': '+(seed+idx+1);
  const grid=block('lab-grid');
  const hex={}; const controls=block('lab-row lab-choices');
  [ ['A','Відбиток оригіналу',original],['B','Відбиток отриманого запису',received] ].forEach(([k,t,v])=>{
   const c=card(t,v);const out=e('pre','Ще не обчислено');out.setAttribute('aria-live','polite');
   const b=button('Обчислити '+k,async()=>{
    b.disabled=true;
    try{hex[k]=await digest(v);out.textContent=hex[k];}
    catch{b.disabled=false;setFeedback('Не вдалося обчислити відбиток. Спробуйте ще раз.',false);}
    if(hex.A&&hex.B){controls.querySelectorAll('button').forEach(x=>x.disabled=false);focus(controls.firstElementChild);}
   },'', 'digest-'+k);
   add(grid,add(c,b,out));
  });
  [ ['Відбитки збігаються',true],['Відбитки різні',false] ].forEach(([t,v])=>{
   const b=button(t,()=>roundFinish(v===(hex.A===hex.B),
    v?'Збіг: у цій парі байти однакові.':'Відбитки різні: отриманий запис змінено.',
    'Порівняйте обчислені відбитки A і B ще раз.',
    ()=>{if(++idx===2)finish('Ви перевірили незмінений запис і помітили підміну. Хеш не замінює цифровий підпис.');else{render();focus(root.querySelector('button'));}}
   ),'',v?'same':'different');b.disabled=true;controls.append(b);
  });
  root.append(grid,controls);
 }
 render();
}
function passwordLab(){
 const names=pick([['Архів','Метеостанція'],['Майстерня','Планетарій'],['Обсерваторія','Лабораторія']]);
 let phase=0, salt=false, costly=false;
 const salts=shuffle(['14F2','A8C1','36E7','B591']).slice(0,2);
 function render(preferred=''){
  root.replaceChildren(mark(phase+1,2),line('Обидва акаунти в моделі мають той самий вигаданий пароль. Тут нічого вводити не треба.'));
  const toggles=block('lab-row lab-choices');
  const toggle=(label,key,selected,change)=>{
   const b=button(label,()=>{change();render(key);setFeedback();},'',key);
   b.setAttribute('aria-pressed',String(selected));return b;
  };
  const t1=toggle('Окрема сіль: '+(salt?'так':'ні'),'salt',salt,()=>salt=!salt);
  const t2=toggle('Спеціальна повільніша схема: '+(costly?'так':'ні'),'cost',costly,()=>costly=!costly);
  if(phase===0){t1.disabled=true;t2.disabled=true;}
  add(toggles,t1,t2);
  const result=block('lab-grid');
  const apply=button(phase===0?'Змоделювати без окремої солі':'Змоделювати новий запис',()=>{
   Array.from(result.children).forEach((c,i)=>{
    c.lastElementChild.textContent='Сіль: '+(salt?salts[i]:'немає')+' · Умовний відбиток: '+(salt?['8FD1','091B'][i]:'4CE2')+(costly?' · вища обчислювальна вартість':' · швидке обчислення');
   });
   if(phase===0)roundFinish(true,'Без окремих солей однакові паролі мають однаковий умовний відбиток. Змініть налаштування.','',()=>{phase=1;render('salt');setFeedback();});
   else if(salt&&costly)roundFinish(true,'Записи різні завдяки різним солям. Спеціальна схема підвищує вартість обчислення.','',()=>finish('Ви порівняли дві моделі зберігання. Сіль зберігається разом із відбитком і не є секретом.'));
   else setFeedback(!salt?'Записи досі мають однаковий відбиток. Додайте окрему сіль.':'Солі різні. Тепер виберіть спеціальну схему для паролів.',false);
  },'lab-primary','apply');
  names.forEach(n=>result.append(card(n,'Результат з’явиться після моделювання.')));
  root.append(toggles,result,apply,line('Умовні короткі значення показують принцип. Це не готовий код зберігання паролів.','lab-meta'));
  if(preferred)focus(root.querySelector('[data-action="'+preferred+'"]'));
 }
 render();
}
async function signatureLab(){
 root.replaceChildren(line('Готую тимчасові ключі для навчального стенда…','lab-progress'));
 if(!hasCrypto()){root.replaceChildren(line('Для перевірки підпису відкрийте цю місію за HTTPS.'));return;}
 const algo={name:'ECDSA',namedCurve:'P-256'}, sigAlgo={name:'ECDSA',hash:'SHA-256'};
 let trusted,untrusted;
 try{
  [trusted,untrusted]=await Promise.all([
   crypto.subtle.generateKey(algo,false,['sign','verify']),
   crypto.subtle.generateKey(algo,false,['sign','verify'])
  ]);
 }catch{root.replaceChildren(line('Цей браузер не підтримує навчальну перевірку ECDSA.'));return;}
 const docs=shuffle(['authentic','changed','wrong-key']);
 const place=pick(['Майстерня','Лабораторія','Бібліотека']);
 let idx=0;
 function render(){
  const scenario=docs[idx];
  const base=place+' · зустріч о '+(14+idx)+':00';
  const message=scenario==='changed'?base.replace(':00',':30'):base;
  setFeedback();root.replaceChildren(mark(idx+1,3),card('Отриманий документ',message),line('Довірений ключ: «Координатор гуртка».','lab-meta'));
  const group=block('lab-row lab-choices'); let valid=false;
  const verify=button('Перевірити підпис',async()=>{
   verify.disabled=true;
   try{
    const saved=await crypto.subtle.sign(sigAlgo,scenario==='wrong-key'?untrusted.privateKey:trusted.privateKey,encoder.encode(base));
    valid=await crypto.subtle.verify(sigAlgo,trusted.publicKey,saved,encoder.encode(message));
    setFeedback(valid?'Підпис дійсний для цього документа й довіреного ключа.':'Документ не пройшов перевірку цим ключем. За одним результатом не можна встановити причину.');
    group.querySelectorAll('button').forEach(b=>b.disabled=false);focus(group.firstElementChild);
   }catch{verify.disabled=false;setFeedback('Перевірка недоступна. Спробуйте ще раз.',false);}
  },'lab-primary','verify');
  [[true,'Прийняти документ'],[false,'Відхилити документ']].forEach(([choice,t])=>{
   const b=button(t,()=>roundFinish(choice===valid,
    valid?'Можна прийняти в межах сценарію: перевірка з довіреним ключем успішна.':'Правильно: не приймаємо документ після невдалої перевірки.',
    'Спирайтеся на результат перевірки підпису.',
    ()=>{if(++idx===docs.length)finish('Ви перевірили незмінений документ, змінену копію і підпис іншим ключем.');else{render();focus(root.querySelector('button'));}}
   ),'',choice?'accept':'reject');b.disabled=true;group.append(b);
  });
  root.append(line(' '),verify,group);
 }
 render();
}
function pixelLab(){
 const chars=shuffle(['A','F','K','Q','Z','2','7']).slice(0,2);
 let idx=0, toggled=false;
 function render(){
  setFeedback();
  const target=chars[idx], want=target.charCodeAt(0).toString(2).padStart(8,'0');
  const bits=Array.from({length:8},()=>Math.random()>.5?1:0);
  if(bits.join('')===want)bits[0]^=1;
  const board=block('lab-bits');
  root.replaceChildren(mark(idx+1,2),line('Символ для смужки: '+target+' · зразок бітів: '+want),line('Натискайте клітинки, щоб перемикати 0 ↔ 1.'));
  const f=[];
  bits.forEach((_,k)=>{
   const b=button('',()=>{
    toggled=true;bits[k]^=1;update(k);setFeedback();
   },'','bit-'+k);
   const color=e('span');color.setAttribute('aria-hidden','true');
   const n=e('strong');f.push([b,color,n]); add(board,add(b,color,n));
  });
  function update(k){
   const [b,color,n]=f[k], bit=bits[k], tone=54+(k%4)*16+bit;
   color.style.background='rgb('+tone+' '+tone+' '+tone+')';
   n.textContent=String(bit);b.setAttribute('aria-label','Клітинка '+(k+1)+': '+bit);
   b.setAttribute('aria-pressed',String(Boolean(bit)));
  }
  bits.forEach((_,k)=>update(k));
  root.append(board,button('Прочитати смужку',()=>{
   const value=bits.join('');
   const n=parseInt(value,2);
   const shown=n>=32&&n<=126?'«'+String.fromCharCode(n)+'»':'непечатний символ';
   const good=toggled&&value===want;
   roundFinish(good,'Зчитано '+shown+' – це потрібний символ.','Зчитано '+value+' ('+shown+'). Зіставте біти зі зразком.',
    ()=>{if(++idx===2)finish('Ви записали два символи зміною парності клітинок. Одна клітинка зберігає один біт.');else{toggled=false;render();focus(root.querySelector('button'));}}
   );
  },'lab-primary','read'));
 }
 render();
}
function channelLab(){
 const prefix=pick(['archive','classroom','club','docs']);
 const expected=prefix+'.school.example';
 const cases=shuffle(['good','other','warning']);
 let idx=0;
 function render(){
  setFeedback();const current=cases[idx];
  const expectedDisplay=expected, domain=current==='other'?prefix+'.files.example':expected;
  const read=new Set(), cards=block('lab-grid'), decisions=block('lab-row lab-choices');
  root.replaceChildren(mark(idx+1,3),line('Потрібно надіслати вигаданий документ. Відомий шкільний домен: '+expectedDisplay+'.'));
  [
   ['address','Адреса','https://'+domain+'/submit'],
   ['connection','З’єднання',current==='warning'?'Браузер повідомляє про проблему із сертифікатом.':'Немає попереджень про захист з’єднання.'],
   ['source','Звідки посилання',current==='other'?'Посилання з несподіваного повідомлення.':'Посилання зі сторінки навчального курсу.'],
  ].forEach(([k,title,detail])=>{
   const c=block('lab-card');const out=line('Ще не перевірено');out.setAttribute('aria-live','polite');
   const b=button('Перевірити: '+title,()=>{
    read.add(k);out.textContent=detail;b.setAttribute('aria-expanded','true');
    if(read.size===3)decisions.querySelectorAll('button').forEach(x=>x.disabled=false);
   },'',k);b.setAttribute('aria-expanded','false');
   add(cards,add(c,b,out));
  });
  [[true,'Надіслати у симуляторі'],[false,'Не надсилати']].forEach(([v,t])=>{
   const b=button(t,()=>roundFinish(v===(current==='good'),
    current==='good'?'Адреса відповідає очікуваній, попереджень немає.':current==='other'?'З’єднання може бути захищеним, але адреса інша.':'Не обходимо попередження браузера.',
    'Зіставте адресу, стан з’єднання і джерело. Правильне рішення не завжди «надіслати».',
    ()=>{if(++idx===cases.length)finish('Ви перевірили правильну адресу, сторонню адресу і попередження браузера. Жоден документ не надсилався.');else{render();focus(root.querySelector('button'));}}
   ),'',v?'send':'stop');b.disabled=true;decisions.append(b);
  });
  root.append(cards,decisions);
 }
 render();
}
function migrationLab(){
 const pairs=pick([
  ['Дані учнів','Афіша гуртка','Внутрішні архіви','Розклад виставки'],
  ['Медичні записи','Новини музею','Досьє архіву','Публічні оголошення'],
  ['Персональні дані заявників','Програма фестивалю','Особові справи','Відкриті каталоги']
 ]);
 const all=shuffle([
  {key:'A',title:pairs[0],desc:'Чутливі дані; таємниця потрібна 15 років; класичне узгодження ключів.',lane:'now'},
  {key:'B',title:pairs[1],desc:'Публічні дані; класичний підпис; не критична послуга.',lane:'plan'},
  {key:'C',title:pairs[2],desc:'Чутливі дані; таємниця потрібна 12 років; класичне узгодження ключів.',lane:'now'},
  {key:'D',title:pairs[3],desc:'Публічна інформація; класичний підпис; не критична послуга.',lane:'plan'}
 ]);
 let active='', placed={};
 const laneDefs=[['pool','Картки для розподілу'],['now','Першочергове узгодження ключів'],['plan','Планова перевірка підписів']];
 function render(focusKey=''){
  const grid=block('lab-grid');const pool=block('lab-card');
  root.replaceChildren(line('Навчальне правило: спочатку розгляньте системи з довготривалою таємністю й класичним узгодженням ключів. Підписи теж потребують плану, але тут не є першочерговими.','lab-meta'));
  function move(key,where){
   if(!all.some(x=>x.key===key))return;
   if(where==='pool')delete placed[key];else placed[key]=where;
   active='';render('item-'+key);setFeedback('Картку переміщено: '+laneDefs.find(x=>x[0]===where)[1]+'.');
  }
  laneDefs.forEach(([lane,label])=>{
   const cont=lane==='pool'?pool:block('lab-card lab-drop');
   cont.setAttribute('aria-label',label);
   const h=e('h3',label);cont.append(h);
   const other=lane==='pool'?'Повернути вибрану':'Перемістити вибрану сюди';
   const btn=button(other,()=>move(active,lane),'','move-'+lane);btn.disabled=!active;cont.append(btn);
   cont.addEventListener('dragover',ev=>{ev.preventDefault();if(ev.dataTransfer)ev.dataTransfer.dropEffect='move';});
   cont.addEventListener('drop',ev=>{ev.preventDefault();move(ev.dataTransfer?.getData('text/plain')||'',lane);});
   const current=all.filter(x=>(placed[x.key]??'pool')===lane);
   current.forEach(x=>{
    const b=button('',()=>{active=active===x.key?'':x.key;render('item-'+x.key);setFeedback(active?'Картку вибрано. Натисніть кнопку потрібної групи.':'Вибір скасовано.');},'lab-item','item-'+x.key);
    b.draggable=true;b.dataset.item=x.key;b.setAttribute('aria-pressed',String(active===x.key));
    b.addEventListener('dragstart',ev=>{ev.dataTransfer.setData('text/plain',x.key);ev.dataTransfer.effectAllowed='move';});
    add(cont,add(b,e('strong',x.title),e('small',x.desc)));
   });
   if(!current.length)cont.append(line('Поки порожньо','lab-meta'));
   if(lane!=='pool')grid.append(cont);
  });
  root.append(pool,grid,button('Перевірити чергу',()=>{
   if(Object.keys(placed).length!==all.length){setFeedback('Розподіліть усі чотири картки.',false);return;}
   const invalid=all.filter(x=>placed[x.key]!==x.lane);
   if(invalid.length){setFeedback('Перевірте картки: '+invalid.map(x=>x.title).join(', ')+'. Подивіться на термін таємності й тип криптографії.',false);return;}
   finish('Ви визначили, де пріоритетне оновлення узгодження ключів, а де потрібно спланувати перехід для підписів.');
  },'lab-primary','check'));
  if(focusKey){const q=root.querySelector('[data-action="'+focusKey+'"]');if(q)focus(q);}
 }
 render();
}
run={'3.1':hashLab,'3.2':passwordLab,'3.3':signatureLab,'4.1':pixelLab,'4.2':channelLab,'4.3':migrationLab}[id];
if(run)run();
})();

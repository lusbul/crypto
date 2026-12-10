
(()=>{'use strict';
const cs=document.currentScript,id=document.body.dataset.missionId;
const ri=n=>Math.floor(Math.random()*n),pick=a=>a[ri(a.length)],mod=(n,m)=>(n%m+m)%m,bits=(n,w)=>Array.from(n.toString(2).padStart(w,'0'),Number);
const O=(h,p,g,w,e=[])=>({t:'order',h,p,g,w,e}), D=(h,p,m,s,g,w,l)=>({t:'dial',h,p,m,s,g,w,l}), B=(h,p,g,w,l)=>({t:'bits',h,p,g,w,l});
const abc=Array.from('ABCDEFGHI');
const labs={
'1.1':()=>{const marks=Array.from('┘┴└┤□├┐┬┌'),i=ri(9),j=(i+1+ri(8))%9,k=(j+1+ri(8))%9,q=[i,j,k];return O('Зібрати послання Пігпена','Зберіть код для '+q.map(x=>abc[x]).join(' → ')+'. Ключ: '+abc.map((l,x)=>l+' '+marks[x]).join(' · ')+'.',q.map(x=>marks[x]),'Рамка символу відповідає клітинці в решітці.',[marks.find(x=>!q.map(y=>marks[y]).includes(x))]);},
'1.2':()=>{const s=ri(3),q=[s,s+3,s+6];if(ri(2))q.push(q.shift());return O('Дзеркальна абетка','Зашифруйте '+q.map(i=>abc[i]).join(' → ')+'. Верхній ряд: '+abc.join(' ')+'. Нижній ряд Атбаша: '+abc.slice().reverse().join(' ')+'. Беріть символ із тієї самої колонки другого ряду.',q.map(i=>abc[8-i]),'Перша літера міняється місцем з останньою, друга — з передостанньою.');},
'1.3':()=>{const s=ri(9),k=1+ri(5);return D('Колесо Цезаря','Почніть на '+abc[s]+' і зробіть кроків уперед: '+k+'.',9,s,mod(s+k,9),'Після останньої позиції знову йде перша.',abc);},
'1.4':()=>{const k=1+ri(7),a=ri(9),b=(a+2+ri(5))%9;return D('Знайти спільний ключ','У навчальній абетці '+abc.join(' ')+' є пари '+abc[a]+' → '+abc[(a+k)%9]+' і '+abc[b]+' → '+abc[(b+k)%9]+'. Виставте спільний зсув (кількість кроків уперед).',9,0,k,'Один ключ має пояснювати обидві пари.');},
'1.5':()=>{const a=pick(['SA','MO','LU','BI']);return O('Продовжити ключ Віженера','Розкладіть ключ '+a+' над п’ятьма позиціями тексту, повторюючи його з початку.',Array.from((a+a+a).slice(0,5)),'Коли літери ключа закінчилися, повторюємо його від початку.',['X']);},
'1.6':()=>{const s=ri(6),k=1+ri(5);return D('Повернути навчальний ротор','Позиція на початку: '+s+'. Після кожного натискання ротор рухається на крок уперед. Виставте позицію після '+k+' натискань.',6,s,mod(s+k,6),'Модель показує один ротор із шістьма позиціями. Після 5 іде 0.');},
'2.1':()=>{const n=33+ri(73);return B('Зібрати байт','Зберіть двійковий запис числа '+n+'. Ваги позицій показано під бітами.',bits(n,8),'Одиниці додають ваги своїх позицій, нулі — ні.',[128,64,32,16,8,4,2,1]);},
'2.2':()=>{const s=ri(12),k=2+ri(9),d=pick([-1,1]);return D('Відлік по модулю','На шкалі 0–11 почніть із '+s+' і зсуньтеся '+(d===1?'вперед':'назад')+' на '+k+'.',12,s,mod(s+d*k,12),'Рахунок після кінця шкали триває з іншого кінця.');},
'2.3':()=>{const a=1+ri(14),b=1+(a+ri(13))%14;return B('Побітовий XOR','Зберіть '+bits(a,4).join('')+' XOR '+bits(b,4).join('')+'. Порівнюйте біти в однакових позиціях.',bits(a^b,4),'Різні біти дають 1, однакові — 0.');},
'2.4':()=>{const a=pick(['А','Б','В']),o=['А','Б','В'].filter(x=>x!==a);return O('Частоти в навчальному рядку','Розкладіть від найчастішої літери до найрідшої. Рядок: '+shuffle(Array.from(a.repeat(5+ri(4))+o[0].repeat(3)+o[1])).join(' ')+'.',[a,...o],'Для короткого тексту частоти — спостереження, а не доказ ключа.');},
'2.5':()=>O('Один раунд Фейстеля','Зберіть порядок для нової правої половини R′. Початкові половини вже задані.',['Застосувати F до R з ключем раунду','Поєднати результат з L через XOR','Записати результат як R′'],'Друга половина L′ — початкова R.',['Зашифрувати L і R незалежно']),
'2.6':()=>O('Функція раунду DES','Зберіть порядок обробки правої половини в раундовій функції.',['Розширити праву половину','XOR із ключем раунду','Виконати підстановки S-box','Переставити біти'],'Після S-box виконується перестановка. DES тут історичний приклад.',['Замінити ключ випадковим числом']),
'2.7':()=>O('Зібрати звичайний раунд AES','Розкладіть кроки звичайного раунду AES. Останній має відмінність.',['SubBytes: заміна байтів','ShiftRows: зсув рядків','MixColumns: змішування стовпців','AddRoundKey: XOR із ключем раунду'],'У фінальному раунді AES MixColumns немає.',['Змінити відкритий текст']),
'2.8':()=>O('Перевірити захищений пакет','Отримано шифротекст «'+pick(['Мапа','Фото','Розклад'])+'» і тег. Зберіть порядок, за яким дані не видаються до перевірки тегу.',['Отримати пакет і тег','Перевірити тег автентичності','За успішної перевірки видати дані'],'У разі помилки перевірки тегу пакет відхиляють.',['Видати дані до перевірки']),
'2.9':()=>O('Перший підкрок ChaCha20','Упорядкуйте перші три дії quarter round.',['Додати a і b за модулем 2³²','Застосувати XOR до d та нового a','Циклічно повернути d'],'Далі схожі дії повторюються з іншими словами.',['Поділити d на a']),
'2.10':()=>{const [a,b]=pick([[42,18],[55,25],[91,35],[84,30]]),g=[];let x=a,y=b;while(y){g.push(x+' mod '+y+' = '+x%y);[x,y]=[y,x%y];}return O('Зібрати ланцюжок Евкліда','Знайдіть НСД('+a+', '+b+'). Після кожного кроку використовуйте попередній дільник і нову остачу.',g,'Останній ненульовий дільник — '+x+'.',[b+' mod '+a+' = '+b]);},
'2.11':()=>O('Домовитися про секрет','Публічні параметри вже відомі. Аліса починає обмін, а Боб відповідає. Зберіть порядок дій Аліси.',['Обрати свій приватний показник','Обчислити й надіслати відкрите значення','Отримати відкрите значення Боба','Обчислити спільний секрет'],'Приватний показник і секрет каналом не передають.',['Надіслати приватний показник']),
'2.12':()=>O('Зібрати маршрут RSA-пошти','Побудуйте маршрут від Аліси до Боба. Ключі вже створені.',['Аліса бере відкритий ключ Боба','Аліса шифрує та надсилає шифротекст','Боб розшифровує своїм закритим ключем'],'Закритий ключ залишається в Боба. Модель навчальна.',['Боб надсилає закритий ключ Алісі']),
'2.13':()=>{const a=ri(5),b=ri(5);if(mod(4*a*a*a+27*b*b,5)===0)return labs['2.13']();const ok=[];for(let x=0;x<5;x++)for(let y=0;y<5;y++)if(mod(y*y-x*x*x-a*x-b,5)===0)ok.push([x,y]);if(!ok.length)return labs['2.13']();const [x,y]=pick(ok);return {t:'grid',h:'Позначити точку на сітці',p:'Знайдіть точку кривої з x = '+x+'. Яке y (від 0 до 4) задовольняє y² ≡ x³ + '+a+'x + '+b+' (mod 5)?',g:[x,y],ys:[y,mod(-y,5)],w:'Для цієї точки обидві сторони дають остачу '+mod(y*y,5)+'.'};},
'2.14':()=>O('Зібрати гібридний захист','Зберіть потік: одержувач ще не має ключа для даних.',['Узгодити або безпечно передати ключ даних','Зашифрувати дані з автентифікацією','Передати захищений пакет','Перевірити пакет перед видачею даних'],'Різні засоби працюють разом: для ключа, вмісту і перевірки.',['Відправити відкритий текст']),
'2.15':()=>O('Спланувати контрольний дослід','Навчальна гіпотеза: на результат впливає '+pick(['повторне використання ключа','відсутність тегу','підміна повідомлення'])+'. Зберіть порядок перевірки.',['Записати прогноз і критерій','Зафіксувати контрольний результат','Змінити лише один чинник','Порівняти і пояснити результат'],'Контрольний випадок допомагає пояснити вплив саме зміненої умови.',['Змінити всі налаштування одночасно'])
};

if(!Object.hasOwn(labs,id)||document.getElementById('crypto-checkpoint'))return;
if(cs?.src&&!document.querySelector('link[data-crypto-check-style]')){const a=document.createElement('link');a.rel='stylesheet';a.href=new URL('course-check.css',cs.src).href;a.dataset.cryptoCheckStyle='1';document.head.append(a);}
function mk(t,s,c){const e=document.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e;}
function btn(s,f,c){const b=mk('button',s,c);b.type='button';b.addEventListener('click',f);return b;}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const panel=mk('section',null,'crypto-check');panel.id='crypto-checkpoint';panel.setAttribute('aria-labelledby','ck-title');const h=mk('h2');h.id='ck-title';const p=mk('p'),area=mk('div',null,'ck-area'),status=mk('p',null,'ck-status');status.setAttribute('role','status');
const check=btn('Перевірити дії',verify,'ck-check'), controls=mk('div',null,'ck-controls');controls.append(check,btn('Нова спроба',fresh));panel.append(mk('p','ПЕРЕВІРКА ДІЄЮ · '+id,'ck-kicker'),h,p,area,controls,status);
let startSent=false;const trackStart=()=>{if(startSent)return;startSent=true;document.dispatchEvent(new CustomEvent('crypto:mission-start',{detail:{id}}));};area.addEventListener('click',trackStart,{once:true});area.addEventListener('dragstart',trackStart,{once:true});
const main=document.querySelector('main'),footer=document.querySelector('body > footer');if(main)main.append(panel);else if(footer)footer.before(panel);else document.body.append(panel);
let c,result,moved,done;
function say(t,kind=''){status.textContent=t;status.dataset.kind=kind;}
function fresh(){c=labs[id]();h.textContent=c.h;p.textContent=c.p;area.replaceChildren();moved=false;done=false;check.disabled=false;say('');
if(c.t==='order'){
 const row=mk('ol',null,'ck-slots'),bank=mk('div',null,'ck-bank'),items=c.g.concat(c.e),keys=shuffle(items.map((_,i)=>i));let used=[];
 if(items.length>1&&keys.slice(0,c.g.length).every((k,i)=>items[k]===c.g[i]))keys.push(keys.shift());
 function render(focus){bank.replaceChildren();row.replaceChildren();result=used.map(k=>items[k]);
  keys.filter(k=>!used.includes(k)).forEach(k=>{const el=btn(items[k],()=>add(k),'ck-card');el.dataset.card=k;el.draggable=true;el.setAttribute('aria-label','Додати: '+items[k]);el.addEventListener('dragstart',e=>{if(done){e.preventDefault();return;}e.dataTransfer.setData('text/plain','crypto-check:'+k);e.dataTransfer.effectAllowed='move';});bank.append(el);});
  c.g.forEach((_,j)=>{const li=mk('li');const k=used[j];if(k===undefined)li.append(mk('span','Порожньо','ck-empty'));else{const el=btn(items[k]+' ×',()=>{if(done)return;used.splice(j,1);render(k);say('Картку повернуто.');},'ck-card');el.dataset.card=k;el.setAttribute('aria-label','Повернути картку '+(j+1)+': '+items[k]);li.append(el);}row.append(li);});
  if(Number.isInteger(focus))area.querySelector('[data-card="'+focus+'"]')?.focus({preventScroll:true});
 }
 function add(k){if(done||!items[k]||used.includes(k))return;if(used.length>=c.g.length){say('Ряд заповнений. Спочатку поверніть одну картку.','hint');return;}used.push(k);moved=true;render(k);say('Карток у ряду: '+used.length+' / '+c.g.length+'.');}
 row.addEventListener('dragover',e=>{if(!done){e.preventDefault();e.dataTransfer.dropEffect='move';}});
 row.addEventListener('drop',e=>{const token=e.dataTransfer.getData('text/plain');if(!/^crypto-check:\d+$/.test(token))return;e.preventDefault();add(Number(token.slice(13)));});
 area.append(mk('p','Натискайте або перетягуйте картки в ряд. Натискання на картку в ряду повертає її.'),bank,mk('p','Ваш порядок','ck-label'),row);render();
}else if(c.t==='dial'){
 const labels=c.l||Array.from({length:c.m},(_,i)=>i),wheel=mk('div',null,'ck-wheel'),marks=labels.map(x=>mk('span',x)), v=mk('strong',null,'ck-value'),bar=mk('div',null,'ck-wheel');result=c.s;wheel.append(...marks);
 function show(){marks.forEach((e,i)=>e.toggleAttribute('data-current',i===result));v.textContent=labels[result];}
 function shift(n){if(done)return;result=mod(result+n,c.m);moved=true;show();say('Позиція: '+labels[result]+'.');}
 bar.append(btn('← Назад',()=>shift(-1)),v,btn('Вперед →',()=>shift(1)));area.append(wheel,bar);show();
}else if(c.t==='bits'){
 result=c.g.map(()=>0);const row=mk('div',null,'ck-bitrow');
 result.forEach((_,i)=>{const wrap=mk('div'),name=c.l?'Біт, вага '+c.l[i]:'Біт '+(i+1);
 const b=btn('0',()=>{if(done)return;result[i]^=1;moved=true;b.textContent=result[i];b.setAttribute('aria-pressed',String(!!result[i]));b.setAttribute('aria-label',name+' — '+result[i]);say('Поточні біти: '+result.join('')+'.');},'ck-bit');
 b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',name+' — 0');wrap.append(b);if(c.l)wrap.append(mk('small',c.l[i]));row.append(wrap);});area.append(row);
}else{
 result=null;const grid=mk('div',null,'ck-grid');for(let y=4;y>=0;y--)for(let x=0;x<5;x++){const b=btn(x+'; '+y,()=>{if(done)return;result=[x,y];moved=true;grid.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',String(q===b)));say('Вибрано ('+x+'; '+y+').');});b.setAttribute('aria-label','Координати '+x+', '+y);b.setAttribute('aria-pressed','false');grid.append(b);}area.append(grid);
}}
function verify(){if(done)return;if(!moved){say('Спочатку зробіть дію в завданні.','hint');return;}
 const pass=c.t==='dial'?result===c.g:c.t==='grid'?result&&result[0]===c.g[0]&&c.ys.includes(result[1]):result.length===c.g.length&&result.every((q,i)=>q===c.g[i]);
 if(!pass){say('Ще не збігається. Перечитайте умову й змініть дії.','hint');return;}
 done=true;check.disabled=true;say('Правильно! '+c.w,'good');document.dispatchEvent(new CustomEvent('crypto:mission-complete',{detail:{id,source:'checkpoint'}}));
}
fresh();
})();

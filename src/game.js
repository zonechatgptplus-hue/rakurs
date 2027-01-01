// ───────── Игра
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let KEY='rakurs.v2',SV={v:2,done:{},cur:[0,0],snd:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===2)SV={...SV,...s};else{ // прогресс прошлой версии: те же дорожки, новые места
    const o=JSON.parse(localStorage.getItem('rakurs.v1')||'null');if(o&&o.v===1){SV.snd=o.snd!==false;SV.fz=o.fz||0;for(const k in o.done||{}){const n=MOVED[k];if(n)SV.done[n]=Math.max(SV.done[n]||0,o.done[k])}}}}catch(e){}
// монеты: 40, 70 или 100 за звёзды, повтор пройденного 10. Считаем так: цена лучших звёзд + доплаты (повторы и дорожка дня; у каждого устройства свой счётчик, он только растёт)
// минус купленные подсказки и товары. Поэтому при сложении двух устройств ничего не теряется и не удваивается
const COST=100,PAY=[0,40,70,100],REP=10;const DEV=(()=>{try{let d=localStorage.getItem('rakurs.dev');if(!d)localStorage.setItem('rakurs.dev',d=Math.random().toString(36).slice(2,8));return d}catch(e){return'x'}})();
const sumOf=o=>Object.values(o).reduce((a,b)=>a+b,0),tidy=()=>{SV.tp??={};SV.hp??={};SV.x??={};SV.own??={};SV.eq??={b:'',k:'',t:'',s:''};SV.dd??={d:0,n:0,s:0};SV.t??=0;SV.c=Math.max(0,Object.values(SV.done).reduce((a,s)=>a+PAY[s],0)+sumOf(SV.x)-COST*Object.keys(SV.hp).length-Object.keys(SV.own).reduce((a,k)=>a+(WARE[k]?.c||0),0))};tidy();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}CLOUD.sync()};AU.on=SV.snd!==false;MUS.set(SV.mus!==false);
const ALL=HALLS;
// ── Облако Телеграма: прогресс привязан к профилю игрока и одинаков на всех его устройствах.
// Ничего не затираем: читаем облако, складываем с тем, что здесь (лучшие звёзды, все купленные подсказки), и только потом пишем
const CLOUD=(()=>{const K='rakurs_v2';let cs=null,busy=false,more=false;const N=()=>ALL.reduce((a,H)=>a+H.lv.length,0),ids=()=>ALL.flatMap((H,h)=>H.lv.map((_,i)=>h+'-'+i));
  const pack=()=>{const I=ids();return JSON.stringify({v:1,d:I.map(k=>SV.done[k]||0).join(''),h:I.map(k=>SV.hp[k]?1:0).join(''),p:Object.keys(SV.tp).sort(),x:Object.fromEntries(Object.entries(SV.x).sort((a,b)=>b[1]-a[1]).slice(0,60)),u:SV.cur,t:SV.t,o:Object.keys(SV.own).sort(),q:['b','k','t','s'].map(k=>SV.eq[k]||''),e:Object.keys(SV.hp).filter(k=>k[0]==='d').sort().slice(-40),y:[SV.dd.d,SV.dd.n,SV.dd.s]})};
  const parse=s=>{try{const o=JSON.parse(s);return o&&o.v===1&&typeof o.d==='string'?o:null}catch(e){return null}};
  function merge(o){const I=ids(),cid=()=>SV.cur[0]+'-'+SV.cur[1],none=!Object.keys(SV.done).length,had=SV.done[cid()],J=()=>JSON.stringify([SV.done,SV.hp,SV.cur,SV.tp,SV.x,SV.own,SV.eq,SV.dd]),was=J();I.forEach((k,n)=>{const s=Math.min(3,+o.d[n]||0);if(s>(SV.done[k]||0))SV.done[k]=s;if(o.h&&o.h[n]==='1')SV.hp[k]=1});for(const k of Array.isArray(o.p)?o.p:[])SV.tp[k]=1;for(const[k,v]of Object.entries(o.x||{}))if(+v>(SV.x[k]||0))SV.x[k]=+v;for(const k of Array.isArray(o.o)?o.o:[])if(WARE[k])SV.own[k]=1;for(const k of Array.isArray(o.e)?o.e:[])if(/^d\d{5}$/.test(k))SV.hp[k]=1;if(Array.isArray(o.y)){const[d,n,s]=o.y.map(Number);if(d>SV.dd.d)SV.dd={d,n,s};else if(d===SV.dd.d)SV.dd={d,n:Math.max(n,SV.dd.n),s:Math.max(s,SV.dd.s)}}if(Array.isArray(o.q)&&(o.t||0)>SV.t)['b','k','t','s'].forEach((k,i)=>{if(!o.q[i]||SV.own[o.q[i]])SV.eq[k]=o.q[i]||''});
    if(G.st==='home'&&!G.shop){if((none||(o.t||0)>SV.t)&&Array.isArray(o.u)&&ALL[o.u[0]]?.lv[o.u[1]]){SV.cur=[o.u[0],o.u[1]];SV.t=Math.max(SV.t,o.t||0)}else if(!had&&SV.done[cid()])SV.cur=resume()}if(!openHall(SV.cur[0]))SV.cur=resume();tidy();return was!==J()}
  function fresh(){coins(true);const ov=document.body.dataset.ov;if(ov==='home')IDENT.on?goHome():show('home');else if(ov==='shop')shelf();else if(ov==='sheet'){const y=$('sheet').scrollTop;openSheet();$('sheet').scrollTop=y}else if(G.ref)hintUi()}
  function sync(){if(!cs)return;if(busy){more=true;return}busy=true;more=false;let over=false;const end=()=>{if(over)return;over=true;clearTimeout(tm);busy=false;if(more)sync()},tm=setTimeout(end,8000);
    try{cs.getItem(K,(err,val)=>{if(over)return;if(err)return end();const o=val?parse(val):null;if(val&&!o)return end();if(o&&merge(o)){try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}fresh()}const s=pack();if(s===val)return end();cs.setItem(K,s,()=>end())})}catch(e){end()}}
  // на одном телефоне могут быть два профиля: первый забирает сохранение, что уже лежит здесь, у остальных своё
  function up(){const t=window.Telegram?.WebApp;if(!t||cs)return;try{const id=t.initDataUnsafe?.user?.id;if(id){const own=localStorage.getItem('rakurs.owner');if(!own)localStorage.setItem('rakurs.owner',String(id));else if(own!==String(id)){KEY='rakurs.v2.'+id;const s=JSON.parse(localStorage.getItem(KEY)||'null');SV=s&&s.v===2?s:{v:2,done:{},cur:[0,0],snd:SV.snd};tidy();myLoad();fresh()}}const L=G.st==='home'&&!linked&&fromLink();if(L){linked=true;playMy(L)}}catch(e){}
    if(t.isVersionAtLeast&&!t.isVersionAtLeast('6.9')||!t.CloudStorage)return;cs=t.CloudStorage;sync();mySync();t.onEvent&&t.onEvent('activated',()=>{sync();mySync()})}
  document.addEventListener('visibilitychange',()=>sync());
  return{sync,up,pack,get on(){return!!cs},get raw(){return cs}}})();
const G={st:'home',hall:0,view:[40,35],T:0,ts:1,acc:0,cen:[0,0],ppu:30,frz:0,fl:0,pt:[],tm:[],dk:0,dust:[],lit:[],hint:false,zm:1,q:[0,0,0,1],nv:[0,1,0],tries:1};
for(let i=0;i<44;i++)G.dust.push([(Math.random()-.5)*26,(Math.random()-.5)*20,(Math.random()-.5)*26,.05+Math.random()*.09,Math.random()*9]);
const doneIn=h=>ALL[h].lv.filter((_,i)=>SV.done[h+'-'+i]).length,openHall=h=>h===0||doneIn(h-1)===ALL[h-1].lv.length;
// где продолжать: первая непройденная дорожка последней открытой главы
const resume=()=>{let h=0;while(h+1<ALL.length&&openHall(h+1))h++;const i=ALL[h].lv.findIndex((_,j)=>!SV.done[h+'-'+j]);return[h,i<0?0:i]};if(!openHall(SV.cur[0])||!Object.keys(SV.done).length)SV.cur=resume();

// где стоят двери и трамплины. Шар приходит вдоль блока и срабатывают они, когда он дошёл до центра: там и проём двери, и верх доски.
// Если трамплин бросает вбок, шар закатывается на середину доски. У края блока сдвигаем его внутрь. sx: сжимаем по ширине, если тесно
const SPR=[-1.12,-.55],TH0=30*DEG;
function places(lv){const face=Q=>lv.f0.find(f=>f.k==='t'&&Math.abs(f.d-dot(f.n,Q))<.06&&inF(f,Q)),room=(f,Q,d)=>{let t=0;while(f&&t<1.2&&inF(f,mad(Q,d,t+.04)))t+=.04;return t},L=[];
  lv.e.forEach((e,i)=>{const Q=[e.x,e.y,e.z],f=face(Q),so=f?f.so:-1,c=f?lv.so[so].ang:e.a??e.d??0;if(e.k==='p')L.push({i,di:1,so,h:c,x:Q},{i,di:-1,so:face(e.to)?.so??-1,h:e.a,x:e.to});
    else if(e.k==='j'){const h=e.a??e.d??c,t=Math.abs(((h-c+540)%360)-180)>20,S=hs(h),w=SPRW+.02,a=room(f,Q,S),b=room(f,Q,mul(S,-1)),k=clamp(a<w?a-w:b<w?w-b:0,-.36,.36);L.push({i,di:0,so,h,x:mad(Q,S,k),v0:SPR[t?1:0],w:Math.min(a-k,b+k)/w})}});
  for(const p of L){let m=9;const S=hs(p.h);for(const q of L)if(q!==p&&Math.abs(q.x[1]-p.x[1])<1&&Math.abs(dot(sub(q.x,p.x),hd(p.h)))<.5)m=Math.min(m,Math.abs(dot(sub(q.x,p.x),S)));p.sx=clamp(Math.min(p.w??1,m/(p.di?2*(DRW+FRW)+.03:2*SPRW)),.55,1)}return L}
// насколько доска трамплина приподнимает шар, который на неё закатился. Под шаром доска проседает
const sag=()=>TH0*(1-.25*clamp((G.lf||0)/.5,0,1));
function rise(lv,K){let m=0;const T=Math.tan(sag());for(const p of lv.dr){if(p.di||Math.abs(K[1]-p.x[1])>.1)continue;const q=sub(K,p.x),v=dot(q,hd(p.h))-p.v0,s=Math.abs(dot(q,hs(p.h)));if(v>-.2&&v<SBL+.1)m=Math.max(m,(v+.2)*T*sm((1.02-s)/.44))}return m}
// шар в дверях: до порога рисуем его половину у входа и половину у выхода, и наоборот
function halves(lv,b){if(b.m!=='g')return null;const D=lv.dr,tp=G.tp;if(tp){const o=D.find(p=>p.i===tp.i&&p.di<0),n=D.find(p=>p.i===tp.i&&p.di>0),A=hd(o.h),s=dot(sub(b.K,o.x),A);if(s>-.05&&s<BR+.03){const N=hd(n.h);return{p:o.x,n:A,g:add(mad(n.x,N,s),mul(hs(n.h),tp.s)),q:n.x,m:mul(N,-1)}}G.tp=null}
  for(const p of D)if(p.di>0&&!b.zu.has(p.i)&&Math.abs(b.K[1]-p.x[1])<.1){const N=hd(p.h),q=sub(b.K,p.x),s=dot(q,N),l=dot(q,hs(p.h));if(s>-BR-.03&&s<.1&&Math.abs(l)<.46&&dot(b.V,N)>.05){G.ls[p.i]=l;const o=D.find(q=>q.i===p.i&&q.di<0),A=hd(o.h);return{p:p.x,n:mul(N,-1),g:mad(o.x,A,Math.min(s,0)),q:o.x,m:A}}}return null}
function load(def,hall,ref){askT=0;G.note=null;G.ck=null;G.fg={};if(G.ms)G.ms.forEach(free);const lv=G.lv=build(def);lv.dr=places(lv);YAW=(lv.q?.[0].at(-1)||lv.s0||lv.s)[0];MUS.want(hall,!!lv.bs);G.ref=ref;G.hall=hall;document.body.dataset.hall=hall;G.ms=lv.so.map(solidMesh);(G.em||[]).forEach(m=>m&&free(m));G.em=lv.e.map(e=>e.k==='c'?plateMesh(e.w,e.d,.035):e.k==='f'?plateMesh(e.w-.3,.4,.012):null);AU.sn=LOOK[hall].sn;G.lit=lv.so.map(()=>0);G.view=def.s.slice();if(lv.mv)move(lv,null,Math.random()*20);G.led=0;G.zm=1;G.hint=false;G.jump=true;G.tries=1;ready()}
function ready(){const lv=G.lv;G.tp=null;G.ls=[];G.lf=0;G.b=newBall(lv);if(G.ck)G.b=snap(G.ck.b);lv.hit=false;lv.fall=0;G.bud=lv.bv||0;G.fk=(lv.fp||[]).map(q=>{const D=hd(q[3]),S=hs(q[3]);return pinsFor(RACK(q[4]).map(([r,c])=>[q[0]+D[0]*r+S[0]*c,q[1],q[2]+D[2]*r+S[2]*c]))});G.S=null;G.pt=[];G.tm=[];G.q=qnorm([.35,.2,.1,.9]);G.nv=G.b.f.n;G.done=false;G.acc=0;G.pa=0;G.ts=1;G.stg=G.ck?G.ck.g:0;G.bad=0;G.hold=0;G.fz=false;G.pv=G.view.slice();G.za=G.lv.e.map(()=>0);if(!G.ck)G.ga={};G.pins=pinsFor(G.lv.pp);if(G.st!=='home')G.st='wait';ui()}
function startLevel(h,i){SV.cur=[h,i];SV.t=Date.now();save();G.st='wait';load(ALL[h].lv[i],h,{h,i});show('')}
function goHome(){G.st='home';G.shop=false;G.try=null;G.roll=false;const h=openHall(SV.cur[0])?SV.cur[0]:0,d={...HALLS[0].lv[0],tip:''};load(d,h,null);G.hm={t:0,o:[-150,-10]};show('home')}
function next(){if(G.ref.day)return goHome();if(G.ref.my)return myNext();let{h,i}=G.ref;if(++i<ALL[h].lv.length)return startLevel(h,i);const k=ALL[h].lv.findIndex((_,j)=>!SV.done[h+'-'+j]);if(k>=0)return startLevel(h,k);h+1<ALL.length?startLevel(h+1,0):openSheet()}

// ── управление: палец крутит мир всегда, и до броска, и пока шар катится
const ptr=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{auWake();if(G.st==='home')return;ptr.set(e.pointerId,[e.clientX,e.clientY,e.timeStamp,0]);try{cv.setPointerCapture(e.pointerId)}catch(x){}if(ptr.size===2){const[a,b]=[...ptr.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)G.zm=clamp(G.zm*d/pinch,.8,2.4);pinch=d;return}// Мир стоит там, где его оставил палец: ни притяжения, ни инерции. Ведёшь медленно, крутится мелко, быстро, крутится широко
  const dt=Math.max(4,e.timeStamp-p[2]);p[2]=e.timeStamp;p[3]=lerp(p[3],Math.hypot(dx,dy)/dt,.45);const u=clamp((p[3]-.05)/.6,0,1),k=.085+.315*u*(2-u);turn(-dx*k,dy*k*.75)});
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,e=>ptr.delete(e.pointerId));
cv.addEventListener('wheel',e=>{e.preventDefault();G.zm=clamp(G.zm*Math.exp(-e.deltaY*.0012),.8,2.4)},{passive:false});
const EL=[20,78];function turn(a,e){if(G.S||G.st==='home')return;if(G.lv.bs==='rv'){a=-a;e=-e}G.view=[(G.view[0]+a+720)%360,clamp(G.view[1]+e,...EL)]}
function toss(){if(G.st!=='wait')return;G.st='roll';snd('throw');buzz(15);ui()}
const keys=new Set;addEventListener('keydown',e=>{if(document.body.dataset.ov)return;const k=e.key;if(k.startsWith('Arrow')){e.preventDefault();keys.add(k)}else if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();auWake();toss()}else if(k==='r'||k==='к')again()});
addEventListener('keyup',e=>keys.delete(e.key));
// «Заново» во время броска возвращает к флажку, а стоя у флажка начинает дорожку с начала
function again(){if(G.st==='wait'){if(G.ck){G.ck=null;ready()}return}G.led=G.b.led&&!G.S?1:0;G.tries++;ready()}

// ── шар докатился: кегли, итог
function strike(){G.lv.hit=true;G.S=strikeOf(G.lv,G.b);G.pins=G.S.pins;if(G.st!=='home')G.st='strike';G.stT=0;G.first=0;ui()}
function result(){const p=G.S.pins,k=p.filter(q=>!q.up).length,n=G.tries;let s=n===1?3:n<=3?2:1;if(G.hint)s=Math.min(s,2);G.done=true;G.st='won';
  if(G.ref.day)return dayWon(s,k,p.length);if(G.ref.my)return myWon(s,k,p.length);
  const{h,i}=G.ref,id=h+'-'+i,best=SV.done[id]||0,was=doneIn(h);SV.done[id]=Math.max(best,s);const gain=s>best?PAY[s]-PAY[best]:REP;if(s<=best)SV.x[DEV]=(SV.x[DEV]||0)+REP;if(G.lv.tk)SV.tp[G.lv.tk]=1;SV.t=Date.now();tidy();save();snd('win',s);setTimeout(()=>{snd('coin',s);coins(true)},200);buzz([20,40,20]);
  cardTop(s,k,p.length,gain);
  const all=ALL[h].lv.length,now=doneIn(h);$('cU').textContent=now===all&&was<all?h+1<ALL.length?`Открыта глава ${h+2} «${ALL[h+1].n}»`:'Пройдены все 200 дорожек!':i===all-1&&now<all?`До следующей главы осталось: ${all-now}`:'';btns('Дальше','Ещё раз','Все главы');show('card')}
const btns=(a,b,c)=>{$('cN').textContent=a;$('cR').textContent=b;$('cL').textContent=c};
function cardTop(s,k,all,gain){const n=G.tries;$('cT').textContent=k===all?(k>1?'Страйк!':'Есть!'):`Сбито ${k} из ${all}`;$('cS').textContent=G.hint?'С подсказкой: максимум две кегли':n===1?'С первого броска':`С ${n}-го броска`;
  $('cP').innerHTML=[1,2,3].map(i=>`<svg viewBox="0 0 24 60" class="${i<=s?'y':''}" style="--i:${i}"><use href="#pin"/></svg>`).join('');$('cP').setAttribute('aria-label',`${s} из 3`);$('cM').innerHTML=gain?`${COI}+${gain}`:''}
// ── дорожка дня: одна на день, у всех одинаковая. За каждый день подряд бонус растёт: 50, 60 и так до 100
const today=()=>{const d=new Date;return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},DAY0=20819,MON='января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
const bonus=n=>50+10*Math.min(5,n-1),chain=()=>{const t=today(),{d,n}=SV.dd;return d===t?n:d===t-1?n+1:1},days=n=>n%10===1&&n%100!==11?'день':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'дня':'дней',upTo=n=>n%10===1&&n%100!==11?'дня':'дней';
function startDay(){const d=today(),k=((d-DAY0)%DAYS.length+DAYS.length)%DAYS.length,D=new Date;G.st='wait';load({...DAYS[k],n:`${D.getDate()} ${MON[D.getMonth()]}`},DAYS[k].h,{h:DAYS[k].h,i:0,day:d});show('')}
function dayWon(s,k,all){const d=G.ref.day,o=SV.dd,same=o.d===d,best=same?o.s:0,n=d<o.d?0:same?o.n:o.d===d-1?o.n+1:1;let gain=s>best?PAY[s]-PAY[best]:REP;const b=n&&!same?bonus(n):0;if(n)SV.dd={d,n,s:Math.max(best,s)};else gain=REP;SV.x[DEV]=(SV.x[DEV]||0)+gain+b;SV.t=Date.now();tidy();save();snd('win',s);setTimeout(()=>{snd('coin',s);coins(true)},200);buzz([20,40,20]);
  cardTop(s,k,all,gain);if(b)$('cM').innerHTML=`${COI}+${gain}<small>и +${b} за дорожку дня</small>`;$('cU').textContent=n>1?`Серия: ${n} ${days(n)} подряд`:n?'Заходи завтра: за серию дней бонус растёт':'';btns('В меню','Ещё раз','Все главы');show('card')}
function dayUi(){const o=SV.dd,done=o.d===today(),n=chain();$('bDay').classList.toggle('ok',done);$('dS').innerHTML=done?`Пройдена, новая завтра${n>1?`. Серия: ${n}`:''}`:`${n>1?`Серия: ${n-1}, `:''}сегодня +${bonus(n)} ${COI}`}
function burst(x,n){const p=pal[G.hall],cs=[p.gl,p.d0,p.d1,p.ds,p.st];for(let i=0;i<n;i++){const a=Math.random()*TAU,s=1.2+Math.random()*3.6;pt(x.slice(),[Math.cos(a)*s,3+Math.random()*6,Math.sin(a)*s],-(.08+Math.random()*.10),cs[i%5],1.6+Math.random()*1.4,8)}}
function sparks(x){const p=pal[G.hall];for(let i=0;i<9;i++){const a=Math.random()*TAU;pt(x.slice(),[Math.cos(a)*1.6,.8+Math.random()*1.8,Math.sin(a)*1.6],.09,p.gl,.4+Math.random()*.3,5)}}
const ev=(k,i,t)=>{if(k==='join'){snd('join');if(Math.abs(t)>.3){sparks(G.b.K);buzz(8)}}else if(k==='land')snd('land',t);else if(k==='bump'){snd('bump');buzz(10)}else if(k==='fall')snd('fall');else if(k==='spring'||k==='turn'||k==='btn'||k==='tele'||k==='belt'||k==='flag'){snd(k);if(k==='flag'){if(G.ref&&G.lv.q)target();G.ck={b:snap(G.b),g:G.stg};sparks(G.b.K);ui()}buzz(k==='belt'?8:18);G.za[i]=1;if(k==='tele'){const p=G.lv.dr.find(p=>p.i===i&&p.di>0),e=G.lv.e[i];G.tp={i,s:G.ls[i]||0};sparks(add(e.to,[0,.35,0]));sparks(add(p.x,[0,.35,0]))}}};

// решение из файла уровня: каким взгляд должен быть на этом участке
const near=(a,b)=>Math.hypot((((a[0]-b[0]+540)%360+360)%360-180)*.8,a[1]-b[1]);
function target(){const[V,T]=G.lv.q,b=G.b,ok=t=>typeof t==='object'?b.m==='g'&&(t.z!==undefined?b.K[2]<t.z:b.f.so===t.r&&(t.b?along(G.lv,b,t.r)<t.u&&dot(b.V,G.lv.so[t.r].D)<0:along(G.lv,b,t.r)>t.u)):t===-2?G.st==='roll':t===-1?G.fz&&near(G.view,V[G.stg])<1.4:b.seen.length>=t;while(G.stg+1<V.length&&ok(T[G.stg+1]))G.stg++;return V[G.stg]}
// игрок пошёл своим путём: если шар уже почти секунду катится за следующей отметкой, догоняем её
function track(dt){const s=G.stg;target();const[V,T]=G.lv.q;let j=V.length-1;const b=G.b,ok=t=>typeof t==='object'?b.m==='g'&&b.f.so===t.r&&(t.b?along(G.lv,b,t.r)<t.u&&dot(b.V,G.lv.so[t.r].D)<0:along(G.lv,b,t.r)>t.u):t>0&&b.seen.length>=t;while(j>G.stg+1&&!ok(T[j]))j--;if(G.fz||s!==G.stg||j<=G.stg+1||b.m!=='g'){G.jw=0;return}G.jw=(G.jw||0)+dt;if(G.jw>.9){G.stg=j;G.jw=0}}
// пока шар замер, каждый поворот мира дробим на мелкие шаги, и блоки толкают шар
function pushBall(dt){const lv=G.lv,b=G.b,a=G.pv,z=G.view,da=((z[0]-a[0]+540)%360+360)%360-180,m=Math.min(240,Math.ceil(Math.hypot(da,z[1]-a[1])/.7));let s=0;
  for(let i=1;i<=m;i++){const r=shove(lv,b,camv([a[0]+da*i/m,a[1]+(z[1]-a[1])*i/m]),ev);if(!r)continue;const l=len(r.mv);if(l>1e-5){s+=l;G.q=qrot(G.q,mul(cross(UP,mul(r.mv,1/l)),l/BR),1)}if(b.m!=='g')break}
  if(s>0&&G.T-(G.pt0||0)>.18){snd('push');buzz(6)}if(s>0)G.pt0=G.T;G.psp=lerp(G.psp||0,s/Math.max(dt,.008),.4)}
function frame(dt){const lv=G.lv,b=G.b;G.T+=dt;const home=G.st==='home';
  if(G.shop){const h=G.hm,t=lv.q[0][0];h.t+=dt;G.view=[t[0]+(calm?0:9*Math.sin(G.T*.45)),t[1]];if(h.t>.7)G.roll=true;if(h.t>4.9||b.m==='dead'){G.roll=false;h.t=0;ready();return frame(0)}}
  else if(home){const h=G.hm,t=lv.q[0][0];h.t+=dt;const k=calm?1:clamp(h.t/3.4,0,1),e=k*k*k*(k*(k*6-15)+10);G.view=[(t[0]+h.o[0]*(1-e)+720)%360,t[1]+h.o[1]*(1-e)];$('mark').style.setProperty('--k',((1-e)*Math.sign(h.o[0])).toFixed(4));
    if(h.t>3.7)G.roll=true;if(h.t>9.6||b.m==='dead'){G.roll=false;const s=-Math.sign(h.o[0]);G.hm={t:0,o:[s*(120+Math.random()*40),Math.random()*16-12]};ready();return frame(0)}}
  else if(!G.S){if(keys.size){const d=70*dt;turn((keys.has('ArrowRight')?d:0)-(keys.has('ArrowLeft')?d:0),((keys.has('ArrowUp')?d:0)-(keys.has('ArrowDown')?d:0))*.7)}}
  const c=camv(G.view),roll=G.st==='roll'||home&&G.roll;
  // пока палец крутит мир, шар стоит. После отпускания крошечная пауза, чтобы успеть перехватить
  const lost=b.off||b.m==='a'&&b.K[1]<lv.lo-1,play=G.st==='roll'&&!G.S&&!lost;G.hold=play?(ptr.size||keys.size?.2:Math.max(0,G.hold-dt)):0;let fz=G.hold>0;
  // боссы: стоп, который тает, и стоп, которого хватает на несколько раз
  if(fz&&lv.bs==='hl'){G.bud=Math.max(0,G.bud-dt);if(!G.bud)fz=false}if(fz&&lv.bs==='hc'&&!G.fz){if(G.bud>0)G.bud--;else fz=false}if(lv.bv&&play)meter();
  const dark=lv.bs==='dk'?1:lv.bs==='dp'?phase(G.T,5.2,0)<.58?1:0:0;G.dk+=((play?dark:0)-G.dk)*(1-Math.exp(-(play?3.2:7)*dt));if(G.dk<.004)G.dk=0;
  if(roll&&!G.S)for(const g of G.fk)if(g.length&&b.m!=='dead'&&Math.hypot(b.K[0]-g[0].x[0],b.K[2]-g[0].x[2])<.95&&Math.abs(b.K[1]+PC-g[0].x[1])<.6){for(const q of g)for(let i=0;i<12;i++)pt(add(q.x,[rnd(-.15,.15),rnd(-.4,.6),rnd(-.15,.15)]),ball3(.9),rnd(.1,.2),pal[G.hall].ds,rnd(.4,.9),-.6,6,{sh:1});g.length=0;snd('ghost');buzz([10,30,10])}
  if(lv.cl&&lv.gone.size>(lv.fall||0)){snd('crash');buzz(40)}if(lv.cl)lv.fall=lv.gone.size;
  
  if(fz!==G.fz){G.fz=fz;if(play){snd(fz?'stop':'go');buzz(fz?12:6);if(!fz)SV.fz=(SV.fz||0)+1}}G.frz+=((fz?1:0)-G.frz)*(1-Math.exp(-14*dt));
  if(fz&&b.m==='g')pushBall(dt);else G.psp=0;G.pv=G.view.slice();
  if(fz)G.ts=0;else G.ts+=((G.S&&G.first&&G.stT-G.first<.55?.34:1)-G.ts)*(1-Math.exp(-14*dt));const sd=dt*G.ts;
  if(roll&&!G.S){G.acc+=sd;while(G.acc>=DT){G.acc-=DT;step(lv,b,c,ev);const sp=len(b.V),n=b.m==='a'?UP:b.f.n;if(sp>.01)G.q=qrot(G.q,mul(cross(n,mul(b.V,1/sp)),sp/BR),DT);if(b.m==='pins'){strike();break}if(b.t>40)b.m='dead';if(b.m==='dead')break}
    if(b.m==='dead'&&!home){G.bad+=dt;if(G.bad>.25)again()}}
  if(G.S){G.stT+=dt;G.pa+=sd;const h=1/240;let n=0;while(G.pa>h&&n++<14){G.pa-=h;pinStep(G.S,h,(j,k)=>{snd('clack',j,k);if(!G.first&&k==='ball'){G.first=G.stT||.001;buzz(30);boom(add(G.S.pins[0].x,[0,.4,0]));G.fl=.10}})}
    if(G.S.rol)G.q=qrot(G.q,mul(cross(UP,G.S.ball.v),1/BR),sd);if(G.st==='strike'&&G.stT>2.5&&!G.done)result()}
  rollSnd(!home&&(roll||G.S&&G.S.rol)?G.fz?Math.min(5,G.psp||0):(G.S?3:len(b.V))*1.5*G.ts:0,!G.S&&b.m!=='g');
  lv.so.forEach((_,i)=>G.lit[i]+=(((roll||G.S)&&b.seen.includes(i)?1:0)-G.lit[i])*(1-Math.exp(-10*dt)));
  // часы мира идут и когда шар замер: створки, метлы, паромы и лифты не ждут
  if(lv.mv&&(!roll||G.S||fz)&&!home){let t=fz?dt:sd;while(t>1e-6){const h=Math.min(t,DT*2);move(lv,roll&&!G.S?b:null,h);t-=h}}
  for(let i=0;i<G.za.length;i++)G.za[i]*=Math.exp(-3.5*sd);for(const[,g,v]of lv.gt||[])G.ga[g]=(G.ga[g]??(v?1:0))+((b.on.has(g)!==!!v?1:0)-(G.ga[g]??0))*(1-Math.exp(-9*dt));
  G.fl*=Math.exp(-9*dt);if(roll||G.S){const x=G.bp,w=G.bw,d=x&&w?sub(x,w):ZERO,l=len(d);if(l>.004&&l<.9)trail(x,mul(d,1/l),l);G.bw=x}else G.bw=null;ptStep(sd);
  if(!home){if(roll&&!G.S&&G.ref&&lv.q)track(sd);tipNow()}draw1(c,dt)}

function draw1(c,dt){const lv=G.lv,b=G.b,az=G.view[0]*DEG,R=[Math.cos(az),0,-Math.sin(az)],U=cross(c,R),W0=cv.clientWidth,H0=cv.clientHeight,home=G.st==='home',el=G.view[1]*DEG;
  // масштаб держим ровным, чтобы глаз не сбивался, а за шаром едем мягко
  const top=G.shop?58:home?H0*.27:86,bot=G.st==='edit'?330:G.shop?H0*.57:home?G.hb??=document.querySelector('#home .stack').offsetHeight+44:G.st==='won'?330:150,fw=Math.max(80,W0-24),fh=Math.max(80,H0-top-bot);
  let s=clamp(Math.min(fw/(lv.rh*(home?1.5:1.87)),fh/(lv.rh*1.25+lv.hy*1.5+(G.shop?.6:1))),12,G.shop?90:58)*(home&&!G.shop?1.3:1),q=lv.mid,k=0;if(!home)s*=G.zm;
  if(!home&&(G.st==='roll'||G.S)){if(G.S){s=clamp(66*Math.min(1.4,W0/390),s,s*3);q=lv.pp[0];k=.9}else{const s2=Math.max(s,31);k=clamp(1-s/s2,0,1)*1.6+.12;k=Math.min(k,.9);s=s2;const w=clamp(lv.rh/9-.4,.62,.9);q=b.K[1]>lv.lo-1?add(mul(b.K,w),mul(lv.pp[0],1-w)):G.lq||lv.mid;G.lq=q}}
  const m=lv.mid,cx=lerp(dot(m,R),dot(q,R),k),cy=lerp(dot(m,U),dot(q,U)+(G.S?.2:0),k)+(top-bot)/2/s,e=G.jump?1:1-Math.exp(-5*dt),e2=G.jump||(G.st==='wait'||home)?1:1-Math.exp(-7*dt);G.jump=false;
  G.ppu=lerp(G.ppu,s,e);const ox=dot(m,R),oy=dot(m,U);G.rel=[lerp(G.rel?.[0]??0,cx-ox,e2===1&&k===0?1-Math.exp(-7*dt)||1:e2),lerp(G.rel?.[1]??0,cy-oy,e2===1&&k===0?1-Math.exp(-7*dt)||1:e2)];if(e===1)G.rel=[cx-ox,cy-oy];G.cen=[ox+G.rel[0],oy+G.rel[1]];
  // шар: мяч рисуем на той глубине, где его видно на краю двух кусков
  const air=b.m!=='g',hv=G.fz&&!air?vis(lv,b.K,c):null,hid=G.fz&&!air?!!hv&&hv.f!==b.f&&hv.t>.05:b.hid;G.nv=norm(add(mul(G.nv,1),mul(sub(air?UP:b.f.n,G.nv),1-Math.exp(-18*dt))));G.lf=air?(G.lf||0)*Math.exp(-3.5*dt*G.ts):Math.max(rise(lv,b.K),(G.lf||0)*Math.exp(-14*dt));let P=G.S?G.S.ball.x:add(mad(b.K,G.nv,BR),[0,G.lf,0]),sh=0;const bp=lv.so.map(()=>null);
  if(G.S)bp[lv.ps]=P;else if(air)lv.so.forEach((_,i)=>bp[i]=P);else{bp[b.f.so]=P;if(!hid){const d=norm(b.V),K=b.K;for(const g of[.9,-.9]){const h=vis(lv,mad(K,d,BR*g),c);if(h&&h.f.k==='t'&&h.f.so!==b.f.so&&Math.abs(h.t)>.02){bp[h.f.so]=mad(P,c,h.t);sh=Math.max(sh,h.t)}}
      for(const f of lv.f){if(f.k!=='w'||f.yb<K[1]+.06||dot(f.n,c)<.05)continue;const q=(K[1]-f.yb)/c[1],r=sub(K,mad(f.e,c,q)),dd=dot(r,f.n),l=dot(r,f.a);if(dd>-.02&&dd<BR*2.6&&l>-BR&&l<f.l+BR)sh=Math.max(sh,-q+.05)}}}
  if(lv.mp&&!G.S)G.pins=pinsFor(lv.pp);const pins=G.pins.filter(q=>q.x[1]>lv.lo-12),caps=pins.filter(q=>q.x[1]>lv.pp[0][1]-.2).map(q=>({a:add(q.x,mv3(q.m,[0,-.26,0])),b:add(q.x,mv3(q.m,[0,.50,0]))}));
  const gt=lv.gtm??=Object.fromEntries((lv.gt||[]).map(g=>[g[0],g])),mb=lv.mvm??=Object.fromEntries((lv.mv||[]).map(m=>[m[0],lv.so[m[0]].w<1.95||lv.so[m[0]].len<.5?1:2]));// пол, который рушится: сначала дрожит, потом летит вниз вместе с тем, что на нём стояло
  const fall={};if(lv.cl)for(const i in lv.tt){const t=lv.tt[i]-lv.cl;if(+i===lv.ps0)continue;if(t>=0){for(const j of[+i,...lv.up[i]])fall[j]=Math.min(fall[j]??0,-7*t*t-.4*t)}else if(t>-4&&!calm)fall[i]??=Math.sin(G.T*46+i*2)*.016*(1+t/4)}
  const warn=i=>lv.cl&&lv.tt[i]!==undefined&&i!==lv.ps0?clamp((lv.tt[i]-lv.cl+6)/6,0,1)*(.55+.45*Math.sin(G.T*(6+10*clamp(lv.tt[i]/lv.cl,0,1)))):0;
  const dl={};for(const p of lv.dr)if(p.so>=0&&!(fall[p.so]<0)){const a=dl[p.so]??=[],D=hd(p.h);if(a.length<6)a.push({p:p.di?p.x:mad(p.x,D,p.v0+.72),h:[D[0],D[2],p.di?p.di>0?0:1:2],c:p.di?PORT[lv.e[p.i].c||1]:ZERO})}
  const lanes=lv.so.map((p,i)=>({m:G.ms[i],lit:mb[i]===2?Math.max(G.lit[i],.55+.3*Math.sin(G.T*4)):G.lit[i],wr:lv.cl?warn(i):0,seed:(i*.37+.13)%1+i,dim:[p.len,p.w/2],st:i===b0(lv)?1:0,mk:i===b0(lv)?mark(lv):ZERO,pad:lv.pd.includes(i)?1:gt[i]||mb[i]===1?2:0,gc:gt[i]?gt[i][2]?TRAP:GATE[(gt[i][1]-1)%5]:mb[i]===1?MOVE:null,off:gt[i]?[0,-.72*(G.ga[gt[i][1]]||0),0]:fall[i]?add(p.off||ZERO,[0,fall[i],0]):p.off||null,ball:bp[i],pins:i===lv.ps?caps:null,dl:dl[i]}));
  // предметы на полу
  const rot=a=>{const D=hd(a),S=hs(a);return[S[0],0,S[2],0,1,0,D[0],0,D[2]]},els=[];const es=lv.cl?lv.es??=lv.e.map(e=>lv.f0.find(f=>f.k==='t'&&Math.abs(f.d-dot(f.n,[e.x,e.y,e.z]))<.06&&inF(f,[e.x,e.y,e.z]))?.so):null;lv.e.forEach((e,i)=>{const z=G.za[i],x=[e.x,e.y+.004+(es&&fall[es[i]]||0),e.z];
    if(e.k==='f'){const on=b.fl.has(i)?1:0,u=G.fg[i]=lerp(G.fg[i]||0,on,1-Math.exp(-7*dt)),S=hs(e.r),c=pal[G.hall].d0;els.push({k:7,m:G.em[i],x,rot:rot(e.r),on:u,c1:c});for(const s of[-1,1]){const q=add(x,mul(S,s*(e.w/2-.10)));els.push({k:8,m:M_POLE,x:q,rot:rot(e.r),on:u,c1:c});const w=.16*Math.sin(G.T*3+s)*(calm?0:1);els.push({k:9,m:M_PEN,x:add(q,[0,.14+.64*u,0]),rot:rot(G.view[0]+(s>0?8:-8)+w*60),on:u,c1:c})}return}
    
    if(e.k==='c')els.push({k:4,m:G.em[i],x,rot:rot(e.a-90),on:e.v/1.6,sz:[e.w/2,e.d/2]});else if(e.k==='t'){let a=e.a;if(e.a2!==undefined){const f=phase(lv.w,e.P,e.ph),D=((e.a2-e.a+540)%360)-180;a=e.a+D*(f<.5?sm((f-.42)/.08):1-sm((f-.92)/.08))}els.push({k:0,m:M_DISC,x,rot:rot(a),on:z,...(e.a2!==undefined?{c1:MOVE}:{})})}
    else if(e.k==='b'){const on=b.on.has(e.g)?1:0,c=e.bad?TRAP:GATE[(e.g-1)%5];els.push({k:e.bad?6:2,m:M_BTN,x:[x[0],x[1]-.085*on,x[2]],rot:ID3,on,c1:c})}});
  const doors=[];for(const p of lv.dr){const z=G.za[p.i],dy=fall[p.so]||0,H=hd(p.h),S=mul(hs(p.h),p.sx),X=add(p.x,[0,.004+dy,0]);
    if(p.di){const c=PORT[lv.e[p.i].c||1],r=[...S,0,1,0,...H],on=z*z;els.push({k:3,m:M_FRAME,x:X,rot:r,on,c1:c,c2:c.map(v=>v*.10+.012)});doors.push({x:X,rot:r,on:on*.8,c1:c,di:p.di,z:dot(X,c)});continue}
    // после броска доска толкает шар вверх, а потом качается на пружинах. z убывает со временем, по нему и узнаём, сколько прошло.
    // top: выше этого угла доска прошла бы сквозь шар
    const t=z>0?-Math.log(z)/3.5:9,v=dot(sub(P,X),H)-p.v0,yc=P[1]-X[1]-.075,r=Math.hypot(v,yc),
      top=t<.6&&air&&r>BR&&v>0?Math.atan2(yc,v)-Math.asin(BR/r)+6*Math.max(0,v-SBL*.85):9,
      th=Math.max(.2,Math.min(top,(air||t<3?TH0:sag())+(t<3?sm(t/.15)*Math.exp(-3.4*Math.max(0,t-.15))*Math.cos(14*Math.max(0,t-.15))*.56:0))),T=[H[0]*Math.cos(th),Math.sin(th),H[2]*Math.cos(th)],N=[-H[0]*Math.sin(th),Math.cos(th),-H[2]*Math.sin(th)],o=add(mad(X,H,p.v0),[0,.075,0]),bs=add(mad(X,H,p.v0+COZ*Math.cos(TH0)),[0,.035,0]),ax=mad(mad(o,T,COZ),N,-.09),Y=mul(sub(ax,bs),1/COH),on=t<3?Math.exp(-3*t):0;
    const dk=[.030,.034,.045];els.push({k:10,c2:dk,m:M_BASE,x:sub(bs,[0,.035,0]),rot:[...S,0,1,0,...H],on:0},{k:1,c2:dk,m:M_BOARD,x:o,rot:[...S,...N,...T],on});for(const s of[-COX,COX])els.push({k:5,m:M_COIL,x:mad(bs,S,s),rot:[...S,...Y,...H],on})}
  doors.sort((a,b)=>a.z-b.z);
  const du=pal[G.hall].du,pts=[];if(du[1]>0)for(const d of G.dust)pts.push(m[0]+d[0]+(du[2]?Math.sin(G.T*.6+d[4])*.5:0),m[1]+((d[1]+G.T*du[2]*(.7+d[3]*3)+Math.sin(G.T*.25+d[4])*.6+30)%20+20)%20-10,m[2]+d[2],d[3]*1.6*du[3],...du[0],du[1]);ptOut(pts);
  const ring=!G.S&&hid&&b.m==='g';if(ring)pts.push(...P,BR*2.25,...pal[G.hall].ds,2);
  for(const g of G.fk)for(const q of g)pins.push({...q,gh:1});G.bp=mad(P,c,sh);
  // половинки шара в дверях. Плоскость среза сдвигаем вместе с шаром, если он нарисован ближе к глазу
  const hf=lv.dr.length&&!G.S?halves(lv,b):null,cut=(n,p,k)=>[...n,dot(n,p)+k*dot(n,c)];
  render({hall:G.hall,skin:skin(),dk:G.dk,doors,ghost:hf&&{x:add(hf.g,[0,BR,0]),cp:cut(hf.m,hf.q,0)},view:G.view,cen:G.cen,ppu:G.ppu,T:G.T,lanes,pins,ball:P[1]>lv.lo-9?{x:mad(P,c,sh),m:qmat(G.q),air:!G.S&&air?1:0,p:P,cp:hf&&cut(hf.n,hf.p,sh)}:null,els,pts,ring,frz:G.frz*.6,flash:G.fl});
  if(G.dial){const v=target(),dx=((v[0]-G.view[0]+540)%360)-180,dy=G.view[1]-v[1],m=Math.hypot(dx,dy*1.4),q=38*m/(m+12),X=m?dx/m*q:0,Y=m?dy*1.4/m*q:0;$('ring').setAttribute('transform',`translate(${X.toFixed(1)} ${Y.toFixed(1)})`);$('dial').classList.toggle('hit',m<1.3)}}
// где на блоке старта рисовать круг и стрелки
const mark=lv=>lv.mk??=(()=>{const p=lv.so[b0(lv)],x=lv.s[0]-p.x,z=lv.s[2]-p.z,d=hd(lv.s[3]);return[x*p.D[0]+z*p.D[2]-p.pts[0][0],x*p.S[0]+z*p.S[2],Math.sign(d[0]*p.D[0]+d[2]*p.D[2])||1]})();
const b0=lv=>lv.first??=newBall(lv).f.so;

// ── надписи и экраны
let tipS='';const setTip=s=>{if(s!==tipS){tipS=s;const t=$('tip');t.classList.toggle('on',!!s);if(s)t.textContent=s}};
// подсказка на экране одна на каждый приём: держится на уровне, где он появился впервые, и пропадает, как только он пройден
function tipNow(){const w=G.hint&&G.st==='roll'&&!G.S&&G.lv.q[2]?.[G.stg],k=G.lv.tk&&!SV.tp[G.lv.tk]?G.lv.tk:'',run=G.st==='roll'&&!G.S;
  setTip(G.note&&G.T<G.note.t?G.note.s:w?!G.fz?'Останови шар здесь':(f=>f>=w[2]-.01&&f<=w[3]+.06)(phase(G.lv.w,w[0],w[1]))?'Отпускай!':'Держи и жди':
    run&&k==='stop'?G.fz?'Шар замер. Поверни мир и отпусти':'Коснись и держи: шар замрёт':run&&G.fz&&k==='push'?'Води мир так, чтобы блок толкал шар':G.st!=='wait'?'':k==='edge'&&G.led?'Края не сошлись, поэтому шар не проехал':k?G.lv.tip:'')}
const COI='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#co"/></svg>';let cS=SV.c,cA=0;
// счётчик монет докручивается до нового значения
function coins(pop){const from=cS,to=SV.c,t0=performance.now(),id=++cA,put=v=>document.querySelectorAll('.cn b').forEach(e=>e.textContent=v);document.querySelectorAll('.cn').forEach(e=>e.setAttribute('aria-label',`Монеты: ${to}`));
  if(!pop||calm||from===to){cS=to;put(to);return}$('coin').classList.remove('pop');void $('coin').offsetWidth;$('coin').classList.add('pop');
  const go=n=>{if(id!==cA)return;const k=Math.min(1,(n-t0)/450);cS=Math.round(from+(to-from)*k);put(cS);if(k<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
// кнопка «Подсказка»: первое касание спрашивает, второе покупает. Купленная остаётся на этой дорожке навсегда
let askT=0;const hid=()=>G.ref.day?'d'+G.ref.day:G.ref.h+'-'+G.ref.i,note=(s,t=3)=>{G.note={s,t:G.T+t}};
function hintUi(){const own=SV.hp[hid()],ask=performance.now()<askT;$('bHint').setAttribute('aria-pressed',G.hint);$('hL').textContent=ask?'Купить?':'Подсказка';$('hC').innerHTML=G.hint?'включена':own?'куплена':`${COI}${COST}`}
function hintTap(){if(G.hint)return;const id=hid();if(SV.hp[id]){G.hint=true;snd('tap');return ui()}
  if(SV.c<COST){snd('no');buzz([12,40,12]);return note(`Подсказка стоит ${COST}, у тебя ${SV.c}. Монеты дают за пройденные дорожки`)}
  if(performance.now()>=askT){askT=performance.now()+3500;snd('tap');setTimeout(()=>G.ref&&hintUi(),3550);return hintUi()}
  askT=0;SV.hp[id]=1;tidy();G.hint=true;save();snd('spend');buzz(18);coins(true);ui()}
function ui(){const s=G.st;document.body.dataset.st=s;if(!G.ref){setTip('');return}const{h,i}=G.ref,H=ALL[h];$('hN').textContent=G.lv.n||'Дорожка '+(i+1);document.body.classList.toggle('nohint',!!G.ref.my);$('hH').textContent=G.ref.day?`Дорожка дня${chain()>1?`, ${chain()}-й день подряд`:''}`:G.ref.my?G.ref.my.test?'Проверка: пройди сам':'Дорожка игрока':G.lv.bs?`Босс главы ${h+1} «${H.n}»`:`Глава ${h+1} «${H.n}», ${i+1} из ${H.lv.length}`;
  $('bGo').disabled=s!=='wait';$('bRe').disabled=s==='wait'&&!G.ck;$('bRe').lastChild.textContent=G.ck?s==='wait'?'С начала':'К флажку':'Заново';$('stp').textContent=G.tries>1?`Бросок ${G.tries}`:'';meter();G.dial=G.hint&&(s==='wait'||s==='roll');$('dial').classList.toggle('on',!!G.dial);hintUi()}
// запас стопа у боссов: полоска тает, точки гаснут
function meter(){const e=$('bm'),lv=G.lv;if(!lv.bv){if(e.innerHTML)e.innerHTML='';return}if(lv.bs==='hl'){if(!e.firstChild||e.firstChild.tagName!=='U')e.innerHTML='<u><i></i></u>';e.firstChild.firstChild.style.transform=`scaleX(${(G.bud/lv.bv).toFixed(3)})`;e.setAttribute('aria-label',`Стопа осталось на ${Math.ceil(G.bud)} с`)}else{const t=Array.from({length:lv.bv},(_,i)=>`<s class="${i<G.bud?'':'z'}"></s>`).join('');if(e.dataset.n!=G.bud||!e.innerHTML){e.innerHTML=t;e.dataset.n=G.bud}e.setAttribute('aria-label',`Стопов осталось: ${G.bud}`)}}
function show(id){for(const k of['home','sheet','card','shop','mine','edit'])$(k).classList.toggle('on',k===id);document.body.dataset.ov=id||'';if(id==='home'){dayUi();const[h,i]=SV.cur,any=Object.keys(SV.done).length;$('bPlay').firstChild.textContent=any?'Продолжить':'Играть';$('pS').textContent=any?`Глава ${h+1} «${ALL[h].n}», дорожка ${i+1}`:'200 дорожек в 10 главах'}}
const star=s=>[1,2,3].map(j=>`<svg viewBox="0 0 24 60" class="${j<=s?'y':''}"><use href="#pin"/></svg>`).join('');
function openSheet(){if(G.shop)shutShop();$('halls').innerHTML=ALL.map((H,h)=>{const o=openHall(h),k=doneIn(h),n=H.lv.length,sum=H.lv.reduce((a,_,i)=>a+(SV.done[h+'-'+i]||0),0);
    return`<section id="ch${h}" data-hall="${h}" class="${o?'':'lock'}"><canvas class="th" data-h="${h}" width="560" height="190"></canvas>${o?'':'<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 10.500V7.500a4.500 4.500 0 019 0v3"/><rect x="5" y="10.500" width="14" height="9.500" rx="2.500" fill="#fff"/></svg>'}<h3>${h+1}. ${H.n}<span>${o?`${k} из ${n}, кеглей ${sum} из ${n*3}`:h&&openHall(h-1)?`Пройди главу «${ALL[h-1].n}», осталось ${ALL[h-1].lv.length-doneIn(h-1)}`:`Сначала глава «${ALL[h-1].n}»`}</span></h3>${o?`<div class="fr">${H.lv.map((l,i)=>{const s=SV.done[h+'-'+i]||0;return`<button id="l${h}-${i}" ${l.bs?'class="boss" ':''}data-h="${h}" data-i="${i}" aria-label="${l.bs?'Босс: ':''}${l.n}, ${s} из 3"><b>${l.bs?'<svg viewBox="0 0 24 24"><path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5z"/></svg>':i+1}</b><i>${star(s)}</i></button>`}).join('')}</div>`:''}</section>`}).join('');show('sheet');const c=G.ref?G.ref.h:SV.cur[0];if(c)$('ch'+c).scrollIntoView({block:'start'});paintThumbs()}
// картинки глав рисует сам движок: дорожка, шар и кегли этого стиля
const TH={};let tl=null;
function thumb(h){tl??=(()=>{const lv=build({b:[[0,-2.2,2.3,5.4,0,.8]],o:[0,0,-.4,180],p:[.12,0,-3.9,180,3],s:[0,0],q:[[[0,0]],[0]]});return{lv,m:lv.so.map(solidMesh),pins:pinsFor(lv.pp)}})();const{lv,m,pins}=tl,v=[292,24],c=camv(v),a=v[0]*DEG,R=[Math.cos(a),0,-Math.sin(a)],U=cross(c,R),W=cv.clientWidth,M=[0,.12,-2.2],P=[0,BR,-.55];
  render({hall:h,small:true,view:v,cen:[dot(M,R),dot(M,U)],ppu:W/6.5,T:3.2+h,lanes:lv.so.map((p,i)=>({m:m[i],lit:0,seed:.4,dim:[p.len,p.w/2],st:0,mk:ZERO,pad:0,ball:P,pins:pins.map(q=>({a:add(q.x,[0,-.26,0]),b:add(q.x,[0,.5,0])}))})),pins,ball:{x:P,m:qmat(qnorm([.42,.25,-.12,.86])),air:0,p:P},els:[],pts:[],frz:0,flash:0});
  const t=document.createElement('canvas');t.width=560;t.height=190;const s=cv.width/560,hh=190*s;t.getContext('2d').drawImage(cv,0,(cv.height-hh)/2-hh*.115,cv.width,hh,0,0,560,190);TH[h]=t}
const paint=h=>{const c=document.querySelector(`.th[data-h="${h}"]`);if(c&&TH[h])c.getContext('2d').drawImage(TH[h],0,0)};
function paintThumbs(){ALL.forEach((_,h)=>paint(h));let h=0;const go=()=>{while(h<ALL.length&&TH[h])h++;if(h>=ALL.length||!$('sheet').classList.contains('on'))return;try{thumb(h);paint(h)}catch(e){TH[h]=null;h++}requestAnimationFrame(go)};requestAnimationFrame(go)}
const on=(i,f)=>$(i).addEventListener('click',()=>{auWake();snd('tap');f()});
on('bGo',toss);on('bRe',again);$('bHint').addEventListener('click',()=>{auWake();hintTap()});on('bMenu',()=>G.ref?.my?.test?myBack():goHome());on('bPlay',()=>startLevel(...SV.cur));on('bLv',openSheet);on('sX',()=>G.ref?(show(''),G.done&&(G.tries=1,G.ck=null,G.st='wait',ready())):show('home'));on('cN',next);on('cR',()=>{if(G.ref?.my)return myBack();show('');G.st='wait';G.tries=1;G.hint=false;G.ck=null;ready()});on('cL',()=>G.ref?.my?openMine():openSheet());
on('bDay',startDay);on('bShop',openShop);on('sQ',shutShop);$('sB').addEventListener('click',()=>{auWake();buy()});$('sT').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;auWake();snd('tap');G.try={};sC=b.dataset.c;shelf();$('sG').scrollTop=0;wareTap(SV.eq[sC]||'')});$('sG').addEventListener('click',e=>{const b=e.target.closest('button');if(b){auWake();wareTap(b.dataset.w)}});
on('bSnd',()=>{AU.on=!AU.on;SV.snd=AU.on;save();if(AU.on){auWake();MUS.go()}else MUS.stop();sndUi()});
on('bMus',()=>{SV.mus=SV.mus===false;save();MUS.set(SV.mus);sndUi()});const sndUi=()=>{$('bMus').setAttribute('aria-pressed',SV.mus!==false);$('bMus').setAttribute('aria-label',SV.mus!==false?'Выключить музыку':'Включить музыку');$('bSnd').setAttribute('aria-pressed',AU.on);$('bSnd').setAttribute('aria-label',AU.on?'Выключить звук':'Включить звук')};sndUi();
$('halls').addEventListener('click',e=>{const b=e.target.closest('button[data-h]');if(b&&!b.disabled){auWake();snd('tap');startLevel(+b.dataset.h,+b.dataset.i)}});
let wasDay=today();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wasDay!==today()){wasDay=today();if(document.body.dataset.ov==='home')dayUi()}if(AU.c)document.hidden?AU.c.suspend():AU.on&&AU.c.resume()});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),300)});

// ── ход времени; если телефону тяжело, рисуем мельче
const redraw=()=>{const dt=0;draw1(camv(G.view),dt)};
let last=0,slow=0,cnt=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!document.hidden&&!IDENT.on){frame(dt);cnt++;if(dt>.026)slow++;if(cnt>=80){if(slow>46&&QK>.5)QK=QK>.8?.75:.55;cnt=slow=0}}requestAnimationFrame(loop)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({r:G.st==='home'||!G.ref||G.ref.day||G.ref.my?null:G.ref}));
window.addEventListener?.('resize',()=>{G.hb=null;for(const k in TH)delete TH[k]});
let linked=false;addEventListener('hashchange',()=>{const L=fromLink();if(L)playMy(L)});
function boot(d){myLoad();wireEdit();coins();goHome();const mine=fromLink();if(mine){linked=true;playMy(mine)}if(window.tgOn)CLOUD.up();else addEventListener('tg-ready',()=>CLOUD.up());const r=d&&d.r;if(r&&ALL[r.h]?.lv[r.i]&&openHall(r.h))startLevel(r.h,r.i);const bare=()=>{document.getElementById('pre')?.remove();document.documentElement.style.background=''};if(window.__still)return bare();frame(1/60);
  // заставка: игра под ней стоит и трогается, когда шар открывает экран
  if(r||d?.s)bare();else IDENT.start({calm,snd,buzz,tap:auWake,open(){bare();G.hm&&(G.hm.t=0);setTimeout(MUS.go,300)}});if(navigator.userActivation?.hasBeenActive)auWake();requestAnimationFrame(loop)}
hot?.ready?hot.ready(boot):boot(hot?.data);

// ───────── Магазин: шары, кегли, следы за шаром и взрывы при страйке. Только вид, на физику ничего не влияет
const SHOP={
 b:[{id:'',n:'Как в главе'},
  {id:'b1',n:'Арбуз',c:300,bk:10,ball:['#0e4a1c','#8fd04a','#e9f2b0']},{id:'b2',n:'Баскетбол',c:300,bk:11,ball:['#e0641c','#14100e','#e0641c']},{id:'b3',n:'Футбол',c:300,bk:12,ball:['#f4f4f0','#15161a','#6d7078']},{id:'b4',n:'Леденец',c:300,bk:13,ball:['#ffffff','#f0265f','#ffc2d6']},{id:'b5',n:'Глаз',c:300,bk:14,ball:['#0f6f4a','#49c98a','#f2c64a']},
  {id:'b6',n:'Планета',c:1000,bk:15,ball:['#052a66','#1c86c9','#5ab8ff']},{id:'b7',n:'Сокровище',c:1000,bk:17,ball:['#f2b632','#6b3a06','#e0143c']},{id:'b8',n:'Плазма',c:1000,bk:18,ball:['#14032e','#7a2bff','#a8f4ff']},{id:'b9',n:'Чёрная дыра',c:1000,bk:16,ball:['#ff4a08','#ffd68a','#000000']}],
 k:[{id:'',n:'Как в главе'},
  {id:'k1',n:'Матрёшки',c:300,pm:7,pk:10,pin:'#d8202c',st:'#d8202c'},{id:'k2',n:'Снеговики',c:300,pm:8,pk:11,pin:'#f6f9ff',st:'#d8202c'},{id:'k3',n:'Карандаши',c:300,pm:9,pk:12,pin:'#ffb81f',st:'#2456c9'},{id:'k4',n:'Свечи',c:300,pm:10,pk:13,pin:'#fff6e2',st:'#e8344a'},
  {id:'k5',n:'Пингвины',c:1000,pm:11,pk:14,pin:'#1b2433',st:'#fbfbf7'},{id:'k6',n:'Ракеты',c:1000,pm:12,pk:15,pin:'#f4f6fa',st:'#e5322b'},{id:'k7',n:'Неон',c:1000,pm:0,pk:16,pin:'#0a0614',st:'#ff2fa0'},{id:'k8',n:'Золото',c:1000,pm:0,pk:17,pin:'#f7be3c',st:'#c3112f'}],
 t:[{id:'',n:'Без следа'},
  {id:'t1',n:'Искры',c:300},{id:'t2',n:'Пузыри',c:300},{id:'t3',n:'Снежинки',c:300},{id:'t4',n:'Листопад',c:300},{id:'t5',n:'Радуга',c:1000},{id:'t6',n:'Пламя',c:1000},{id:'t7',n:'Комета',c:1000}],
 s:[{id:'',n:'Конфетти'},
  {id:'s1',n:'Салют',c:300},{id:'s2',n:'Сердечки',c:300},{id:'s3',n:'Звёзды',c:300},{id:'s4',n:'Ноты',c:300},{id:'s5',n:'Дождь монет',c:1000},{id:'s6',n:'Воронка',c:1000},{id:'s7',n:'Молнии',c:1000}]};
const WARE=Object.fromEntries(Object.values(SHOP).flat().filter(a=>a.id).map(a=>[a.id,a])),CATS={b:'Шары',k:'Кегли',t:'След',s:'Страйк'};
for(const a of Object.values(WARE)){if(a.ball)a.look={bk:a.bk,ball:a.ball.map(hex)};if(a.pin)a.look={pk:a.pk,pm:a.pm,pin:hex(a.pin),st:hex(a.st)}}
const worn=c=>{const id=G.try&&c in G.try?G.try[c]:SV.eq[c];return WARE[id]?id:''};
const skin=()=>({...WARE[worn('b')]?.look,...WARE[worn('k')]?.look});

// ── частицы. k: 0 круг или бумажка, 2 звезда, 3 сердце, 4 пузырь, 5 нота, 6 свет, 7 лист, 8 снежинка, 9 монета
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const pt=(x,v,s,c,l,g=0,k=0,o)=>{if(G.pt.length<900)G.pt.push({x,v,s,c,l,g,k,L:l,...o})};
const later=(t,f)=>G.tm.push({t:G.T+t,f});
const ball3=(s)=>{const a=Math.random()*TAU,y=Math.random()*2-1,r=Math.sqrt(1-y*y);return[Math.cos(a)*r*s,y*s,Math.sin(a)*r*s]};
function ptStep(sd){G.tm=G.tm.filter(e=>G.T<e.t||(e.f(),false));for(const p of G.pt){p.l-=sd;if(p.o){const k=Math.max(0,p.l/p.L);p.a+=sd*(2.5+9*(1-k));const r=p.r*k;p.x=[p.o[0]+Math.cos(p.a)*r,p.o[1]+p.h*k,p.o[2]+Math.sin(p.a)*r]}else{p.v[1]-=p.g*sd;p.v=mul(p.v,1-(p.d??1.2)*sd);p.x=mad(p.x,p.v,sd)}}G.pt=G.pt.filter(p=>p.l>0)}
const ptOut=(a)=>{for(const p of G.pt){const k=p.l/p.L,c=p.c2?p.c.map((v,i)=>lerp(p.c2[i],v,k)):p.c;a.push(...p.x,p.sh?p.s*Math.max(.05,Math.pow(k,.7)):p.s,...c,2*p.k+Math.min(.98,p.l*(p.fd||2.5)))}};
const H=a=>a.map(hex),C_BUB=hex('#a8e6ff'),C_SNOW=H(['#ffffff','#cfeaff']),C_LEAF=H(['#e2521f','#f2a71f','#b8301c','#8fa62a']),C_RB=H(['#ff3b30','#ff9f1a','#ffe03a','#3ad35a','#2f9bff','#a04bff']),C_HE=H(['#ff2f62','#ff6f9a','#ff1f3d']),C_ST=H(['#ffd02e','#ffffff','#ff9a2e']),C_NO=H(['#17bdb5','#ff4f8a','#ffc02e','#6a5bff']),C_GOLD=hex('#ffc629');
// след: вызывается на каждые step единиц пути
const TRAIL={
 t1:[.07,(x,d)=>pt(x,add(mul(d,-.5),ball3(1.1)),rnd(.10,.20),[1,.62,.16],rnd(.3,.7),3.5,6,{c2:[1,.12,.02],sh:1})],
 t2:[.16,x=>pt(add(x,ball3(.16)),[rnd(-.2,.2),rnd(.4,1),rnd(-.2,.2)],rnd(.14,.34),C_BUB,rnd(.9,1.6),0,4,{d:.4})],
 t3:[.13,x=>pt(add(x,ball3(.24)),[rnd(-.3,.3),rnd(-.1,.3),rnd(-.3,.3)],rnd(.16,.28),pick(C_SNOW),rnd(.9,1.6),.35,8,{d:.6})],
 t4:[.15,x=>pt(add(x,ball3(.20)),[rnd(-.5,.5),rnd(.3,1),rnd(-.5,.5)],rnd(.20,.32),pick(C_LEAF),rnd(.9,1.5),1.1,7,{d:1.4})],
 t5:[.055,(x,d)=>{const S=norm(cross(UP,d));for(let i=0;i<6;i++)pt(add(mad(x,S,(i-2.5)*.085),[0,-.12,0]),[0,0,0],.15,C_RB[i],.85,0,0,{d:0,fd:3.2})}],
 t6:[.05,(x,d)=>pt(add(x,ball3(.13)),add(mul(d,.5),[rnd(-.3,.3),rnd(.7,1.9),rnd(-.3,.3)]),rnd(.34,.56),[1,.78,.28],rnd(.35,.7),0,6,{c2:[.95,.10,.01],sh:1,d:.8})],
 t7:[.05,(x,d)=>{pt(add(x,ball3(.05)),[0,0,0],.52,[.62,.88,1],.95,0,6,{c2:[.14,.16,.95],sh:1,d:0});if(Math.random()<.22)pt(add(x,ball3(.25)),ball3(.35),rnd(.10,.2),[1,1,1],rnd(.5,1),0,2,{d:.6})}]};
function trail(x,d,l){const T=TRAIL[worn('t')];if(!T||calm)return;G.tl=(G.tl||0)+l;let n=0;while(G.tl>T[0]&&n++<12){G.tl-=T[0];T[1](mad(x,d,-G.tl),d)}}
const BOOM={
 s1:x=>{for(let i=0;i<5;i++)later(.02+i*.24,()=>{const c=pick(C_RB),o=add(x,[rnd(-1.6,1.6),rnd(.9,2.7),rnd(-1.6,1.6)]);for(let j=0;j<34;j++)pt(o,ball3(rnd(3.2,4.4)),.17,c,rnd(.7,1.15),2.4,6,{c2:mul(c,.5),sh:1,d:2.6});pt(o,[0,0,0],1.5,c,.22,0,6,{sh:1});G.fl=Math.max(G.fl,.05);snd('pop')})},
 s2:x=>{for(let i=0;i<38;i++)pt(add(x,ball3(.4)),[rnd(-2.2,2.2),rnd(1.4,5),rnd(-2.2,2.2)],rnd(.24,.52),pick(C_HE),rnd(1.1,2.1),1.2,3,{d:1.7})},
 s3:x=>{for(let i=0;i<46;i++)pt(add(x,[0,.3,0]),add(ball3(rnd(2.5,5.5)),[0,2.2,0]),rnd(.18,.46),pick(C_ST),rnd(.9,1.8),3.2,2,{d:1.3})},
 s4:x=>{snd('arp');for(let i=0;i<30;i++)later(i*.035,()=>pt(add(x,ball3(.5)),[rnd(-1.8,1.8),rnd(2,4.6),rnd(-1.8,1.8)],rnd(.30,.52),pick(C_NO),rnd(1,1.8),.6,5,{d:1.5}))},
 s5:x=>{for(let i=0;i<70;i++)later(i*.018,()=>{pt(add(x,[rnd(-1.9,1.9),rnd(4,6),rnd(-1.9,1.9)]),[rnd(-.3,.3),-3,rnd(-.3,.3)],rnd(.26,.36),C_GOLD,rnd(1.1,1.6),9,9,{d:.2});if(i%9===0)snd('coin',1)})},
 s6:x=>{for(let i=0;i<220;i++){const c=pick([[.42,.18,1],[.12,.75,1],[1,.25,.75]]);pt(x,[0,0,0],rnd(.10,.24),c,rnd(.95,1.05),0,6,{o:add(x,[0,.4,0]),a:Math.random()*TAU,r:rnd(1.2,4.2),h:rnd(-.3,1.8),fd:4})}snd('tele');later(1,()=>{G.fl=.16;snd('crash');const o=add(x,[0,.5,0]);for(let i=0;i<70;i++)pt(o,ball3(rnd(3,8)),rnd(.14,.3),pick([[.5,.3,1],[.3,.9,1],[1,1,1]]),rnd(.4,.9),0,6,{sh:1,d:2.4})})},
 s7:x=>{for(let i=0;i<6;i++)later(.01+i*.15,()=>{let q=add(x,[rnd(-.9,.9),0,rnd(-.9,.9)]);const e=q[1]+7;let dx=0,dz=0;while(q[1]<e){dx=clamp(dx+rnd(-.5,.5),-.9,.9);dz=clamp(dz+rnd(-.5,.5),-.9,.9);q=add(q,[dx*.10,.10,dz*.10]);pt(q,[0,0,0],.19,[.80,.93,1],rnd(.16,.26),0,6,{c2:[.2,.35,1],d:0,fd:9})}G.fl=Math.max(G.fl,.13);snd('zap');for(let j=0;j<12;j++)pt(add(x,[rnd(-.6,.6),.1,rnd(-.6,.6)]),[rnd(-3,3),rnd(1,4),rnd(-3,3)],.12,[.7,.9,1],rnd(.2,.5),9,6,{sh:1})})}};
function boom(x){const f=BOOM[worn('s')];if(f&&!calm)f(x);else burst(x,calm?0:46)}

// ── экран: сверху живая примерка, снизу полка
let sC='b';const SLV={b:[[0,-1.2,2.3,5,0,.8]],o:[0,0,.85,180],p:[.10,0,-2.35,180,6],s:[328,31],q:[[[328,31]],[0]]};
const stake=()=>Math.max(...SHOP[sC].map(a=>a.id===worn(sC)?1:0))&&(WARE[worn(sC)]||SHOP[sC][0]);
function openShop(){G.st='home';G.ref=null;G.shop=true;G.try={};G.roll=false;load({...SLV},openHall(SV.cur[0])?SV.cur[0]:0,null);G.hm={t:0,o:[0,0]};shelf();show('shop');paintWare()}
function shelf(){$('sT').innerHTML=Object.entries(CATS).map(([k,n])=>`<button data-c="${k}" aria-pressed="${k===sC}">${n}</button>`).join('');
  $('sG').innerHTML=SHOP[sC].map(a=>{const own=!a.id||SV.own[a.id],on=worn(sC)===a.id;return`<button data-w="${a.id}" class="${on?'on':''}"><canvas data-t="${sC+a.id}" width="200" height="200"></canvas><b>${a.n}</b><i>${SV.eq[sC]===a.id||!a.id&&!SV.eq[sC]?'Надето':own?'Есть':`${COI}${a.c}`}</i></button>`}).join('');buyUi();paintWare()}
function buyUi(){const a=stake(),b=$('sB'),own=!a.id||SV.own[a.id],now=(SV.eq[sC]||'')===a.id,lack=own?0:a.c-SV.c;b.disabled=own&&now||lack>0;b.innerHTML=own?now?'Надето':'Надеть':lack>0?`Не хватает ${COI}${lack}`:`Купить за ${COI}${a.c}`}
function wareTap(id){G.try[sC]=id;snd('tap');G.pt=[];G.tm=[];G.roll=false;G.hm={t:0,o:[0,0]};ready();document.querySelectorAll('#sG button').forEach(b=>b.classList.toggle('on',b.dataset.w===id));buyUi()}
function buy(){const a=stake();if(a.id&&!SV.own[a.id]){if(SV.c<a.c){snd('no');return}SV.own[a.id]=1;tidy();snd('spend');setTimeout(()=>snd('full'),160);buzz([18,30,18]);coins(true)}else snd('btn');SV.eq[sC]=a.id;SV.t=Date.now();save();shelf()}
function shutShop(){G.shop=false;G.try=null;G.pt=[];G.tm=[];goHome()}
// картинки товаров рисует сам движок
const WT={};
function wareThumb(key){const c=key[0],id=key.slice(1),keep=[G.pt,G.tm,G.T,G.try,G.tl,G.fl],on=AU.on;AU.on=false;G.pt=[];G.tm=[];G.tl=0;G.try={...Object.fromEntries(Object.keys(CATS).map(k=>[k,SV.eq[k]||''])),[c]:id};
  const v=[28,c==='b'?24:22],C=camv(v),a=v[0]*DEG,R=[Math.cos(a),0,-Math.sin(a)],U=cross(C,R),W=cv.clientWidth,pins=[],pts=[];let M=ZERO,w=1,ball=null,T=G.T;
  if(c==='b'){ball={x:ZERO,m:qmat(qnorm([.55,.30,-.22,.80])),air:1,p:ZERO};w=.84}
  else if(c==='k'){for(const[x,z]of[[0,0],[-.30,-.42],[.30,-.42]])pins.push({x:add(mul(R,x),add(mul(C,z),[0,z*.0,0])),m:qmat(yawq(v[0]+(x?x*40:0)))});M=[0,.02,0];w=1.24}
  else if(c==='t'){const d=norm(add(R,mul(U,.55)));d[1]=Math.max(0,d[1]);let x=mul(d,-1.5);for(let i=0;i<70;i++){const n=mad(x,d,.040);trail(n,d,.040);x=n;G.T+=.0145;ptStep(.0145)}ball={x,m:qmat(qnorm([.55,.30,-.22,.80])),air:1,p:x};M=mad(x,d,-.85);w=2.5;ptOut(pts)}
  else{boom([0,-.7,0]);const n=id==='s6'?.62:id==='s5'?1.02:id==='s1'?.86:id==='s7'?.80:.42;for(let t=0;t<n;t+=.02){G.T+=.02;ptStep(.02)}M=[0,id==='s5'?1:id==='s7'?1.1:id==='s1'?1.1:id==='s2'||id==='s4'?.5:.3,0];w=id==='s6'?4:id==='s7'?3.6:id==='s5'?3.4:3.5;ptOut(pts)}
  render({hall:G.hall,small:true,skin:skin(),view:v,cen:[dot(M,R),dot(M,U)],ppu:W/w,T:c==='k'?3.1:T,lanes:[],pins,ball,els:[],pts,frz:0,flash:0});[G.pt,G.tm,G.T,G.try,G.tl,G.fl]=keep;AU.on=on;
  const t=document.createElement('canvas');t.width=t.height=200;t.getContext('2d').drawImage(cv,0,(cv.height-cv.width)/2,cv.width,cv.width,0,0,200,200);return t}
let wq=0;function paintWare(){const me=++wq,key=k=>G.hall+k,go=()=>{if(me!==wq||!G.shop)return;const c=[...document.querySelectorAll('#sG canvas')].find(c=>!c.ok);if(!c)return;const k=c.dataset.t;try{WT[key(k)]??=wareThumb(k);c.getContext('2d').drawImage(WT[key(k)],0,0)}catch(e){}c.ok=1;if(WT[key(k)]&&G.shop)redraw();requestAnimationFrame(go)};requestAnimationFrame(go)}

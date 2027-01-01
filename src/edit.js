// ───────── Редактор: дорожка собирается из кусков прямо в игре, её надо пройти самому, и тогда она уезжает другу ссылкой
const SITE='https://zonechatgptplus-hue.github.io/rakurs/',APP=''; // APP: ссылка вида t.me/бот/игра, тогда дорожка откроется сразу в Телеграме
const LW=3.2,LH=.8,MAXP=30,B62='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
// кусок: буква, у разрыва (g) и куба (k) рядом лежит взгляд, под которым их поставили
const PARTS={f:['Прямо','M12 21V4M7 9l5-5 5 5'],l:['Налево','M17 21v-8a4 4 0 00-4-4H4M9 4L4 9l5 5'],r:['Направо','M7 21v-8a4 4 0 014-4h9M15 4l5 5-5 5'],g:['Разрыв','M4 8h6v8H4zM14 4h6v8h-6zM11.500 20l1-2M13 16l.5-1'],u:['Ступень','M3 19h7v-7h7V5h4'],k:['Куб','M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9'],
 d:['Горка','M3 6c7 0 8 12 18 12'],w:['Горб','M2 16c5 0 5-8 10-8s5 8 10 8'],j:['Трамплин','M3 21h18M15 21l4-2-5-2.500 5-2.500-4-2M3 18L20 8M5 11V4M2 7l3-3 3 3'],p:['Портал','M2 21h20M4 21V4h7v17M13 21V4h7v17M8.500 12.500v.5M15.500 12.500v.5'],o:['Ворота','M4 20V6h16v14M4 11h16M9 11v9M15 11v9'],b:['Конвейер','M3 8h18v8H3zM8 10l3 2-3 2M14 10l3 2-3 2']};
function lay(L){const b=[],r=[],u=[],pd=[],e=[],gt=[],bx=[];let a=[0,0,0],h=0,up=0,last=null,gid=0,pc=0,err='';
  const D=()=>hd(h),S=()=>hs(h),P=(t,s=0)=>add(mad(a,D(),t),mul(S(),s)),clash=(x0,x1,z0,z1,y0,y1)=>{const m=.07;for(const q of bx)if(x0+m<q[1]&&x1-m>q[0]&&z0+m<q[3]&&z1-m>q[2]&&y0+m<q[5]+.8&&y1+.8>q[4]+m)err='Здесь уже занято. Поверни в другую сторону или отмени кусок';bx.push([x0,x1,z0,z1,y0,y1])};
  const cover=(c,l,w,y0,y1)=>{const d=D(),s=S(),x=Math.abs(d[0])*l/2+Math.abs(s[0])*w/2,z=Math.abs(d[2])*l/2+Math.abs(s[2])*w/2;clash(c[0]-x,c[0]+x,c[2]-z,c[2]+z,y0,y1)};
  const block=(l,w=LW)=>{const c=P(l/2);b.push([c[0],c[2],w,l,a[1],LH+up,h]);cover(c,l,w,a[1]-LH-up,a[1]);up=0;last={a:a.slice(),h,l,i:b.length-1};return b.length-1},go=l=>{a=mad(a,D(),l)},item=(k,t,s,o)=>{const q=P(t,s);e.push({k,x:q[0],y:a[1],z:q[2],...o})};
  block(3);go(3);
  for(const[k,v]of L.k){if(err)break;
    if(k==='f'){block(3);go(3)}
    else if(k==='l'||k==='r'){const nh=(h+(k==='l'?90:270))%360;block(LW);item('t',LW/2,0,{a:nh});const c=P(LW/2);h=nh;a=mad(c,D(),LW/2)}
    else if(k==='u'){a[1]+=1;up=1;block(3);go(3)}
    else if(k==='d'){const c=P(1.6);r.push([c[0],c[2],LW,3.2,a[1],a[1]-1.1,h,LH]);cover(c,3.2,LW,a[1]-1.1-LH,a[1]);a=add(P(3.2),[0,-1.1,0]);last=null}
    else if(k==='w'){const c=P(2.2);u.push([c[0],c[2],LW,4.4,a[1],-.9,h]);cover(c,4.4,LW,a[1]-LH,a[1]+.9);go(4.4);last=null}
    else if(k==='g'){const c=camv(v),s=dot(D(),c)>=0?1:-1;a=mad(a,c,s*2.5);block(3);go(3)}
    else if(k==='j'){block(2.4);item('j',1.7,0,{a:h,vh:3.6,vy:7});go(4.6);block(4.6);go(4.6)}
    else if(k==='p'){block(2.8);const q=P(1.5);pc=pc%6+1;const n=add(add(mad(a,D(),1.6),mul(S(),(pc%2?1:-1)*5.4)),[0,1.3,0]),t=mad(n,D(),.7);e.push({k:'p',x:q[0],y:a[1],z:q[2],to:t,a:h,c:pc});a=n;block(3.4);go(3.4)}
    else if(k==='o'){gid++;const sd=gid%2?1:-1;block(5.6);item('b',2.5,sd*1.02,{g:gid});const c=P(5);b.push([c[0],c[2],LW,.28,a[1]+.7,.7,h]);gt.push([b.length-1,gid]);go(5.6);last=null}
    else if(k==='b'){const sd=e.filter(q=>q.k==='c').length%2?-1:1;block(4);item('c',1.9,0,{w:LW-.5,d:1.3,r:h,a:(h+(sd>0?90:270))%360,v:1.7});go(4);last=null}
    else if(k==='k'){if(!last){err='Куб ставится только на ровный пустой кусок';break}const d=hd(last.h),q=mad(mad(last.a,d,last.l*.55),camv(v),3);b.push([q[0],q[2],.5,1.7,q[1]+.8,.8,last.h]);pd.push(b.length-1)}}
  if(!err)block(3.4);const q=P(2.3),R=x=>Array.isArray(x)?x.map(R):typeof x==='number'?Math.round(x*1000)/1000:x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,R(v)])):x,fv=(L.k.find(t=>t[1])||[0,[40,35]])[1];
  return{err,def:{n:L.n||'Без имени',b:R(b),r:R(r),u:R(u),pd,e:R(e),gt,o:[0,0,.55,0],p:R([q[0],a[1],q[2],h,6]),s:[(fv[0]+130)%360,36]}}}
// ── короткий код дорожки для ссылки: только буквы, цифры, _ и -
const pack64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),open64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const enc=L=>{const t=L.k.map(([k,v])=>v?k+v[0].toString(36).padStart(2,'0')+B62[v[1]-20]:k).join('');return'1'+L.h+t.length.toString(36).padStart(2,'0')+t+pack64((L.n||'').slice(0,18))};
function dec(s){try{s=(s||'').trim();const m=/(?:#d=|startapp=d)([\w-]+)/.exec(s);if(m)s=m[1];if(!/^1[0-9][0-9a-z]{2}[\w-]*$/.test(s))return null;const n=parseInt(s.slice(2,4),36),t=s.slice(4,4+n),k=[];if(!n||t.length!==n)return null;for(let i=0;i<t.length;i++){const c=t[i];if(!PARTS[c])return null;if(c==='g'||c==='k'){const az=parseInt(t.slice(i+1,i+3),36),el=B62.indexOf(t[i+3])+20;if(!(az>=0&&az<360&&el>=20&&el<=78))return null;k.push([c,[az,el]]);i+=3}else k.push([c])}
    if(k.length>MAXP)return null;const L={h:+s[1],k,n:open64(s.slice(4+n)).replace(/[<>&"]/g,'').slice(0,18)};return lay(L).err?null:L}catch(e){return null}}
// ── мои дорожки: на устройстве и в облаке Телеграма, чтобы не терялись. Новее то, что правили позже
let MY={};const myKey=()=>KEY.replace('v2','my');function myLoad(){try{MY=JSON.parse(localStorage.getItem(myKey())||'{}')||{}}catch(e){MY={}}}
const myAll=()=>Object.entries(MY).filter(([,m])=>m.c).sort((a,b)=>b[1].t-a[1].t);let myT=0;
function mySave(){const k=Object.entries(MY).sort((a,b)=>b[1].t-a[1].t).slice(0,24);MY=Object.fromEntries(k);try{localStorage.setItem(myKey(),JSON.stringify(MY))}catch(e){}clearTimeout(myT);myT=setTimeout(mySync,1500)}
function mySync(){const cs=CLOUD.raw;if(!cs)return;try{cs.getItem('rakurs_my',(er,v)=>{if(er)return;let o={};try{o=JSON.parse(v||'{}')||{}}catch(e){return}let ch=false;for(const[k,m]of Object.entries(o))if(m&&typeof m.t==='number'&&(!MY[k]||MY[k].t<m.t)){MY[k]={c:m.c||'',ok:m.ok?1:0,t:m.t};ch=true}
    if(ch){try{localStorage.setItem(myKey(),JSON.stringify(MY))}catch(e){}if(document.body.dataset.ov==='mine')mineUi()}let out={};for(const[k,m]of Object.entries(MY).sort((a,b)=>b[1].t-a[1].t)){const t={...out,[k]:m};if(JSON.stringify(t).length>3900)break;out=t}const s=JSON.stringify(out);if(s!==v)cs.setItem('rakurs_my',s,()=>{})})}catch(e){}}
// ── список
function openMine(){if(G.shop)shutShop();mineUi();show('mine')}
function mineUi(){const a=myAll();$('mL').innerHTML=a.map(([id,m])=>{const L=dec(m.c);return L?`<div class="ml" data-hall="${L.h}"><button data-o="${id}"><b>${L.n||'Без имени'}</b><span>${m.ok?'Пройдена, можно отправлять':`Кусков: ${L.k.length}. Пройди сам, чтобы отправить`}</span></button>${m.ok?`<button class="ic" data-s="${id}" aria-label="Отправить другу"><svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg></button>`:''}<button class="ic" data-x="${id}" aria-label="Удалить"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></button></div>`:''}).join('')||'<p class="em">Здесь будут твои дорожки. Собери первую, пройди её и отправь другу.</p>'}
let ED=null;const edCode=()=>enc(ED);
function editNew(){const h=openHall(SV.cur[0])?SV.cur[0]:0;ED={id:Date.now().toString(36),n:'',h,k:[]};editOpen([220,38])}
function editOpen(v){G.st='edit';build1(v);show('edit');$('eN').value=ED.n;editUi('')}
function build1(v){const L=lay(ED),old=G.lv?.mid,ov=v||G.view.slice(),had=G.st==='edit'&&old&&!v;G.ck=null;load({...L.def,s:ov},ED.h,null);G.st='edit';if(had){const m=G.lv.mid,c=camv(ov),a=ov[0]*DEG,R=[Math.cos(a),0,-Math.sin(a)],U=cross(c,R),d=sub(old,m);G.rel=[G.rel[0]+dot(d,R),G.rel[1]+dot(d,U)];G.jump=false}document.body.dataset.st='edit';return L.err}
function keep(ok){MY[ED.id]={c:edCode(),ok:ok?1:0,t:Date.now()};mySave()}
let eT=0;function say(s){$('eM').textContent=s;$('eM').classList.toggle('on',!!s);clearTimeout(eT);if(s)eT=setTimeout(()=>$('eM').classList.remove('on'),4200)}
function editUi(msg){$('eP').innerHTML=$('eP').innerHTML||Object.entries(PARTS).map(([k,[n,d]])=>`<button data-k="${k}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join('');$('eU').disabled=!ED.k.length;$('eH').textContent=ALL[ED.h].n;if(msg!==undefined)say(msg)}
const SAY={g:'Отсюда дорожка целая, а сбоку тут пустота',k:'С этого ракурса куб стоит на пути. С других он в стороне',o:'Кнопка сбоку. Поставь перед ней куб, чтобы сдвинуть шар',b:'Конвейер снесёт шар вбок',u:'Ступеньку видно не со всех сторон',w:'Горб надо спрятать: посмотри вдоль дорожки и пониже'};
function addPart(k){const v=[Math.round(G.view[0])%360,clamp(Math.round(G.view[1]),20,78)];if(ED.k.length>=MAXP)return say(`Больше ${MAXP} кусков не влезет`),snd('no');const was=ED.k;ED.k=[...was,k==='g'||k==='k'?[k,v]:[k]];const er=lay(ED).err;if(er){ED.k=was;snd('no');buzz([12,40,12]);return say(er)}
  const once='e'+k;build1();keep(false);snd('btn');buzz(8);editUi(SAY[k]&&!SV.tp[once]?SAY[k]:'');if(SAY[k]){SV.tp[once]=1;save()}}
function undo(){if(!ED.k.length)return;ED.k=ED.k.slice(0,-1);build1();keep(false);editUi('')}
function editTest(){if(!ED.k.length)return say('Добавь хотя бы один кусок');ED.n=$('eN').value.replace(/[<>&"]/g,'').trim();keep(MY[ED.id]?.ok&&MY[ED.id].c===edCode());playMy({...ED,test:true,c:edCode()})}
function playMy(L){const q=lay(L);G.st='wait';load(q.def,L.h,{h:L.h,i:0,my:L});show('')}
function myWon(s,k,all){const L=G.ref.my;if(L.test&&k!==all){cardTop(s,k,all,0);$('cS').textContent='Чтобы отправить другу, сбей все кегли';$('cU').textContent='';btns('Ещё раз','Править','Мои дорожки')}
  else{cardTop(s,k,all,0);if(L.test){MY[L.id]={c:L.c,ok:1,t:Date.now()};mySave();$('cU').textContent='Дорожка проходится. Кидай ссылку!'}else $('cU').textContent=`Дорожка игрока «${L.n||'Без имени'}»`;L.ok=k===all;btns(L.test||k===all?'Отправить другу':'Ещё раз',L.test?'Править':'Ещё раз','Мои дорожки')}
  snd('win',s);buzz([20,40,20]);show('card')}
const replay=()=>{show('');G.st='wait';G.tries=1;G.ck=null;ready()};
function myNext(){const L=G.ref.my;L.ok?shareLane(L.c||enc(L),L.n):replay()}
function myBack(){const L=G.ref.my;if(L.test){G.st='edit';const{test,c,ok,...e}=L;ED=e;editOpen(G.view.slice())}else replay()}
function shareLane(c,n){const url=APP?`https://${APP}?startapp=d${c}`:`${SITE}#d=${c}`,text=`Я собрал дорожку «${n||'Без имени'}» в «Ракурсе». Пройдёшь?`,t=window.Telegram?.WebApp;
  if(t&&t.initData&&t.openTelegramLink)return t.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
  const copy=()=>{const ok=()=>toast('Ссылка скопирована, вставь её в чат'),old=()=>{const a=document.createElement('textarea');a.value=text+' '+url;document.body.append(a);a.select();let r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();r?ok():toast(url)};navigator.clipboard?.writeText?navigator.clipboard.writeText(text+' '+url).then(ok,old):old()};
  if(navigator.share)navigator.share({text,url}).catch(e=>{if(e&&e.name!=='AbortError')copy()});else copy()}
let tT=0;function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tT);tT=setTimeout(()=>$('toast').classList.remove('on'),3200)}
// дорожка, на которую пришли по ссылке
const fromLink=()=>{let s=/[#&]d=([\w-]+)/.exec(location.hash)?.[1];const p=window.Telegram?.WebApp?.initDataUnsafe?.start_param;if(!s&&p&&p[0]==='d')s=p.slice(1);return s?dec(s):null};
function openCode(){const L=dec($('mC').value);if(!L){snd('no');return toast('Это не похоже на ссылку дорожки')}$('mC').value='';playMy(L)}
function wireEdit(){on('bEd',openMine);on('mX',()=>{G.st='home';goHome()});on('mN',editNew);on('mO',openCode);on('eX',()=>{ED.n=$('eN').value.replace(/[<>&"]/g,'').trim();if(ED.k.length)keep(MY[ED.id]?.ok&&MY[ED.id].c===edCode());G.st='home';goHome();openMine()});on('eU',undo);on('eG',editTest);on('eS',()=>{ED.h=(ED.h+1)%10;build1();keep(MY[ED.id]?.ok);editUi()});
  $('eP').addEventListener('click',e=>{const b=e.target.closest('button');if(b){auWake();addPart(b.dataset.k)}});$('eN').addEventListener('change',()=>{ED.n=$('eN').value.replace(/[<>&"]/g,'').trim();if(ED.k.length)keep(MY[ED.id]?.ok);$('eN').blur()});
  let del='';$('mL').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;auWake();const{o,s,x}=b.dataset;if(o){snd('tap');const L=dec(MY[o].c);ED={...L,id:o};G.st='edit';editOpen([220,38])}else if(s)shareLane(MY[s].c,dec(MY[s].c).n);else if(x){if(del!==x){del=x;snd('tap');toast('Нажми ещё раз, чтобы удалить');setTimeout(()=>{if(del===x)del=''},3200);return}del='';MY[x]={c:'',ok:0,t:Date.now()};mySave();snd('fall');mineUi()}})}

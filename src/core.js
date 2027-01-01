// ───────── Правила мира. Камера ортогональная: что на экране сошлось, то и вправду сошлось.
// Катящийся шар верит глазам: спрятанной ступеньки нет, разрыв закрыт, парящий куб стоит на полу.
// В воздухе шар живёт по настоящей физике.
const BR=.3,GR=8,GA=15,V0=2.7,DT=1/120,TAU=Math.PI*2,DEG=Math.PI/180;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mad=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const UP=[0,1,0],ZERO=[0,0,0],hd=d=>[Math.sin(d*DEG),0,Math.cos(d*DEG)],hs=d=>[Math.cos(d*DEG),0,-Math.sin(d*DEG)];
const camv=v=>{const a=v[0]*DEG,e=v[1]*DEG;return[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)]};

// ── тело: профиль [[u,y],...], вытянутый поперёк на w. Коробка, горка и труба устроены одинаково
function prism(x,z,ang,pts,yb,w,o={}){const D=hd(ang),S=hs(ang),at=(u,s,y)=>[x+D[0]*u+S[0]*s,y,z+D[2]*u+S[2]*s];return{x,z,ang,D,S,pts,yb,w,at,...o}}
const box=(x,z,w,d,top,h=1,ang=0)=>prism(x,z,ang,[[-d/2,top],[d/2,top]],top-h,w);
const ramp=(x,z,w,d,y0,y1,ang=0,h=.8)=>prism(x,z,ang,[[-d/2,y0],[d/2,y1]],Math.min(y0,y1)-h,w);
// волна: впадина глубиной q или горб, если q меньше нуля
function wave(x,z,w,L,y,q,ang=0,n=16){const p=[];for(let i=0;i<=n;i++)p.push([-L/2+L*i/n,y-q*(.5-.5*Math.cos(TAU*i/n))]);return prism(x,z,ang,p,y-Math.max(q,0)-.8,w,{curve:1})}
function face(so,poly,kind,out){let n=norm(cross(sub(poly[1],poly[0]),sub(poly[2],poly[0])));if(dot(n,out)<0){poly=poly.slice().reverse();n=mul(n,-1)}
  const m=poly.map((v,i)=>{const e=sub(poly[(i+1)%poly.length],v);return norm(cross(n,e))}),f={so,poly,n,d:dot(n,poly[0]),m,k:kind};
  if(kind==='w'){const y=Math.min(...poly.map(p=>p[1])),b=poly.filter(p=>p[1]<y+1e-6);f.e=b[0];f.a=norm(sub(b[1],b[0]));f.l=len(sub(b[1],b[0]));f.yb=y}return f}
function facesOf(p,so){const F=[],w=p.w/2,q=p.pts,N=q.length-1;for(let i=0;i<N;i++){const[a,ya]=q[i],[b,yb]=q[i+1];if(b-a<1e-4&&!p.curve)continue;
    F.push(Object.assign(face(so,[p.at(a,-w,ya),p.at(b,-w,yb),p.at(b,w,yb),p.at(a,w,ya)],'t',UP),{seg:i}));
    for(const s of[-w,w])F.push(face(so,[p.at(a,s,p.yb),p.at(b,s,p.yb),p.at(b,s,yb),p.at(a,s,ya)],'w',mul(p.S,s)))}
  F.push(face(so,[p.at(q[0][0],-w,p.yb),p.at(q[0][0],w,p.yb),p.at(q[0][0],w,q[0][1]),p.at(q[0][0],-w,q[0][1])],'w',mul(p.D,-1)),face(so,[p.at(q[N][0],-w,p.yb),p.at(q[N][0],w,p.yb),p.at(q[N][0],w,q[N][1]),p.at(q[N][0],-w,q[N][1])],'w',p.D));return F}
const inF=(f,Q,e=1e-3)=>{for(let i=0;i<f.m.length;i++){const m=f.m[i],v=f.poly[i];if((Q[0]-v[0])*m[0]+(Q[1]-v[1])*m[1]+(Q[2]-v[2])*m[2]<-e)return false}return true};
// что видно на экране в этой точке: ближайшая к глазу грань на луче взгляда
const open=(f,on)=>f.gt?on.has(f.gt)!==!!f.gi:false,NONE=new Set;
function vis(lv,P,c){let bt=-1e9,bf=null;const op=lv.op||NONE;for(const f of lv.f){if(f.gt&&open(f,op))continue;const k=f.n[0]*c[0]+f.n[1]*c[1]+f.n[2]*c[2];if(k<.02)continue;const t=(f.d-f.n[0]*P[0]-f.n[1]*P[1]-f.n[2]*P[2])/k;if(t>bt&&inF(f,[P[0]+c[0]*t,P[1]+c[1]*t,P[2]+c[2]*t])){bt=t;bf=f}}return bf&&{f:bf,t:bt}}

// ── ровный стык. Ближний кусок N, его кромка у места перехода и дальний кусок F.
// Если угол кромки торчит над F дальше допуска, это выступ: перехода нет, работает обычная физика
const deep=(p,X)=>{const x=X[0]-p.x,z=X[2]-p.z,u=x*p.D[0]+z*p.D[2],s=x*p.S[0]+z*p.S[2];return Math.min(p.w/2-Math.abs(s),u-p.pts[0][0],p.pts.at(-1)[0]-u)};
function flush(lv,f,g,K,T,c){const N=T>0?g:f,F=T>0?f:g,Q=T>0?mad(K,c,T):K;let bi=0,bd=1e9;N.m.forEach((m,i)=>{const d=dot(m,sub(Q,N.poly[i]));if(d<bd){bd=d;bi=i}});if(bd>.15)return false;
  for(const P of[N.poly[bi],N.poly[(bi+1)%N.poly.length]]){const X=mad(P,c,(F.d-dot(F.n,P))/dot(F.n,c));if(deep(lv.so[F.so],X)>lv.tol)return false}return true}

// ── шар: K точка касания, V скорость, f опора
// новый бросок: обвалившийся пол снова цел
const heal=lv=>{if(!lv.cl)return;lv.tt={};lv.gone=new Set;lv.f=lv.f0};
function newBall(lv){heal(lv);const K=lv.s.slice(0,3),V=mul(hd(lv.s[3]),lv.v0||V0);let f=null;for(const g of lv.f)if(g.k==='t'&&Math.abs(dot(g.n,K)-g.d)<.05&&inF(g,K))f=g;return{m:'g',K,V,f,hid:false,gl:0,t:0,st:0,new:true,seen:[f.so],on:new Set,zu:new Set,fl:new Set}}
function onto(b,g,K){b.f=g;b.K=mad(K,g.n,g.d-dot(g.n,K));const s=len(b.V),h=[b.V[0],0,b.V[2]];const l=len(h);if(l>1e-4){const u=mul(h,1/l),T=norm(mad(u,g.n,-dot(u,g.n)));b.V=mul(T,s*(dot(T,b.V)<0?-1:1))}else b.V=mad(b.V,g.n,-dot(b.V,g.n));b.gl=0;if(!b.seen.includes(g.so))b.seen.push(g.so)}
// снимок шара у флажка: кнопки, пройденные блоки и ход сохраняются
const snap=b=>({...b,K:b.K.slice(),V:b.V.slice(),seen:b.seen.slice(),on:new Set(b.on),zu:new Set(b.zu),fl:new Set(b.fl),t:0,st:0,new:true});
const hitW=(b,n,e)=>{const vn=dot(b.V,n);if(vn>=0)return 0;b.V=mad(b.V,n,-(1+e)*vn);return-vn};
function realWalls(lv,b,K,ev){for(const f of lv.f){if(f.k!=='w'||f.yb>K[1]+.2||f.gt&&open(f,b.on))continue;const s=dot(f.n,K)-f.d;if(s<-.22||s>=BR)continue;const Q=mad(K,f.n,-s);Q[1]+=.13;if(!inF(f,Q))continue;K=mad(K,f.n,BR-s);const j=hitW(b,f.n,b.m==='a'?.6:1);if(j>.4)ev&&ev('bump',f.so,j)}return K}
// ── цветной блок как предмет на полу. Его низ, перенесённый взглядом на пол под шаром, упирается в шар со всех сторон
function padAt(lv,i,K,c){const p=lv.so[i];if(p.yb<K[1]+.06)return null;const q=(K[1]-p.yb)/c[1],x=K[0]-p.x-c[0]*q,z=K[2]-p.z-c[2]*q,u=x*p.D[0]+z*p.D[2],s=x*p.S[0]+z*p.S[2],L=p.pts.at(-1)[0],w=p.w/2,cu=clamp(u,-L,L),cs=clamp(s,-w,w);
  let du=u-cu,ds=s-cs,d=Math.hypot(du,ds),deep=0;if(d>=BR)return null;if(d<1e-6){const a=L-Math.abs(u),e=w-Math.abs(s);deep=Math.min(a,e);if(a<e){du=Math.sign(u)||1;ds=0}else{ds=Math.sign(s)||1;du=0}d=-deep}else{du/=d;ds/=d}
  return{n:[p.D[0]*du+p.S[0]*ds,0,p.D[2]*du+p.S[2]*ds],by:BR-d,deep}}
// толкаем замерший шар: вызывается на каждый маленький поворот мира. Возвращает, насколько шар сдвинулся
function shove(lv,b,c,ev){if(b.m!=='g'||b.f.n[1]<.95)return null;lv.op=b.on;let K=b.K,hit=-1;b.ig??=new Set;
  for(const i of lv.pd){const h=padAt(lv,i,K,c);if(!h){b.ig.delete(i);continue}if(b.ig.has(i))continue;if(h.deep>.24){b.ig.add(i);continue}K=mad(K,h.n,h.by);hit=i}
  for(const f of lv.f){if(f.k!=='w'||lv.pd.includes(f.so)||f.yb<K[1]+.06||dot(f.n,c)<.05)continue;const q=(K[1]-f.yb)/c[1],R=sub(K,mad(f.e,c,q)),d=dot(R,f.n),l=dot(R,f.a);if(d>=BR||d<-BR*.6||l<-.04||l>f.l+.04)continue;
    const w=mad(f.e,f.a,clamp(l,.02,f.l-.02)),h=vis(lv,[w[0],w[1]+.03,w[2]],c);if(!h||h.f!==f)continue;K=mad(K,f.n,BR-d);hit=f.so}
  if(hit<0)return null;const V=b.V;K=realWalls(lv,b,K,null);b.V=V;const mv=sub(K,b.K);b.K=K;b.hid=false;
  if(!inF(b.f,K)){let g=null;for(const f of lv.f)if(f.k==='t'&&f!==b.f&&Math.abs(dot(f.n,K)-f.d)<.07&&inF(f,K))g=f;
    if(g)onto(b,g,K);else{b.m='a';b.V=mad(norm(mv),UP,0).map(x=>x*1.4);b.off=true;ev&&ev('fall')}}
  return{mv,so:hit}}
// ── подвижные куски: створки, метлы, паромы, лифты. mv: [блок, куда, период, сдвиг фазы, [стоит до, доехал, стоит до, вернулся]]
// Часы мира lv.w идут всегда, даже когда шар замер: это и даёт переждать створку или прокатиться на пароме
const phase=(w,P,ph)=>((w/P+ph)%1+1)%1,sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const slide=(m,w)=>{const f=phase(w,m[2],m[3]),[a,b,c,d]=m[4];return f<a?0:f<b?sm((f-a)/(b-a)):f<c?1:f<d?1-sm((f-c)/(d-c)):0};
// cl: пол рушится через столько секунд после первого касания (вместе с тем, что на нём стоит) · mp: кегли ездят, [куда, период, сдвиг, остановки]
function move(lv,b,dt){lv.w+=dt;if(lv.mp){const o=mul(lv.mp[0],slide([0,0,lv.mp[1],lv.mp[2],lv.mp[3]],lv.w));lv.pp=lv.pp0.map(q=>add(q,o))}
  if(lv.cl&&b&&(b.m==='g'||b.m==='a')){const s=b.m==='g'?b.f.so:-1;if(s>=0&&!lv.pd.includes(s)&&lv.tt[s]===undefined)lv.tt[s]=0;let drop=false;for(const i in lv.tt){const was=lv.tt[i];lv.tt[i]+=dt;if(was<lv.cl&&lv.tt[i]>=lv.cl&&+i!==lv.ps0){lv.gone.add(+i);for(const j of lv.up[i])lv.gone.add(j);drop=true}}if(drop){lv.f=lv.f0.filter(q=>!lv.gone.has(q.so));if(b.m==='g'&&lv.gone.has(b.f.so)){b.m='a';b.V=mul(b.V,.2)}}}
  for(const m of lv.mv){const p=lv.so[m[0]],k=slide(m,lv.w),o=mul(m[1],k),was=p.off||ZERO,d=sub(o,was);if(p.off&&!d[0]&&!d[1]&&!d[2])continue;p.off=o;p.x=p.o[0]+o[0];p.z=p.o[1]+o[2];p.yb=p.o[2]+o[1];if(m[1][1])p.pts=p.o[3].map(([u,y])=>[u,y+o[1]]);
    for(const q of p.mf){q.poly=q.o[0].map(v=>add(v,o));q.d=dot(q.n,q.poly[0]);if(q.k==='w'){q.e=add(q.o[1],o);q.yb=p.yb}}
    if(b&&b.m==='g'){if(b.f.so===m[0])b.K=add(b.K,d);else{const V=b.V;b.K=realWalls(lv,b,b.K,null);b.V=V}}}}
const along=(lv,b,r)=>{const p=lv.so[r];return(b.K[0]-p.x)*p.D[0]+(b.K[2]-p.z)*p.D[2]};
// ── предметы на полу. t стрелка: поворачивает на курс a · j трамплин: подбрасывает · b кнопка: открывает ворота g
// p портал: переносит в точку to на курс a · c конвейер: сносит в сторону a со скоростью v, w на d
// вертушка: стрелка, которая сама переключается между двумя сторонами
const aim=(lv,e)=>e.a2!==undefined&&phase(lv.w,e.P,e.ph)>=.5?e.a2:e.a;
function zones(lv,b,ev){const K=b.K;for(let i=0;i<lv.e.length;i++){const e=lv.e[i];if(Math.abs(K[1]-e.y)>.1)continue;const x=K[0]-e.x,z=K[2]-e.z;
    if(e.k==='c'){const D=hd(e.r||0),S=hs(e.r||0),u=x*D[0]+z*D[2],s=x*S[0]+z*S[2];if(Math.abs(u)<e.d/2&&Math.abs(s)<e.w/2){const A=hd(e.a);b.K=mad(b.K,A,e.v*DT);if(!b.zu.has(i)){b.zu.add(i);ev&&ev('belt',i)}}else b.zu.delete(i);continue}
    if(e.k==='f'){const D=hd(e.r),S=hs(e.r);if(!b.fl.has(i)&&Math.abs(x*D[0]+z*D[2])<.2&&Math.abs(x*S[0]+z*S[2])<e.w/2&&dot(b.V,D)>.1){b.fl.add(i);ev&&ev('flag',i)}continue}
    const d=Math.hypot(x,z);if(d>.62){b.zu.delete(i);continue}if(b.zu.has(i))continue;
    if(e.k==='b'){if(d<.46&&!b.on.has(e.g)){b.on.add(e.g);b.zu.add(i);ev&&ev('btn',i)}continue}
    if(d>.46||x*b.V[0]+z*b.V[2]<0)continue;b.zu.add(i);const sp=len(b.V);
    if(e.k==='t'){b.V=mul(hd(aim(lv,e)),sp);ev&&ev('turn',i)}
    else if(e.k==='j'){const h=e.a===undefined?norm([b.V[0],0,b.V[2]]):hd(e.a);b.V=[h[0]*e.vh,e.vy,h[2]*e.vh];b.m='a';b.hid=false;b.K=add(b.K,[0,.02,0]);ev&&ev('spring',i)}
    else if(e.k==='p'){b.K=e.to.slice();b.V=mul(hd(e.a),sp);let f=null;for(const g of lv.f)if(g.k==='t'&&Math.abs(dot(g.n,b.K)-g.d)<.06&&inF(g,b.K))f=g;if(f){b.f=f;if(!b.seen.includes(f.so))b.seen.push(f.so)}b.hid=false;b.new=true;ev&&ev('tele',i)}
    return}}
function step(lv,b,c,ev){b.t+=DT;if(lv.mv)move(lv,b,DT);lv.op=b.on;if(b.new){b.new=false;const h=vis(lv,b.K,c);b.hid=!!h&&h.f!==b.f&&h.t>.05}
  if(b.m==='g'){const n=b.f.n;b.V=add(b.V,mul([n[0]*n[1],n[1]*n[1]-1,n[2]*n[1]],GR*DT));let K=mad(b.K,b.V,DT);K=realWalls(lv,b,K,ev);
    // парящие стены: нижняя кромка грани, перенесённая взглядом на пол под шаром
    if(!b.hid&&n[1]>.95)for(const f of lv.f){if(f.k!=='w'||lv.pd.includes(f.so)||f.yb<K[1]+.06||dot(f.n,c)<.05)continue;const q=(K[1]-f.yb)/c[1],E=mad(f.e,c,q),R=sub(K,E),d=dot(R,f.n);if(d>=BR||d<-BR*.7)continue;const l=dot(R,f.a);if(l<-.04||l>f.l+.04)continue;
      const w=mad(f.e,f.a,clamp(l,.02,f.l-.02)),h=vis(lv,[w[0],w[1]+.03,w[2]],c);if(!h||h.f!==f)continue;const K2=mad(K,f.n,BR-d);if(!inF(b.f,K2))continue;K=K2;const j=hitW(b,f.n,1);if(j>.4)ev&&ev('bump',f.so,j)}
    for(const i of lv.pd){if(n[1]<.95)break;const h=padAt(lv,i,K,c);if(!h||h.deep>.24)continue;const K2=mad(K,h.n,h.by);if(!inF(b.f,K2))continue;K=K2;const j=hitW(b,h.n,1);if(j>.4)ev&&ev('bump',i,j)}
    const sp=len(b.V),dir=sp>1e-3?mul(b.V,1/sp):hd(0),own=inF(b.f,K),h=vis(lv,K,c),T=h?h.t:0,look=()=>{for(const g of[.02,lv.tol]){const Z=mad(K,dir,g),q=vis(lv,Z,c);if(q&&q.f.k==='t'&&q.f.so!==b.f.so)return flush(lv,b.f,q.f,Z,q.t,c)}return false};
    b.K=K;
    if(own&&(!h||(h.f===b.f)||T<.05)){b.hid=false;b.gl=0}
    else if(h&&h.f.k==='t'&&!b.hid&&flush(lv,b.f,h.f,K,T,c)){const was=b.f.so;onto(b,h.f,mad(K,c,T));if(was!==h.f.so)ev&&ev('join',h.f.so,T)}
    else if(own){if(!b.hid&&h.f.k==='t')b.led=1;b.hid=true}
    else{ // опора кончилась
      let g=null;for(const f of lv.f)if(f.k==='t'&&f!==b.f&&Math.abs(dot(f.n,K)-f.d)<.07&&inF(f,K))g=f;
      if(g){const was=b.f.so;onto(b,g,K);if(was!==g.so)ev&&ev('join',g.so,0)}
      else if(b.gl>0){b.gl-=sp*DT;if(b.gl<=0){b.m='a';ev&&ev('fall')}}
      else if(!b.hid&&look())b.gl=lv.tol+.06;
      else if(!b.hid&&h&&h.f.k==='w'&&h.f.so!==b.f.so&&T<.05&&dot(b.V,h.f.n)<-.05){const j=hitW(b,h.f.n,1);b.K=mad(K,b.V,DT*2);ev&&ev('bump',h.f.so,j)}
      else{if(!b.hid)for(let g=0;g<1;g+=.1){const q=vis(lv,mad(K,dir,g),c);if(q&&q.f.k==='t'&&q.f.so!==b.f.so)b.led=1}b.m='a';ev&&ev('fall')}}
    if(b.m==='g'&&lv.e.length)zones(lv,b,ev);if(b.m==='g'){b.st=sp<.12?b.st+DT:0;if(b.st>1.6)b.m='dead'}else b.st=0}
  else if(b.m==='a'){const K0=b.K;b.V[1]-=GA*DT;let K=mad(K0,b.V,DT);K=realWalls(lv,b,K,ev);
    for(const f of lv.f){if(f.k!=='t')continue;if(dot(f.n,K)-f.d>0||dot(f.n,K0)-f.d<-.02||!inF(f,K,.05))continue;const vn=-dot(b.V,f.n);K=mad(K,f.n,f.d-dot(f.n,K));ev&&ev('land',f.so,vn);if(!b.seen.includes(f.so))b.seen.push(f.so);if(vn>3.2){b.V=mad(b.V,f.n,vn*1.24)}else{b.V=mad(b.V,f.n,vn);b.m='g';b.f=f;b.gl=0;b.hid=false}break}
    b.K=K;if(K[1]<lv.lo-9)b.m='dead'}
  if(b.m==='g'||b.m==='a')for(const q of lv.pp)if(Math.abs(b.K[1]-q[1])<.6&&Math.hypot(b.K[0]-q[0],b.K[2]-q[2])<BR+.17){b.m0=b.m;b.m='pins';break}}
const RACK=n=>{const o=[];let r=0;while(o.length<n){for(let i=0;i<=r&&o.length<n;i++)o.push([r*.37,(i-r/2)*.43]);r++}return o};
// ── сборка трассы словами: f3 блок · u1 d1 ступень вверх, вниз · r3:-1 горка · |0:5 сдвиг вдоль взгляда 0 на 5
// xl@2 xr@2 косой блок, xl@2#0:4 он же, парящий ближе к глазу · g1 настоящий разрыв · p3 кегли на последнем блоке
function plan(def){if(!def.t)return{...def,s0:def.s,s:def.o,pd:def.pd||[],cuts:[]};const W=def.w||2.4,H=.8,b=[...(def.b||[])],r=[...(def.r||[])],u=[...(def.u||[])];let a=def.a||[0,0,0],h=def.h||0,up=0,last=null,P=null;const cuts=[],pd=[...(def.pd||[])];
  for(const tk of def.t.trim().split(/\s+/)){const k=tk[0],q=tk.slice(1);
    if(k==='f'){const[L,w]=q.split(':').map(Number),D=hd(h);b.push([a[0]+D[0]*L/2,a[2]+D[2]*L/2,w||W,L,a[1],H+up,h]);last={a:a.slice(),L,h,w:w||W,b:b.at(-1)};a=mad(a,D,L);up=0}
    else if(k==='u'){a[1]+=+q;up=+q}else if(k==='d')a[1]-=+q;else if(k==='g')a=mad(a,hd(h),+q);
    else if(k==='r'){const[L,y]=q.split(':').map(Number),D=hd(h);r.push([a[0]+D[0]*L/2,a[2]+D[2]*L/2,W,L,a[1],a[1]+y,h,H]);a=add(mad(a,D,L),[0,y,0])}
    else if(k==='c'){const[L,y]=q.split(':').map(Number),D=hd(h);u.push([a[0]+D[0]*L/2,a[2]+D[2]*L/2,W,L,a[1],y,h]);a=mad(a,D,L)}
    else if(k==='|'){const[v,t]=q.split(':').map(Number),c=camv(def.v[v]),s=dot(hd(h),c)>=0?1:-1;a=mad(a,c,s*t);cuts.push([v,b.length+r.length+u.length]);}
    else if(k==='x'){const sg=q[0]==='l'?1:-1,[s,f]=q.slice(2).split('#'),D=hd(last.h),S=mul(hs(last.h),sg),K=mad(last.a,D,+s),n=norm(sub(S,D));let e=mad(mad(K,n,-BR),n,-.25);if(f){const[v,t]=f.split(':').map(Number);e=mad(e,camv(def.v[v]),t);cuts.push([v,b.length+r.length+u.length])}
      b.push([e[0],e[2],1.5,.5,e[1]+.8,.8,Math.atan2(n[0],n[2])/DEG]);pd.push(b.length-1);{const st=+s,L=st+last.w/2,q=last.b;q[3]=L;q[0]=last.a[0]+D[0]*L/2;q[1]=last.a[2]+D[2]*L/2;a=mad(mad(last.a,D,st),S,last.w/2)}h=(h+sg*90+360)%360}
    else if(k==='p')P=[...mad(last.a,hd(last.h),last.L-1.25),last.h,+q]}
  return{...def,b,r,u,s0:def.s,s:def.o||[...hd(def.h||0).map(x=>x*.55),def.h||0],p:def.p||P,cuts,pd}}
function build(d0){const def=plan(d0),so=[...(def.b||[]).map(a=>box(...a)),...(def.r||[]).map(a=>ramp(...a)),...(def.u||[]).map(a=>wave(...a))],f=so.flatMap(facesOf);for(const[i,g,v]of def.gt||[])for(const q of f)if(q.so===i){q.gt=g;q.gi=v}
  for(const m of def.mv||[]){const p=so[m[0]];p.o=[p.x,p.z,p.yb,p.pts];p.mf=f.filter(q=>q.so===m[0]);for(const q of p.mf)q.o=[q.poly,q.e]}
  const pts=[];let lo=1e9;for(const p of so){lo=Math.min(lo,p.yb);for(const[u,y]of[p.pts[0],p.pts.at(-1)])for(const s of[-p.w/2,p.w/2])pts.push(p.at(u,s,y),p.at(u,s,p.yb))}
  for(const m of def.mv||[]){const p=so[m[0]];for(const[u,y]of[p.pts[0],p.pts.at(-1)])for(const s of[-p.w/2,p.w/2])pts.push(add(p.at(u,s,y),m[1]))}
  const[px,py,pz,pa,pn]=def.p,D=hd(pa),S=hs(pa),pp=RACK(pn).map(([r,c])=>[px+D[0]*r+S[0]*c,py,pz+D[2]*r+S[2]*c]);let ps=0;f.forEach(q=>{if(q.k==='t'&&Math.abs(dot(q.n,[px,py,pz])-q.d)<.05&&inF(q,[px,py,pz]))ps=q.so});pp.forEach(q=>pts.push(add(q,[0,1,0])));
  const mn=[0,1,2].map(i=>Math.min(...pts.map(p=>p[i]))),mx=[0,1,2].map(i=>Math.max(...pts.map(p=>p[i]))),mid=mul(add(mn,mx),.5);let rh=0;for(const p of pts)rh=Math.max(rh,Math.hypot(p[0]-mid[0],p[2]-mid[2]));
  const up=so.map((p,i)=>so.flatMap((q,j)=>{if(i===j||(def.pd||[]).includes(j)||Math.abs(q.yb-p.pts[0][1])>.03)return[];const x=q.x-p.x,z=q.z-p.z;return Math.abs(x*p.D[0]+z*p.D[2])<p.pts.at(-1)[0]+.1&&Math.abs(x*p.S[0]+z*p.S[2])<p.w/2+.1?[j]:[]}));
  return{...def,f0:f,up,tt:{},gone:new Set,ps0:ps,pp0:pp,mv:def.mv||((def.e||[]).some(e=>e.P)||def.mp||def.cl)&&[]||null,w:0,e:def.e||[],tol:clamp(rh*.0112,.05,.085),so,f,pp,ps,lo,pts,mid,rh,hy:(mx[1]-mn[1])/2}}
function run(lv,c,tm=9,b=newBall(lv)){for(let i=tm/DT|0;i--;){step(lv,b,c);if(b.m==='pins'||b.m==='dead')break}return b}

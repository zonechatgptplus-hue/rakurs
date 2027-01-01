// ───────── Кегли: твёрдые тела из пяти шаров и опорного кольца
const PSC=.8,PC=.483*PSC,PS=[[-.36,.105],[-.108,.199],[.117,.155],[.345,.080],[.642,.106]].map(a=>a.map(x=>x*PSC)),RING=[];for(let i=0;i<8;i++)RING.push([Math.cos(i/8*TAU)*.068,-PC,Math.sin(i/8*TAU)*.068]);
const IXZ=1/.057,IY=1/.0145,MB=4.3,PG=17;
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qnorm=q=>{const l=Math.hypot(...q);return q.map(x=>x/l)};
const qmat=q=>{const[x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]};
const mv3=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const mtv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const qrot=(q,w,dt)=>{const d=qmul([w[0],w[1],w[2],0],q);return qnorm(q.map((x,i)=>x+d[i]*dt*.5))};
// кегли стоят лицом туда, откуда игрок смотрит в конце дорожки
let YAW=0;const yawq=a=>{const t=(a-90)*DEG/2;return[0,Math.sin(t),0,Math.cos(t)]};
const pinsFor=pp=>pp.map(q=>({x:add(q,[0,PC,0]),q:yawq(YAW),v:[0,0,0],w:[0,0,0],m:qmat(yawq(YAW)),on:false,up:true}));
const invI=(b,v)=>{const l=mtv(b.m,v);return mv3(b.m,[l[0]*IXZ,l[1]*IY,l[2]*IXZ])};
const velAt=(b,r)=>add(b.v,cross(b.w,r));
// удар по телу в точке r вдоль n с трением
function hitBody(b,r,n,pen,e,mu,dt){const v=velAt(b,r),vn=dot(v,n),k=1+dot(n,cross(invI(b,cross(r,n)),r));let j=(-(vn+(vn<-1.2?e*vn:0))+Math.max(0,pen-.004)*.18/dt)/k;if(j<=0)return 0;
  b.v=mad(b.v,n,j);b.w=add(b.w,invI(b,cross(r,mul(n,j))));const v2=velAt(b,r),t=sub(v2,mul(n,dot(v2,n))),tl=len(t);if(tl>1e-4){const d=mul(t,-1/tl),kt=1+dot(d,cross(invI(b,cross(r,d)),r)),jt=Math.min(mu*j,tl/kt);b.v=mad(b.v,d,jt);b.w=add(b.w,invI(b,cross(r,mul(d,jt))))}return j}
// S:{p,off,pins,ball:{x,v}}  Один подшаг; ev(сила, вид)
function pinStep(S,dt,ev){const{f,pins,ball:B}=S,top=f.d;
  for(const b of pins){if(!b.on)continue;b.v[1]-=PG*dt;b.sp=PS.map(([y,r])=>[mv3(b.m,[0,y,0]),r])}
  const on=x=>inF(f,[x[0],top,x[2]],.02);
  // шар
  if(S.rol&&!on(B.x))S.rol=false;if(!S.rol){B.v[1]-=20*dt;if(B.x[1]<top+BR&&B.x[1]>top&&on(B.x)){B.x[1]=top+BR;B.v[1]=0;S.rol=true}}
  for(const b of pins){const D=sub(B.x,b.x);if(dot(D,D)>1.6)continue;if(!b.sp)b.sp=PS.map(([y,r])=>[mv3(b.m,[0,y,0]),r]);
    let bi=null,bd=0;for(const[r,R]of b.sp){const d=sub(add(b.x,r),B.x),l=len(d),pe=BR+R-l;if(pe>bd){bd=pe;bi=[d,l,r,R]}}if(!bi)continue;b.on=true;const n=mul(bi[0],1/bi[1]),r=mad(bi[2],n,-bi[3]);
    const vr=sub(velAt(b,r),B.v),vn=dot(vr,n),k=1+1/MB+dot(n,cross(invI(b,cross(r,n)),r));const j=(-(vn+(vn<-1?.55*vn:0))+Math.max(0,bd-.005)*.12/dt)/k;if(j>0){b.v=mad(b.v,n,j);b.w=add(b.w,invI(b,cross(r,mul(n,j))));const dv=mul(n,-j/MB);if(S.rol)dv[1]=0;B.v=add(B.v,dv);if(j>.35)ev&&ev(j,'ball')}}
  // кегля о кеглю
  for(let i=0;i<pins.length;i++)for(let k=i+1;k<pins.length;k++){const a=pins[i],b=pins[k];if(!a.on&&!b.on)continue;const D=sub(b.x,a.x);if(dot(D,D)>1.7)continue;for(const q of[a,b])if(!q.sp)q.sp=PS.map(([y,r])=>[mv3(q.m,[0,y,0]),r]);
    let bi=null,bd=0;for(const[ra,Ra]of a.sp)for(const[rb,Rb]of b.sp){const d=[D[0]+rb[0]-ra[0],D[1]+rb[1]-ra[1],D[2]+rb[2]-ra[2]],l=Math.hypot(d[0],d[1],d[2]),pe=Ra+Rb-l;if(pe>bd){bd=pe;bi=[d,l,ra,Ra,rb,Rb]}}if(!bi)continue;
    const n=mul(bi[0],1/(bi[1]||1)),ra=mad(bi[2],n,bi[3]),rb=mad(bi[4],n,-bi[5]),vn=dot(sub(velAt(b,rb),velAt(a,ra)),n);const kk=2+dot(n,cross(invI(a,cross(ra,n)),ra))+dot(n,cross(invI(b,cross(rb,n)),rb));
    const j=(-(vn+(vn<-1?.5*vn:0))+Math.max(0,bd-.006)*.12/dt)/kk;if(j>0){for(const[q,r,s]of[[a,ra,-1],[b,rb,1]]){q.on=true;q.v=mad(q.v,n,j*s);q.w=add(q.w,invI(q,cross(r,mul(n,j*s))))}if(j>.25)ev&&ev(j,'pin')}}
  for(const b of pins){if(!b.on)continue;for(let it=0;it<2;it++){for(const r0 of RING){const r=mv3(b.m,r0),y=b.x[1]+r[1]-top;if(y<0&&y>-.3&&on(add(b.x,r)))hitBody(b,r,UP,-y,.1,.35,dt)}
      for(const[r,R]of(b.sp||[])){const y=b.x[1]+r[1]-R-top;if(y<0&&y>-.3&&on(add(b.x,r))){const j=hitBody(b,add(r,[0,-R,0]),UP,-y,.28,.3,dt);if(j>.5&&!it)ev&&ev(j*.6,'floor')}}}
    b.x=mad(b.x,b.v,dt);b.q=qrot(b.q,b.w,dt);b.w=mul(b.w,1-.25*dt);b.m=qmat(b.q);b.sp=null;b.up=b.m[4]>.8&&b.x[1]>top}
  B.x=mad(B.x,B.v,dt)}
// чуть в сторону от центра, как бьют в настоящем боулинге
const AIM=.5;
function strikeOf(lv,b){const f=lv.f.find(q=>q.k==='t'&&q.so===lv.ps),v=Math.max(len(b.V),5.2),h=norm([b.V[0],0,b.V[2]]),air=b.m0==='a';return{f,rol:!air,pins:pinsFor(lv.pp),ball:{x:[b.K[0],air?b.K[1]+BR:f.d+BR,b.K[2]],v:add(add(mul(h,v),mul(cross(UP,h),AIM)),[0,air?b.V[1]*.5:0,0])}}}

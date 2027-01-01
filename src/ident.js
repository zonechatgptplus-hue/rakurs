// ───────── Заставка PVRVDISE. Плиты висят на разной глубине, мир доворачивается, и под одним углом они складываются в имя.
// Потом шар запрыгивает в букву V и открывает игру. Рисуется на обычном холсте, от движка игры не зависит
const IDENT=(()=>{
  const FIELD='#ff4a1c',INK='#170a07',SIDE=['#c4310d','#8d2008','#a82809'],BALL='#fff1e0',T=.25,H=.22;
  const TA=1.42,LOCK=.10,HOP=.34,FALL=.42,HOLD=.80,OPEN=.62,TB=TA+LOCK+.16,TL=TB+HOP+FALL,TO=TL+HOLD,END=TO+OPEN;
  const q=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  // буквы из отдельных плит: ширина и выпуклые куски
  const bowl=(w,y,c)=>[q(0,0,T,1),q(T,1-H,w-T,1),q(T,y,w-T,y+H),[[w-T,y],[w-c,y],[w,y+c],[w,1-c],[w-c,1],[w-T,1]]];
  const L={P:w=>bowl(w,.34,.13),R:w=>[...bowl(w,.38,.13),[[w-.60,.38],[w-.32,.38],[w,0],[w-.31,0]]],
    V:w=>{const m=w/2;return[[[0,1],[.27,1],[m,.34],[m,0],[m-.15,0]],[[w,1],[w-.27,1],[m,.34],[m,0],[m+.15,0]]]},
    D:w=>{const c=.36,m=w-c,i=w-T;return[q(0,0,T,1),q(T,1-H,m,1),q(T,0,m,H),[[m,1-H],[i,1-c],[w,1-c],[m,1]],[[m,0],[w,c],[i,c],[m,H]],q(i,c,w,1-c)]},I:w=>[q(0,0,w,1)],
    S:w=>{const c=.11;return[[[0,.78],[w,.78],[w,1],[c,1],[0,1-c]],q(0,.61,T,.78),[[0,.61],[0,.39+c],[c,.39],[w,.39],[w,.61-c],[w-c,.61]],q(w-T,H,w,.39),[[0,0],[w-c,0],[w,c],[w,H],[0,H]]]},
    E:w=>[q(0,0,T,1),q(T,1-H,w,1),q(T,.39,w-.12,.61),q(T,0,w,H)]};
  const ROWS=[[['P',.84],['V',.96],['R',.88],['V',.96]],[['D',1.16],['I',.28],['S',1.12],['E',1.08]]],GAP=.13;
  let cx,cw,ch,W=0,Hh=0,k=1,ps=[],V=null,R=.2,bw=1,bh=1,t0=0,run=false,opened=false,fired=0,cb={},pop=0;
  function layout(){W=cw.clientWidth;Hh=cw.clientHeight;const d=Math.min(2.5,window.devicePixelRatio||1);cw.width=W*d;cw.height=Hh*d;cx.setTransform(d,0,0,d,0,0);
    const tall=W<Hh*1.15,rows=tall?ROWS:[[...ROWS[0],...ROWS[1]]];ps=[];let n=0;rows.forEach((r,j)=>{let x=0;const y=(rows.length-1-j)*(1+GAP);r.forEach(([c,w],i)=>{for(const p of L[c](w))ps.push({p:p.map(([a,b])=>[a+x,b+y]),i:n++});if(!j&&i===1)V=[x+w/2,y+.34+R/Math.sin(Math.atan((w/2-.27)/.66))];if(!j&&!i)V0=[x+w*.52,y+1+R];x+=w+GAP});bw=x-GAP});bh=rows.length+(rows.length-1)*GAP;
    // глубины перемешаны, но у каждой плиты своя, поэтому рисуем просто от дальней к ближней
    ps.forEach(o=>o.z=((o.i*11+4)%n-(n-1)/2)*.155);ps.sort((a,b)=>a.z-b.z);k=Math.min(W*(tall?.76:.78)/bw,Hh*.34/ (bh/2+.5),tall?150:170)}
  // плиты проступают из цвета фона
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),F0=rgb(FIELD),mix=(c,k)=>{if(k>=1)return c;const a=rgb(c);return`rgb(${a.map((v,i)=>Math.round(F0[i]+(v-F0[i])*k)).join()})`};
  let V0=[0,0];const S=x=>{x=x<0?0:x>1?1:x;return x*x*x*(x*(x*6-15)+10)};
  function draw(t){const u=t<TA?1-S(t/TA)*.935:t<TA+LOCK?.065*(1-Math.pow((t-TA)/LOCK,2)):0,a=-1.22*u,e=.50*u,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
    const lk=t-TA-LOCK,ld=t-TL,s=k*(1+(lk>0?.03*Math.exp(-11*lk):0)),dip=ld>0?.075*Math.exp(-8*ld)*Math.cos(24*ld)*Math.min(1,ld*30):0,ox=W/2,oy=Hh*.485+dip*k;
    const P=(x,y,z)=>{x-=bw/2;y-=bh/2;const X=x*ca+z*sa,Z=-x*sa+z*ca;return[ox+X*s,oy-(y*ce-Z*se)*s]};
    cx.globalCompositeOperation='source-over';cx.fillStyle=FIELD;cx.fillRect(0,0,W,Hh);cx.lineJoin='round';
    const poly=(v,c,l)=>{cx.beginPath();v.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fillStyle=c;cx.fill();if(l){cx.strokeStyle=c;cx.lineWidth=l;cx.stroke()}};
    const fa=Math.min(1,t/.22),cI=mix(INK,fa),cS=SIDE.map(c=>mix(c,fa));for(const o of ps){const p=o.p,h=.075,n=p.length;if(u>0){let ar=0;for(let i=0;i<n;i++){const A=p[i],B=p[(i+1)%n];ar+=A[0]*B[1]-A[1]*B[0]}const sg=ar>0?1:-1;
        for(let i=0;i<n;i++){const A=p[i],B=p[(i+1)%n],nx=(B[1]-A[1])*sg,ny=-(B[0]-A[0])*sg,l=Math.hypot(nx,ny);if((-nx*sa*ce+ny*se)/l<=1e-3)continue;poly([P(A[0],A[1],o.z-h),P(B[0],B[1],o.z-h),P(B[0],B[1],o.z+h),P(A[0],A[1],o.z+h)],Math.abs(ny)/l>.8?cS[0]:Math.abs(nx)/l>.8?cS[1]:cS[2],.6)}}
      poly(p.map(v=>P(v[0],v[1],o.z+h)),cI,.7)}
    // шар: с неба на букву P, отскок, в букву V
    if(t>TB){const x=t-TB;let bx,by,an;if(x<HOP){const f=x/HOP,top=(Hh*.5/k)+bh/2+1;bx=V0[0]-(1-f)*.9;by=V0[1]+(top-V0[1])*(1-f*f);an=-f*2}
      else if(x<HOP+FALL){const f=(x-HOP)/FALL;bx=V0[0]+(V[0]-V0[0])*f;by=V0[1]+(V[1]-V0[1])*f+4*.62*f*(1-f);an=-2-f*4.6}
      else{const b=x-HOP-FALL,m=b<.16?4*.10*(b/.16)*(1-b/.16):0;bx=V[0];by=V[1]+m;an=-6.6-Math.min(1,b/.16)*.25}
      const[X,Y]=P(bx,by,0),o=(t-TO)/OPEN,far=Math.hypot(Math.max(X,W-X),Math.max(Y,Hh-Y))+4,ez=v=>v<=0?0:v>=1?1:v*v*(3-2*v)*v,r=R*s,R1=o>0?r+far*1.12*ez(o*1.18):r;
      cx.beginPath();cx.arc(X,Y,R1,0,7);cx.fillStyle=BALL;cx.fill();
      if(o<.22){cx.fillStyle=INK;const g=o>0?1-o/.22:1;for(const[d,w]of[[.42,0],[.42,.95],[.52,-.55]]){cx.beginPath();cx.arc(X+Math.cos(an+w)*r*d,Y-Math.sin(an+w)*r*d,r*.115*g,0,7);cx.fill()}}
      if(o>.16){cx.globalCompositeOperation='destination-out';cx.beginPath();cx.arc(X,Y,far*1.05*ez((o-.16)/.84),0,7);cx.fill()}}}
  const EV=[[.05,()=>cb.snd&&cb.snd('idSlide')],[TA+LOCK*.6,()=>{cb.snd&&cb.snd('idLock');cb.buzz&&cb.buzz(12)}],[TB+HOP,()=>cb.snd&&cb.snd('idHop')],[TL,()=>{cb.snd&&cb.snd('idLand');cb.buzz&&cb.buzz(28)}],[TO,()=>{cb.snd&&cb.snd('idOpen');opened=true;cb.open&&cb.open()}]];
  function finish(){if(!run)return;run=false;removeEventListener('resize',layout);cw.remove();if(!opened){opened=true;cb.open&&cb.open()}cb.done&&cb.done()}
  function mount(){cw=document.createElement('canvas');cw.id='ident';cw.setAttribute('role','img');cw.setAttribute('aria-label','PVRVDISE');cw.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:50;touch-action:none';document.body.appendChild(cw);cx=cw.getContext('2d');layout()}
  // calm: без движения, просто имя на секунду с небольшим
  function start(o){cb=o;mount();run=true;fired=0;opened=false;cw.addEventListener('pointerdown',()=>cb.tap&&cb.tap());addEventListener('resize',layout);
    if(o.calm){draw(TO-.01);setTimeout(()=>{opened=true;cb.open&&cb.open();cw.style.transition='opacity .3s';cw.style.opacity=0;setTimeout(finish,320)},1300);return}
    let last=0,t=0;const step=n=>{if(!run)return;const d=last?Math.min(.05,(n-last)/1000):0;last=n;if(!document.hidden)t+=d;while(fired<EV.length&&t>=EV[fired][0])EV[fired++][1]();if(t>=END)return finish();draw(t);requestAnimationFrame(step)};draw(0);requestAnimationFrame(step)}
  return{start,draw,mount,layout,times:{TA,TB,TL,TO,END},get on(){return run&&!opened}}})();

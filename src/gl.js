// ───────── Картинка. WebGL2 без библиотек: всё дерево, лак, шар и кегли считаются в шейдерах
const cv=document.getElementById('cv'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){const p=document.getElementById('pre');if(p)p.textContent='Игре нужна 3D-графика. Открой её в свежем Chrome или обнови браузер.';throw Error('WebGL2 недоступен')}
const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(x=>Math.pow(x,2.2))};
// Десять стилей. k: материал дорожки, bk: узор шара, pk: раскраска кеглей, pm: форма кегли, bg2: рисунок фона,
// kl: цвет света, ed: свечение кромок, gl2: глянец, du: пыль [цвет, прозрачность, скорость вверх, размер], sn: звук кеглей [высота, звон]
const LOOK=[
 {bg:['#dcebdc','#86b3a4'],disc:'#f2f5e2',env:['#4d6b60','#eef6ea'],wood:['#e9bd80','#c98a4b','#8a5a2e'],ink:'#5a3218',glow:'#ff5a2b',ply:['#edcb97','#a86f3c'],ball:['#0c2b45','#2f7f93','#e7f3ea'],pin:'#fbf8ee',stripe:'#d9452b',pad:['#e2502c','#f0e6cf'],lane:'#d9a467',night:0,light:[.42,.80,.36],k:0,bk:0,pk:0,pm:0,bg2:0,kl:[1.02,.98,.90],ed:0,gl2:1,du:['#f2f5e2',.42,0,1],sn:[1,0]},
 {bg:['#f6c39a','#b8543c'],disc:'#ffdcae',env:['#5a2418','#ffe6c8'],wood:['#8a5333','#54301d','#27130b'],ink:'#8f6836',glow:'#ffd050',ply:['#a9713f','#4a2917'],ball:['#efe3cc','#c9a98a','#7d1f2a'],pin:'#d99a5b',stripe:'#7d1f2a',pad:['#1f5d57','#ecd2a0'],lane:'#6d4028',night:0,light:[-.40,.78,.46],k:0,bk:1,pk:1,pm:1,bg2:0,kl:[1.04,.97,.88],ed:0,gl2:1,du:['#ffdcae',.42,0,1],sn:[.82,0]},
 {bg:['#3b1546','#12061c'],disc:'#5a1f5e',env:['#0c0414','#5b2f73'],wood:['#2c1838','#1d0f28','#08030d'],ink:'#7a3d6d',glow:'#c8ff3e',ply:['#3a2046','#170a20'],ball:['#b6f22c','#4fbf2a','#fbffd8'],pin:'#cfd6ff',stripe:'#ff4f7b',pad:['#ff4f7b','#ffd3df'],lane:'#24132f',night:1,light:[.30,.84,.42],k:0,bk:2,pk:2,pm:0,bg2:0,kl:[.55,.5,.75],ed:1,gl2:1,du:['#5a1f5e',.42,0,1],sn:[1.1,.03]},
 {bg:['#dff1fa','#5fa6cd'],disc:'#ffffff',env:['#3d6c8c','#f4fbff'],wood:['#c4e6f4','#79bddd','#ffffff'],ink:'#2f7fa8',glow:'#ff6a2b',ply:['#dcf2fb','#4796c0'],ball:['#0a3560','#2f93c9','#ffffff'],pin:'#2f8fc6',stripe:'#0d3f73',pad:['#f26a2e','#fff1e3'],lane:'#a9d6ea',night:0,light:[-.36,.80,.48],k:1,bk:3,pk:3,pm:4,bg2:1,kl:[.98,1.0,1.03],ed:0,gl2:1.7,du:['#ffffff',.9,-1.1,1.1],sn:[1.75,.10]},
 {bg:['#74cbc4','#f2c57c'],disc:'#fff3c9',env:['#7a4a26','#fff0cf'],wood:['#f6ddb0','#e6bf86','#b98a55'],ink:'#8a4a22',glow:'#0f9d97',ply:['#f0cf9a','#c07a45'],ball:['#0c6f78','#f0c27a','#073b47'],pin:'#4a1d12',stripe:'#f0a868',pad:['#148f8a','#f6e3b8'],lane:'#d9a566',night:0,light:[.50,.76,.40],k:2,bk:4,pk:4,pm:2,bg2:2,kl:[1.08,.99,.84],ed:0,gl2:.22,du:['#fff0cf',.5,.12,.8],sn:[.92,.04]},
 {bg:['#2f66c9','#11306f'],disc:'#6b9bea',env:['#2a427c','#ffffff'],wood:['#f7f9fd','#2f62c6','#123a86'],ink:'#1d4aa8',glow:'#ffa31a',ply:['#ffffff','#2a5cc0'],ball:['#163f9e','#ffffff','#dfe9ff'],pin:'#1b4bb0',stripe:'#ffffff',pad:['#efad2c','#fff4d6'],lane:'#e6ecf8',night:0,light:[-.44,.80,.40],k:3,bk:5,pk:5,pm:0,bg2:3,kl:[1.0,.98,.95],ed:0,gl2:1.5,du:['#cfe0ff',.4,0,1],sn:[1.55,.14]},
 {bg:['#f4c838','#c98a12'],disc:'#ffe48a',env:['#33373c','#f6f8fa'],wood:['#6d757d','#474e56','#aab2ba'],ink:'#f2c230',glow:'#ff3b1f',ply:['#868e96','#353b42'],ball:['#c7ced6','#8a929b','#3a4047'],pin:'#ffc21f',stripe:'#16181b',pad:['#23272c','#f2c230'],lane:'#596169',night:0,light:[.46,.78,.42],k:4,bk:6,pk:6,pm:3,bg2:4,kl:[1.0,.99,.96],ed:0,gl2:1.6,du:['#fff2b8',.35,0,.8],sn:[.78,.34]},
 {bg:['#ff86b4','#6d1b95'],disc:'#ffd6e6',env:['#3a0d4f','#ffe6f3'],wood:['#ff2f74','#ffb92e','#1fcabc'],ink:'#ffffff',glow:'#fff27a',ply:['#efe6fa','#57208a'],ball:['#f4f6ff','#c6cde0','#7d84a0'],pin:'#f0b63a',stripe:'#5b2a00',pad:['#16bdb6','#ffffff'],lane:'#c04a9a',night:.4,light:[-.30,.84,.44],k:5,bk:7,pk:7,pm:0,bg2:5,kl:[.95,.88,.98],ed:.6,gl2:1.3,du:['#ffffff',.7,.35,.8],sn:[1.25,.26]},
 {bg:['#571610','#120506'],disc:'#a5341a',env:['#150708','#8a4326'],wood:['#3a3336','#201b1d','#ff5410'],ink:'#ff7a2e',glow:'#ffb02e',ply:['#453b3f','#191416'],ball:['#5a1a08','#ff6a10','#ffe07a'],pin:'#e9d8b8',stripe:'#ff5410',pad:['#d3bb95','#3a2018'],lane:'#4a2c26',night:.8,light:[.34,.84,.40],k:6,bk:8,pk:8,pm:5,bg2:6,kl:[1.0,.70,.52],ed:0,gl2:.7,du:['#ff8a3a',.9,1.3,.75],sn:[.7,.05]},
 {bg:['#1b2350','#05060f'],disc:'#33438c',env:['#0b0f26','#cfdbff'],wood:['#7f8bb0','#646f95','#39436a'],ink:'#c9d6ff',glow:'#35d6ff',ply:['#aab4d2','#4a5478'],ball:['#1a0f5c','#a05bff','#ffb3ee'],pin:'#f4f7fc',stripe:'#ff4a3d',pad:['#ff8a2a','#ffffff'],lane:'#6a76a0',night:.5,light:[.38,.80,.46],k:7,bk:9,pk:9,pm:6,bg2:7,kl:[.82,.88,1.08],ed:.5,gl2:1.2,du:['#ffffff',.0,0,1],sn:[1.05,.2]}];
const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform vec3 uR,uU,uC,uL,uE0,uE1;uniform float uNight,uT;uniform vec3 uKl;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// шум и трещины, которые бесшовно повторяются через per клеток
float pn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(mod(i,per)),hh(mod(i+vec2(1,0),per)),f.x),mix(hh(mod(i+vec2(0,1),per)),hh(mod(i+vec2(1,1),per)),f.x),f.y);}
float pf(vec2 p,vec2 per){return pn(p,per)*.5+pn(p*2.,per*2.)*.27+pn(p*4.,per*4.)*.15+pn(p*8.,per*8.)*.08;}
vec3 vor(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per);float d=length(g+.5+.8*(vec2(hh(c),hh(c+7.7))-.5)-f);if(d<a){b=a;a=d;id=hh(c+3.3);}else b=min(b,d);}return vec3(b-a,id,a);}
float fbm(vec3 p){return ns(p)*.5+ns(p*2.03+3.1)*.27+ns(p*4.1+7.7)*.15+ns(p*8.3)*.08;}
// студийный свет: небо, большой софтбокс и узкая лампа с другой стороны
vec3 env(vec3 d){vec3 c=mix(uE0,uE1,smoothstep(-.35,.95,d.y));vec3 X=normalize(cross(vec3(0,1,0),uL)),Y=cross(uL,X);
 float a=dot(d,uL);vec2 q=vec2(dot(d,X),dot(d,Y))/max(a,.02);vec2 b=smoothstep(vec2(.50,.34),vec2(.40,.25),abs(q));
 c+=a>0.?b.x*b.y*mix(3.4,1.6,uNight):0.;
 vec3 l2=normalize(vec3(-uL.x,uL.y*.55,-uL.z));float a2=dot(d,l2);vec2 q2=vec2(dot(d,normalize(cross(vec3(0,1,0),l2))),d.y-l2.y);
 c+=a2>0.?smoothstep(.75,.6,abs(q2.x))*smoothstep(.10,.05,abs(q2.y))*mix(vec3(1.1),vec3(1.5,.35,.8),uNight):vec3(0);return c;}
vec4 fin(vec3 c,float b){return vec4(sqrt(clamp(c/(1.+max(0.,max(c.r,max(c.g,c.b))-.8)*.55),0.,1.)),b);}
`;
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aU;
uniform vec3 uR,uU,uC,uO;uniform vec2 uCn,uSc;uniform mat3 uM;uniform float uZ;
out vec3 vP,vN,vL;out vec4 vU;
void main(){vL=aP;vec3 p=uM*aP+uO;vP=p;vN=uM*aN;vU=aU;gl_Position=vec4((dot(p,uR)-uCn.x)*uSc.x,(dot(p,uU)-uCn.y)*uSc.y,-dot(p,uC)*uZ,1.);}`;
const FULL=`#version 300 es
precision highp float;out vec2 vQ;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vQ=p*.5+.5;gl_Position=vec4(p,.9999,1.);}`;
// дерево запекается в текстуру: 8 единиц вдоль, 2 поперёк, 10 досок
const F_WOOD=COMMON+`in vec2 vQ;out vec4 o;uniform vec3 uW0,uW1,uW2;uniform int uKd;
vec4 mat(vec2 p){float n=pf(p*2.,vec2(16,4));vec3 c;float a=.5;
 if(uKd==1){vec3 v=vor(p*1.,vec2(8,2)),w=vor(p*2.5+n*.0,vec2(20,5));float q=pf(p*1.,vec2(8,2));c=mix(uW0,uW1,smoothstep(.25,.8,q*.7+v.y*.35));float k=smoothstep(.045,.0,v.x)*(.5+.5*n)+smoothstep(.022,.0,w.x)*.30*step(.45,w.y);c=mix(c,uW2,clamp(k,0.,1.));c=mix(c,uW2,smoothstep(.62,.9,pf(p*4.+3.,vec2(32,8)))*.45);a=q;}
 else if(uKd==2){float r=floor(p.y/.5);vec2 q=vec2(p.x+mod(r,2.)*.5,p.y);vec2 id=vec2(mod(floor(q.x),8.),r),f=vec2(fract(q.x),fract(q.y/.5)*.5);float e=min(min(f.x,1.-f.x),min(f.y,.5-f.y)),h=hh(id+1.7);float gr=pf(p*8.,vec2(64,16));e+=(gr-.5)*.03;c=mix(uW0,uW1,h*.55+gr*.5-.05);c*=.92+.16*pn(p*40.,vec2(320,80));c=mix(uW2,c,smoothstep(.012,.035,e));a=h;}
 else if(uKd==3){vec2 q=fract(p)-.5;float t=atan(q.y,q.x),l=length(q);c=uW0;float pt=.33*(.42+.58*pow(abs(cos(t*4.)),.7));vec3 bl=mix(uW2,uW1,smoothstep(.0,.30,l));c=mix(c,mix(bl,uW0,.35*smoothstep(.12,.32,l)),smoothstep(.012,-.012,l-pt));c=mix(c,uW0,smoothstep(.055,.04,l));c=mix(c,uW2,smoothstep(.028,.016,l));
  c=mix(c,uW1,smoothstep(.012,.004,abs(l-.395)));float d8=length(q-.445*vec2(cos((floor(t/.3927)+.5)*.3927),sin((floor(t/.3927)+.5)*.3927)));c=mix(c,uW1,smoothstep(.026,.016,d8));vec2 k=abs(q)-.5;float m=length(k);c=mix(c,uW1,smoothstep(.012,.0,abs(m-.13))+smoothstep(.075,.06,m));c=mix(c,uW1*.6+uW0*.4,smoothstep(.012,.004,min(.5-abs(q.x),.5-abs(q.y)))*.8);a=hh(floor(p));float kp=step(.62,hh(mod(floor(p),vec2(8,2))+4.1));c=mix(mix(uW0,c,.0),c,kp);c=mix(c,uW1*.35+uW0*.65,smoothstep(.012,.004,min(.5-abs(q.x),.5-abs(q.y))));c=mix(uW0,c,.62);}
 else if(uKd==4){vec2 q=p*5.,i=floor(q),f=fract(q)-.5;float o=mod(i.x+i.y,2.)<.5?1.:-1.;vec2 k=vec2(f.x+o*f.y,f.y-o*f.x)*.7071;float d=max(abs(k.x)*.34+abs(k.y),0.);float z=smoothstep(.125,.095,d);float br=pn(vec2(p.x*3.,p.y*60.),vec2(24,120));c=mix(uW0,uW1,.35+.5*br);c=mix(c,uW2,z*(.55+.45*smoothstep(-.05,.05,k.y)));c*=1.-.35*smoothstep(.165,.125,d)*(1.-z);
  vec2 e=vec2(mod(p.x,2.),mod(p.y,1.));e=min(e,vec2(2,1)-e);c=mix(c,uW1*.25,smoothstep(.016,.006,min(e.x,e.y)));float rv=length(e-.09);c=mix(c,uW2,smoothstep(.040,.030,rv));c*=1.-.5*smoothstep(.055,.04,rv)*smoothstep(.030,.04,rv);a=.5+z*.3;}
 else if(uKd==5){vec2 q=p*1.,f=abs(fract(q)-.5);c=mix(uW0,uW1,.5);float e=.5-max(f.x,f.y);a=hh(floor(q)+2.3);c=vec3(smoothstep(.012,.03,e))*(.70+.30*smoothstep(.6,.0,length(f)));}
 else if(uKd==6){vec3 v=vor(p*1.5+0.,vec2(12,3));float gr=pf(p*6.,vec2(48,12));c=mix(uW0,uW1,v.y*.7+gr*.4-.05)*(.75+.5*gr);float k=smoothstep(.085,.01,v.x+(gr-.5)*.06)*step(.30,hh(vec2(floor(v.y*97.),3.)));c*=.6+.4*smoothstep(.0,.16,v.x);a=k;}
 else{vec2 q=vec2(p.x+mod(floor(p.y),2.)*.5,p.y),i=vec2(mod(floor(q.x),8.),floor(q.y)),f=fract(q);float h=hh(i+5.1);vec2 e=min(f,1.-f);c=mix(uW0,uW1,h*.32+.08*n);c=mix(c,uW2,smoothstep(.018,.007,min(e.x,e.y)));a=0.;
  if(h>.72){vec2 k=abs(f-.5);float w=step(k.x,.32)*step(k.y,.20);c=mix(c,uW1,w);c=mix(c,uW2,w*smoothstep(.35,.45,abs(fract(f.x*11.)-.5)));}else if(h<.26){float w=smoothstep(.030,.020,abs(f.y-.5))*step(abs(f.x-.5),.34);c=mix(c,uW0,w);a=w;}else if(h<.45){c=mix(c,uW2,smoothstep(.012,.005,abs(f.x-.62))*.7);float d=length(f-vec2(.8,.5));c=mix(c,uW2,smoothstep(.05,.04,d)*.8);c=mix(c,uW1,smoothstep(.034,.026,d));}}
 return vec4(sqrt(max(c,0.)),a);}
void main(){if(uKd>0){o=mat(vQ*vec2(8.,2.));return;}float s=vQ.x*8.,x=vQ.y*2.,b=floor(x/.2),fx=fract(x/.2),sh=h1(b+3.)*4.;float sg=floor(mod(s+sh,8.)/4.),fs=fract((s+sh)/4.)*4.;float t=h1(b*7.+sg*31.+1.);
 vec3 p=vec3(s*.55+t*40.,x*9.+t*20.,t*9.);float g=fbm(p),r=.5+.5*sin((x*26.+g*7.+t*20.)*1.5);float fine=ns(vec3(s*5.+t*9.,x*120.,t*5.));
 float m=clamp(t*.55+g*.38+r*.16-.12,0.,1.);vec3 c=mix(uW0,uW1,m);c*=.90+.2*fine*mix(1.,.7,t);c=mix(c,uW2,smoothstep(.62,.95,r*g*1.7)*.35);
 float ln=max(smoothstep(.465,.5,abs(fx-.5)),smoothstep(.022,.0,min(fs,4.-fs)));c=mix(c,uW2,ln*.75);o=vec4(sqrt(c),t);}`;
const F_LANE=COMMON+`in vec3 vP,vN,vL;in vec4 vU;out vec4 o;uniform sampler2D uTx;uniform vec3 uInk,uGl,uP0,uP1,uBall,uBc,uW2;uniform float uBr,uLit,uSeed,uSt,uPad;uniform vec2 uDim;uniform vec3 uPc,uPt,uMk,uW0,uW1;uniform int uKd;uniform float uEd,uGls;uniform vec3 uGc;uniform int uK;uniform vec3 uA[10],uB[10];
float tri(vec2 p,float l,float w){float e=fwidth(p.x)*.8+.002;float k=w*(1.-clamp(p.x/l,0.,1.));return smoothstep(e,-e,abs(p.y)-k*.5)*smoothstep(-e,e,p.x)*smoothstep(e,-e,p.x-l);}
float capd(vec3 x,vec3 d,vec3 a,vec3 b,out float tt){vec3 u=b-a,w=x-a;float A=dot(u,u),B=dot(u,d),D=dot(u,w),E=dot(d,w),q=A-B*B;float s=clamp((D-B*E)/max(q,1e-4),0.,1.);tt=max(dot(a+u*s-x,d),0.);return length(x+d*tt-a-u*s);}
void main(){vec3 N=normalize(vN);float top=step(vU.z,.5);float s=vU.x,x=vU.y;vec3 c;float bl=0.;
 vec3 amb=mix(uE0,uE1,.5+.5*N.y);float nl=max(dot(N,uL),0.);
 if(vU.z<.5){vec4 w=texture(uTx,vec2((s+uSeed*2.7)/8.,(x+uDim.y)/2.));vec3 alb=w.rgb*w.rgb;float ta=uKd==0||uKd==2||uKd==3?w.a:.5;vec3 em=vec3(0);float eb=0.;
  if(uPad>1.5){alb=uGc;ta=.5;em=uGc*.25;eb=.15;}else if(uPad>.5){alb=uPc*(uKd==0?.7+.4*w.g:.92);ta=.5;}else if(uKd==5){float b=floor(uT*1.1+w.a*6.),k=fract(w.a*7.31+b*.37)*4.,pu=.55+.45*sin(uT*2.6+w.a*20.);vec3 tc=k<1.?uW0:k<2.?uW1:k<3.?uW2:uP1*2.2;float g=alb.g;tc=mix(vec3(dot(tc,vec3(.33))),tc,1.25);tc=max(tc,0.);tc=mix(tc,vec3(.20,.05,.28),.24);alb=tc*g*.55+vec3(.02);em=tc*g*(.05+.20*pu);eb=.10*pu*g;}else if(uKd==6){em=mix(uW2,uGl,.15)*w.a*(.42+.16*sin(uT*1.3+s*1.7+x*2.));eb=w.a*.25;}else if(uKd==7){em=uGl*w.a*1.1;eb=w.a*.8;}
  float bx=uDim.y-abs(x),by=min(s,uDim.x-s),bd=min(bx,by);float e=fwidth(bd)*.8+.001;float ln=smoothstep(.020+e,.020-e,abs(bd-.13));alb=mix(alb,uPad>.5?uPt:uInk,ln*.85);
  float ar=0.;if(uSt>.5){vec2 mk=vec2(s-uMk.x,x-uMk.y)*uMk.z;for(int i=-1;i<=1;i++){float f=float(i);ar=max(ar,tri(vec2(mk.x-.9+abs(f)*.26,mk.y-f*.34),.5,.17));}for(int i=-2;i<=2;i++){float d=length(vec2(mk.x,mk.y-float(i)*.3))-.05;if(i!=0)ar=max(ar,smoothstep(e,-e,d));}float d=abs(length(mk)-.40)-.02;ar=max(ar,smoothstep(e,-e,d));}
  float wq=fract(s*.16-uT*.75)-.5;float wv=exp(-42.*wq*wq);vec3 gc=uGl*(1.05+.9*wv);
  alb=mix(alb,uInk,ar);
  // тени и отражения шара и кеглей, посчитанные точно
  float sh=1.,ao=1.;vec3 V=uC;vec3 n2=normalize(N+vec3((ta-.5)*.030+.02*sin(vP.x*.9+vP.z*.6),0.,(fract(ta*7.)-.5)*.030+.02*sin(vP.z*1.1-vP.x*.4)));vec3 R=reflect(-V,n2);
  vec3 rf=env(normalize(R+vec3(vP.x,0.,vP.z)*.018));float hit=0.;vec3 hc=vec3(0);
  vec3 D=uBall-vP;if(uBr>0.){float b=dot(D,uL),d=sqrt(max(dot(D,D)-b*b,0.));sh*=1.-smoothstep(uBr+.03+.22*max(b,0.),uBr-.08-.22*max(b,0.),d)*step(0.,b)*.78;
   float dd=dot(D.xz,D.xz);ao*=1.-.6*exp(-dd*17.);float b2=dot(D,R),d2=sqrt(max(dot(D,D)-b2*b2,0.));float m=smoothstep(uBr+.01+.02*b2,uBr-.02-.05*b2,d2)*step(0.,b2);hit=m;hc=uBc*(.35+.8*smoothstep(0.,uBr*2.,b2));}
  for(int i=0;i<uK;i++){float t;float d=capd(vP,uL,uA[i],uB[i],t);sh*=1.-smoothstep(.14+.10*t,.10-.10*t,d)*.62;
   vec3 bb=vP-uA[i];ao*=1.-.4*exp(-dot(bb.xz,bb.xz)*40.)*smoothstep(.5,.1,bb.y*-1.+.0);float d2=capd(vP,R,uA[i],uB[i],t);float m=smoothstep(.14+.05*t,.09-.05*t,d2);hit=max(hit,m*.8);hc=mix(hc,uE1*mix(1.,1.4,uNight)+.1,m);}
  float F=.045+.62*pow(1.-max(dot(n2,V),0.),2.6);c=alb*(amb*.62*ao+nl*sh*uKl)+em*(.55+.45*ao);bl=eb;
  c=mix(c,mix(rf,hc,hit),min(F*uGls*mix(1.,.9,uNight),.8));
  float lit=max(ar*(.35+.65*uLit),ln*uLit*.8);c=mix(c,gc*mix(.9,1.5,uNight),lit*.94);bl=max(bl,lit*mix(.55,1.,uNight)*(.55+.45*wv));
  c+=uGl*uLit*.04;c+=uInk*ln*.5*(1.-uLit)*uEd;bl+=ln*.25*uEd;
  c*=1.+.12*smoothstep(.022,.0,bd);
}else{float y=vU.w,l=vU.z<1.5?s:x;vec3 alb,em=vec3(0);float gs=0.;
  if(uPad>1.5){float q=abs(fract(l*4.5)-.5);alb=uGc*(.22+.78*smoothstep(.30,.24,q));alb=mix(alb,uGc*1.1,smoothstep(.13,.11,y));em=alb*.3;bl=.18;}
  else if(uPad>.5){float q=abs(fract(l*4.)-.5);alb=uPc*(1.-.45*smoothstep(.36,.5,q));alb=mix(alb,uPt,smoothstep(.10,.09,y));if(uKd==4)alb=mix(alb,uPt,smoothstep(.02,-.02,abs(fract((l+y)*1.6)-.5)-.25)*step(.1,y));}
  else if(uKd==0){float L=floor(y/.1),f=fract(y/.1);vec4 w=texture(uTx,vec2(l*.31+L*.37+uSeed,.5+y*.4));float t=mod(L,2.);alb=mix(uP0,uP1,t*.6+.18*h1(L+uSeed*3.)+.25*(1.-w.g));alb*=1.-.35*smoothstep(.42,.5,abs(f-.5));}
  else if(uKd==1){vec4 w=texture(uTx,vec2(l*.13+uSeed*.3,y*.55+.2));alb=mix(uP0,uP1,smoothstep(-.1,1.1,y+(w.r-.7)*.5));alb=mix(alb,vec3(1),smoothstep(.82,1.,w.r)*.6);gs=.35;}
  else if(uKd==2){float yy=y+.035*sin(l*2.3+uSeed*5.)+.02*sin(l*6.1);float L=floor(yy/.115),f=fract(yy/.115);vec4 w=texture(uTx,vec2(l*.4+L*.21,y*1.3));alb=mix(uP0,uP1,h1(L+uSeed)*.9)*(.82+.3*w.g);alb*=1.-.25*smoothstep(.40,.5,abs(f-.5));}
  else if(uKd==3){alb=uP0;float k=.21+.055*cos(l*12.566);alb=mix(alb,uP1,smoothstep(.022,.010,abs(y-k)));alb=mix(alb,uP1,smoothstep(.030,.020,length(vec2(fract(l*2.)-.5,(y-.155)*2.))*.5));alb=mix(alb,uP1,smoothstep(.012,.004,abs(y-.05))+smoothstep(.02,.01,abs(y-.36)));alb=mix(alb,mix(uP1,uP0,.25+.35*sin(l*25.13)),smoothstep(.40,.42,y)*step(y,.62));gs=.5;}
  else if(uKd==4){float yy=mod(y,.8);float fl=smoothstep(.13,.115,yy)+smoothstep(.67,.685,yy);alb=mix(uP1,uP0,clamp(fl,0.,1.));alb*=1.-.55*smoothstep(.19,.13,yy)*step(.13,yy);vec2 q=vec2(fract(l*2.5)-.5,(min(yy,.8-yy)-.065)*2.5);alb=mix(alb,uP0*1.5,smoothstep(.10,.07,length(q)));float rb=smoothstep(.45,.48,abs(fract(l*.8)-.5));alb=mix(alb,uP0*.8,rb*(1.-fl));gs=.5*fl;}
  else if(uKd==5){alb=mix(uP0,uP1,smoothstep(.20,.24,y));vec2 q=vec2(fract(l*4.)-.5,(y-.11)*4.);float d=smoothstep(.22,.14,length(q)),on=step(.5,fract(floor(l*4.)*.5+floor(uT*3.)*.5));vec3 bc=mix(uW1,vec3(1),.4);em=bc*d*(.25+1.1*on);bl=d*(.15+.65*on);gs=.4;}
  else if(uKd==6){float q=l*2.6+uSeed*7.,L=floor(q),f=fract(q),e=min(f,1.-f);vec4 w=texture(uTx,vec2(l*.5,y*.5));alb=mix(uP0,uP1,h1(L)*.8)*(.7+.6*w.r)*(.55+.45*smoothstep(.0,.16,e));float k=smoothstep(.06,.0,e)*smoothstep(.15,.7,y+.25*h1(L+4.));em=uW2*k*(.9+.3*sin(uT*1.4+L));bl=k*.6;}
  else{alb=mix(uP0,uP1,smoothstep(.42,.44,y)*.8);alb*=1.-.4*smoothstep(.47,.49,abs(fract(l*.5+.25)-.5));alb*=1.-.35*smoothstep(.012,.004,abs(y-.16));float k=smoothstep(.030,.018,abs(y-.30))*step(.12,abs(fract(l*.5+.25)-.5)*0.+.2);em=uGl*k*1.1;bl=k*.75;gs=.3;}
  c=alb*(amb*.62+(.25+.75*nl)*uKl*.72);c*=mix(1.,.55,smoothstep(.05,1.5,y));c+=uE1*.10*smoothstep(.03,.0,y);if(gs>0.){vec3 e=env(reflect(-uC,N));c=mix(c,e,gs*(.10+.5*pow(1.-max(dot(N,uC),0.),3.)));}c+=em;
  if(uEd>0.){float g=smoothstep(.09,.03,abs(y-.07))*uEd;c=mix(c,mix(uInk*1.3,uGl*1.3,uLit),g);bl=max(bl,g*mix(.35,.9,uLit));}else if(uLit>.01)c=mix(c,uGl,smoothstep(.05,.02,y)*uLit*.6);}
 o=fin(c,bl);}`;
const F_BALL=COMMON+`in vec3 vP,vN,vL;in vec4 vU;out vec4 o;uniform vec3 uB0,uB1,uB2,uLn;uniform float uAir;uniform mat3 uM;uniform int uBk;
float petal(vec3 p,vec3 ax,vec3 u,float n,float R){vec3 v=cross(ax,u);float t=atan(dot(p,v),dot(p,u)),l=acos(clamp(dot(p,ax),-1.,1.));return smoothstep(.02,-.02,l-R*(.35+.65*pow(abs(cos(t*n*.5)),.8)));}
void main(){vec3 N=normalize(vN),p=normalize(vL);vec3 c,em=vec3(0);float bl=0.,met=0.,ho=1.;
 if(uBk==0||uBk==2){vec3 q=p*.95+2.;float a=ns(q*1.6)*.7+ns(q*3.1)*.3;vec3 w=vec3(a,ns(q*1.7+vec3(5.2,1.3,a*2.)),ns(q*1.5+vec3(1.7,9.2,2.8)));float f=ns(q*1.5+w*3.2)*.72+ns(q*3.4+w*4.)*.28;
  vec3 b=mix(uB0,uB1,smoothstep(.34,.74,f));float v=pow(1.-abs(2.*(ns(q*1.7+w*3.6)*.8+ns(q*4.+w*2.)*.2)-1.),14.);c=mix(b,uB2,v*.72);if(uBk==2){em=b*.55;bl=.55;}}
 else if(uBk==1){float s1=ns(p*9.+3.),s2=ns(p*14.+9.),s3=ns(p*6.+20.);c=mix(uB0,uB1,smoothstep(.60,.68,s1)*.9);c=mix(c,uB2,smoothstep(.70,.76,s2));c=mix(c,uB2*.35,smoothstep(.76,.80,s3)*.8);}
 else if(uBk==3){float a=fbm(p*1.6+4.);c=mix(uB0,uB1,smoothstep(.25,.75,a));float k=abs(ns(p*2.6+a*2.)-.5),k2=abs(ns(p*5.+7.)-.5);c=mix(c,uB2,smoothstep(.035,.0,k)+smoothstep(.02,.0,k2)*.5);em=uB1*.10;}
 else if(uBk==4){float y=p.y+.10*(ns(p*3.)-.5)+.05*(ns(p*8.)-.5);float b=.5+.5*sin(y*13.+sin(y*5.)*1.6);c=mix(uB0,uB1,smoothstep(.2,.8,b));c=mix(c,uB2,smoothstep(.75,1.,.5+.5*sin(y*21.+2.))*.55);float sp=length((p-normalize(vec3(.75,-.25,.6)))*vec3(1.,1.7,1.));c=mix(c,uB2,smoothstep(.34,.26,sp)*.8);c=mix(c,uB1,smoothstep(.18,.12,sp));}
 else if(uBk==5){c=uB0;vec3 X=vec3(1,0,0),Y=vec3(0,1,0),Z=vec3(0,0,1);float f=0.;f=max(f,petal(p,X,Y,8.,.62));f=max(f,petal(p,-X,Y,8.,.62));f=max(f,petal(p,Z,Y,8.,.62));f=max(f,petal(p,-Z,Y,8.,.62));f=max(f,petal(p,-Y,X,8.,.62));vec3 m=max(abs(p),0.);float mx=max(m.x,max(m.y,m.z));c=mix(c,mix(uB2,uB1,smoothstep(1.,.80,mx)),f);c=mix(c,uB0,smoothstep(.990,.993,mx));c=mix(c,uB1,smoothstep(.018,.006,abs(acos(mx)-.70)));float dg=length(p-sign(p)*.57735);c=mix(c,uB1,smoothstep(.10,.08,dg));}
 else if(uBk==6){met=1.;float g=smoothstep(.030,.018,abs(abs(p.y)-.30))+smoothstep(.030,.018,abs(abs(p.x)-.62));c=mix(uB0,uB1,.35+.4*ns(vec3(p.x*40.,p.y*3.,p.z*40.)));c=mix(c,uB2,clamp(g,0.,1.));float b=length(vec2(fract(atan(p.z,p.x)/.7854)-.5,p.y*1.3));c=mix(c,uB2,smoothstep(.115,.095,b)*.7);}
 else if(uBk==7){float R=11.,la=acos(clamp(p.y,-1.,1.))/3.14159*R,i=floor(la),th=(i+.5)/R*3.14159,n=max(3.,floor(sin(th)*R*2.)),lo=(atan(p.z,p.x)/6.28318+.5)*n,j=floor(lo),ph=((j+.5)/n-.5)*6.28318;vec3 fc=vec3(sin(th)*cos(ph),cos(th),sin(th)*sin(ph));float e=min(min(fract(la),1.-fract(la)),min(fract(lo),1.-fract(lo))*sin(th)*1.2);N=normalize(mix(N,normalize(uM*fc),.92));met=1.;c=mix(uB2*.35,mix(uB0,uB1,h1(i*17.+j)),smoothstep(.03,.09,e));float s=pow(max(dot(reflect(-uC,N),uL),0.),40.);em=vec3(s)*1.6*step(.09,e);bl=s*.8;ho=0.;}
 else if(uBk==8){float a=fbm(p*3.+1.),k=abs(ns(p*2.3+a*1.2)-.5),k2=abs(ns(p*4.6+5.)-.5);float g=smoothstep(.17,.02,k)+smoothstep(.06,.0,k2)*.7;c=uB0*(.6+1.1*a);em=mix(uB1,uB2,smoothstep(.6,1.2,g))*g*(1.1+.25*sin(uT*2.2+p.x*4.));bl=min(g,1.)*.85;}
 else{float a=fbm(p*1.5+2.),b=fbm(p*2.3+9.);c=uB0*.8;vec3 nb=mix(uB1,uB2,smoothstep(.45,.75,b));float d=smoothstep(.42,.78,a);em=nb*d*.75;vec3 sp=floor(p*17.);float s=h3(sp+3.),q=length(fract(p*17.)-.5);float st=step(.955,s)*smoothstep(.42,.1,q);em+=vec3(1.)*st*1.4;bl=max(d*.4,st);}
 float hl=0.,rim=0.;vec3 H[3]=vec3[3](normalize(vec3(.20,1.,.10)),normalize(vec3(-.22,1.,.10)),normalize(vec3(.0,1.,-.36)));
 for(int i=0;i<3;i++){float d=length(p-H[i]);float r=i==2?.165:.135;float e=fwidth(d)+.004;hl=max(hl,smoothstep(r+e,r-e,d));rim=max(rim,smoothstep(.035,.0,abs(d-r-.012)));}hl*=ho;rim*=ho;
 float nv=max(dot(N,uC),0.),nl=dot(N,uL);vec3 amb=mix(mix(uE0,uLn,.65*(1.-uAir)),uE1,smoothstep(-.7,.8,N.y));float ao=mix(1.,.42+.58*smoothstep(-1.,.25,normalize(vN).y),1.-uAir*.7);
 vec3 R=reflect(-uC,N);vec3 e=env(R);e=mix(mix(uLn*.7,e,uAir),e,smoothstep(-.25,.15,R.y));float F=.05+.95*pow(1.-nv,5.);vec3 al=c;
 c=al*(amb*.75*ao+max(nl,0.)*uKl)*(1.-met*.72)+al*e*met*(.55+.45*ao)*1.05;c+=e*F*(.6+.4*ao)*(1.-met*.5)+rim*.12*uE1;c+=pow(max(dot(R,uL),0.),220.)*2.*(1.-met*.6);c+=em;c=mix(c,vec3(.006,.007,.010)+e*.01,hl);bl*=1.-hl;o=fin(c,bl);}`;
const F_PIN=COMMON+`in vec3 vP,vN,vL;in vec4 vU;out vec4 o;uniform vec3 uCl,uSp,uLn;uniform int uPk;
float band(float y,float a,float w,float e){return smoothstep(w+e,w-e,abs(y-a));}
void main(){vec3 N=normalize(vN);float y=vL.y/.8+.483,an=atan(vL.z,vL.x)/6.28318+.5;vec3 a=uCl,em=vec3(0);float bl=0.,met=0.,gls=1.;float e=fwidth(y)+.0005;
 if(uPk==0||uPk==2){a=mix(a,uSp,min(band(y,.795,.024,e)+band(y,.872,.024,e),1.));a*=.965+.05*ns(vL*9.);if(uPk==2){em=a*.38;bl=.16;}}
 else if(uPk==1){float w=ns(vec3(vL.x*16.,vL.y*2.6,vL.z*16.)),f=ns(vec3(vL.x*50.,vL.y*6.,vL.z*50.));a=mix(uCl*1.15,uCl*.62,w*.75+f*.25);a=mix(a,uSp,min(band(y,.47,.055,e)+band(y,1.09,.028,e),1.));a*=1.-.55*min(band(y,.40,.006,e)+band(y,.54,.006,e)+band(y,.30,.006,e)+band(y,.885,.008,e),1.);gls=.6;}
 else if(uPk==3){float k=abs(ns(vL*7.)-.5);a=mix(uCl,uSp,.28*(1.-smoothstep(.1,.9,y)));a=mix(a,vec3(1),smoothstep(.05,.0,k)*.7);em=uCl*.10;gls=2.4;}
 else if(uPk==4){a=uCl*(.85+.25*ns(vL*20.));float z=abs(fract(an*12.)-.5)*.16;a=mix(a,uSp,band(y,.44+z,.018,e)+band(y,.38,.012,e)+band(y,.58,.012,e)+band(y,.68,.03,e)+band(y,1.13,.03,e));float m=abs(fract(an*18.)-.5);a=mix(a,uCl*1.35,band(y,.68,.012,e)*step(m,.25));gls=.35;}
 else if(uPk==5){float q=fract(an*4.)-.5;vec2 k=vec2(q*.78,y-.40);float l=length(k),t=atan(k.y,k.x);a=mix(a,mix(uSp*.5,uSp,smoothstep(.0,.10,l)),smoothstep(.006,-.006,l-.125*(.40+.60*pow(abs(cos(t*3.)),.8))));a=mix(a,uCl,smoothstep(.028,.020,l));a=mix(a,uSp,band(y,.60+.018*cos(an*75.4),.008,e)+band(y,.795,.02,e)+band(y,.85,.006,e)+band(y,.17,.008,e)+band(y,1.19,.012,e));gls=1.5;}
 else if(uPk==6){met=1.;a=uCl*(.8+.3*ns(vec3(vL.x*3.,vL.y*60.,vL.z*3.)));float b=step(.5,fract(an*7.+y*4.));float m=smoothstep(.008,-.008,abs(y-.595)-.062);a=mix(a,mix(uSp,vec3(.92,.93,.95),b),m);met=.35*(1.-m);a*=1.-.5*(band(y,.17,.008,e)+band(y,1.0,.008,e));}
 else if(uPk==7){met=1.;a=uCl;float m=min(band(y,.795,.024,e)+band(y,.872,.024,e),1.);a=mix(a,uSp,m);met=1.-m*.6;}
 else if(uPk==8){a=uCl;float k=abs(ns(vL*6.+3.)-.5);a*=.9+.2*ns(vL*18.);float g=smoothstep(.045,.0,k)*smoothstep(1.0,.15,y);em=mix(uSp,vec3(1.,.55,.12),g*.6)*g*1.3;bl=g*.8;gls=2.;}
 else{a=mix(a,uSp,smoothstep(.0,e*2.,y-1.0)+band(y,.18,.035,e)+band(y,.86,.012,e));float q=fract(an*3.)-.5;float l=length(vec2(q*1.05,y-.64));a=mix(a,vec3(.35,.38,.45),smoothstep(.082,.074,l));float w=smoothstep(.060,.052,l);a=mix(a,vec3(.03,.10,.16),w);em=vec3(.10,.62,.95)*w*.8;bl=w*.6;a*=1.-.35*band(y,.45,.004,e);}
 float nl=dot(N,uL),nv=max(dot(N,uC),0.);float ao=mix(.55,1.,smoothstep(.0,.35,y));vec3 amb=mix(mix(uE0,uLn,.6),uE1,smoothstep(-.8,.7,N.y))*ao;
 float wr=max((nl+.28)/1.28,0.);vec3 R=reflect(-uC,N);float F=.05+.75*pow(1.-nv,5.);vec3 ev=env(R);ev=mix(uLn*.8,ev,smoothstep(-.3,.1,R.y));
 vec3 c=a*(amb*.66+wr*uKl*.80)*(1.-met*.7)+a*ev*met*1.05;c+=ev*min(F*gls,.9)*ao*(1.-met*.4);c+=pow(max(dot(R,uL),0.),140.)*1.1*min(gls,1.4);c+=em*ao;o=fin(c,bl);}`;
// предметы на полу: 0 стрелка, 1 трамплин, 2 кнопка, 3 портал, 4 конвейер, 5 выход портала
const F_EL=COMMON+`in vec3 vP,vN,vL;in vec4 vU;out vec4 o;uniform int uKe;uniform vec3 uC1,uC2,uBall;uniform float uOn,uBr;uniform vec2 uSz;
float ch(vec2 p,float w){return smoothstep(w+.02,w-.01,abs(p.y+abs(p.x)*.9));}
void main(){vec3 N=normalize(vN);vec2 p=vL.xz;float l=length(p),bl=0.;vec3 a=uC2,em=vec3(0);float top=step(.5,N.y);
 if(uKe==0){a=uC2;float k=0.;for(int i=0;i<2;i++){float f=float(i);k=max(k,ch(p-vec2(0.,.16-.27*f),.062)*step(abs(p.x),.25)*(.35+.65*step(.5,fract(uT*1.1-f*.5+.5))));}float m=max(k,smoothstep(.03,.02,abs(l-.43)));a=mix(a,uC1,m*top);em=uC1*m*top*.55;bl=m*top*.45;}
 else if(uKe==1){float w=.5+.5*cos(l*44.-uT*5.);a=mix(uC2,uC1,smoothstep(.45,.62,w)*step(l,.44));a=mix(a,vec3(1),ch(p-vec2(0.,.06),.05)*step(abs(p.x),.17));em=a*(.12+uOn*.9);bl=.12+uOn*.7;}
 else if(uKe==6){float m=smoothstep(.27,.26,l),x=smoothstep(.055,.035,min(abs(p.x-p.y),abs(p.x+p.y))*.707)*step(l,.19);a=mix(uC2,uC1,m*top);a=mix(a,vec3(1),x*top);em=a*m*top*mix(.25+.2*sin(uT*6.),.05,uOn);bl=m*top*.2;}
 else if(uKe==2){float m=smoothstep(.27,.26,l);a=mix(uC2,uC1,m*top);float pu=.35+.35*sin(uT*4.);em=uC1*m*top*mix(pu,.05,uOn);bl=m*top*mix(pu,.0,uOn);a=mix(a,a*.45,uOn*m*top);}
 else if(uKe==3||uKe==5){float t=atan(p.y,p.x),s=.5+.5*sin(t*3.+(uKe==3?1.:-1.)*(l*22.)+uT*(uKe==3?5.:-3.5));vec3 c=mix(uC2,uC1,s*smoothstep(.5,.1,l)+.12);c=mix(c,vec3(1),smoothstep(.16,.0,l)*.8);a=c*.4;em=c*(uKe==3?.85:.5)+vec3(1)*uOn;float e=smoothstep(.035,.02,abs(l-.45));em+=uC1*e;bl=(uKe==3?.65:.35)*top;}
 else{vec2 q=vec2(p.y,p.x);float v=fract(p.x*1.35-uT*uOn*1.0);float k=ch(vec2(mod(q.x+.3,.6)-.3,0.),0.)*0.;vec2 c=vec2(mod(p.y+.35,.70)-.35,(v-.5)/1.35);k=ch(c.xy,.055)*step(abs(c.x),.24);a=uC2*(.75+.25*step(.5,fract(p.x*6.-uT*uOn*4.44)));a=mix(a,uC1,k);float e=smoothstep(.09,.07,uSz.y-abs(p.y));a=mix(a,uC1*.8,1.-e>.5?0.:1.);em=uC1*k*.3;bl=k*.2;}
 if(top<.5){a=uC2*.7;em=vec3(0);bl=0.;}
 float sh=1.;if(uBr>0.){vec3 D=uBall-vP;float b=dot(D,uL),d=sqrt(max(dot(D,D)-b*b,0.));sh=1.-smoothstep(uBr+.03,uBr-.08,d)*step(0.,b)*.7;}
 vec3 c=a*(mix(uE0,uE1,.5+.5*N.y)*.62+max(dot(N,uL),0.)*uKl*sh)+em;c+=env(reflect(-uC,N))*.05;o=fin(c,bl);}`;
const F_BG=`#version 300 es
precision highp float;precision highp int;in vec2 vQ;out vec4 o;uniform vec3 uB0,uB1,uDs;uniform vec2 uAs,uPx;uniform float uNight,uT;uniform int uKb;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f3(vec2 p){return n(p)*.55+n(p*2.1+3.)*.29+n(p*4.3+7.)*.16;}
void main(){vec2 p=(vQ-.5)*uAs;float g=smoothstep(-.05,1.02,vQ.y);vec3 c=mix(uB1,uB0,g);vec2 d=p-vec2(.0,.06)-uPx*.05;float r=length(d),bl=0.;
 if(uKb!=2&&uKb!=7)c=mix(c,uDs,(1.-smoothstep(.0,.95,r))*mix(.55,.5,uNight));
 if(uKb==0){for(int i=0;i<4;i++){float R=.36+float(i)*.17;float w=smoothstep(.075,.070,abs(length(p-vec2(.0,.06)-uPx*(.05+float(i)*.035))-R));c=mix(c,mix(uDs,uB0,.35),w*mix(.16,.10,uNight)*(1.-float(i)*.17));}
  for(int i=0;i<9;i++){float f=float(i);vec2 q=vec2(fract(sin(f*12.9)*437.5)-.5,fract(sin(f*78.2)*937.1)-.5)*uAs*1.25+uPx*(.10+.05*f)*.6+vec2(0.,.02*sin(uT*.2+f));float R=.03+.05*fract(f*.618);float k=smoothstep(R,R-.012,length(p-q));c=mix(c,uDs,k*mix(.17,.13,uNight));}}
 else if(uKb==1){for(int i=0;i<3;i++){float f=float(i);float w=p.x*1.6+uPx.x*(.2+.12*f)+f*2.;float y=.42+.10*f+.13*sin(w*1.3+uT*.12+f)+.06*sin(w*3.1-uT*.17);float b=smoothstep(.34,.0,p.y-y)*smoothstep(-.02,.03,p.y-y);c=mix(c,mix(uDs,vec3(.45,.95,.80),.5),b*.42*(.6+.4*n(vec2(w*9.,uT*.3))));}
  for(int i=0;i<3;i++){float f=float(i);float x=p.x*(1.1+.5*f)+uPx.x*(.25+.2*f)+f*7.;float m=-.62-.10*f+.30*abs(fract(x*.8)-.5)+.16*abs(fract(x*1.9+.3)-.5);c=mix(c,mix(uB0,uB1,.35+.28*f),smoothstep(.006,-.006,p.y-m)*.75);}}
 else if(uKb==2){float s=length(p-vec2(.12,.34)-uPx*.06);c=mix(c,uDs,smoothstep(.9,.1,s)*.55);c=mix(c,uDs*1.02,smoothstep(.150,.142,s));for(int i=0;i<4;i++){float f=float(i);float x=p.x*(.9+.25*f)+uPx.x*(.12+.14*f)+f*3.7;float m=-.26-.17*f+.10*sin(x*1.7)+.035*sin(x*4.1+f);vec3 k=mix(vec3(.90,.62,.33),vec3(.62,.30,.13),.12+.22*f);float e=p.y-m;c=mix(c,mix(k,k*1.25,smoothstep(-.14,.0,e)),smoothstep(.004,-.004,e));}}
 else if(uKb==3){for(int i=0;i<5;i++){float f=float(i);vec2 q=p-vec2(fract(sin(f*7.7)*91.)-.5,fract(sin(f*3.1)*57.)-.5)*uAs*1.05-uPx*(.05+.03*f);float t=atan(q.y,q.x)+uT*.02*(f-2.),l=length(q),R=.20+.13*fract(f*.618);float k=smoothstep(.010,.0,abs(l-R*(.45+.55*pow(abs(cos(t*4.)),.7))))+smoothstep(.006,.0,abs(l-R*1.18))+smoothstep(.006,.0,abs(l-R*.22));c=mix(c,uDs,k*.34);c=mix(c,uDs,smoothstep(.02,-.05,l-R*(.45+.55*pow(abs(cos(t*4.)),.7)))*.10);}}
 else if(uKb==4){float s=step(.5,fract((p.x+p.y)*2.2+uPx.x*.3));float m=smoothstep(.0,.35,abs(p.y-.05)-.52);c=mix(c,vec3(.06,.055,.05),s*m*.55);for(int i=0;i<3;i++){float f=float(i);vec2 q=p-vec2(-.42+.62*f,.30-.42*abs(f-1.))-uPx*(.06+.04*f);float t=atan(q.y,q.x)+uT*.10*(mod(f,2.)*2.-1.),l=length(q),R=.24+.05*f;float tt=R+.026*smoothstep(-.25,.25,sin(t*14.));c=mix(c,uB1*.78,smoothstep(.004,-.004,l-tt)*smoothstep(-.004,.004,l-R*.42)*.30);c=mix(c,uB0,smoothstep(.006,.0,abs(l-R*.72))*.35);}}
 else if(uKb==5){vec2 q=p-vec2(0.,.62)-uPx*.04;float t=atan(q.x,-q.y),l=length(q);float ry=.5+.5*sin(t*13.+uT*.35);c=mix(c,uDs,smoothstep(.45,1.,ry)*smoothstep(1.6,.1,l)*.38);for(int i=0;i<16;i++){float f=float(i);float A=f*.3927+uT*.11,R=.25+.75*fract(f*.618);vec2 k=vec2(sin(A)*R*uAs.x*.7,cos(A*1.3)*R*uAs.y*.42);float w=smoothstep(.045,.02,length((p-k)*vec2(1.,1.35)));c=mix(c,mix(vec3(1.,.95,.6),vec3(.55,1.,.95),step(.5,fract(f*.37))),w*.38);}}
 else if(uKb==6){float s=f3(p*2.2+vec2(uPx.x*.3,-uT*.05));c=mix(c,uB1*.5,smoothstep(.45,.8,s)*.7);float m=-.42+.42*smoothstep(.62,.05,abs(p.x-uPx.x*.12))-.03*n(vec2(p.x*9.,2.));float e=p.y-m;float cr=smoothstep(.13,.0,abs(p.x-uPx.x*.12));c+=vec3(1.,.28,.05)*smoothstep(.55,.0,length(p-vec2(uPx.x*.12,.02)))*.35;c=mix(c,vec3(.018,.006,.006),smoothstep(.006,-.006,e)*.92);float lv=smoothstep(.022,.0,abs(p.x-uPx.x*.12+.05*sin(p.y*16.)+.02*sin(p.y*41.)))*step(e,0.)*smoothstep(-.75,-.05,p.y);c+=vec3(1.,.30,.05)*lv*(.7+.3*sin(uT*1.5+p.y*20.));bl=lv*.5;c+=vec3(1.,.22,.03)*smoothstep(-.35,-1.05,p.y)*.55;}
 else{float s=f3(p*1.7+uPx*.1);c+=vec3(.20,.10,.42)*smoothstep(.45,.85,s)*.55+vec3(.04,.16,.30)*smoothstep(.5,.9,f3(p*2.3+9.+uPx*.1))*.6;for(int k=0;k<3;k++){float f=float(k);vec2 q=(p+uPx*(.03+.05*f))*(9.+7.*f),i=floor(q);float hs=h(i+f*31.);vec2 o2=vec2(h(i+3.),h(i+8.))*.7+.15;float z=length(fract(q)-o2);float st=step(.62,hs)*smoothstep(.10+.05*hs,.0,z)*(.55+.45*sin(uT*(1.+hs*2.)+hs*40.));c+=vec3(.85,.9,1.)*st*(1.-.22*f);bl=max(bl,st*.4);}
  vec2 q=p-vec2(.30,.46)-uPx*.10;float l=length(q);vec3 pc=mix(vec3(.95,.55,.30),vec3(.45,.16,.30),smoothstep(-.18,.18,q.x-q.y*.6+.02*sin(q.y*60.)));float rg=length(vec2(q.x*.92+q.y*.38,(q.y*.92-q.x*.38)*3.6));float ra=smoothstep(.004,-.004,abs(rg-.245)-.030);float bk=step(0.,q.y*.92-q.x*.38);c=mix(c,vec3(.75,.65,.9),ra*bk*.55);c=mix(c,pc,smoothstep(.003,-.003,l-.135));c=mix(c,vec3(.80,.70,.95),ra*(1.-bk)*.75);}
 o=vec4(sqrt(max(c,0.)),bl);}`;
const V_PT=`#version 300 es
precision highp float;layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform vec3 uR,uU,uC;uniform vec2 uCn,uSc;uniform float uZ,uPxu;out vec4 vC;out float vS;
void main(){vec3 p=aP.xyz;vC=aC;vS=aP.w;gl_Position=vec4((dot(p,uR)-uCn.x)*uSc.x,(dot(p,uU)-uCn.y)*uSc.y,-dot(p,uC)*uZ,1.);gl_PointSize=max(1.5,abs(aP.w)*uPxu);}`;
const F_PT=`#version 300 es
precision highp float;in vec4 vC;in float vS;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;if(vC.a>1.5){float d=length(q);float r=smoothstep(.5,.47,d)*smoothstep(.40,.43,d);if(r<.02)discard;o=vec4(sqrt(vC.rgb),r*.9);return;}float a=vS>0.?smoothstep(.5,.2,length(q)):step(max(abs(q.x),abs(q.y)*1.7),.46);if(a*vC.a<.01)discard;o=vec4(sqrt(vC.rgb),a*vC.a);}`;
const F_BR=`#version 300 es
precision highp float;in vec2 vQ;out vec4 o;uniform sampler2D uTx;uniform vec2 uD;void main(){vec4 c=vec4(0);for(int i=0;i<4;i++){vec4 t=texture(uTx,vQ+uD*(vec2(i&1,i>>1)-.5)*2.);c+=vec4(t.rgb*t.rgb*t.a,1.);}o=vec4(sqrt(c.rgb*.25),1.);}`;
const F_BL=`#version 300 es
precision highp float;in vec2 vQ;out vec4 o;uniform sampler2D uTx;uniform vec2 uD;void main(){vec3 c=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)*.06);vec3 t=texture(uTx,vQ+uD*float(i)).rgb;c+=t*t*k;w+=k;}o=vec4(sqrt(c/w),1.);}`;
const F_OUT=`#version 300 es
precision highp float;in vec2 vQ;out vec4 o;uniform sampler2D uTx,uBm;uniform float uFz,uT,uNight,uFl;uniform vec2 uAs;
void main(){vec3 c=texture(uTx,vQ).rgb;c*=c;vec3 b=texture(uBm,vQ).rgb;b*=b;c+=b*mix(1.0,1.9,uNight);vec2 p=(vQ-.5)*uAs;float v=dot(p,p);c*=1.-v*mix(.16,.42,uNight);
 float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*mix(vec3(.90,.97,1.06),vec3(.8,.8,1.25),uNight),uFz*.62);c*=1.-uFz*v*.5;c+=uFl;c=pow(c,vec3(1./2.2));
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT)*43758.5)-.5)*.018;o=vec4(c,1.);}`;

const progs={};let cur=null;
function prog(n,vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(n+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(n+': '+gl.getProgramInfoLog(p));const u={},k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<k;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]={l:gl.getUniformLocation(p,a.name),t:a.type}}progs[n]={p,u}}
function use(n){cur=progs[n];gl.useProgram(cur.p)}
function set(o){for(const k in o){const u=cur.u[k];if(!u)continue;const v=o[k];switch(u.t){case gl.FLOAT:gl.uniform1f(u.l,v);break;case gl.INT:case gl.SAMPLER_2D:gl.uniform1i(u.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(u.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(u.l,v);break;case gl.FLOAT_MAT3:gl.uniformMatrix3fv(u.l,false,v)}}}
for(const[n,v,f]of[['wood',FULL,F_WOOD],['lane',VS,F_LANE],['ball',VS,F_BALL],['pin',VS,F_PIN],['el',VS,F_EL],['bg',FULL,F_BG],['pt',V_PT,F_PT],['br',FULL,F_BR],['bl',FULL,F_BL],['out',FULL,F_OUT]])prog(n,v,f);

// ── сетки: позиция, нормаль, (вдоль, поперёк, грань, глубина)
function mesh(v,ix){const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  for(const[i,n,o]of[[0,3,0],[1,3,12],[2,4,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)}
  const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,b,e,n:ix.length}}
const free=m=>{gl.deleteVertexArray(m.a);gl.deleteBuffer(m.b);gl.deleteBuffer(m.e)};
const draw=m=>{gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)};
function solidMesh(p){const v=[],ix=[],q=p.pts,N=q.length-1,w=p.w/2;const vt=(P,N,u)=>{v.push(...P,...N,...u);return v.length/10-1},quad=(a,b,c,d)=>ix.push(a,b,c,a,c,d);
  const nr=i=>{const f=(a,b)=>norm(add(mul(p.D,-(q[b][1]-q[a][1])),[0,q[b][0]-q[a][0],0]));return norm(add(f(Math.max(0,i-1),Math.max(1,i)),f(Math.min(N-1,i),Math.min(N,i+1))))};
  const acc=[0];for(let i=1;i<=N;i++)acc.push(acc[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));p.len=acc[N];let l=null;
  for(let i=0;i<=N;i++){const[u,y]=q[i],s=acc[i],n=nr(i),S=p.S,mS=mul(S,-1);const k=[vt(p.at(u,w,y),n,[s,w,0,0]),vt(p.at(u,-w,y),n,[s,-w,0,0]),vt(p.at(u,w,y),S,[s,w,1,0]),vt(p.at(u,w,p.yb),S,[s,w,1,y-p.yb]),vt(p.at(u,-w,y),mS,[s,-w,1,0]),vt(p.at(u,-w,p.yb),mS,[s,-w,1,y-p.yb])];if(l){quad(l[0],k[0],k[1],l[1]);quad(l[2],l[3],k[3],k[2]);quad(l[4],k[4],k[5],l[5])}l=k}
  for(const[i,sg]of[[0,-1],[N,1]]){const[u,y]=q[i],n=mul(p.D,sg),s=acc[i];quad(vt(p.at(u,w,y),n,[s,w,2,0]),vt(p.at(u,w,p.yb),n,[s,w,2,y-p.yb]),vt(p.at(u,-w,p.yb),n,[s,-w,2,y-p.yb]),vt(p.at(u,-w,y),n,[s,-w,2,0]))}return mesh(v,ix)}
function sphereMesh(){const v=[],ix=[],A=56,B=36;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const t=j/B*Math.PI,f=i/A*TAU,p=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)];v.push(...mul(p,BR),...p,0,0,0,0);if(i<A&&j<B){const a=j*(A+1)+i;ix.push(a,a+A+1,a+1,a+1,a+A+1,a+A+2)}}return mesh(v,ix)}
const PROF=[[0,.0],[0,.062],[.018,.085],[.06,.098],[.19,.163],[.3,.192],[.375,.199],[.49,.19],[.604,.155],[.70,.115],[.781,.087],[.833,.0755],[.906,.079],[1.0,.095],[1.075,.106],[1.14,.105],[1.2,.084],[1.238,.045],[1.25,.0]];
const SHAPES=[[PROF,28,0],[[[0,0],[0,.07],[.02,.105],[.1,.12],[.3,.168],[.45,.19],[.6,.172],[.75,.115],[.83,.082],[.865,.092],[.885,.118],[.925,.10],[.965,.085],[1.02,.112],[1.1,.135],[1.18,.112],[1.23,.06],[1.25,0]],28,0],[[[0,0],[0,.075],[.03,.105],[.075,.07],[.12,.078],[.3,.168],[.48,.207],[.63,.197],[.77,.13],[.87,.075],[1.0,.068],[1.08,.085],[1.14,.122],[1.18,.128],[1.2,.105],[1.19,.06],[1.17,0]],32,0],[[[0,0],[0,.135],[.02,.155],[.14,.155],[.165,.12],[.18,.115],[.5,.115],[.52,.165],[.535,.175],[.655,.175],[.67,.165],[.69,.115],[.93,.095],[.97,.10],[.99,.14],[1.01,.145],[1.16,.145],[1.2,.125],[1.24,.06],[1.25,0]],24,0],[[[0,0],[0,.095],[.22,.165],[.5,.205],[.80,.115],[.94,.082],[1.08,.125],[1.27,0]],6,1],[[[0,0],[0,.10],[.18,.185],[.42,.20],[.70,.14],[.90,.10],[1.02,.115],[1.27,0]],5,1],[[[0,0],[0,.075],[.04,.135],[.09,.10],[.14,.128],[.36,.178],[.6,.188],[.82,.16],[1.0,.108],[1.14,.052],[1.23,.018],[1.25,0]],28,0]];
function pinMesh([PROF,A,flat]){if(flat){const v=[],ix=[];for(let j=0;j<PROF.length-1;j++)for(let i=0;i<A;i++){const P=(a,k)=>[a[1]*Math.cos(k/A*TAU)*PSC,(a[0]-.483)*PSC,a[1]*Math.sin(k/A*TAU)*PSC],a=PROF[j],b=PROF[j+1],q=[P(a,i),P(b,i),P(b,i+1),P(a,i+1)];let n=norm(cross(sub(q[1],q[a[1]?3:2]),sub(q[2],q[0])));const m=[Math.cos((i+.5)/A*TAU),0,Math.sin((i+.5)/A*TAU)];if(dot(n,m)<0||(a[0]===b[0]&&n[1]>0))n=mul(n,-1);const k=v.length/10;q.forEach(p=>v.push(...p,...n,0,0,0,0));ix.push(k,k+1,k+2,k,k+2,k+3)}return mesh(v,ix)}const pr=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);const K=PROF;pr.push(K[0]);for(let i=1;i<K.length-1;i++){const a=K[Math.max(1,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];for(let j=0;j<4;j++)pr.push([cr(a[0],b[0],c[0],d[0],j/4),Math.max(0,cr(a[1],b[1],c[1],d[1],j/4))])}pr.push(K.at(-1));
  const v=[],ix=[];pr.forEach((p,j)=>{const a=pr[Math.max(0,j-1)],b=pr[Math.min(pr.length-1,j+1)];let ny=-(b[1]-a[1]),nr=b[0]-a[0];const l=Math.hypot(ny,nr)||1;ny/=l;nr/=l;for(let i=0;i<=A;i++){const f=i/A*TAU,c=Math.cos(f),s=Math.sin(f);v.push(p[1]*c*PSC,(p[0]-.483)*PSC,p[1]*s*PSC,nr*c,ny,nr*s,0,0,0,0);if(i<A&&j<pr.length-1){const q=j*(A+1)+i;ix.push(q,q+A+1,q+1,q+1,q+A+1,q+A+2)}}});return mesh(v,ix)}
const discMesh=(R,h)=>{const v=[],ix=[],A=40;const vt=(p,n)=>{v.push(...p,...n,0,0,0,0);return v.length/10-1},c=vt([0,h,0],UP);let q=null;for(let i=0;i<=A;i++){const f=i/A*TAU,x=Math.cos(f),z=Math.sin(f),k=[vt([x*R,h,z*R],UP),vt([x*R,h,z*R],[x,0,z]),vt([x*R,0,z*R],[x,0,z])];if(q)ix.push(c,q[0],k[0],q[1],q[2],k[2],q[1],k[2],k[1]);q=k}return mesh(v,ix)};
const plateMesh=(w,d,h)=>{const v=[],ix=[];const f=(a,b,c,e,n)=>{const k=v.length/10;for(const p of[a,b,c,e])v.push(...p,...n,0,0,0,0);ix.push(k,k+1,k+2,k,k+2,k+3)},x=w/2,z=d/2;f([-x,h,-z],[x,h,-z],[x,h,z],[-x,h,z],UP);f([-x,0,z],[x,0,z],[x,h,z],[-x,h,z],[0,0,1]);f([-x,0,-z],[x,0,-z],[x,h,-z],[-x,h,-z],[0,0,-1]);f([x,0,-z],[x,0,z],[x,h,z],[x,h,-z],[1,0,0]);f([-x,0,-z],[-x,0,z],[-x,h,z],[-x,h,-z],[-1,0,0]);return mesh(v,ix)};
const M_DISC=discMesh(.5,.05),M_BTN=discMesh(.36,.12);const GATE=['#ffc53a','#b58cff','#9be23a','#5fe0ff','#ff9ecb'].map(hex),PORT=['#ffffff','#1fb8ff','#ff4fa0','#7ddc2e','#ffd02e','#a06bff','#ff7a2b'].map(hex),TRAP=hex('#ff2f3f'),MOVE=hex('#ff8a2b');
const M_SPH=sphereMesh(),M_PINS=SHAPES.map(pinMesh),VAO0=gl.createVertexArray();

// ── буферы кадра
let RT=null,PW=0,PH=0,DPR=1;
const tex=(w,h,f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,b,w,h}};
let QK=1;
function resize(force){const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1)*QK,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(!force&&w===PW&&h===PH)return;PW=w;PH=h;DPR=d;cv.width=w;cv.height=h;
  if(RT){gl.deleteFramebuffer(RT.ms);gl.deleteRenderbuffer(RT.c);gl.deleteRenderbuffer(RT.d);for(const q of[RT.s,RT.a,RT.b]){gl.deleteFramebuffer(q.b);gl.deleteTexture(q.t)}}
  const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),ms=gl.createFramebuffer(),c=gl.createRenderbuffer(),z=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
  gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);
  gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
  const bw=Math.max(2,w>>2),bh=Math.max(2,h>>2);RT={ms,c,d:z,s:tex(w,h),a:tex(bw,bh),b:tex(bw,bh)}}

// ── палитра зала
const pal=LOOK.map(l=>{const h=k=>hex(l[k]),a=(k,i)=>hex(l[k][i]);return{b0:a('bg',0),b1:a('bg',1),ds:h('disc'),e0:a('env',0),e1:a('env',1),w:l.wood.map(hex),ink:h('ink'),gl:h('glow'),p0:a('ply',0),p1:a('ply',1),ball:l.ball.map(hex),pin:h('pin'),st:h('stripe'),d0:a('pad',0),d1:a('pad',1),ln:h('lane'),night:l.night,L:norm(l.light),k:l.k,bk:l.bk,pk:l.pk,pm:l.pm,bg2:l.bg2,kl:l.kl,ed:l.ed,gls:l.gl2,eb:hex(l.pad[0]).map((x,i)=>x*.25+hex(l.wood[1])[i]*.18),du:[hex(l.du[0]),...l.du.slice(1)]}});
// текстура материала живёт только для открытой главы, чтобы не забивать память телефона; мелкие нужны для экрана глав
let woodTx={};
function wood(i,small){const key=i+(small?'s':'');if(woodTx[key])return woodTx[key];for(const k in woodTx)if(k.endsWith('s')===!!small){gl.deleteTexture(woodTx[k]);delete woodTx[k]}const w=small?512:2048,h=small?128:512,t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,small?8:10,gl.RGBA8,w,h);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);use('wood');const p=pal[i];set({uW0:p.w[0],uW1:p.w[1],uW2:p.w[2],uKd:p.k});gl.bindVertexArray(VAO0);gl.drawArrays(gl.TRIANGLES,0,3);gl.deleteFramebuffer(f);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return woodTx[key]=t}
const ID3=[1,0,0,0,1,0,0,0,1];
const PTB=gl.createBuffer(),PTV=gl.createVertexArray();gl.bindVertexArray(PTV);gl.bindBuffer(gl.ARRAY_BUFFER,PTB);gl.bufferData(gl.ARRAY_BUFFER,400*32,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);gl.bindVertexArray(null);

// F: { hall, view, cen:[x,y], ppu, T, lanes:[{m,off,lit,seed,len,st,ball,pins}], pads, ball, pins, pts, frz, flash }
function render(F){resize();const p=pal[F.hall],w=PW,h=PH,az=F.view[0]*DEG,el=F.view[1]*DEG,C=camv(F.view),R=[Math.cos(az),0,-Math.sin(az)],U=cross(C,R),ppu=F.ppu*DPR;
  const cam={uR:R,uU:U,uC:C,uCn:F.cen,uSc:[2*ppu/w,2*ppu/h],uZ:1/90,uL:p.L,uE0:p.e0,uE1:p.e1,uNight:p.night,uT:F.T,uKl:p.kl};const wt=wood(F.hall,F.small);
  gl.bindFramebuffer(gl.FRAMEBUFFER,RT.ms);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.depthMask(false);use('bg');const as=[w/Math.min(w,h),h/Math.min(w,h)];set({uB0:p.b0,uB1:p.b1,uDs:p.ds,uAs:as,uPx:[Math.sin(az)*.9,(el-.6)*-.9],uNight:p.night,uT:F.T,uKb:p.bg2});gl.bindVertexArray(VAO0);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
  gl.activeTexture(gl.TEXTURE0);use('lane');gl.bindTexture(gl.TEXTURE_2D,wt);set({...cam,uM:ID3,uTx:0,uInk:p.ink,uGl:p.gl,uP0:p.p0,uP1:p.p1,uW0:p.w[0],uW1:p.w[1],uW2:p.w[2],uKd:p.k,uEd:p.ed,uGls:p.gls,uBc:p.bk===2||p.bk===5||p.bk===7?p.ball[0]:p.ball[1]});
  set({uPc:p.d0,uPt:p.d1});for(const l of F.lanes){set({uO:l.off||ZERO,uGc:l.gc||ZERO,uLit:l.lit,uSeed:l.seed,uDim:l.dim,uSt:l.st,uMk:l.mk,uPad:l.pad,uBall:l.ball||ZERO,uBr:l.ball?BR:0,uK:l.pins?l.pins.length:0});if(l.pins&&l.pins.length)set({uA:l.pins.flatMap(q=>q.a),uB:l.pins.flatMap(q=>q.b)});draw(l.m)}
  if(F.els&&F.els.length){use('el');set(cam);for(const e of F.els){set({uM:e.rot,uO:e.x,uKe:e.k,uC1:e.c1||p.gl,uC2:e.c2||p.eb,uOn:e.on,uSz:e.sz||[1,1],uBall:F.ball?F.ball.p:ZERO,uBr:F.ball?BR:0});draw(e.m)}}
  if(F.pins.length){use('pin');set({...cam,uPk:p.pk,uCl:p.pin,uSp:p.st,uLn:p.ln});for(const q of F.pins){set({uM:q.m,uO:q.x});draw(M_PINS[p.pm])}}
  if(F.ball){use('ball');set({...cam,uBk:p.bk,uM:F.ball.m,uO:F.ball.x,uB0:p.ball[0],uB1:p.ball[1],uB2:p.ball[2],uLn:p.ln,uAir:F.ball.air});draw(M_SPH)}
  if(F.pts.length){use('pt');set({...cam,uPxu:ppu});gl.bindVertexArray(PTV);gl.bindBuffer(gl.ARRAY_BUFFER,PTB);const n=Math.min(400,F.pts.length/8|0);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(F.pts.slice(0,n*8)));gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.POINTS,0,n-(F.ring?1:0));if(F.ring){gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.POINTS,n-1,1);gl.enable(gl.DEPTH_TEST)}gl.depthMask(true);gl.disable(gl.BLEND)}
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,RT.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.s.b);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(VAO0);const pass=(n,dst,src,o)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.b:null);gl.viewport(0,0,dst?dst.w:w,dst?dst.h:h);use(n);gl.bindTexture(gl.TEXTURE_2D,src.t);set({uTx:0,...o});gl.drawArrays(gl.TRIANGLES,0,3)};
  pass('br',RT.a,RT.s,{uD:[1/w,1/h]});const k=DPR/2*1.15;pass('bl',RT.b,RT.a,{uD:[k/RT.a.w,0]});pass('bl',RT.a,RT.b,{uD:[0,k/RT.a.h]});
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,RT.a.t);gl.activeTexture(gl.TEXTURE0);pass('out',null,RT.s,{uBm:1,uFz:F.frz,uT:F.T%10,uNight:p.night,uFl:F.flash,uAs:as})}

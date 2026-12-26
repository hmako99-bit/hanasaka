// 大地・水・棚田・山・空
(function(){
const W=World,T=THREE,v3=W.v3,U=W.U;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;W.sm=sm;W.cl=cl;W.mix=mix;
// 継ぎ目のないノイズ(R,G=ゆるい B=こまかい A=さざなみ)
W.makeNoise=function(){const n=256,d=new Uint8Array(n*n*4);[[4,5,1],[4,5,2],[16,4,3],[8,4,4]].forEach(([f0,oc,seed],ch)=>{const a=new Float32Array(n*n);let am=1;for(let o=0;o<oc;o++){const f=f0<<o,r=W.rng(seed*77+o),g=new Float32Array(f*f);for(let i=0;i<f*f;i++)g[i]=r();
  for(let y=0;y<n;y++){const v=y/n*f,j=v|0,fy=v-j,ty=fy*fy*fy*(fy*(fy*6-15)+10);for(let x=0;x<n;x++){const u=x/n*f,i=u|0,fx=u-i,tx=fx*fx*fx*(fx*(fx*6-15)+10);const i1=(i+1)%f,j1=((j+1)%f)*f,j0=j*f;a[y*n+x]+=am*mix(mix(g[j0+i],g[j0+i1],tx),mix(g[j1+i],g[j1+i1],tx),ty)}}am*=.52}
  let lo=1e9,hi=-1e9;for(const v of a){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<n*n;i++)d[i*4+ch]=cl((a[i]-lo)/(hi-lo))*255});
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.uNoise.value=t;
 W.noise=(x,z,ch=0)=>{const u=((x%1)+1)%1*n,v=((z%1)+1)%1*n,i=u|0,j=v|0,fx=u-i,fy=v-j,q=(a,b)=>d[((b%n)*n+(a%n))*4+ch]/255;return mix(mix(q(i,j),q(i+1,j),fx),mix(q(i,j+1),q(i+1,j+1),fx),fy)}};
// ---- 高さ ----
let hg;const pond=(x,z)=>{ // 1=岸 0=ふち 負=水の中
 const dx=(x-6.1)/7.4,dz=(z+9.6)/3.5,a=Math.atan2(dz,dx);let d=Math.hypot(dx,dz)-1-.10*Math.sin(a*3+.8)-.07*Math.sin(a*5+2.1);d*=3.6;
 // 小川: 池の左から高台のふちへ
 const P=[[-.2,-10.2],[-3.6,-12.0],[-6.8,-12.6],[-9.4,-15.6],[-10.6,-21]];let s=1e9;for(let i=0;i<4;i++){const[x0,z0]=P[i],[x1,z1]=P[i+1],ux=x1-x0,uz=z1-z0,t=cl(((x-x0)*ux+(z-z0)*uz)/(ux*ux+uz*uz)),q=Math.hypot(x-x0-ux*t,z-z0-uz*t);s=Math.min(s,q-.62-.12*Math.sin((i+t)*4))}
 const k=.9,h=Math.max(k-Math.abs(d-s),0)/k;return Math.min(d,s)-h*h*k*.25};W.pond=pond;
const valley=(x,z)=>{const g=hg,u=cl((x-g.x)/g.d,0,g.nx-1.001),v=cl((z-g.z)/g.d,0,g.nz-1.001),i=u|0,j=v|0,fx=u-i,fz=v-j,H=(a,b)=>g.h[a*g.nz+b]/100;let h=mix(mix(H(i,j),H(i+1,j),fx),mix(H(i,j+1),H(i+1,j+1),fx),fz);
 if(x>g.x+(g.nx-1)*g.d)h=mix(h,-13.2,sm(0,8,x-g.x-(g.nx-1)*g.d));if(x<g.x)h+=(g.x-x)*.16;if(z<g.z)h=mix(h,-15.6,sm(0,34,g.z-z));return h};
W.hAt=function(x,z){
 const nz=W.noise(x*.013,z*.013)-.5,n2=W.noise(x*.05,z*.05,1)-.5;
 const e=mix(-16.5,-35,sm(-13,-3,x))+nz*7-sm(14,30,x)*34;const M=sm(e-12,e+1.5,z);
 let p=nz*1.1*sm(9,18,Math.hypot(x,z*1.2))+n2*.32;
 p+=1.7*sm(8.5,1.2,Math.hypot(x-4,z+21));                      // 桜の丘
 p+=sm(17,58,x)*17*(1+nz*.8)+sm(13,22,x)*.9;                   // 右の森の山
 p+=sm(-11.5,-21,x)*sm(-15,-9,z)*(2.6+nz*3);                   // 左の土手
 const pd=pond(x,z);p=mix(p,p*.25-.06,sm(3.2,.8,pd));if(pd<.75)p-=1.25*sm(.75,-1.4,pd);
 const b=sm(.30,0,Math.max(Math.abs(x)-5.72,Math.abs(z)-1.5));p=mix(p,0,sm(3.2,.2,Math.max(Math.abs(x)-5.9,Math.abs(z)-1.8)));p+=(.12+.36*sm(.16,-.12,z-.02))*b;
 return M>=1?p:mix(valley(x,z),p,M)};
W.nAt=(x,z,e=.35)=>{const n=v3(W.hAt(x-e,z)-W.hAt(x+e,z),2*e,W.hAt(x,z-e)-W.hAt(x,z+e));return n.normalize()};
W.glslMeadow=`
vec3 meadow(vec2 xz,float k){float a=texture2D(uNoise,xz*.021).r,b=texture2D(uNoise,xz*.083+.3).g;
 vec3 dry=mix(vec3(.070,.152,.128),vec3(.185,.270,.165),clamp(a*1.5-.25+b*.3-.1,0.,1.));
 vec3 liv=mix(vec3(.060,.200,.030),vec3(.230,.360,.045),clamp(a*1.3-.2+b*.45-.15,0.,1.));liv=mix(liv,vec3(.32,.38,.06),smoothstep(.62,.85,b)*.5);
 return mix(dry,liv,k);}
float lifeK(vec2 xz){vec2 b=lifeBirth(xz);return smoothstep(0.,1.3,uTime-b.x)*smoothstep(.30,.95,b.y);}`;
W.buildLand=function(){
 const H=W.land().tanada.x.hg;hg=Object.assign({},H,{h:W.b64(H.h,Int16Array)});
 // 中央ほど細かい一枚の地面
 const nx=190,nz=190,P=new Float32Array((nx+1)*(nz+1)*3),N=new Float32Array(P.length),I=[];const wx=u=>{const a=Math.abs(u);return Math.sign(u)*(a*22+Math.pow(a,4.2)*118)},wz=v=>{const t=v;return 14-(t*34+Math.pow(t,4)*100)};
 for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k+=3){const x=wx(i/nx*2-1),z=wz(j/nz),y=W.hAt(x,z);P[k]=x;P[k+1]=y;P[k+2]=z}
 for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k+=3){const n=W.nAt(P[k],P[k+2],Math.max(.25,Math.abs(P[k])*.012));N[k]=n.x;N[k+1]=n.y;N[k+2]=n.z}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);
 W.uPetal??={value:0};const m=W.mat({hq:true,uniforms:{uP:W.uPetal},fdecl:'uniform float uP;'+W.glslMeadow,frag:`
  float k=lifeK(vW.xz),y=vW.y;vec4 nz=texture2D(uNoise,vW.xz*.31),n3=texture2D(uNoise,vW.xz*1.7);float far=smoothstep(25.,60.,length(cameraPosition-vW));
  s.alb=meadow(vW.xz,k)*(.55+.75*n3.b*(1.-far*.6)+.25*far);
  float bed=max(abs(vW.x)-5.72,abs(vW.z)-1.56);float fo=max(smoothstep(15.5,23.,vW.x),smoothstep(-17.,-24.,vW.x)*step(-26.,vW.z));
  vec3 soil=mix(vec3(.085,.052,.034),vec3(.150,.098,.062),nz.b*.6+n3.b*.5);
  float cliff=smoothstep(.80,.62,s.n.y);s.alb=mix(s.alb,mix(soil,vec3(.16,.14,.11),nz.r),cliff*.8);
  float w=y-(${W.WATER.toFixed(2)});float nearP=step(-26.,vW.z);
  float shore=smoothstep(.34,.08,w+(nz.b-.5)*.18)*nearP;vec3 mud=mix(vec3(.10,.082,.058),vec3(.19,.17,.135),n3.b*n3.b*1.3);s.alb=mix(s.alb,mud,shore);
  s.alb*=mix(1.,.55,smoothstep(.10,-.02,w)*nearP);s.alb=mix(s.alb,vec3(.020,.050,.045),smoothstep(-.05,-.75,w)*nearP*.85);
  vec3 bk=soil*(.8+.5*n3.b);s.alb=mix(s.alb,bk,smoothstep(.12,-.10,bed+(n3.b-.5)*.22));
  s.n=normalize(s.n+vec3(n3.b-.5,0.,texture2D(uNoise,vW.zx*1.7).b-.5)*(.9*(1.-far)));s.wrap=.35;
  float fc=smoothstep(.60,.70,texture2D(uNoise,vW.xz*.035+.5).g)*smoothstep(16.,30.,length(cameraPosition-vW))*(1.-cliff)*(1.-shore);
  float sp=smoothstep(.52,.72,texture2D(uNoise,vW.xz*.9).b);vec3 fl=mix(vec3(.80,.30,.48),vec3(.95,.70,.08),step(.5,texture2D(uNoise,vW.xz*.011).r));s.alb=mix(s.alb,fl,fc*sp*k*.75);
  s.alb=mix(s.alb,mix(vec3(.026,.045,.018),vec3(.085,.105,.040),n3.b*.7+nz.b*.3)*mix(.75,1.15,nz.r),fo*.88*(1.-shore));s.ao=mix(.55,1.,smoothstep(0.,.6,abs(bed)+step(bed,-.3)));s.emis=(s.alb*1.6+vec3(.03,.04,.0))*gust(vW.xz)*.5*smoothstep(-.05,.25,bed);
  // 散りつもった花びら
  float pr=length((vW.xz-vec2(4.,-19.5))/vec2(8.5,6.));float pd=uP*(exp(-pr*pr*1.5)*1.05+.05)*(1.-shore)*step(nz.r*.5,.6);if(pd>.01){float cd=length(cameraPosition-vW);vec2 pc=vW.xz*7.5,ci=floor(pc);vec4 rn=texture2D(uNoise,(ci+.5)*vec2(.0371,.0593));vec2 o=fract(pc)-.5-(fract(rn.rg*7.)-.5)*.75;float an=rn.b*40.;o=mat2(cos(an),sin(an),-sin(an),cos(an))*o;float pe=smoothstep(1.,.8,length(o/(vec2(.31,.17)*(.7+.6*fract(rn.b*17.))))+.35*(n3.r-.5))*step(fract(rn.g*13.7+rn.r*5.),pd);pe=mix(pe,pd*.20,smoothstep(16.,38.,cd));s.alb=mix(s.alb,vec3(.93,.66,.72)*(.8+.25*rn.r),clamp(pe,0.,1.));}`});
 W.ground=W.add(new T.Mesh(g,m),{refl:true,cast:false});W.ground.renderOrder=2;
 // 棚田の土手とあぜ
 const tg=W.geo('tanada'),tm=W.mat({vdecl:'attribute vec4 color;',fdecl:W.glslMeadow,vert:'col=color;',frag:`vec4 q=texture2D(uNoise,vW.xz*.6),q2=texture2D(uNoise,vec2(vW.x+vW.z,vW.y*1.6)*.35);float k=max(lifeK(vW.xz),uDay*.35);s.alb=meadow(vW.xz*.7,k)*(.65+.6*q.b)*(.75+.5*q2.b);s.alb=mix(vec3(.10,.07,.05),s.alb,smoothstep(.15,.5,vC.r+q.b*.3));s.ao=vC.a;s.wrap=.35;s.trans=.35;s.rim=.35;`});
 W.add(new T.Mesh(tg,tm),{cast:false});
 // 田んぼ: 水鏡 / れんげ / 早苗
 const wm=W.mat({vdecl:'attribute vec4 color;',fdecl:W.glslMeadow+'float rip(vec2 p){return texture2D(uNoise,p).a;}',vert:'col=color;',defines:{NOFOG:1},frag:`
  float kd=vC.r,r1=vC.g;vec3 V2=-V;float d=length(cameraPosition-vW);vec2 p=vW.xz*.22+vec2(uTime*.012,uTime*.007);float e=.012;float a=rip(p),bx=rip(p+vec2(e,0.)),bz=rip(p+vec2(0.,e));
  vec3 n=normalize(vec3((a-bx)*.55,1.,(a-bz)*.55));vec3 r=reflect(V2,n);r.y=abs(r.y);vec3 sk=skyCol(normalize(r));float f=mix(.35,1.,pow(1.-max(dot(n,V),0.),2.2));
  float cs=max(dot(normalize(r),normalize(uSun)),0.);sk+=uSunCol*(pow(cs,60.)*.55+pow(cs,700.)*5.)*uSunVis;sk+=uSunCol*glint(vec2(V.x/V.z*9.,log(d)*7.))*(pow(cs,9.)*2.6+.16)*uSunVis;
  vec3 mud=vec3(.05,.045,.035)*(uSunCol*.25+ambient(vec3(0.,1.,0.)));vec3 wc=mix(mud,sk*(.86+.14*r1),f);
  float k=max(lifeK(vW.xz),uDay*.3);vec2 g2=vW.xz*mat2(.8,.6,-.6,.8)*2.2;float row=smoothstep(.35,.1,abs(fract(g2.x)-.5))*smoothstep(.45,.2,abs(fract(g2.y*1.4)-.5));
  vec3 li=uSunCol*.55+ambient(vec3(0.,1.,0.));float q=texture2D(uNoise,vW.xz*1.1).b;vec3 ren=mix(meadow(vW.xz,k),vec3(.62,.17,.42),k*smoothstep(.35,.6,q))*li;vec3 nae=vec3(.12,.30,.05)*li;
  vec3 c=wc;if(kd>.75)c=mix(wc,nae,row*.55*mix(.4,1.,k)*smoothstep(110.,45.,d));else if(kd>.25)c=ren*(.7+.5*q);
  c=fogIt(c,vW,cameraPosition);s.alb=vec3(0.);s.emis=c;`});
 W.add(new T.Mesh(W.geo('tanbo'),wm),{cast:false});
 // 山なみ
 const ym=W.mat({vdecl:'attribute vec4 color;',vert:'col=color;',frag:`float h=vC.r;vec4 q=texture2D(uNoise,vW.xz*.016+vW.y*.01),q2=texture2D(uNoise,vec2(vW.x+vW.z*.6,vW.y*1.25)*.055);float tr=q2.b*.65+q.b*.35;
  vec3 fo=mix(vec3(.030,.060,.030),vec3(.085,.135,.050),smoothstep(.3,.75,tr));fo=mix(fo,vec3(.42,.20,.27),smoothstep(.62,.74,q.g+tr*.15)*smoothstep(.45,.62,tr)*.75*(.25+.75*uDay)*(1.-smoothstep(.35,.6,h)));
  s.alb=mix(fo,vec3(.17,.155,.15),smoothstep(.60,.80,h+(tr-.5)*.25));s.alb*=.55+.75*vC.g;s.n=normalize(s.n+vec3(q2.b-.5,0.,q2.r-.5)*.7);s.ao=vC.a;s.wrap=.3;s.rim=.2;`});
 for(const k of['yamaL','yamaR','shima'])W.add(new T.Mesh(W.geo(k),ym),{refl:k!=='shima',cast:false});
 // 海
 const sg=new T.PlaneGeometry(2600,860,1,1).rotateX(-Math.PI/2).translate(0,-14.2,-560);
 const sea=W.mat({defines:{NOFOG:1},fdecl:'float rip(vec2 p){return texture2D(uNoise,p).a;}',frag:`float d=length(cameraPosition-vW);vec2 p=vW.xz*vec2(.020,.034);vec2 t=vec2(uTime*.006,uTime*.011);float e=.006;
  float a=rip(p+t)+.6*rip(p*2.7-t*1.7),bx=rip(p+t+vec2(e,0.))+.6*rip(p*2.7-t*1.7+vec2(e,0.)),bz=rip(p+t+vec2(0.,e))+.6*rip(p*2.7-t*1.7+vec2(0.,e));float am=mix(1.6,.55,smoothstep(120.,600.,d));
  vec3 n=normalize(vec3((a-bx)*am*2.,1.,(a-bz)*am*2.));vec3 r=reflect(-V,n);r.y=abs(r.y)+.015;r=normalize(r);vec3 c=skyCol(r)*.80;vec3 L=normalize(vec3(uSun.x,max(uSun.y,.02),uSun.z));
  float az=pow(max(dot(normalize(-V.xz),normalize(L.xz)),0.),90.);float gl=pow(max(dot(r,L),0.),180.);float spk=smoothstep(.62,.9,texture2D(uNoise,vW.xz*vec2(.045,.16)+t*3.).b);
  c+=uSunCol*(gl*(.5+2.4*spk)+az*.22*(.4+spk))*uSunVis;c+=uGlow*az*.30;c=mix(c,c*vec3(.75,.88,.95)+vec3(.0,.012,.02),.4);
  float k=smoothstep(250.,900.,d);vec3 hz=skyCol(normalize(vec3(-V.x,.004,-V.z)));float dd=smoothstep(.15,.50,uDay);hz*=mix(vec3(1.),vec3(.62,.72,.84),dd);c=mix(c,c*vec3(.74,.86,.98),dd);c=mix(c,hz,k*mix(.75,.60,dd));float gz=texture2D(uNoise,vec2(vW.x*.030,vW.z*.011)+t*2.).a;c+=uSunCol*pow(max(dot(normalize(-V.xz),normalize(L.xz)),0.),260.)*(.08+.9*smoothstep(.50,.72,gz)*smoothstep(900.,120.,d))*dd*uSunVis;c=mix(c,mix(uFog,uFogSun,pow(max(dot(-V,normalize(uSun)),0.),6.)),(.35-.25*uDay)*(1.-smoothstep(120.,420.,d)));vec2 ap=vec2(V.x/max(V.z,.05)*8.,log(d)*9.);float ag=max(dot(normalize(-V.xz),normalize(L.xz)),0.);c+=uSunCol*glint(ap)*(pow(ag,34.)*1.9+pow(ag,5.)*.10)*uSunVis*smoothstep(40.,130.,d);s.alb=vec3(0.);s.emis=c;`});
 W.add(new T.Mesh(sg,sea),{cast:false});
 // 空
 const dm=new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}',
  fragmentShader:W.glsl+`varying vec3 v;uniform sampler2D uCloud;void main(){vec3 d=normalize(v);vec3 c=skyCol(d);vec3 s=normalize(uSun);
   float st=pow(h21(floor(d.xy/max(-d.z,.2)*190.)),420.)*smoothstep(.10,.5,d.y)*(1.-smoothstep(.05,.22,uDay));c+=vec3(.9,.95,1.)*st*(.35+.25*sin(uTime*2.+d.x*900.));
   float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));vec2 uv=vec2(az/2.0944+.5+uTime*.00022,max(el,0.)/.8727);vec2 w=(texture2D(uNoise,uv*vec2(5.,2.5)+uTime*.0012).rg-.5)*.006;vec3 k=texture2D(uCloud,vec2(uv.x,min(uv.y,.985))+w).rgb;float a=k.r*smoothstep(.62,.52,abs(uv.x-.5))*(1.-smoothstep(.9,1.,uv.y))*smoothstep(.012,.10,el+(texture2D(uNoise,vec2(az*1.7,.3)).r-.5)*.05);
   float m=max(dot(d,s),0.);vec3 cc=mix(uCloudD*(.72+.45*k.b),uCloudL*(1.+pow(m,8.)*.65),smoothstep(.02,.92,k.g));cc=mix(cc,c,.22+.35*exp(-max(d.y,0.)*22.));c=mix(c,cc,a);
   float sd=acos(clamp(dot(d,s),-1.,1.));c+=vec3(1.,.86,.62)*smoothstep(.0215,.0185,sd)*7.*uSunVis*(1.-a*.75)*(1.-.92*uBow);
   c=mix(c,mix(uFog,uFogSun,pow(m,6.)*.85),smoothstep(.045,-.01,d.y)*.35);gl_FragColor=okc(vec4(c,1.));}`});
 const dome=new T.Mesh(new T.SphereGeometry(500,48,24),dm);dome.frustumCulled=false;dome.renderOrder=-10;dome.layers.enable(1);W.scene.add(dome);
 // 朝もや
 const mg=new T.PlaneGeometry(1,1,1,1),mm=o=>new T.ShaderMaterial({uniforms:Object.assign({},U,{uM:{value:new T.Vector4(...o)}}),transparent:true,depthWrite:false,vertexShader:W.glsl+'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:W.glsl+`varying vec2 u;varying vec3 w;uniform vec4 uM;void main(){float a=texture2D(uNoise,vec2(w.x*uM.x+uTime*.0016*uM.w,u.y*.32+uM.z)).r,b=texture2D(uNoise,vec2(w.x*uM.x*2.7-uTime*.0011,u.y*.7+uM.z*2.)).g;
   float top=.55+.35*a;float k=smoothstep(0.,.25,u.y)*smoothstep(top,top-.5,u.y)*smoothstep(.22,.75,a*.65+b*.5)*smoothstep(0.,.14,u.x)*smoothstep(1.,.86,u.x);vec3 V=normalize(w-cameraPosition);
   vec3 c=mix(uFog*1.08,uFogSun*1.1,pow(max(dot(V,normalize(uSun)),0.),5.)*.9);gl_FragColor=okc(vec4(c,k*uM.y*mix(1.,.42,uDay)));}`});
 W.mist=[[-30,-9.5,-40,78,8,[.0031,.62,.1,1]],[-6,-10.5,-66,130,11,[.0025,.75,.4,-1]],[-20,-9.5,-108,210,15,[.0017,.85,.7,1]],[10,-6,-168,380,26,[.0010,.8,.25,-1]],[0,-4,-340,900,40,[.0005,.7,.55,1]]].map(([x,y,z,w,h,o])=>{const q=new T.Mesh(mg,mm(o));q.position.set(x,y,z);q.scale.set(w,h,1);q.renderOrder=5;W.scene.add(q);return q});
 buildWater();
};
function buildWater(){
 // 池と小川: 水鏡＋浅瀬＋波紋
 const n=128,x0=-13,z0=-23,sx=29,sz=19,d=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)d[j*n+i]=cl((W.hAt(x0+(i+.5)/n*sx,z0+(j+.5)/n*sz)-W.WATER)*.5+.75)*255;
 const t=new T.DataTexture(d,n,n,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;
 const g=new T.PlaneGeometry(sx,sz).rotateX(-Math.PI/2).translate(x0+sx/2,W.WATER,z0+sz/2);
 const m=W.mat({transparent:true,depthWrite:false,uniforms:{uPk:W.uPk={value:0},uRefl:{value:null},uDep:{value:t},uRing:{value:Array.from({length:6},()=>new T.Vector4(0,0,-99,0))}},defines:{NOFOG:1},fdecl:`uniform sampler2D uRefl,uDep;uniform float uPk;uniform vec4 uRing[6];float rip(vec2 p){return texture2D(uNoise,p).a;}`,frag:`
  vec2 du=(vW.xz-vec2(${x0}.,${z0}.))/vec2(${sx}.,${sz}.);float h=(texture2D(uDep,du).r-.75)*2.;float dep=max(-h,0.);
  vec2 p=vW.xz*vec2(.13,.30);vec2 t1=vec2(uTime*.010,uTime*.014),t2=vec2(-uTime*.013,uTime*.021);float e=.006;
  float a=rip(p+t1)+.5*rip(p*2.3+t2),bx=rip(p+t1+vec2(e,0.))+.5*rip(p*2.3+t2+vec2(e,0.)),bz=rip(p+t1+vec2(0.,e))+.5*rip(p*2.3+t2+vec2(0.,e));float calmW=smoothstep(.30,.62,texture2D(uNoise,vW.xz*.021+uTime*.0035).g);vec2 g=vec2(a-bx,a-bz)*vec2(.30,.46)*mix(.22,1.,calmW)*(.6+.6*uWind.z);
  float ringL=0.;for(int i=0;i<6;i++){float ag=uTime-uRing[i].z;if(ag>0.&&ag<3.2){vec2 q=vW.xz-uRing[i].xy;float r=length(q);float rw=(r-ag*1.5)*2.6;float w=sin((r-ag*1.5)*13.)*exp(-rw*rw)*exp(-ag*1.25)*uRing[i].w;g+=q/max(r,.01)*w*.35;ringL+=w;}}
  vec3 nn=normalize(vec3(g.x,1.,g.y));vec2 su=gl_FragCoord.xy/uRes;su.x=1.-su.x;float dist=length(cameraPosition-vW);vec2 off=vec2(-nn.x,nn.z)*vec2(.42,.62)*(10./max(dist,8.));
  vec2 so=su+off;vec3 rf=vec3(0.);for(int i=0;i<9;i++){float k=float(i)/8.-.5;rf+=texture2D(uRefl,clamp(so+vec2(0.,k*mix(.012,.034,calmW)),.002,.998)).rgb;}rf*=.1111;float pn=texture2D(uNoise,vec2(vW.x*.075+nn.x*.45+vW.z*.01,vW.z*.016+.37)).g;float pm=uPk*smoothstep(10.,3.,abs(vW.x-4.2))*smoothstep(.36,.56,pn+.10*calmW);rf=mix(rf,vec3(1.,.62,.72)*(uSunCol*.24+uAmbS*.62)*(.75+.5*pn),pm*.50);float fr=mix(.10,1.,pow(1.-max(dot(nn,V),0.),3.));fr=clamp(fr*1.25+.12,0.,1.);
  vec3 li=uSunCol*.35*shadowAt(vW,vec3(0.,1.,0.))+ambient(vec3(0.,1.,0.));vec3 body=mix(vec3(.13,.145,.10),vec3(.012,.060,.062),smoothstep(0.,.55,dep))*li;
  vec3 c=mix(body,rf,fr*smoothstep(.0,.10,dep));vec3 H=normalize(normalize(uSun)+V);c+=uSunCol*pow(max(dot(nn,H),0.),420.)*2.2*uSunVis;c+=vec3(.6,.62,.6)*max(ringL,0.)*.10*li;{float ag=max(dot(normalize(-V.xz),normalize(uSun.xz)),0.);c+=uSunCol*glint(vW.xz*vec2(.30,.95))*(pow(ag,7.)*.95+.05)*uSunVis*smoothstep(.02,.2,dep);}
  float ed=smoothstep(.085,.015,dep+(rip(vW.xz*.9+t1*3.)-.5)*.07);c=mix(c,(li*.75+.1)*vec3(.95,1.,1.),ed*.30);
  c=fogIt(c,vW,cameraPosition);s.alb=vec3(0.);s.emis=c;s.alpha=smoothstep(.02,-.10,h)*mix(.55,1.,smoothstep(0.,.32,dep));`});
 W.water=W.add(new T.Mesh(g,m),{cast:false});W.water.renderOrder=3;let ri=0;W.ripple=(x,z,k=1,delay=0)=>{if(pond(x,z)>.1)return;m.uniforms.uRing.value[ri++%6].set(x,z,U.uTime.value+delay,k)};
}
})();

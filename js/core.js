// 描画の土台：共通の光・影・水鏡・仕上げ
(function(){
const T=THREE,W=window.World={parts:[],T};
const v3=(x,y,z)=>new T.Vector3(x,y,z),u=v=>({value:v});
W.WATER=-0.35;                       // 池の水面
W.LIFE={x:-48,z:-78,s:104,n:104};    // いのちの地図（1マス=1m）
const life=new Float32Array(W.LIFE.n**2).fill(1e6);
const lifeTex=new T.DataTexture(life,W.LIFE.n,W.LIFE.n,T.RedFormat,T.FloatType);lifeTex.needsUpdate=true;
const U=W.U={
 uTime:u(0),uSun:u(v3(-.17,.3,-1).normalize()),uSunCol:u(v3(1,1,1)),uAmbS:u(v3(.5,.6,.8)),uAmbG:u(v3(.2,.2,.2)),uAmbH:u(v3(.3,.2,.2)),
 uZen:u(v3(.2,.3,.6)),uMid:u(v3(.4,.5,.8)),uHor:u(v3(1,.7,.5)),uGlow:u(v3(1,.5,.3)),uCloudL:u(v3(1,1,1)),uCloudD:u(v3(.5,.5,.6)),
 uFog:u(v3(.6,.6,.7)),uFogSun:u(v3(1,.8,.6)),uFogP:u(new T.Vector4(.012,.16,0,1)),
 uDay:u(0),uMist:u(0),uShT:u(1/2048),uBow:u(0),uSunVis:u(0),uShadow:u(null),uShadowM:u(new T.Matrix4()),uShadowOn:u(1),
 uLife:u(lifeTex),uLifeR:u(new T.Vector4(W.LIFE.x,W.LIFE.z,W.LIFE.s,W.LIFE.n)),
 uWind:u(new T.Vector4(.8,.35,1,0)),uClipY:u(-1e3),uRes:u(new T.Vector2(1,1)),uNoise:u(null),uCloud:u(null)};
W.v3=v3;W.u=u;

W.glsl=`
uniform float uTime,uDay,uMist,uShT,uBow,uSunVis,uShadowOn,uClipY;uniform vec3 uSun,uSunCol,uAmbS,uAmbG,uAmbH,uZen,uMid,uHor,uGlow,uFog,uFogSun,uCloudL,uCloudD;
uniform vec4 uFogP,uLifeR,uWind;uniform highp sampler2D uLife;uniform sampler2D uNoise;uniform vec2 uRes;
uniform highp sampler2DShadow uShadow;uniform mat4 uShadowM;
// 計算できない値(NaN/無限大)を画面に出さない。1点でもまじると、にじみの処理で大きな黒い四角に広がる。
// 高速計算モードのGPUでは isnan() が消されることがあるので、ビットの並びで見分ける。
bool badv(vec4 c){return any(equal(floatBitsToUint(c)&uvec4(0x7f800000u),uvec4(0x7f800000u)));}
vec4 okc(vec4 c){return badv(c)?vec4(uFog,0.):clamp(c,0.,100.);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 lifeBirth(vec2 xz){xz+=(texture2D(uNoise,xz*.11).rg-.5)*3.;vec2 g=clamp((xz-uLifeR.xy)/uLifeR.z*uLifeR.w-.5,vec2(0.),vec2(uLifeR.w-1.01));ivec2 i=ivec2(g);vec2 f=fract(g);
 vec4 b=vec4(texelFetch(uLife,i,0).r,texelFetch(uLife,i+ivec2(1,0),0).r,texelFetch(uLife,i+ivec2(0,1),0).r,texelFetch(uLife,i+ivec2(1,1),0).r);
 vec4 w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y)*step(b,vec4(uTime+500.));float s=dot(w,vec4(1.));return vec2(s>.01?dot(w,b)/s:1e6,s);}
float lifeAge(vec2 xz){vec2 b=lifeBirth(xz);return b.y>.5?uTime-b.x:-9.;}
vec3 windAt(vec3 p,float flex){ // ゆったりした風のうねり＋こまかいゆれ
 float g=texture2D(uNoise,p.xz*.012-uWind.xy*uTime*.022).r,g2=texture2D(uNoise,p.xz*.05-uWind.xy*uTime*.05).g;
 float a=(g*1.5-.35)*uWind.z;vec3 w=vec3(uWind.x,0.,uWind.y)*a*flex;w.xz+=(vec2(g2,1.-g2)-.5)*flex*.5*uWind.z;w.y=-length(w.xz)*.28*flex;return w;}
float gust(vec2 xz){float a=lifeAge(xz);return smoothstep(-.12,.10,a)*(1.-smoothstep(.10,1.1,a));}
vec3 skyCol(vec3 d){ // 雲なしの空。水鏡・霧も同じ式を使う
 float y=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.22,y));c=mix(c,uZen,smoothstep(.12,.75,y));
 vec3 s=normalize(uSun);float m=max(dot(normalize(vec3(d.x,max(d.y,-.02),d.z)),s),0.);
 float az=max(dot(normalize(d.xz+1e-5),normalize(s.xz)),0.);
 c+=uGlow*(pow(az,5.)*exp(-y*6.5)*.75+pow(m,24.)*.5+pow(m,220.)*.9*uSunVis);return c;}
// 水のきらめき: 2枚のさざなみが重なった所だけ ちかっと光る
float glint(vec2 p){vec2 t=uTime*vec2(.017,.011);float a=texture2D(uNoise,p+t).a,b=texture2D(uNoise,p*1.31-t.yx*1.2+.37).a;return smoothstep(.36,.54,a*b);}
vec3 fogIt(vec3 c,vec3 wp,vec3 cam){vec3 d=wp-cam;float l=length(d);vec3 v=d/max(l,1e-4);
 float hf=exp(-max(wp.y+14.,0.)*uFogP.y);float k=1.-exp(-max(l-14.,0.)*uFogP.x*(.13+.87*hf)*uFogP.w);
 float s=pow(max(dot(v,normalize(uSun)),0.),6.);vec3 fc=mix(uFog,uFogSun,s*.85);c=mix(c,fc,clamp(k,0.,1.));
 // 低い所にたまる 朝もや（ゆっくり流れる）
 float mi=uMist*exp(-max(wp.y+1.0,0.)*1.15)*smoothstep(20.,62.,l)*smoothstep(.30,.72,texture2D(uNoise,wp.xz*.011+uTime*vec2(.0021,.0009)).r);
 return mix(c,mix(uFog,uFogSun,.30+s*.6)*1.08,mi*.50);}
float cloudShade(vec2 xz){float n=texture2D(uNoise,xz*.0045+uTime*.0016).r;return mix(1.,smoothstep(.34,.56,n)*.55+.45,.8);}
float shadowAt(vec3 wp,vec3 n){vec4 q=uShadowM*vec4(wp+n*.05,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;
 float t=uShT,r=0.;s.z-=.0012;
 #if defined(HQ_SHADOW)&&defined(IS_FRAG)
 float a=6.2831*h21(gl_FragCoord.xy);mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
 for(int i=0;i<8;i++){float fi=float(i)+.5;float rr=sqrt(fi/8.)*2.6*t,th=fi*2.39996;r+=texture(uShadow,vec3(s.xy+m*vec2(cos(th),sin(th))*rr,s.z));}r/=8.;
 #else
 r=(texture(uShadow,s+vec3(-t,-t,0.))+texture(uShadow,s+vec3(t,-t,0.))+texture(uShadow,s+vec3(-t,t,0.))+texture(uShadow,s+vec3(t,t,0.)))*.25;
 #endif
 vec2 e=smoothstep(vec2(.5),vec2(.42),abs(s.xy-.5));return mix(1.,r,e.x*e.y*uShadowOn);}
vec3 ambient(vec3 n){float k=n.y*.5+.5;vec3 a=mix(uAmbG,uAmbS,k);float h=max(dot(normalize(n.xz+1e-4),normalize(uSun.xz)),0.)*(1.-abs(n.y));return a+uAmbH*h;}
`;
const V0=`varying vec3 vW;centroid varying vec3 vN;centroid varying vec4 vC;varying vec2 vUv;` // centroid: 細い三角形で色がはみ出さない;
W.mats=[];
// vert: p(位置) n(法線) を書きかえ、wp/wn を作る。 frag: S s を書きかえる。
W.mat=function(o){
 const defs=Object.assign({},o.defines);if(o.hq)defs.HQ_SHADOW=1;
 const uni=Object.assign({},U,o.uniforms||{});
 const vs=(sh)=>`${W.glsl}${V0}${o.decl||''}${o.vdecl||''}
void main(){vec3 p=position,n=normal;vec4 col=vec4(1.);vec2 tuv=uv;vec3 wp,wn;
${o.vert||''}

#ifndef CUSTOM_WORLD
 wp=(modelMatrix*vec4(p,1.)).xyz;wn=normalize(mat3(modelMatrix)*n);
#endif
${o.vpost||''}
 vW=wp;vN=wn;vC=col;vUv=tuv;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
 const fs=(sh)=>`#define IS_FRAG
${W.glsl}${V0}${o.decl||''}${o.fdecl||''}
struct S{vec3 alb,n,emis;float spec,gloss,trans,ao,wrap,rim,alpha,shade;};
void main(){${o.noclip?'':'if(vW.y<uClipY)discard;'}
 S s;s.alb=vC.rgb;s.n=normalize(vN);s.emis=vec3(0.);s.spec=0.;s.gloss=20.;s.trans=0.;s.ao=1.;s.wrap=.25;s.rim=0.;s.alpha=1.;s.shade=1.;
 vec3 V=normalize(cameraPosition-vW);
 {${o.frag||''}
 }
${sh?' gl_FragColor=vec4(1.);}':`
 vec3 L=normalize(uSun);float nl=dot(s.n,L);float d=max((nl+s.wrap)/(1.+s.wrap),0.);
#ifdef VSHADOW
 float sh=vSh*s.shade;
#else
 float sh=shadowAt(vW,vN)*s.shade;
#endif
 sh*=cloudShade(vW.xz);
 vec3 li=uSunCol*d*sh*mix(vec3(1.05,.80,.88),vec3(1.),smoothstep(.0,.55,d*sh))+ambient(s.n)*s.ao; // 影のきわは ほんのり桃色
 vec3 c=s.alb*li;
 c+=s.alb*uSunCol*s.trans*sh*(.35+.65*pow(max(dot(-V,L),0.),3.))*max(.35-nl*.65,0.);
 if(s.spec>0.){vec3 H=normalize(L+V);c+=uSunCol*s.spec*pow(max(dot(s.n,H),0.),s.gloss)*sh*step(0.,nl+.2);c+=skyCol(reflect(-V,s.n))*s.spec*.18*pow(1.-max(dot(s.n,V),0.),3.)*s.ao;}
 if(s.rim>0.){float f=pow(1.-clamp(dot(s.n,V),0.,1.),2.6);c+=(uSunCol*.78*(.25+.75*max(dot(-V,L),0.))*mix(.30,1.,sh)+uAmbS*.45)*(s.alb*.86+.05)*f*s.rim*mix(.6,1.,s.ao);}
 c+=s.emis;
#ifndef NOFOG
 c=fogIt(c,vW,cameraPosition);
#endif
 gl_FragColor=okc(vec4(c,s.alpha));}`}`;
 const mk=sh=>new T.ShaderMaterial({uniforms:uni,defines:sh?Object.assign({SHADOWPASS:1},defs):defs,vertexShader:vs(sh),fragmentShader:fs(sh),side:o.side??T.FrontSide,transparent:!!o.transparent,depthWrite:o.depthWrite??true,alphaToCoverage:!!o.a2c&&!sh,blending:o.blending??T.NormalBlending});
 const m=mk(false);m.shadowMat=o.cast?mk(true):null;W.mats.push(m);return m;};

// ===== いのちの波 =====
W.lifeReset=(full)=>{life.fill(full?-1e3:1e6);lifeTex.needsUpdate=true};
W.lifeWave=(x,z,R,speed=9,delay=0)=>{const L=W.LIFE,t=U.uTime.value+delay;let n=0;for(let j=0;j<L.n;j++)for(let i=0;i<L.n;i++){
 const wx=L.x+(i+.5)*L.s/L.n,wz=L.z+(j+.5)*L.s/L.n,dx=wx-x,dz=(wz-z);const a=Math.atan2(dz,dx);
 const r=Math.hypot(dx,dz),e=R*(1+.16*Math.sin(a*3+x)+.1*Math.sin(a*7+z*2));if(r<e){const b=t+r/speed;const k=j*L.n+i;if(b<life[k]){if(life[k]>1e5)n++;life[k]=b}}}
 lifeTex.needsUpdate=true;return n};
W.lifeGet=()=>Array.from(life,v=>v<1e5?1:0);
W.lifeSet=a=>{for(let i=0;i<life.length;i++)life[i]=a[i]?-1e3:1e6;lifeTex.needsUpdate=true};
W.lifeAgeAt=(x,z)=>{const L=W.LIFE,i=Math.floor((x-L.x)/L.s*L.n),j=Math.floor((z-L.z)/L.s*L.n);return U.uTime.value-(life[j*L.n+i]??1e6)};

// ===== 時こく =====  0=夜明け前 .35=朝やけ .7=金色 1=あかるい朝
// 天頂=淡い藍 / 中ほど=桃色 / 地平=金色。影の色(as,ag)は青むらさき〜ラベンダー、日ざし(sun)は暖かい朝日。mi=朝もやの濃さ
const K=[
 {t:0,  e:1.3,zen:[.085,.125,.42],mid:[.40,.24,.52],hor:[.98,.47,.33],glow:[.62,.25,.09],sun:[1.10,.56,.42],as:[.40,.46,.86],ag:[.20,.18,.31],ah:[.44,.22,.20],fog:[.42,.36,.63],fs:[.92,.50,.38],cl:[1.05,.54,.46],cd:[.36,.29,.56],fp:[.0165,.115],vis:.45,mi:1},
 {t:.3, e:4.2,zen:[.10,.20,.56],mid:[.48,.35,.62],hor:[1.02,.56,.33],glow:[.72,.31,.10],sun:[2.15,1.08,.60],as:[.43,.50,.86],ag:[.23,.20,.27],ah:[.42,.22,.15],fog:[.52,.44,.67],fs:[1.02,.62,.38],cl:[1.24,.70,.50],cd:[.46,.37,.60],fp:[.0140,.115],vis:.9,mi:.8},
 {t:.65,e:10.5,zen:[.11,.30,.72],mid:[.45,.49,.80],hor:[1.0,.68,.42],glow:[.70,.41,.15],sun:[2.35,1.50,.90],as:[.44,.54,.86],ag:[.25,.24,.22],ah:[.36,.23,.13],fog:[.60,.57,.77],fs:[1.04,.77,.50],cl:[1.34,.92,.70],cd:[.64,.52,.76],fp:[.0105,.115],vis:1,mi:.5},
 {t:1,  e:18, zen:[.10,.33,.80],mid:[.50,.50,.86],hor:[1.04,.64,.44],glow:[.95,.50,.20],sun:[2.40,1.80,1.18],as:[.48,.59,.92],ag:[.28,.27,.22],ah:[.28,.21,.14],fog:[.64,.66,.90],fs:[1.03,.78,.56],cl:[1.34,.94,.82],cd:[.78,.66,.90],fp:[.0070,.11],vis:1,mi:.25}];
W.K=K;const SUN_AZ=-.19;
W.setDay=d=>{d=Math.max(0,Math.min(1,d));U.uDay.value=d;let i=0;while(i<K.length-2&&d>K[i+1].t)i++;const a=K[i],b=K[i+1];let f=(d-a.t)/(b.t-a.t);f=f*f*(3-2*f);
 const m=(k,w)=>w.value.set(...a[k].map((v,j)=>v+(b[k][j]-v)*f)),n=k=>a[k]+(b[k]-a[k])*f;
 m('zen',U.uZen);m('mid',U.uMid);m('hor',U.uHor);m('glow',U.uGlow);m('sun',U.uSunCol);m('as',U.uAmbS);m('ag',U.uAmbG);m('ah',U.uAmbH);m('fog',U.uFog);m('fs',U.uFogSun);m('cl',U.uCloudL);m('cd',U.uCloudD);
 U.uFogP.value.x=a.fp[0]+(b.fp[0]-a.fp[0])*f;U.uFogP.value.y=a.fp[1]+(b.fp[1]-a.fp[1])*f;U.uSunVis.value=n('vis');U.uMist.value=n('mi');
 const e=n('e')*Math.PI/180;U.uSun.value.set(Math.sin(SUN_AZ)*Math.cos(e),Math.sin(e),-Math.cos(SUN_AZ)*Math.cos(e));
 const el=Math.max(e,.21);U.uShadowOn.value=Math.min(1,.15+U.uSunVis.value*1.2);const la=-.46;W.light.set(Math.sin(la)*Math.cos(el),Math.sin(el),-Math.cos(la)*Math.cos(el));};
W.light=v3(0,.3,-1);

// ===== 描画 =====
W.init=function(canvas){
 const r=W.r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false});
 if(!r.capabilities.isWebGL2)throw Error('webgl2');
 r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=false;r.info.autoReset=false;
 const gl=r.getContext();W.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
 W.scene=new T.Scene();W.shScene=new T.Scene();W.scene.matrixWorldAutoUpdate=true;
 W.cam=new T.PerspectiveCamera(32,1,.3,900);W.rcam=new T.PerspectiveCamera();W.rcam.matrixAutoUpdate=false;W.rcam.matrixWorldAutoUpdate=false;W.rcam.layers.set(1);
 // 影
 mkShadow(2048);W.tier=2;
 W.lcam=new T.OrthographicCamera(-30,30,30,-30,1,120);
 W.setDay(0);W.buildPost();};
function mkShadow(S){if(W.sh){W.sh.depthTexture.dispose();W.sh.dispose()}const dt=new T.DepthTexture(S,S,T.UnsignedIntType);dt.format=T.DepthFormat;dt.compareFunction=T.LessEqualCompare;dt.minFilter=dt.magFilter=T.LinearFilter;
 W.sh=new T.WebGLRenderTarget(S,S,{depthTexture:dt,minFilter:T.NearestFilter,magFilter:T.NearestFilter});U.uShadow.value=dt;U.uShT.value=1/S;W.shS=S}
// 重さの段: 2=全部 1=影1536・なめらかさ控えめ 0=影1024・にじみ3枚・光すじなし（game.js の自動調整が選ぶ）
W.setTier=t=>{const s=W.low||t<2?2:4;if(t===W.tier&&s===W.samples)return;W.tier=t;W.samples=s;const S=[1024,1536,2048][t];if(S!==W.shS)mkShadow(S);W.fresh=true};
W.add=function(mesh,{refl=false,cast=true}={}){mesh.frustumCulled=mesh.frustumCulled&&!mesh.geometry.isInstancedBufferGeometry;if(refl)mesh.layers.enable(1);W.scene.add(mesh);
 if(cast&&mesh.material.shadowMat){const p=new T.Mesh(mesh.geometry,mesh.material.shadowMat);p.matrixAutoUpdate=false;p.matrixWorldAutoUpdate=false;p.frustumCulled=false;p.userData.src=mesh;W.shScene.add(p);mesh.userData.proxy=p}return mesh};
function rt(w,h,o={}){return new T.WebGLRenderTarget(w,h,Object.assign({type:W.hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},o))}
W.buildPost=function(){
 const cam=W.qcam=new T.OrthographicCamera(-1,1,1,-1,0,1),geo=new T.PlaneGeometry(2,2),qs=new T.Scene(),q=new T.Mesh(geo);q.frustumCulled=false;qs.add(q);
 const pm=(f,un)=>new T.ShaderMaterial({uniforms:un,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;vec3 ok3(vec3 c,vec3 d){return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u)))?d:c;}'+f});
 W.pass=(m,t)=>{q.material=m;W.r.setRenderTarget(t);W.r.render(qs,cam)};
 const P=W.P={};
 P.down=pm(`uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0.);
  vec3 a=texture2D(t,u+px*vec2(-1.,-1.)).rgb,b=texture2D(t,u+px*vec2(1.,-1.)).rgb,d=texture2D(t,u+px*vec2(-1.,1.)).rgb,e=texture2D(t,u+px*vec2(1.,1.)).rgb;
  if(first>.5){a=ok3(a,vec3(0.));b=ok3(b,vec3(0.));d=ok3(d,vec3(0.));e=ok3(e,vec3(0.));a/=1.+max(a.r,max(a.g,a.b))*.25;b/=1.+max(b.r,max(b.g,b.b))*.25;d/=1.+max(d.r,max(d.g,d.b))*.25;e/=1.+max(e.r,max(e.g,e.b))*.25;}
  c=(a+b+d+e)*.25;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.98,1.9,l);}gl_FragColor=vec4(c,1.);}`,{t:u(null),px:u(new T.Vector2),first:u(0)});
 P.up=pm(`uniform sampler2D t,s;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,u).rgb*4.;
  c+=(texture2D(t,u+px*vec2(1,0)).rgb+texture2D(t,u-px*vec2(1,0)).rgb+texture2D(t,u+px*vec2(0,1)).rgb+texture2D(t,u-px*vec2(0,1)).rgb)*2.;
  c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1,-1)).rgb+texture2D(t,u+px*vec2(-1,1)).rgb;gl_FragColor=vec4(texture2D(s,u).rgb+c/16.*k,1.);}`,{t:u(null),s:u(null),px:u(new T.Vector2),k:u(1)});
 P.rays=pm(`uniform sampler2D t;uniform vec2 sun;uniform float k;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){vec2 d=(sun-u)/22.*.82;vec2 p=u+d*h(gl_FragCoord.xy);float w=1.,s=0.;vec3 c=vec3(0.);for(int i=0;i<22;i++){c+=texture2D(t,p).rgb*w;s+=w;w*=.94;p+=d;}gl_FragColor=vec4(c/s*k,1.);}`,{t:u(null),sun:u(new T.Vector2),k:u(1)});
 P.fin=pm(`uniform sampler2D t,b,g;uniform float time,mist,bl,sat,expo;uniform vec3 mistC,lift,gain;uniform vec2 asp;
  // ACES Filmic（three.js の ACESFilmicToneMapping と同じ式）
  vec3 tone(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c*expo/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){vec3 c=ok3(texture2D(t,u).rgb,texture2D(b,u).rgb);c+=texture2D(b,u).rgb*bl+texture2D(g,u).rgb;
  vec2 v=(u-.5)*asp;c*=mix(vec3(1.),vec3(.80,.76,.86),clamp(dot(v,v)*.95,0.,1.));c=mix(c,mistC,mist);
  c=c*gain+lift;float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,sat),0.);c+=vec3(.016,.011,.034)*smoothstep(.24,0.,l); // 影は黒でなく ラベンダーへ
  c=tone(c);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
  {t:u(null),b:u(null),g:u(null),time:U.uTime,mist:u(0),bl:u(.50),sat:u(1.08),expo:u(.98),mistC:u(v3(.8,.82,.9)),lift:u(v3(.0,.0,.004)),gain:u(v3(1.04,1.02,1)),asp:u(new T.Vector2(1,1))});
};
// 大きさも重さの段も同じなら 作り直さない（作り直すと画面がいったん消える）
W.resize=function(w,h,scale){const key=[Math.round(w*scale),Math.round(h*scale),W.samples,W.tier,!!W.eco].join();W.w=w;W.h=h;W.scale=scale;if(key===W.rkey)return;W.rkey=key;W.fresh=true;const r=W.r;r.setPixelRatio(1);r.setSize(Math.round(w*scale),Math.round(h*scale),false);const pw=r.domElement.width,ph=r.domElement.height;
 for(const k of['main','refl','rays'])W[k]?.dispose();W.bl?.forEach(b=>{b.a.dispose();b.b.dispose()});
 W.main=rt(pw,ph,{depthBuffer:true,samples:W.samples??4});W.refl=rt(pw>>(W.eco?2:1),ph>>(W.eco?2:1),{depthBuffer:true});W.rays=rt(pw>>2,ph>>2);
 W.bl=[];const lq=W.tier===0;let a=pw>>(lq?2:1),b=ph>>(lq?2:1);for(let i=0;i<(lq?3:5);i++){W.bl.push({a:rt(Math.max(a,2),Math.max(b,2)),b:rt(Math.max(a,2),Math.max(b,2))});a>>=1;b>>=1}
 U.uRes.value.set(pw,ph);const as=pw/ph;W.P.fin.uniforms.asp.value.set(as>1?1.25:as*1.25,as>1?1.25/as*1.2:1.25)};
const refM=new T.Matrix4(),flipX=new T.Matrix4().makeScale(-1,1,1),tmp=v3(),tm=new T.Matrix4();
W.render=function(target=null){
 const r=W.r,c=W.cam;r.info.reset();W.scene.updateMatrixWorld();c.updateMatrixWorld();
 // 重い端末では 影だけ1コマおきに描く（W.eco）。水鏡は毎コマ描かないと 水面がちらつくので、小さく描いて軽くする
 const fr=W.fr=(W.fr||0)+1,all=!W.eco||W.fresh||target;W.fresh=false;const doS=all||fr%2===0;
 if(doS){const ct=W.shCenter||v3(0,0,-11);W.lcam.position.copy(ct).addScaledVector(W.light,60);W.lcam.up.set(0,1,0);W.lcam.lookAt(ct);W.lcam.updateMatrixWorld();
 const tx=60/W.shS;tm.copy(W.lcam.matrixWorld).invert();tmp.set(0,0,0).applyMatrix4(tm);const dx=tmp.x-Math.round(tmp.x/tx)*tx,dy=tmp.y-Math.round(tmp.y/tx)*tx;W.lcam.translateX(dx);W.lcam.translateY(dy);W.lcam.updateMatrixWorld();
 U.uShadowM.value.multiplyMatrices(W.lcam.projectionMatrix,W.lcam.matrixWorldInverse);
 for(const p of W.shScene.children){p.visible=p.userData.src.visible&&(!p.userData.src.parent||p.userData.src.parent.visible);p.matrixWorld.copy(p.userData.src.matrixWorld)}
 const st=U.uShadow.value;U.uShadow.value=W.dummyShadow||(W.dummyShadow=mkDummy());r.setRenderTarget(W.sh);r.clear(true,true,false);r.render(W.shScene,W.lcam);U.uShadow.value=st}
 // 水鏡
 if(W.waterOn!==false){const y=W.WATER;refM.set(1,0,0,0, 0,-1,0,2*y, 0,0,1,0, 0,0,0,1);W.rcam.matrixWorld.multiplyMatrices(refM,c.matrixWorld);W.rcam.matrixWorldInverse.copy(W.rcam.matrixWorld).invert();W.rcam.projectionMatrix.multiplyMatrices(flipX,c.projectionMatrix);W.rcam.projectionMatrixInverse.copy(W.rcam.projectionMatrix).invert();
 U.uClipY.value=y-.02;if(W.water)W.water.material.uniforms.uRefl.value=null;r.setRenderTarget(W.refl);r.clear(true,true,false);r.render(W.scene,W.rcam);U.uClipY.value=-1e3;if(W.water)W.water.material.uniforms.uRefl.value=W.refl.texture;}
 // 本番
 r.setRenderTarget(W.main);r.clear(true,true,false);r.render(W.scene,c);W.stats={tri:r.info.render.triangles,calls:r.info.render.calls};
 // 光のにじみ・光すじ
 const P=W.P,B=W.bl;let src=W.main;B.forEach((b,i)=>{P.down.uniforms.t.value=src.texture;P.down.uniforms.px.value.set(.5/b.a.width,.5/b.a.height);P.down.uniforms.first.value=i?0:1;W.pass(P.down,b.a);src=b.a});
 let up=B[B.length-1].a;for(let i=B.length-2;i>=0;i--){P.up.uniforms.t.value=up.texture;P.up.uniforms.s.value=B[i].a.texture;P.up.uniforms.px.value.set(1/up.width,1/up.height);P.up.uniforms.k.value=.85;W.pass(P.up,B[i].b);up=B[i].b}
 tmp.copy(U.uSun.value).multiplyScalar(500).add(c.position).project(c);const on=tmp.z<1&&Math.abs(tmp.x)<1.6&&Math.abs(tmp.y)<1.6;
 P.rays.uniforms.t.value=B[1].a.texture;P.rays.uniforms.sun.value.set(tmp.x*.5+.5,tmp.y*.5+.5);P.rays.uniforms.k.value=on&&W.tier?.24*U.uSunVis.value*(W.rayK??1):0;if(W.tier||W.raysOn){W.raysOn=!!W.tier;W.pass(P.rays,W.rays)}
 const f=P.fin.uniforms;f.t.value=W.main.texture;f.b.value=up.texture;f.g.value=W.rays.texture;W.pass(P.fin,target);r.setRenderTarget(null)};
function mkDummy(){const d=new T.DepthTexture(1,1,T.UnsignedIntType);d.format=T.DepthFormat;d.compareFunction=T.LessEqualCompare;const t=new T.WebGLRenderTarget(1,1,{depthTexture:d});W.r.setRenderTarget(t);W.r.clear();return d}

// ===== 道具 =====
W.rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
W.b64=(s,C)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)};
W.geo=function(name){const L=W.land()[name];if(L){const g=L.geo.clone();g.translate(L.t.x,L.t.y,L.t.z);return g}const m=HA.mesh[name],g=new T.BufferGeometry(),q=W.b64(m.p,Int16Array),n=q.length/3,p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[i*3+k]=q[i*3+k]/32767*m.s+m.o[k];
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(W.b64(m.n,Int8Array),3,true));
 if(m.c)g.setAttribute('color',new T.BufferAttribute(W.b64(m.c,Uint8Array),4,true));if(m.b){g.setAttribute('bone',new T.BufferAttribute(W.b64(m.b,Uint8Array),4,true))}
 g.setAttribute('uv',m.u?new T.BufferAttribute(W.b64(m.u,Float32Array),2):new T.BufferAttribute(new Float32Array(n*2),2));
 g.setIndex(new T.BufferAttribute(m.wide?W.b64(m.i,Uint32Array):W.b64(m.i,Uint16Array),1));return g};
// 絵は R|G|B を縦に3段つんだ白黒画像。読みこんで1枚にまとめる
W.tex=(name,{repeat=true,mip=true,aniso=4}={})=>new Promise((ok,ng)=>{const im=new Image;im.onload=()=>{const w=im.width,h=im.height/3|0,cv=document.createElement('canvas');cv.width=w;cv.height=im.height;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const s=c.getImageData(0,0,w,h*3).data,d=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0,o=(h-1-y)*w*4;x<w;x++,o+=4)for(let k=0;k<3;k++)d[o+k]=s[((y+k*h)*w+x)*4];
 const t=new T.DataTexture(d,w,h);t.wrapS=t.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.colorSpace=T.NoColorSpace;t.generateMipmaps=mip;t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=aniso;t.needsUpdate=true;ok(t)};im.onerror=()=>ng(Error('tex '+name));im.src=URL.createObjectURL(new Blob([W.bufs[name]],{type:'image/webp'}))});
W.inst=function(base,n,attrs){const g=new T.InstancedBufferGeometry();g.index=base.index;for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);for(const k in attrs)g.setAttribute(k,new T.InstancedBufferAttribute(attrs[k][0],attrs[k][1]));g.instanceCount=n;return g};
})();

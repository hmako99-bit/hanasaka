// トキと森の仲間たち
(function(){
const W=World,T=THREE,v3=W.v3,U=W.U;
const SRGB='col.rgb=pow(col.rgb,vec3(2.2));';
const skin=(o={})=>{const B=Array.from({length:5},()=>new T.Matrix4());return W.mat(Object.assign({cast:true,hq:true,
 decl:'',vdecl:'attribute vec4 color;attribute vec4 bone;uniform mat4 uB[5];varying vec3 vL;',fdecl:'varying vec3 vL;uniform float uFuzz;',
 uniforms:{uB:{value:B},uFuzz:{value:o.fuzz??1}},
 vert:`col=color;${SRGB} vL=position;float r0=max(1.-bone.x-bone.y-bone.z-bone.w,0.);mat4 M=uB[0]*r0+uB[1]*bone.x+uB[2]*bone.y+uB[3]*bone.z+uB[4]*bone.w;p=(M*vec4(p,1.)).xyz;n=normalize(mat3(M)*n);`,
 frag:`s.ao=mix(.30,1.,vC.a);s.wrap=.50;s.rim=.50+.60*uFuzz;s.trans=.34;
  float k=texture2D(uNoise,vL.xy*2.1+vL.z*1.3).b;float k2=texture2D(uNoise,vL.zy*vec2(3.1,1.2)+vL.x).b;s.alb*=.93+.14*mix(k,k2,.5);s.n=normalize(s.n+(vec3(k,k2,k)-.5)*.28*uFuzz);
  s.alb=mix(s.alb,s.alb*s.alb*1.25,(1.-s.ao)*.45);s.alb*=mix(1.,.70,smoothstep(.55,.95,dot(s.alb,vec3(.3,.5,.2)))*(.35+.65*uDay)); // 白い毛が 日なたで白飛びしないように`},o))};
const SPH=new T.SphereGeometry(1,20,14);
const eyeMat=()=>W.mat({fdecl:'varying vec3 vL;uniform vec3 uIris;uniform float uIr;',vdecl:'varying vec3 vL;',uniforms:{uIris:W.u(v3(.05,.03,.03)),uIr:W.u(0)},vert:'vL=position;',
 frag:`float z=vL.z;s.alb=mix(vec3(.012,.008,.010),uIris,uIr*smoothstep(.86,.82,z)*smoothstep(-.2,.3,z));s.spec=1.3;s.gloss=130.;s.wrap=.2;
  float hl=smoothstep(.36,.26,length(vL.xy-vec2(-.34,.42)))*step(0.,z)+.5*smoothstep(.2,.12,length(vL.xy-vec2(.34,-.36)))*step(0.,z);s.emis=vec3(1.)*hl*(.35+.75*uAmbS.b)+uIris*.0;s.emis+=mix(vec3(.17,.10,.085),uIris*.55,uIr)*smoothstep(.05,-.85,vL.y)*step(.1,z);  // 下がわに たまる光
  s.emis+=skyCol(reflect(-V,s.n))*(.035+.30*pow(1.-max(dot(s.n,V),0.),3.));`});
// 足もとの やわらかい影（草の上でも 地面に立って見えるように）
let blobM;const blob=()=>{blobM??=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(.055,.040,.105,smoothstep(1.,.15,r)*.62);}'});const m=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),blobM);m.renderOrder=2.2;m.userData.blob=1;return m};
W.PAL=['usagi','risu','kuma','kaeru','kitsune','neko','inu','tanuki','panda','hitsuji'];
// あとから来た友達は もとの形(js/fallback.js)を持たないので、読めないときは にた子の形で出る
const ALT={neko:'kitsune',inu:'kuma',tanuki:'kuma',panda:'kuma',hitsuji:'usagi'};
const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler();
const about=(M,x,y,z,rx,ry,rz,sx=1,sy=1,sz=1)=>{M.makeTranslation(x,y,z).multiply(m4.makeRotationFromEuler(e3.set(rx,ry,rz,'YXZ'))).multiply(m4.makeScale(sx,sy,sz)).multiply(m4.makeTranslation(-x,-y,-z));return M};

// 正解のときの しぐさ。ear=耳の付け根[x,y] er=耳の[前後,左右,速さ] tail=しっぽの[上下,左右,寄せ,速さ] z=ねむる姿のしっぽ[軸x,軸y,軸z,角度]
const GEST={usagi:{ear:[.13,1.24],er:[.20,.17,11],tail:[.22,.30,0,17],z:[0,1,0,.30]},risu:{ear:[.20,1.22],er:[.14,.22,15],tail:[.13,.26,0,8.5],z:[.92,0,-.39,.34]},kuma:{ear:[.24,1.20],er:[.10,.26,12],tail:[.10,.50,0,15],z:[0,1,0,.40]},
 kaeru:{},kitsune:{ear:[.20,1.22],er:[.16,.20,10],tail:[.08,.28,.20,8],z:[-.47,0,-.88,.36]},
 neko:{ear:[.20,1.20],er:[.16,.20,12],tail:[.10,.34,0,7],z:[-.47,0,-.88,.30]},inu:{ear:[.27,1.21],er:[.10,.30,11],tail:[.10,.42,0,16],z:[0,1,0,.30]},tanuki:{ear:[.23,1.17],er:[.12,.22,12],tail:[.08,.26,.12,9],z:[-.47,0,-.88,.30]},
 panda:{ear:[.26,1.21],er:[.10,.26,12],tail:[.10,.50,0,15],z:[0,1,0,.40]},hitsuji:{ear:[.33,1.04],er:[.12,.32,10],tail:[.10,.50,0,15],z:[0,1,0,.40]}},ZAX=v3(.947,.124,.295).normalize(),ax=v3(0,1,0),mr=new T.Matrix4(),mt=new T.Matrix4();
const spin=(M,p,a,r)=>M.makeTranslation(p.x,p.y,p.z).multiply(mr.makeRotationAxis(a,r)).multiply(mt.makeTranslation(-p.x,-p.y,-p.z));
// 耳の骨は左右で1本なので、右耳の重みを あいている1番へ移して べつべつに動かす（頭のてっぺんは頭の骨へ）
const splitEars=g=>{if(g.userData.ears)return g;g.userData.ears=1;const b=g.attributes.bone,p=g.attributes.position;for(let i=0;i<b.count;i++){const w=b.getZ(i);b.setX(i,0);if(!w)continue;const x=p.getX(i),e=w*W.sm(.03,.10,Math.abs(x));b.setY(i,Math.min(1,b.getY(i)+w-e));b.setX(i,x<0?e:0);b.setZ(i,x<0?0:e)}b.needsUpdate=true;return g};

class Animal{
 constructor(k,seed=0){this.k=k;this.seed=seed;this.g=new T.Group();this.up=true;this.joy=0;this.pop=9;this.look=0;this.ch=0;this.cd=0;this.ct=0;this.ca=1;this.G=GEST[k];
  const G=W.model&&W.model(k),Gz=W.model&&W.model(k+'_z'),g=G?G.Awake.geo:W.geo(ALT[k]||k),z=Gz?Gz.Asleep.geo:W.geo((ALT[k]||k)+'_z');this.mat=skin({fuzz:k==='kaeru'?.35:1});this.matz=skin({fuzz:k==='kaeru'?.35:1});
  if(this.G.ear)splitEars(g);const zj=Gz&&Gz.Asleep.j;this.zj=this.G.ear&&zj&&zj[3]&&zj[4]?zj:null;this.a=new T.Mesh(g,this.mat);this.z=new T.Mesh(z,this.matz);this.B=this.mat.uniforms.uB.value;this.Bz=this.matz.uniforms.uB.value;
  this.eye=G?[G.Eye_L.t.x,G.Eye_L.t.y,G.Eye_L.t.z,G.Eye_L.s.x]:HA.mesh[ALT[k]||k].eye;const em=eyeMat();if(k==='kaeru'){em.uniforms.uIris.value.set(.75,.42,.05);em.uniforms.uIr.value=1}
  this.eyes=[-1,1].map(s=>{const m=new T.Mesh(SPH,em);m.matrixAutoUpdate=false;return m});
  this.g.add(this.a,this.z,...this.eyes);for(const m of[this.a,this.z])W.shadowOf(m);this.a.layers.enable(1);this.z.layers.enable(1);this.eyes.forEach(m=>m.layers.enable(1));this.bl=blob();this.g.add(this.bl);W.scene.add(this.g)}
 set(x,y,z,ry,s){this.x=x;this.y=y;this.zz=z;this.ry=ry;this.s=s;return this}
 // うれしい しぐさ: d秒あとから s秒間（とちゅうで もう一度よんでも なめらかにつづく）
 cheer(d=0,s=1.5,a=1){this.cd=this.ct>0?Math.min(this.cd,d):d;this.ct=s;this.ca=a}
 wake(){if(!this.up){this.up=true;this.pop=0;this.joy=3}}
 update(dt,t){const sd=this.seed;this.pop+=dt;this.joy=Math.max(0,this.joy-dt*.6);if(this.cd>0)this.cd-=dt;else this.ct=Math.max(0,this.ct-dt);this.ch+=((this.ct>0&&this.cd<=0?this.ca:0)-this.ch)*(1-Math.exp(-dt*(this.ct>0?9:4.5)));const c=this.ch<.002?0:this.ch,Q=this.G;const up=this.up;this.a.visible=up;this.z.visible=!up;this.eyes.forEach(e=>e.visible=up);
  let sy=1,hop=0;if(this.pop<.9){const k=this.pop/.9;sy=1+Math.sin(k*Math.PI*3)*.22*(1-k);hop=Math.sin(Math.min(1,k*1.4)*Math.PI)*.9*(k<.714?1:0)}
  const jj=Math.min(1,this.joy),ph=(t*1.9+sd)%1;if(jj>0&&this.pop>.9){hop+=Math.max(0,Math.sin(ph*Math.PI*2))*.34*jj;sy*=1+(Math.cos(ph*Math.PI*2)*.07-.03)*jj}
  if(up&&c){const q=Math.abs(Math.sin(t*6.5+sd));hop+=q*.085*c;sy*=1+(q-.5)*.05*c}
  const S=W.SAKURA;let tw=Math.atan2(S.x-this.x,S.z-this.zz)-this.ry;tw=Math.atan2(Math.sin(tw),Math.cos(tw))*.80;this.yw=(this.yw||0)+((this.gaze?tw:0)-(this.yw||0))*(1-Math.exp(-dt*2.6));this.g.position.set(this.x,this.y+hop,this.zz);this.g.rotation.y=this.ry+this.yw;{const k=up?.62:.78,q=Math.max(.35,1-hop*.8);this.bl.scale.set(k*q,1,k*q*.9);this.bl.position.y=(.05-hop)/this.s}this.g.scale.set(this.s/Math.sqrt(sy),this.s*sy,this.s/Math.sqrt(sy));
  if(up){const br=Math.sin(t*2.1+sd)*.012,lx=Math.sin(t*.37+sd*3)*.5+Math.sin(t*.83+sd)*.2,hy=Math.max(-.55,Math.min(.55,lx))*.75+this.look,hx=Math.sin(t*.5+sd*2)*.07-.05-(this.gaze?.30:0),hz=Math.sin(t*.61+sd)*.07+jj*Math.sin(t*7)*.08;
   const pf=Q.ear?0:c*(.5+.5*Math.sin(t*13+sd))*.10;about(this.B[0],0,0,0,0,0,0,1+br+pf,1+br*.6-pf*.3,1+br+pf);const nk=this.k==='kaeru'?.62:.78;about(this.B[2],0,nk,0,hx-c*.05,hy,hz+c*Math.sin(t*6.5+sd)*(Q.ear?.06:.13));this.B[2].premultiply(m4.makeTranslation(0,br*.5,0));
   const ew=Math.max(0,Math.sin(t*.9+sd*5)-.93)*14*Math.sin(t*26)*.06;this.B[3].copy(this.B[2]).multiply(about(new T.Matrix4(),0,1.28,0,-.10*Math.sin(t*1.3+sd)-hop*.35,0,ew));
   if(Q.ear){this.B[1].copy(this.B[3]);const[ea,eb,es]=Q.er;for(const s of[1,-1]){const w=Math.sin(t*es+sd+(s<0?Math.PI*.8:0));this.B[s>0?3:1].multiply(about(mr,Q.ear[0]*s,Q.ear[1],0,c*w*ea,0,-s*c*(eb*.35+w*eb)))}}else this.B[1].copy(this.B[0]);
   about(this.B[4],0,.2,-.3,Math.sin(t*1.7+sd)*.05+(Q.tail?c*Q.tail[0]*Math.sin(t*Q.tail[3]*.7+sd):0),Math.sin(t*(1.6+jj*5)+sd)*(.10+jj*.14)*(1-c*.7)+(Q.tail?c*(Q.tail[2]+Q.tail[1]*Math.sin(t*Q.tail[3]+sd)):0),0);
   const bt=(t*.31+sd*.37)%1,bl=bt<.03?Math.abs(bt/.015-1):1,[ex,ey,ez,er]=this.eye;
   this.eyes.forEach((e,i)=>{const s=i?1:-1;e.matrix.copy(this.B[2]).multiply(m4.makeTranslation(ex*s,ey,ez)).multiply(m4.makeRotationFromEuler(e3.set(-.06,s*(this.k==='kaeru'?.42:.30),0))).multiply(m4.makeScale(er*.92,er*(.12+.98*bl)*1.12,er*.62))});
  }else{const br=Math.sin(t*1.25+sd);about(this.Bz[1],0,0,0,0,0,0,1+br*.018+c*.012*Math.sin(t*9),1+br*.045+c*(Q.ear?.022:.055)*Math.sin(t*9),1+br*.018+c*.012*Math.sin(t*9));about(this.Bz[2],0,0,0,0,0,0,1,1+br*.012,1);for(const i of[0,3,4])this.Bz[i].identity();if(this.zj){const w=Math.sin(t*(this.k==='usagi'?8:12)+sd);spin(this.Bz[3],this.zj[3],ZAX,c*(this.k==='usagi'?.62+.20*w:.06+.24*w)).premultiply(this.Bz[2]);const z=Q.z,rd=z[1]===1;spin(this.Bz[4],this.zj[4],ax.set(z[0],z[1],z[2]).normalize(),c*z[3]*(rd?Math.sin(t*14+sd):.5+.5*Math.sin(t*6.5+sd))).premultiply(this.Bz[1])}}}
}
W.Animal=Animal;
W.shadowOf=m=>{if(!m.material.shadowMat)return;const p=new T.Mesh(m.geometry,m.material.shadowMat);p.matrixAutoUpdate=false;p.matrixWorldAutoUpdate=false;p.frustumCulled=false;p.userData.src=m;W.shScene.add(p);m.userData.proxy=p};

// ----- トキ -----
function featherGeo(){const nx=4,nz=7,P=[],N=[],I=[],UV=[];for(let j=0;j<=nz;j++){const t=j/nz;const w=Math.pow(Math.sin(Math.min(1,t*1.9+.12)*Math.PI/2),.7)*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-.62)/.38),2.2)));
  for(let i=0;i<=nx;i++){const x=(i/nx-.5);P.push(x*Math.max(w,.05),-x*x*.35*w-t*t*.05,t);N.push(x*.6,1,.08);UV.push(i/nx,t)}}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);return g}
class Toki{
 constructor(){const g=this.g=new T.Group();this.mat=skin({fuzz:.55});this.B=this.mat.uniforms.uB.value;
  const G=this.G=W.model&&W.model('toki');this.eye=G?[G.Eye_L.t.x,G.Eye_L.t.y,G.Eye_L.t.z,G.Eye_L.s.x]:null; // G=Blender製モデル（無ければ もとの形）
  this.body=new T.Mesh(G?G.Body.geo:W.geo('toki'),this.mat);
  const bm=skin({fuzz:0,frag:'s.ao=1.;s.spec=.55;s.gloss=38.;s.wrap=.2;'});bm.uniforms.uB.value=this.B;bm.shadowMat.uniforms.uB=bm.uniforms.uB;this.bill=new T.Mesh(G?G.Bill.geo:W.geo('bill'),bm);
  const lm=W.mat({cast:true,vdecl:'attribute vec4 color;',vert:`col=color;${SRGB}`,frag:'s.ao=.6+.4*vC.a;s.spec=.2;s.gloss=24.;'});
  this.legs=[-1,1].map(s=>new T.Mesh(G?(s>0?G.Leg_L:G.Leg_R).geo:W.geo('leg'),lm));
  const em=eyeMat();em.uniforms.uIris.value.set(.85,.42,.06);em.uniforms.uIr.value=1;this.eyes=[-1,1].map(()=>{const m=new T.Mesh(SPH,em);m.matrixAutoUpdate=false;return m});
  if(G)this.wings2(G,g);else{
  // 羽: [骨, 位置u, 長さ, 幅, のばした角度, たたんだ角度, 上下の層, 種類]
  const F=[];const D=Math.PI/180;
  for(let i=0;i<10;i++){const k=i/9;F.push([2,.12+.88*k,.62+.30*Math.sin(k*2.3+.35),.15,(-84+80*Math.pow(k,1.25))*D,(-88-4*k)*D,-.002*i,0])}
  for(let i=0;i<12;i++){const k=i/11;F.push([1,k,.60-.02*k,.165,(-97+11*k)*D,(-90+3*k)*D,.0015*i,0])}
  for(let i=0;i<5;i++){const k=i/4;F.push([0,.25+.75*k,.52+.06*k,.17,(-100+4*k)*D,(-92)*D,.006+.0015*i,1])}
  for(const sd of[1,-1])for(let r=0;r<3;r++){const n=[17,16,15][r],L=[.36,.23,.13][r],wd=[.115,.10,.09][r];for(let i=0;i<n;i++){const k=i/(n-1)*2.95+.05,b=Math.min(2,Math.floor(k)),u=k-b;
   const base=b===2?(-84+66*Math.pow(u,1.3)):b===1?(-95+9*u):-98;F.push([b,u,L*(b===2?1-.25*u:1),wd,base*D,-90*D,sd*(.012+.011*r),sd>0?2+r:5+r])}}
  this.F=F;const nF=F.length,N=nF*2+13;this.N=N;const kind=new Float32Array(N*2);F.forEach((f,i)=>{for(const o of[0,nF]){kind[(i+o)*2]=f[7];kind[(i+o)*2+1]=(i*.618)%1}});for(let i=0;i<13;i++){kind[(nF*2+i)*2]=1;kind[(nF*2+i)*2+1]=i/13}
  this.im=new Float32Array(N*16);const ig=W.inst(featherGeo(),N,{iK:[kind,2]});for(let k=0;k<4;k++){}const ib=this.ib=new T.InstancedInterleavedBuffer(this.im,16,1);ib.setUsage(T.DynamicDrawUsage);for(let k=0;k<4;k++)ig.setAttribute('m'+k,new T.InterleavedBufferAttribute(ib,4,k*4));
  const fm=W.mat({cast:true,side:T.DoubleSide,vdecl:'attribute vec2 iK;attribute vec4 m0,m1,m2,m3;varying vec2 vK;',fdecl:'varying vec2 vK;',
   vert:`vK=iK;mat4 M=mat4(m0,m1,m2,m3);p=(M*vec4(p,1.)).xyz;n=normalize(mat3(M)*n);`,
   frag:`float x=abs(vUv.x-.5)*2.,t=vUv.y;vec3 toki=pow(vec3(.957,.545,.435),vec3(2.2)),pale=pow(vec3(.992,.83,.77),vec3(2.2)),wh=pow(vec3(.992,.955,.93),vec3(2.2));
    float fl=step(vK.x,.5),tr=step(.5,vK.x)*step(vK.x,1.5),un=step(4.5,vK.x);
    vec3 a=mix(toki,pale,smoothstep(.35,1.05,t+x*.35));a=mix(a,toki*.82,(1.-smoothstep(.03,.10,x))*(1.-t*.5));
    vec3 w=mix(wh,pale,.35*(1.-t)+.25*un);w=mix(w,mix(pale,toki,.35),un*.6*(1.-t*.6));a=mix(w,a,max(fl,tr*.55));
    a*=.95+.06*sin((t*1.6-x*.9)*70.);a*=mix(.80,1.,smoothstep(.0,.35,t));a*=1.-.16*smoothstep(.72,1.,x);
    s.alb=a;if(!gl_FrontFacing)s.n=-s.n;s.trans=1.15;s.wrap=.45;s.rim=.25;s.ao=.72+.28*t;`});
  this.fe=new T.Mesh(ig,fm);this.fe.frustumCulled=false;
  const am=W.mat({cast:true,frag:'s.alb=pow(vec3(.992,.94,.915),vec3(2.2));s.wrap=.45;s.rim=.5;s.trans=.3;'});this.arms=[];for(let i=0;i<6;i++){const m=new T.Mesh(SPH,am);m.matrixAutoUpdate=false;this.arms.push(m)}
  g.add(this.fe,...this.arms)}
  g.add(this.body,this.bill,...this.legs,...this.eyes);g.children.forEach(m=>{m.layers.enable(1);m.frustumCulled=false;W.shadowOf(m)});W.scene.add(g);this.bl=blob();W.scene.add(this.bl);
  this.pos=v3(-3.7,0,-2.6);this.home=this.pos.clone();this.vel=v3(0,0,0);this.yaw=.9;this.homeYaw=.95;this.pitch=0;this.bank=0;this.fold=1;this.ph=0;this.fly=0;this.path=null;this.sadT=9;this.happy=0;this.scale=1.12;this.flap=0;this.peck=9;this.act=null;this.off=1;this.roll=0;this.spin=0;this.lift=0}
 // Blender製の翼: 肩が原点。のばした形は3本の骨で羽ばたき、たたむと Fold の形へ移る
 wings2(G,g){const mk=(w,o)=>{const B=Array.from({length:4},()=>new T.Matrix4()),f={value:0};const m=W.mat({cast:true,side:T.DoubleSide,vdecl:'attribute vec4 color;attribute vec4 bone;attribute vec3 mP,mN;uniform mat4 uB[4];uniform float uFold;',uniforms:{uB:{value:B},uFold:f},
   vert:`col=color;${SRGB} mat4 M=uB[0]*max(1.-bone.x-bone.y-bone.z,0.)+uB[1]*bone.x+uB[2]*bone.y+uB[3]*bone.z;p=mix((M*vec4(p,1.)).xyz,mP,uFold);n=normalize(mix(normalize(mat3(M)*n),mN,uFold)+vec3(0.,1e-4,0.));`,
   frag:'if(!gl_FrontFacing){s.n=-s.n;s.alb*=vec3(1.,.93,.90);}s.ao=vC.a;s.alb*=mix(1.,.72,smoothstep(.5,.95,dot(s.alb,vec3(.3,.5,.2)))*(.35+.65*uDay));s.trans=.80;s.wrap=.5;s.rim=.4;'});const e=new T.Mesh(w.geo,m);e.position.copy(w.t);g.add(e);return{e,B,f,...o}};
  const J=G.Wing_L.j,d=(a,b)=>b.clone().sub(a),v=[d(J[1],J[2]),d(J[2],J[3])];this.wL=v.map(q=>Math.hypot(q.x,q.z));this.wY=[...v.map(q=>Math.atan2(q.z,q.x)),-6*Math.PI/180];
  this.wg=[mk(G.Wing_L,{m:1}),mk(G.Wing_R,{m:-1})];this.wR=this.arm3(0,0,0,...this.wY).map(m=>m.invert());
  this.tail=new T.Mesh(G.Tail.geo,W.mat({cast:true,side:T.DoubleSide,vdecl:'attribute vec4 color;',vert:`col=color;${SRGB}`,frag:'if(!gl_FrontFacing)s.n=-s.n;s.ao=vC.a;s.trans=.9;s.wrap=.5;s.rim=.3;'}));this.tail.position.copy(G.Tail.t);g.add(this.tail)}
 arm3(a1,a2,a3,y1,y2,y3){const M1=new T.Matrix4().makeRotationZ(a1).multiply(m4.makeRotationY(-y1)),M2=M1.clone().multiply(m4.makeTranslation(this.wL[0],0,0)).multiply(m4.makeRotationY(y1-y2)).multiply(m4.makeRotationZ(a2)),M3=M2.clone().multiply(m4.makeTranslation(this.wL[1],0,0)).multiply(m4.makeRotationY(y2-y3)).multiply(m4.makeRotationZ(a3));return[M1,M2,M3]}
 pose(t){ // 骨と羽の行列
  const f=this.fly,st=1-f,B=this.B;const sad=this.sadT<1.6?Math.sin(Math.min(1,this.sadT/1.6)*Math.PI):0;
  const look=st*(Math.sin(t*.43)*.5+Math.sin(t*1.07+1)*.22)*(1-sad),nod=st*(Math.sin(t*.7)*.05);
  const pk=this.peck<1.2?Math.sin(this.peck/1.2*Math.PI):0;
  // 立つと体が起きて首がS字に
  const j=[[0,.03,.36],[0,.075,.62],[0,.105,.84],[0,.12,1.02]];
  const bend=[-.62*st+pk*.5+sad*.3,-.50*st+pk*.55,.50*st+pk*.3+sad*.25,1.42*st+nod-pk*.3+sad*.45+f*.06];
  const M=new T.Matrix4();for(let i=0;i<4;i++){const R=about(new T.Matrix4(),...j[i],bend[i],look*[.1,.2,.3,.4][i],i===3?sad*.35+look*.12:0);M.multiply(R);B[i+1].copy(M)}B[0].copy(B[1]);
  // シェーダは余り=B[0]。体は動かないので単位行列
  B[0].identity();
  const eb=B[4];const bt=(t*.27)%1,bl=bt<.025?Math.abs(bt/.0125-1):1;
  this.eyes.forEach((e,i)=>{const s=i?1:-1;const E=this.eye,lid=.1+.9*bl*(1-sad*.45);e.matrix.copy(eb);if(E)e.matrix.multiply(m4.makeTranslation(E[0]*s,E[1],E[2])).multiply(m4.makeRotationFromEuler(e3.set(-.06,s*1.12,0))).multiply(m4.makeScale(E[3]*.92,E[3]*1.12*lid,E[3]*.62));else e.matrix.multiply(m4.makeTranslation(.092*s,.178,1.178)).multiply(m4.makeRotationFromEuler(e3.set(-.1,s*1.12,0))).multiply(m4.makeScale(.036,.036*lid,.024))});
  const fo=this.fold,ex=1-fo;
  const am=this.flap,ph=this.ph;const a1=(Math.sin(ph)*.72+.12)*am+(1-am)*.13*ex,a2=(Math.sin(ph-.75)*.5-.10)*am-(1-am)*.03,a3=(Math.sin(ph-1.35)*.62-.10)*am+.05*(1-am);const upst=Math.max(0,Math.cos(ph))*am;
  if(this.G){const D=Math.PI/180,Y=this.wY,M=this.arm3(a1*ex,a2*ex,a3*ex,Y[0]-upst*10*D,Y[1]+upst*16*D,Y[2]-upst*22*D),k=fo*fo*(3-2*fo);
   for(const w of this.wg){w.f.value=k;for(let i=0;i<3;i++){const q=w.B[i+1].multiplyMatrices(M[i],this.wR[i]);if(w.m<0){const e=q.elements;e[1]*=-1;e[2]*=-1;e[4]*=-1;e[8]*=-1;e[12]*=-1}}w.B[0].copy(w.B[1])}
   this.tail.scale.set(.72+.55*ex*(.8+.2*Math.sin(t*3)),1,1);this.tail.rotation.x=.04*Math.sin(t*1.7)-.05*ex}else{const F=this.F,nF=F.length,out=this.im,S=[.36,.44,.32];
  for(let sd=0;sd<2;sd++){const R=1;
   const M0=new T.Matrix4().makeTranslation(.155+.062*fo,.115-.004*fo,.26-.02*fo).multiply(m4.makeRotationZ((a1)*ex-1.30*fo));
   const y1=(-22*ex-74*fo-upst*10)*Math.PI/180,y2=(24*ex+66*fo+upst*16)*Math.PI/180,y3=(-6*ex-86*fo-upst*22)*Math.PI/180;
   const M1=M0.clone().multiply(m4.makeRotationY(-y1)),L=S.map((l,i)=>l*(1-[.12,.12,.1][i]*fo));
   const M2=M1.clone().multiply(m4.makeTranslation(L[0],0,0)).multiply(m4.makeRotationY(-(y2-y1))).multiply(m4.makeRotationZ(a2*ex));
   const M3=M2.clone().multiply(m4.makeTranslation(L[1],0,0)).multiply(m4.makeRotationY(-(y3-y2))).multiply(m4.makeRotationZ(a3*ex));
   const MM=[M1,M2,M3],Y=[y1,y2,y3];
   const X=new T.Matrix4();const mir=new T.Matrix4().makeScale(sd?-1:1,1,1);
   for(let i=0;i<nF;i++){const[b,u,len,wd,ae,af,ly,kd]=F[i];const ang=(ae*ex+af*fo+(b===2?y3*ex*.35:0)),rel=ang-Y[b];
    // 羽は +z が長さ方向。外向き(+x)から ang の方向へ
    X.copy(mir).multiply(MM[b]).multiply(m4.makeTranslation(u*L[b],ly+(kd===0?.004*(u-.5):0),0)).multiply(m4.makeRotationY(Math.PI/2-rel)).multiply(m4.makeRotationX(.03+(kd>1&&kd<5?.10:kd>=5?-.06:0)+fo*.03)).multiply(m4.makeScale(wd*(1+.12*(1-fo)),1*wd*.5,len*(1-(kd===0&&b===2?.10:0)*fo)));
    X.toArray(out,(i+sd*nF)*16)}
   for(let b=0;b<3;b++){const m=this.arms[sd*3+b];m.matrix.copy(mir).multiply(MM[b]).multiply(m4.makeTranslation(L[b]*.5,0,.012)).multiply(m4.makeScale(L[b]*.62,[.055,.042,.026][b],[.075,.055,.034][b]))}}
  for(let i=0;i<13;i++){const k=i/12-.5,sp=.16+.95*ex*(.75+.25*Math.sin(t*3));const X=new T.Matrix4().makeTranslation(k*.10,.055-Math.abs(k)*.02+(.5-Math.abs(k))*.012,-.50).multiply(m4.makeRotationY(Math.PI+k*sp*1.6)).multiply(m4.makeRotationX(-.05+ex*.02)).multiply(m4.makeRotationZ(k*.5)).multiply(m4.makeScale(.13,.05,.50-.05*Math.abs(k)));X.toArray(out,(nF*2+i)*16)}
  this.ib.needsUpdate=true}
  // あし
  this.legs.forEach((l,i)=>{const s=i?1:-1;l.position.set((.115-.045*f)*s,-.14*st-.05*f,-.02-.22*f);l.rotation.set(this.tilt*st+1.5*f+(this.step?Math.sin(t*9+i*Math.PI)*.35*this.step:0),0,0);l.scale.set(1.05,1.05-.10*f,1.05*(1-.80*f))})}
 // 飛ぶ: 点列をなめらかにたどる。leg='in'(飛びたつ) 'out'(もどって降りる) 'pass'(通りすぎる)
 // o: loop=宙返り(向きを固定し、縦に回る) roll=[はじめ,おわり,回数] turn=急な旋回 trail=光の線 / dur=0 は今の速さのまま
 go(points,dur,leg='in',then,o={}){this.act=null;const sp0=this.vel.length();if(this.fly>.5&&sp0>2)points=[this.pos.clone().addScaledVector(this.vel,.12),...points];
  const c=new T.CatmullRomCurve3([this.pos.clone(),...points],false,'centripetal');c.arcLengthDivisions=120;const L=c.getLength();
  if(leg==='out'){const v=Math.max(this.vel.length(),3.5);dur=Math.max(1.7,Math.min(3.6,1.75*L/v))}else if(!dur)dur=L/Math.max(6.5,Math.min(9.5,sp0));this.path={...o,tl:-(o.trail&&o.trail.skip||0),c,t:0,d:dur,leg,then,L,air:this.fly>.5}}
 sad(){this.sadT=0}
 // 地上の動き: dance=くるりんジャンプ banzai=羽をひろげて ふわっ
 play(k,d){this.act={k,d,t:0}}
 reset(){this.path=this.act=null;this.roll=this.spin=this.lift=this.pitch=this.bank=0;this.vel.set(0,0,0)}
 update(dt,t){this.sadT+=dt;this.peck+=dt;const a=this.path;
  if(a){a.t+=dt;const k=Math.min(1,a.t/a.d),kk=a.leg==='in'?(a.air?k:Math.pow(k,1.7)):a.leg==='out'?1-Math.pow(1-k,1.75):k;const old=this.pos.clone();this.pos.copy(a.c.getPointAt(kk));if(dt>0){const v=this.pos.clone().sub(old).divideScalar(dt);this.vel.lerp(v,Math.min(1,dt*14));
    if(a.trail){const q=a.trail,D=this.pos.distanceTo(old);a.tl+=D;while(a.tl>q.gap){a.tl-=q.gap;const u=D>0?a.tl/D:0,c=q.c[(q.i=(q.i||0)+1)%q.c.length],r=.05;W.spark(this.pos.x+(old.x-this.pos.x)*u+(Math.random()-.5)*r,this.pos.y+(old.y-this.pos.y)*u,this.pos.z+(old.z-this.pos.z)*u-.1,0,1.0,0,q.life,c,q.size)}}}
   const left=a.leg==='out'?a.d-a.t:9,land=a.leg==='out'?W.sm(.85,.35,left):0,nf=left<.22?0:1;this.fly+=(nf-this.fly)*(1-Math.exp(-dt*(nf?9:11)));this.fold+=((left<.10?1:0)-this.fold)*(1-Math.exp(-dt*(left<.10?7:10)));
   const climb=Math.max(-.6,Math.min(1,this.vel.y*.35)),glide=a.leg!=='in'&&left>1.0&&climb<.25;const want=glide?.10:Math.max(.42,Math.min(1,.66+climb*.7+land*.35));this.flap+=(want-this.flap)*(1-Math.exp(-dt*5));this.ph+=dt*((a.leg==='in'&&a.t<.5&&!a.air)?16:land>0?14:9.8);
   const sp=Math.hypot(this.vel.x,this.vel.z);let wy=this.yaw;if(sp>.4)wy=Math.atan2(this.vel.x,this.vel.z);if(left<.5)wy=this.homeYaw;let d=wy-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(a.loop){wy=a.yaw;d=Math.atan2(Math.sin(wy-this.yaw),Math.cos(wy-this.yaw))}const tm=a.turn||4.2,r=Math.max(-tm,Math.min(tm,d*(a.turn?13:6)));this.yaw+=r*dt;this.bank+=(-Math.max(-4.2,Math.min(4.2,r))*.24*(a.loop?0:1)*(1-land)-this.bank)*(1-Math.exp(-dt*5));
   const pt=-Math.atan2(this.vel.y,Math.max(sp,1.4))*.75*(1-land)-land*.62;if(a.loop){const f=this.vel.x*Math.sin(a.yaw)+this.vel.z*Math.cos(a.yaw);let q=-Math.atan2(this.vel.y,f)-this.pitch;q=Math.atan2(Math.sin(q),Math.cos(q));this.pitch+=q*(1-Math.exp(-dt*20))}
   else{this.pitch-=Math.round(this.pitch/6.28319)*6.28319;this.pitch+=(pt-this.pitch)*(1-Math.exp(-dt*6))}
   this.roll=a.roll?6.28319*a.roll[2]*(q=>q*q*(3-2*q))(Math.max(0,Math.min(1,(k-a.roll[0])/(a.roll[1]-a.roll[0])))):0;
   if(k>=1){this.path=null;this.roll=0;if(a.leg==='out')this.vel.set(0,0,0);a.then&&a.then()}}
  else{const x=(v,k)=>1-Math.exp(-dt*k);this.fly+=(0-this.fly)*x(0,8);this.fold+=(1-this.fold)*x(0,7);this.flap+=(0-this.flap)*x(0,8);this.pitch*=Math.exp(-dt*6);this.bank*=Math.exp(-dt*6);let d=this.homeYaw-this.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));this.yaw+=d*x(0,2.4);if(t%13<dt&&this.sadT>3&&!this.act)this.peck=0;this.pitch-=Math.round(this.pitch/6.28319)*6.28319}
  this.lift=this.spin=0;if(this.act){const q=this.act;q.t+=dt;const k=Math.min(1,q.t/q.d),e=W.sm(0,.16,k)*W.sm(1,.80,k),x=n=>1-Math.exp(-dt*n);
   if(q.k==='dance'){this.lift=Math.pow(Math.abs(Math.sin(k*Math.PI*2)),.8)*.62;const u=k*2%1,s=u*u*(3-2*u);this.spin=6.28319*(Math.floor(k*2)+s)*(k<1?1:0);this.fold+=(1-.72*e-this.fold)*x(14);this.flap+=(.30*e-this.flap)*x(10);this.ph+=dt*11}
   else{this.lift=e*(.95+.12*Math.sin(q.t*5));this.spin=Math.atan2(Math.sin(.12-this.yaw),Math.cos(.12-this.yaw))*e;this.fold+=(1-e-this.fold)*x(14);this.flap+=(.95*e-this.flap)*x(10);this.ph+=dt*15}
   if(k>=1){this.act=null;this.spin=this.lift=0;this.happy=.7}}
  this.happy=Math.max(0,this.happy-dt);const st=1-this.fly;this.tilt=.62;const hop=this.happy>0&&st>.8?Math.abs(Math.sin(this.happy*9))*.18:0;
  const g=this.g,S=this.scale*(1+.20*this.fly); // 飛ぶときは すこし大きく（遠くでも見えるように）
  g.position.copy(this.pos);let up=st;const ap=this.path;if(ap){if(ap.leg==='out')up=Math.max(up,W.sm(.95,.35,ap.d-ap.t));else if(!ap.air)up=Math.max(up,1-W.sm(.1,.5,ap.t))}this.off+=(up-this.off)*(1-Math.exp(-dt*16));g.position.y+=(.735*this.off*S)+hop+this.lift+Math.sin(t*1.9)*.006;g.rotation.set(this.pitch*this.fly-this.tilt*st,this.yaw+this.spin,this.bank*this.fly+this.roll,'YXZ');g.scale.setScalar(S);{const gy=this.home===undefined?0:W.hAt(this.pos.x,this.pos.z),h=this.pos.y+this.lift+hop-gy,k=g.visible?Math.max(0,1-h*.55):0;this.bl.visible=k>.02;if(k>.02){this.bl.position.set(this.pos.x,gy+.05,this.pos.z);this.bl.scale.set(.52*S*k,1,.52*S*k)}}
  this.pose(t)}
}
W.Toki=Toki;W.about=about;
})();

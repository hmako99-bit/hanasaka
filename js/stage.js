// 舞台：カメラ・時間・できごと（ゲームからは View を通して呼ぶ）
(function(){
const W=World,T=THREE,v3=W.v3,U=W.U;let sm,cl,mix;
const V=window.View3D={};let jobs=[],now=0;const later=(s,fn)=>jobs.push({t:now+s,fn});
const st={mode:'title',day:.5,dayG:.5,dayR:.35,sk:.9,skG:.9,skR:.5,pet:.35,petG:.35,wake:0,wakeG:0,mist:0,mistG:0,mistR:2.5,cb:null,gust:0};V.st=st;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let toki,friend=null,mates=[],flock=[],vis={x:0,y:0,w:1,h:1},full={w:1,h:1};
const HOME=v3(-3.9,0,-4.1),FR=[3.7,-4.5,-.28],MATE=[[-6.9,-5.4,.45,.95],[.7,-5.7,-.1,.92],[7.2,-5.0,-.5,.95],[-1.5,-5.9,.15,.9],[-8.6,-3.2,.7,1.],[9.0,-3.4,-.7,.98],[-4.9,-7.6,.35,.95]];
// 会った友達が 場所より多いときは、毎回ちがう顔ぶれを えらぶ
const some=(a,n)=>{a=[...a];while(a.length>n)a.splice(Math.random()*a.length|0,1);return a};
V.load=async function(canvas,low){
 sm=W.sm;cl=W.cl;mix=W.mix;const L=window.HA_LOAD;W.low=low;W.init(canvas);W.makeNoise();await L.all(W);await L.breath(.05);const[hana,ha,sugi,kumo]=await Promise.all([W.tex('hana'),W.tex('ha'),W.tex('sugi'),W.tex('kumo',{repeat:false,mip:false})]);await L.breath(.12);W.tx={hana,ha,sugi};U.uCloud.value=kumo;
 W.buildLand();await L.breath(.3);await W.buildFlora(low,k=>L.breath(.3+.4*k));toki=V.toki=new W.Toki();HOME.y=W.hAt(HOME.x,HOME.z);toki.pos.copy(HOME);toki.home.copy(HOME);
 for(let i=0;i<4;i++){const k=new W.Toki();k.g.visible=false;k.scale=1.35;flock.push(k)}
 await L.breath(.75);try{await Promise.race([Promise.all([W.r.compileAsync(W.scene,W.cam),W.r.compileAsync(W.shScene,W.lcam)]),new Promise(r=>setTimeout(r,9000))])}catch(e){}await L.breath(.95);V.title();U.uTime.value=now=20};
V.time=()=>now;
// ---- 画面の割りつけ ----
V.layout=(w,h,v,dpr)=>{full={w,h};vis={...v};W.resize(w,h,dpr);if(!cam.on){cam.on=true;snapCam()}};
const cam={on:false,p:v3(0,6.4,16.5),l:v3(0,2,-10),v:{x:0,y:0,w:1,h:1},f:40,pp:v3(0,0,0)};V.cam=cam;
const goal={p:v3(0,0,0),l:v3(0,0,0),f:40,v:null};
function pose(){ // 目標のカメラ
 const m=st.mode,t=now,d=calm?0:1;
 if(m==='play'){const a=vis.w/vis.h;goal.v=vis;const D=16.6;const hw=6.45/(D-1.6),vf=Math.max(2*Math.atan(hw/a),.55);goal.f=Math.min(vf,.98);const back=vf>.98?hw/a/Math.tan(.49):1;const y=5.5+(back-1)*3,z=1.6+(D-1.6)*back;
  goal.p.set(Math.sin(t*.13)*.28*d,y+Math.sin(t*.17+1)*.10*d,z);const bed=Math.atan2(y,z-1.95),pt=bed-goal.f*.455;goal.l.set(goal.p.x*.55,y-Math.tan(pt)*40,z-40);
  if(toki&&toki.path){goal.l.x+=cl(toki.pos.x*.10,-.8,.8)}}
 else{const a=full.w/full.h,wide=cl((a-.7)/.9);goal.v={x:0,y:0,w:full.w,h:Math.max(full.h*.5,full.h-(m==='end'?V.sheet:0))};
  if(m==='title'){goal.f=mix(.98,.70,wide);goal.p.set(mix(1.2,-3.0,wide)+Math.sin(t*.10)*.7*d,3.5+Math.sin(t*.13)*.15*d,mix(17,12.4,wide));goal.l.set(mix(3.2,.2,wide)+Math.sin(t*.10)*.35*d,mix(2.6,3.5,wide),-21)}
  else if(m==='face'){const S=W.SAKURA,f=v3(S.x-.36,S.y+1.46,S.z+1.0);goal.f=mix(.66,.50,wide);goal.p.set(f.x-1.35+Math.sin(t*.4)*.12,f.y+.50,f.z+8.4-1.3*sm(0,6.5,t-st.faceT));goal.l.set(f.x+.05,f.y+.42,f.z)}
  else{const e=t-st.endT,k=sm(0,7,e),low=wide*cl((520-full.h)/140);goal.f=mix(1.0,.80,wide)+.13*low;const o=Math.sin((e-7)*.055)*.10*k*d;goal.p.set(mix(-.6,-3.6,wide)+o*22,mix(3.0,2.7,wide)+k*.9,mix(12.5,8.6,wide)-k*1.2);goal.l.set(mix(3.4,2.4,wide)+o*3,mix(5.0,5.6,wide)-3.4*low,-21)}}}
function snapCam(){cam.tw=null;pose();cam.p.copy(goal.p);cam.l.copy(goal.l);cam.f=goal.f;cam.v={...goal.v}}V.snapCam=snapCam;V.sheet=0;
const ease=k=>k*k*k*(k*(k*6-15)+10);V.dolly=d=>{cam.tw={t:now,d,p:cam.p.clone(),l:cam.l.clone(),f:cam.f,v:{...cam.v}}};
function moveCam(dt){pose();if(cam.tw){const q=cam.tw,k=cl((now-q.t)/q.d),e=ease(k);cam.p.lerpVectors(q.p,goal.p,e);cam.l.lerpVectors(q.l,goal.l,e);cam.f=mix(q.f,goal.f,e);for(const x of['x','y','w','h'])cam.v[x]=mix(q.v[x],goal.v[x],e);if(k>=1)cam.tw=null;aim();return}
 const slow=st.mode==='end'?.85+Math.min(1.2,(now-st.endT)*.35):3.2,k=1-Math.exp(-dt*slow),kv=1-Math.exp(-dt*(st.mode==='end'?1.6:6));cam.p.lerp(goal.p,k);cam.l.lerp(goal.l,k);cam.f+=(goal.f-cam.f)*k;for(const q of['x','y','w','h'])cam.v[q]+=(goal.v[q]-cam.v[q])*kv;aim()}
function aim(){if(V.freeCam){V.freeCam(W.cam);return}const c=W.cam,b=cam.v;c.fov=cam.f*180/Math.PI;c.aspect=b.w/b.h;c.setViewOffset(b.w,b.h,-b.x,-b.y,full.w,full.h);c.position.copy(cam.p);c.lookAt(cam.l);c.updateProjectionMatrix()}
// ---- 場面 ----
const drop=a=>{W.scene.remove(a.g);for(const m of[a.a,a.z])if(m.userData.proxy)W.shScene.remove(m.userData.proxy)};
function clearCast(){if(friend)drop(friend);mates.forEach(drop);friend=null;mates=[]}
const stand=(a,[x,z,ry,s=1])=>a.set(x,W.hAt(x,z)-.02,z,ry+(a.k==='risu'?(x>0?-.75:.75):0),s*1.02);
function veil(cb){if(calm){cb();V.cut=true;return}st.mistG=1;st.mistR=3.2;st.cb=cb}
V.title=()=>{jobs=[];const go=()=>{st.mode='title';clearCast();clearBed();W.lifeReset(true);Object.assign(st,{wk:0,fr:0,day:.50,dayG:.50,sk:.97,skG:.97,pet:.42,petG:.42,wake:0,wakeG:0});flock.forEach(k=>k.g.visible=false);toki.reset();toki.pos.set(-1.1,W.hAt(-1.1,-4.2),-4.2);toki.home.copy(toki.pos);toki.homeYaw=toki.yaw=.75;toki.fly=0;toki.fold=1;some(V.met||[],3).forEach((k,i)=>{const a=new W.Animal(W.PAL[k],k*1.7);mates.push(stand(a,[[-3.6,-3.4,.35],[1.7,-5.0,-.25],[-6.2,-5.4,.5]][i]))});snapCam()};
 if(st.mode==='title'&&!toki.g.visible)go();else if(now<21)go();else veil(go)};
V.round=({met,friend:f,restore})=>{jobs=[];const go=()=>{st.mode='play';clearCast();clearBed();W.lifeReset(false);const pr=restore?restore.p:0;Object.assign(st,{wk:0,fr:0,day:pr*.72,dayG:pr*.72,sk:pr*.30,skG:pr*.30,pet:pr*.10,petG:pr*.10,wake:0,wakeG:0,dayR:.35,skR:.5});if(restore&&restore.life)W.lifeSet(restore.life);
  flock.forEach(k=>k.g.visible=false);toki.reset();toki.fly=0;toki.fold=1;toki.home.copy(HOME);toki.pos.copy(HOME);toki.homeYaw=.62;toki.yaw=.62;
  friend=stand(new W.Animal(W.PAL[f],f*1.7+.3),[FR[0],FR[1],FR[2],1.3]);friend.up=false;some(met.filter(k=>k!==f),MATE.length).forEach((k,i)=>{const a=stand(new W.Animal(W.PAL[k],k*1.7),MATE[i]);a.up=false;mates.push(a)});snapCam()};
 if(restore||!cam.on)go();else veil(go)};
V.progress=(i,n,streak)=>{st.dayG=i/n*.72;st.skG=i/n*.30;st.petG=i/n*.10;mates.forEach((a,k)=>{if(i>k)a.wake()})};
// ---- 花だん ----
const slotY=i=>{const[x,,z]=W.slot(i);return W.hAt(x,z)};let bed=null,hint=null;
// 花は花びらになって舞い上がり、つぎの問題へ
let gone=null;function release(){const A=W.bed.f.userData.A;let any=false;for(let i=0;i<20;i++)if(A[i*4]>.3){any=true;const[x,,z]=W.slot(i),c=A[i*4+2]>.5;W.puff(x,W.hAt(x,z)+.75,z,6,1.5,c?[1,.80,.30]:[1,.55,.70],.13,1.5)}const B=any&&A.slice();clearBed();if(B){A.set(B);gone={t:now,B}}}V.release=release;
function clearBed(){gone=null;bed=null;hint=null;const b=W.bed;for(const k of['f','s','r'])b[k].userData.A.fill(0);b.flush();for(let i=0;i<W.bfN;i++)W.bfA[i*4+3]=0;W.bfU()}
V.clearBed=clearBed;V.tokiPos=()=>toki.pos;
V.hint=(f,d=1.3)=>{clearBed();hint={f,d,t:now,c:Array(20).fill(0),ct:Array(20).fill(0)}};
const back=(t,o=1.9)=>t<=0?0:t>=1?1:1+(o+1)*(t-1)**3+o*(t-1)**2;
function updBed(dt){const b=W.bed;
 if(hint){const k=Math.min(hint.f.length-1,Math.floor((now-hint.t)/hint.d));hint.f[k].forEach((v,i)=>{if(hint.c[i]!==v){hint.c[i]=v;hint.ct[i]=now+(i%10)*.03}const g=back((now-hint.ct[i])/.35);const A=b.s.userData.A,Q=b.r.userData.A,o=i*4;A[o]=(v===1||v===2)?Math.max(0,g):0;A[o+1]=.02*Math.sin(now*2.4+i);A[o+2]=v===2?1:0;Q[o]=v===3?Math.max(0,g):0})}
 if(bed){for(let i=0;i<20;i++){const q=bed[i],[x,,z]=W.slot(i),y=slotY(i);const A=W.bfA,B=W.bfB,o=i*4;let bf=false;
   if(q){if(q.fly!==undefined){const born=cl((now-bed.t0)/.25);if(now<q.fly){bf=true;A[o]=x;A[o+1]=y+.20+.05*Math.sin(now*3+i);A[o+2]=z;A[o+3]=.92*back(born);B[o]=.35*Math.sin(i*2.3)+Math.sin(now*.9+i)*.15;B[o+1]=.35+.55*Math.sin(now*4.2+i*1.3);B[o+2]=-.35;B[o+3]=.2}
     else if(q.out){const k=now-q.fly;if(k<3.2){bf=true;const a=i*1.7;A[o]=x+k*(1.4+.5*Math.sin(a))*(i%2?1:-1)*.9+Math.sin(k*3+a)*.35;A[o+1]=y+.3+k*1.35+Math.sin(k*7+a)*.16;A[o+2]=z-k*2.7-Math.cos(k*2.3+a)*.3;A[o+3]=.92*(1-W.sm(2.4,3.2,k));B[o]=Math.sin(k*2.1+a)*.7+(i%2?-.5:.5);B[o+1]=.25+.95*Math.sin(now*19+i*2);B[o+2]=-.5;B[o+3]=.2}}}
    if(!q.out){const g=(now-q.t)/.55,F=b.f.userData.A;if(g>0){F[o]=Math.min(1.25,g>=1?1+Math.exp(-(g-1)*3.2)*Math.sin((g-1)*9)*.10:back(g,2.4));F[o+1]=Math.max(0,1-g*.55);F[o+2]=q.c;if(!q.hit){q.hit=1;W.puff(x,y+.45,z,7,1.0,q.c?[1,.78,.25]:[1,.50,.66],.10,.9)}}}}
   if(!bf)W.bfA[o+3]=0}W.bfU()}
 if(gone){const g=1-(now-gone.t)/.38,F=b.f.userData.A;for(let i=0;i<20;i++)F[i*4]=Math.max(0,gone.B[i*4]*g*(1.35-.35*g));if(g<=0)gone=null}
 b.flush()}
// ---- できごと ----
V.sad=()=>{toki.sad()};
// トキの うれしい動き。段階 0=10まい 1=11〜19 2=20〜24 3=25〜30。同じものは続けて出さない
const TRICKS=[['dance','banzai','low'],['swoop','wave','roll'],['loop','spiral','heart'],['team','hanabi']],bags=[[],[],[],[]];let lastT='';
const PINK=[1,.30,.48],GOLD=[1,.66,.12],SKY=[.16,.50,1],LEAF=[.24,.72,.20],LILA=[.55,.34,.95],PALE=[1,.70,.78],line=(c,life=2.2,size=.40,gap=.30)=>({c,life,size:-size,gap});
function pick(rank){if(V.force)return V.force;if(calm)return'swoop';const up=toki.path||toki.fly>.25,b=bags[rank];if(!b.length){b.push(...TRICKS[rank]);for(let i=b.length-1;i;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}if(b[b.length-1]===lastT)b.reverse()}
 const k=b.pop();return rank===0&&up?'low':k}
const P3=a=>a.map(q=>v3(...q));
function goHome(pre){toki.go([...P3(pre),v3(-5.0,1.8,-6.8),v3(HOME.x-.6,HOME.y+.36,HOME.z-.3),HOME.clone()],3,'out',()=>{toki.happy=.7})}
const petalBall=(x,y,z,c,c2,n=64,sp=4.5)=>{for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,r=Math.sqrt(1-u*u),a=i*2.39996,q=sp*(i%4?1:.55);W.spark(x,y,z,Math.cos(a)*r*q,u*q+.7,Math.sin(a)*r*q,1.9+Math.random()*.7,i%4?c:c2,-.50)}};
const DO={
 dance:(o)=>{toki.play('dance',Math.max(1.7,o.T1+.5))},
 banzai:(o)=>{toki.play('banzai',Math.max(1.8,o.T1+.6))},
 low:(o)=>toki.go(P3([[-2.6,1.7,-4.4],[1.4,2.3,-3.6]]),o.T1,'in',()=>goHome([[3.9,3.0,-5.6],[1.2,3.2,-8.6]])),
 swoop:({lx,ly,lz,T1})=>toki.go([v3((toki.pos.x+lx)*.5-.6,Math.max(2.2,toki.pos.y+.6),-2.6+lz*.25),v3(lx,ly+2.9,lz)],T1,'in',()=>{const s=lx>1?1:-1;goHome([[lx+s*2.6,3.7,lz-3.2],[lx*.4-1.5,4.0,-14.5],[-5.0,3.7,-10.8]])}),
 wave:(o)=>toki.go(P3([[-5.4,2.4,-5.6],[-4.6,4.6,-7.6]]),o.T1,'in',()=>toki.go(P3([[-2.6,5.4,-7.6],[-.2,3.2,-6.9],[2.4,5.3,-7.2],[4.8,3.3,-7.2],[7.2,4.8,-8.2]]),0,'pass',()=>goHome([[7.0,5.2,-11.5],[1.5,5.0,-13.5],[-4.4,4.0,-11]]),{trail:line([GOLD,[1,.86,.45]],1.8,.34)})),
 roll:(o)=>toki.go(P3([[-5.6,2.6,-5.8],[-5.0,4.5,-7.4]]),o.T1,'in',()=>toki.go(P3([[-2.4,4.7,-7.2],[1.6,4.4,-6.8],[6.4,4.6,-7.6]]),0,'pass',()=>goHome([[8.0,5.0,-10.8],[2,5.2,-13.8],[-4.4,4.0,-11]]),{roll:[.12,.92,2],trail:line([PINK,PALE],1.8,.34)})),
 loop:(o)=>toki.go(P3([[-5.2,1.9,-5.6],[-3.6,2.7,-6.6]]),o.T1,'in',()=>{const p=[[-1.6,2.5,-6.8]];for(let i=0;i<=16;i++){const a=i/16*6.28319;p.push([.3+1.65*Math.sin(a)+.55*i/16,2.5+1.65*(1-Math.cos(a)),-6.8])}p.push([3.6,2.8,-7.0]);toki.go(P3(p),0,'pass',()=>goHome([[6.4,4.0,-8.8],[4,5.0,-13],[-4,4.0,-11]]),{loop:true,yaw:Math.PI/2,trail:line([PINK,GOLD,LEAF,SKY,LILA])})}),
 spiral:(o)=>toki.go(P3([[-3.0,1.7,-4.8],[.6,2.0,-5.2]]),o.T1,'in',()=>{const p=[];for(let i=1;i<=22;i++){const a=i/22*12.2;p.push([.6+1.75*Math.sin(a),2.0+4.3*i/22,-6.95+1.75*Math.cos(a)])}toki.go(P3(p),2.3,'pass',()=>goHome([[-3.4,6.0,-10.5],[-6.0,4.2,-10.2]]),{turn:9,trail:line([PINK,PALE],2.1,.38)})}),
 heart:(o)=>toki.go(P3([[-3.0,1.6,-5.0],[.6,2.3,-6.4]]),o.T1,'in',()=>{const p=[];for(let i=1;i<=30;i++){const a=Math.PI+i/30*6.28319;p.push([.6-.140*16*Math.sin(a)**3,4.75+.140*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),-6.4])}toki.go(P3(p),1.9,'pass',()=>goHome([[-1.6,2.4,-6.0],[-3.4,3.0,-8.4]]),{turn:9,trail:{...line([PINK],3.2,.46,.27),skip:1.0}})}),
 team:(o)=>{const D=2.5,C=[SKY,LEAF,GOLD],O=[[-2.5,1.15,-1.6],[-2.7,-1.15,1.3],[-5.0,.15,-.2]],A=[[-2,5.3,-8],[4,5.0,-6.8],[11,6.4,-8.5]];
  toki.go(P3([[-5.2,2.6,-5.6],[-6.2,4.6,-8.6]]),o.T1,'in',()=>toki.go(P3(A),D*.62,'pass',()=>goHome([[11.5,7.0,-13],[2,6.6,-16],[-4.8,4.6,-12]]),{trail:line([PINK],2.2,.36,.26)}));
  O.forEach(([a,b,c],i)=>later(Math.max(0,o.T1-.95),()=>{const k=flock[i],at=([x,y,z])=>v3(x+a,y+b,z+c);k.reset();k.g.visible=true;k.scale=1.12;k.pos.copy(at([-19,6.6,-13]));k.fly=1;k.fold=0;k.flap=.8;k.ph=i*1.9;k.yaw=1.4;k.vel.set(9,-1,3);k.go([at([-6.2,4.6,-8.6])],.95,'pass',()=>k.go([...A,[20,10,-14],[29,14,-22]].map(at),D*1.5,'pass',()=>k.g.visible=false,{trail:line([C[i]],2.2,.36,.26)}))}))},
 hanabi:(o)=>{toki.go(P3([[-3.4,2.8,-6.0],[-1.0,4.7,-8.0],[.4,5.8,-8.6]]),o.T1,'in',()=>{const p=[];for(let i=1;i<=16;i++){const a=i/16*8.4;p.push([.4+2.3*Math.sin(a),5.8-2.4*i/16,-10.9+2.3*Math.cos(a)])}toki.go(P3(p),2.3,'pass',()=>goHome([[-4.8,3.4,-10.4]]),{turn:7})},{trail:line([GOLD],1.5,.30)});
  [[.4,5.9,-8.6,PINK,GOLD,0],[-3.7,4.9,-9.0,GOLD,PALE,.38],[4.3,5.1,-8.8,PALE,PINK,.70]].forEach(([x,y,z,c,d,t])=>later(o.T1+t,()=>petalBall(x,y,z,c,d)))}};
V.answer=({ans,sub,t0,gap,e,power,fast,rank=1})=>{hint=null;[friend,...mates].forEach((a,i)=>a&&a.cheer(.08+i*.13,1.3+rank*.15,calm?.35:1));const n=ans+sub;clearBed();bed=Array.from({length:n},(_,i)=>i<ans?{t:now+t0+i*gap,c:i%10<5?0:1,fly:sub?now+t0+i*gap-.05:undefined}:{out:true,fly:now+.5+(i-ans)*.06});bed.t0=now;
 const hw=cl(vis.w/vis.h*.42,.45,1.1),lx=(Math.random()*2-1)*7.5*hw+1,lz=-4.6-Math.random()*8.5,ly=W.hAt(lx,lz);
 const T1=Math.max(.95,e),name=lastT=V.trick=pick(rank),onG=name==='dance'||name==='banzai';toki.happy=0;DO[name]({lx,ly,lz,T1});
 // たねは トキのいる所から まく場所へ（地上のときは 山なりに投げる）
 later(Math.max(0,T1-(onG?.72:.45)),()=>{const p=toki.g.position,y0=p.y+(onG?.5:-.1),H=onG?3.0:0,q=onG?.70:.42;for(let i=0;i<34;i++){const k=i/34;W.spark(p.x+(lx-p.x)*k+(Math.random()-.5)*.4,y0+(ly+.3-y0)*k+H*4*k*(1-k),p.z+(lz-p.z)*k+(Math.random()-.5)*.4,(Math.random()-.5)*1.2,onG?.2:-1.4-Math.random(),(Math.random()-.5)*1.2,1.0+Math.random()*.6,[1,.82,.42],.14,k*q)}});
 later(e,()=>{const R=5.2+power*7.5;W.lifeWave(lx,lz,R,8.5);W.lifeWave(0,0,4.2,8,.12);st.gust=1;W.puff(lx,ly+.4,lz,46,3.4,[1,.80,.45],.17,1.6);W.puff(lx,ly+.4,lz,26,2.6,[1,.55,.70],.15,1.7);for(let i=0;i<3;i++)W.ripple(5+Math.random()*4,-9.6+(Math.random()-.5)*3,1,i*.25);if(fast)V.rainbow()})};
V.sun=()=>{st.gust=1.4;const s=[[-6,-6],[3,-5],[8,-13]];s.forEach(([x,z],i)=>later(i*.16,()=>{W.lifeWave(x,z,8.5,10);W.puff(x,W.hAt(x,z)+.5,z,34,3.6,[1,.85,.40],.18,1.6)}));V.rainbow();st.day=Math.min(1,st.day+.05)};
// さいごの場面: 花だんが咲く → 木の顔へ寄る → 目をさます → 花が幹から枝先へ、世界へ
V.finale=()=>{const S=W.SAKURA;clearBed();st.fin=now;st.mode='play';bed=Array.from({length:20},(_,i)=>({t:now+.15+(i%10)*.07+(i>9?.28:0),c:i%10<5?0:1}));bed.t0=now;st.gust=.6;
 const B=calm?.4:7.4;                       // 満開がはじまる時こく
 if(!calm){later(1.5,()=>{st.mode='face';st.faceT=now;V.dolly(3.5)});st.wk=now+5.1}else st.wk=now+.2;
 later(B,()=>{st.mode='end';st.endT=now;if(!calm)V.dolly(6.2);st.fr=now;st.dayG=.80;st.dayR=.16;st.petG=1;st.gust=1.7;W.lifeWave(S.x,S.z+3,120,10);
  for(let i=0;i<26;i++){const a=i*2.4,q=1+2.4*Math.sqrt(i/26);W.spark(S.x+Math.cos(a)*q,S.y+4+Math.random()*3,S.z+1.5+Math.sin(a)*q*.6,Math.cos(a)*1.5,1+Math.random(),.6+Math.random(),1.5+Math.random(),[1,.80,.50],.20,Math.random()*.5)}
  toki.homeYaw=.5;toki.go([v3(-3,3.2,-7),v3(1,6.0,-12)],1.5,'in',()=>toki.go([v3(9,8.0,-14),v3(16,9.5,-24),v3(4,11.5,-34),v3(-9,9.5,-25)],6.2,'pass',()=>toki.go([v3(-9,5.2,-13),v3(-4.6,2.0,-6.4),v3(-2.5,W.hAt(-2.3,-5.6)+.35,-5.8),v3(-2.3,W.hAt(-2.3,-5.6),-5.6)],3,'out',()=>{toki.home.set(-2.3,W.hAt(-2.3,-5.6),-5.6);toki.happy=2})))});
 later(B+1.3,()=>{for(let i=0;i<70;i++){const a=i*2.4,q=2+7*Math.sqrt(i/70);W.spark(S.x+Math.cos(a)*q,S.y+6+Math.random()*6,S.z+3+Math.sin(a)*q*.6,Math.cos(a)*1.6,1.2+Math.random()*1.6,1+Math.random(),1.6+Math.random()*1.2,[1,.62,.74],.22,Math.random()*1.6)}});
 later(B+1.6,()=>{friend&&friend.wake()});later(B+2.2,()=>[friend,...mates].forEach(a=>{if(a){a.wake();a.gaze=1}}));later(B+8.4,()=>[friend,...mates].forEach((a,i)=>{if(a){a.gaze=0;a.joy=5}}));
 later(B+9,()=>{st.dayG=.90;st.dayR=.05});
 // 群れは太陽の前を横ぎり、野原の上をこちらへ飛んでくる
 later(B+3.2,()=>{const O=[[0,0,0],[-2.6,.9,-3.4],[2.8,-.5,-3.8],[-5.0,.3,-7.4]];flock.forEach((k,i)=>{const[a,b,c]=O[i],at=(x,y,z)=>v3(x+a,y+b,z+c);k.reset();k.scale=1.35;k.g.visible=true;k.pos.copy(at(-50,13.5,-92));k.fly=1;k.fold=0;k.flap=.8;k.ph=i*1.9;k.yaw=.9;k.vel.set(5,0,4);k.go([at(-28,17,-70),at(-19.5,15.4,-46),at(-15.8,12.2,-22),at(-16.0,12.0,-2),at(-23,15,16)],12.5,'pass',()=>k.g.visible=false)})})};
// にじ
let bow;V.rainbow=()=>{st.bow=now};
function mkBow(){const g=new T.RingGeometry(1,1.16,96,1,0,Math.PI);const m=new T.ShaderMaterial({uniforms:Object.assign({uA:{value:0},uG:{value:0}},U),transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 q;uniform float uA,uG;uniform vec3 uSunCol,uAmbS;vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}void main(){float r=(length(q.xy)-1.)/.16;float a=atan(q.y,q.x)/3.14159;vec3 c=mix(vec3(.45),hue(.78-r*.78),.86);float k=smoothstep(0.,.20,r)*smoothstep(1.,.90,r)*smoothstep(uG,uG-.15,1.-a)*smoothstep(.02,.20,min(a,1.-a));gl_FragColor=vec4(c*(uAmbS*.9+uSunCol*.18),k*uA);}`});bow=new T.Mesh(g,m);bow.position.set(20,-34,-420);bow.scale.set(190,168,1);bow.renderOrder=4.5;bow.layers.enable(1);W.scene.add(bow)}
// ---- 毎フレーム ----
V.frame=(dt)=>{now+=dt;U.uTime.value=now;const due=jobs.filter(j=>j.t<=now);if(due.length){jobs=jobs.filter(j=>j.t>now);due.forEach(j=>j.fn())}
 const ap=(k,g,r)=>{const d=st[g]-st[k];st[k]+=Math.sign(d)*Math.min(Math.abs(d),dt*r*(.25+Math.min(1,Math.abs(d)*3)))};ap('day','dayG',st.dayR);ap('sk','skG',st.skR);ap('pet','petG',.35);if(st.wk){const q=now-st.wk;st.wake=q<0?0:q<1.0?.62*sm(0,.8,q):q<1.35?.62:Math.min(1,.62+.38*sm(1.35,1.9,q))}else st.wake=0;
 const fr=st.fr?(now-st.fr)/4.6:0;W.SAKURA.f.value=fr<1?fr*(1.6-.6*fr):fr>0?1:0;if(fr>=1){st.sk=st.skG=1}
 if(st.mist!==st.mistG){const d=st.mistG-st.mist;st.mist+=Math.sign(d)*Math.min(Math.abs(d),dt*st.mistR);if(st.mist>=1&&st.cb){const f=st.cb;st.cb=null;f();V.cut=true;st.mistG=0;st.mistR=.85}}
 st.gust*=Math.exp(-dt*.9);st.gs=(st.gs||0)+(st.gust-(st.gs||0))*(1-Math.exp(-dt*3.2));W.setDay(st.day);U.uWind.value.z=.75+.18*Math.sin(now*.31)+st.gs*1.05;W.SAKURA.k.value=st.sk;W.uPetal.value=st.pet;W.uPk.value=W.sm(.55,1,Math.max(st.sk,W.SAKURA.f.value));const f=W.P.fin.uniforms;const m=st.mist;f.mist.value=m*m*(3-2*m);f.mistC.value.copy(U.uFog.value).lerp(U.uFogSun.value,.45).multiplyScalar(1.12);f.sat.value=mix(1.26,1.20,st.day);
 const w=st.wake,F=W.face;const wt=st.wk?now-st.wk:0,bl=wt>2.2?((wt-2.4)%3.7):9,b=bl<.24&&bl>0?Math.abs(bl/.12-1):1,op=W.sm(.05,1,w)*b;F.lids.forEach(o=>{o.visible=op<.12});F.eyes.forEach(o=>{o.visible=op>=.12;o.scale.set(1,Math.max(.1,op),1)});F.brow.forEach((o,i)=>{o.position.y=.27*Math.max(.12,op)+.055+.05*w;o.rotation.z=(i?-1:1)*.10*w});F.mouth.scale.set(1+w*.45,1+w*.35,1);F.open.scale.set(1,Math.max(.01,W.sm(.7,1,w)),1);F.open.visible=w>.7;W.SAKURA.wake.value=w;
 if(!bow)mkBow();const bt=now-(st.bow??-99);bow.visible=bt<7;U.uBow.value=W.sm(0,.9,bt)*W.sm(7,4.6,bt);bow.material.uniforms.uA.value=.42*W.sm(0,.7,bt)*W.sm(7,4.2,bt);bow.material.uniforms.uG.value=cl(bt/1.5)*1.2;
 toki.update(dt,now);flock.forEach(k=>k.g.visible&&k.update(dt,now));if(friend)friend.update(dt,now);mates.forEach(a=>a.update(dt,now));updBed(dt);moveCam(dt)};
V.draw=()=>W.render();
V.snap=()=>({life:W.lifeGet().join('')});V.unsnap=s=>s&&s.life?Array.from(s.life,Number):null;
// 図鑑のしゃしん
const pics={};V.portrait=(el,k,met)=>{const n=300,key=k+(met?'m':'x');if(!pics[key]){if(!W.stats)W.render();const r=W.r,a=new W.Animal(W.PAL[k],1);drop(a);const sc=new T.Scene();sc.add(a.g);a.set(0,0,0,-.18,1);a.update(0,2.0);const c=new T.PerspectiveCamera(20,1,.1,50);c.position.set(0,1.35,5.6);c.lookAt(0,k===0?.93:.76,0);
  const S0=U.uSun.value.clone(),C0=U.uSunCol.value.clone(),A0=U.uAmbS.value.clone(),G0=U.uAmbG.value.clone(),H0=U.uAmbH.value.clone();U.uSun.value.set(-.5,.75,.75).normalize();U.uSunCol.value.set(.92,.84,.72);U.uAmbS.value.set(.50,.56,.66);U.uAmbG.value.set(.30,.26,.24);U.uAmbH.value.set(.1,.08,.06);U.uShadowOn.value=0;
  const t1=new T.WebGLRenderTarget(n,n,{type:W.hdr?T.HalfFloatType:T.UnsignedByteType,samples:4}),t2=new T.WebGLRenderTarget(n,n);const cc=r.getClearColor(new T.Color()),ca=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(t1);r.clear();r.render(sc,c);r.setClearColor(cc,ca);
  W.P.pic??=new T.ShaderMaterial({uniforms:{t:{value:null}},depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){vec4 k=texture2D(t,u);vec3 c=k.rgb/max(k.a,.01);c=c/(1.+max(c-.6,0.)*.55);gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),k.a);}'});W.P.pic.uniforms.t.value=t1.texture;W.pass(W.P.pic,t2);
  const b=new Uint8Array(n*n*4);r.readRenderTargetPixels(t2,0,0,n,n,b);r.setRenderTarget(null);t1.dispose();t2.dispose();U.uSun.value.copy(S0);U.uSunCol.value.copy(C0);U.uAmbS.value.copy(A0);U.uAmbG.value.copy(G0);U.uAmbH.value.copy(H0);U.uShadowOn.value=1;
  const o=document.createElement('canvas');o.width=o.height=n;const g=o.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=((n-1-y)*n+x)*4,j=(y*n+x)*4;for(let q=0;q<4;q++)im.data[j+q]=met||q===3?b[i+q]:[169,186,158][q]}g.putImageData(im,0,0);pics[key]=o}
 el.width=el.height=n;el.getContext('2d').drawImage(pics[key],0,0)};
})();

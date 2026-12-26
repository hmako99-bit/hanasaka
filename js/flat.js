// 3Dが動かない端末のための予備の絵（平面）。View3D と同じ口をもつ
(function(){
const V=window.ViewFlat={};const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FLOWERS=460;let save={met:{}},S={on:false,streak:0,done:false};
// ===== え（あとで差しかえる部分） =====
let cv=null,c=null;let W=1,H=1,D=1,now=0,last=0;
const cols=['#ff7f9f','#ffffff','#ffc93c','#b78be8','#ff9a5c'];
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t)))})`;
const pop=t=>t<=0?0:t>=1?1:1+2.7*(t-1)**3+1.7*(t-1)**2;
function ell(g,x,y,a,b,f,r=0){g.fillStyle=f;g.beginPath();g.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,7);g.fill()}
const flowerImg=cols.map(col=>{const k=document.createElement('canvas');k.width=k.height=96;const g=k.getContext('2d');g.translate(48,48);
 for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;ell(g,Math.cos(a)*24,Math.sin(a)*24,20,17,'#5b2f4a22',a)}
 for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;ell(g,Math.cos(a)*22,Math.sin(a)*22,20,16,col,a)}
 ell(g,0,0,12,12,col==='#ffc93c'?'#d9574c':'#ffe27a');return k});
let fl=[];
function seedField(){fl=Array.from({length:FLOWERS},()=>({u:Math.random(),d:Math.random()**.8,c:R(0,4),t:-1})).sort((a,b)=>a.d-b.d)}
seedField();
const hz=()=>H*.42,sp=()=>Math.min((W-40)/10.9,H*.105,56),bedTop=()=>S.on&&!S.done?H-sp()*2.35-8:H-6;
const pos=(u,d)=>({x:u*W,y:lerp(hz()+8,bedTop()-4,d),s:lerp(.35,1,d)*cl(Math.min(W,H*1.4)/620,.6,1.5)});
const slot=i=>{const s=sp(),r=i/10|0,k=i%10;return{x:W/2+(k-4.5)*s+(k>4?.2:-.2)*s,y:bedTop()+s*(.65+r*1.02)}};

let bright=0,rain=-1,bird={t:-9,tx:.5,sad:-9},tree=0,treeGoal=0,bed=null,hintF=null,friend=0,friendUp=false,big=null;

function animal(g,k,x,y,s,up,t){g.save();g.translate(x,y);g.scale(s,s);
 const col=['#fff','#c77b43','#8a5a44','#6cb84f','#f08a3c','#a3a9b8','#e3b06a','#a58768','#fff','#fff7e8'][k],in2=['#ffc0c8','#f6dcb8','#e0b48f','#d8f0b0','#fff','#fff','#fff','#f3e3c8','#fff','#f1cdb0'][k],ln='#432a45',dk={7:'#4a372f',8:'#3d3a44'}[k];
 if(!up)g.scale(1.12,.72);else if(!calm)g.translate(0,-Math.abs(Math.sin(t*5))*9);
 ell(g,0,2,26,5,'#0002');
 if(k===1){ell(g,24,-26,13,25,'#a65f30',.4)}if(k===4){ell(g,26,-14,20,9,col,-.6);ell(g,36,-22,8,6,'#fff',-.6)}
 if(k===5){ell(g,27,-16,5,17,col,.5)}if(k===6){ell(g,25,-24,8,13,col,.5)}if(k===7){ell(g,28,-12,18,10,col,-.5);ell(g,38,-19,9,8,dk,-.5)}
 ell(g,0,-17,20,19,k===8?dk:col);ell(g,0,-14,12,13,k===9?col:in2);
 if(k===0){ell(g,-9,-75,6,20,col,-.12);ell(g,9,-75,6,20,col,.12);ell(g,-9,-74,3,14,in2,-.12);ell(g,9,-74,3,14,in2,.12)}
 else if(k===3){ell(g,-12,-62,9,9,col);ell(g,12,-62,9,9,col)}
 else if(k===6){}else if(k===9){ell(g,-25,-48,9,5,in2,.3);ell(g,25,-48,9,5,in2,-.3)}
 else if(k===4||k===1||k===5){g.fillStyle=col;for(const m of[-1,1]){g.beginPath();g.moveTo(m*4,-60);g.lineTo(m*19,-76);g.lineTo(m*21,-50);g.fill()}}
 else{ell(g,-15,-61,8,8,dk||col);ell(g,15,-61,8,8,dk||col)}
 ell(g,0,-46,23,19,col);if(k===9){ell(g,0,-43,17,14,in2);for(let i=0;i<7;i++){const a=Math.PI*(1.08+i*.14);ell(g,Math.cos(a)*18,-47+Math.sin(a)*15,7.5,7.5,col)}}else if(k!==3)ell(g,0,-39,11,8,in2);
 if(k===6){ell(g,-22,-50,7,14,'#a86c38',.25);ell(g,22,-50,7,14,'#a86c38',-.25)}if(dk){ell(g,-10,-48,6,8,dk,.5);ell(g,10,-48,6,8,dk,-.5)}
 g.strokeStyle=ln;g.lineWidth=2.4;g.lineCap='round';
 const ey=k===3?-61:-49,ex=k===3?12:10;
 for(const m of[-1,1]){if(up){ell(g,m*ex,ey,3,3.8,dk?'#fff':ln);if(dk)ell(g,m*ex,ey,2,2.8,'#1d1420')}else{if(dk)g.strokeStyle='#fff';g.beginPath();g.arc(m*ex,ey-1,4,.2,2.9);g.stroke();g.strokeStyle=ln}}
 if(k!==3)ell(g,0,-43,3.4,2.4,ln);g.beginPath();g.arc(0,-40,5,.3,2.8);g.stroke();
 ell(g,-16,-41,4,2.6,'#ff8f8f99');ell(g,16,-41,4,2.6,'#ff8f8f99');
 g.restore()}
function toki(x,y,s,fly,tilt){c.save();c.translate(x,y);c.scale(s,s);c.rotate(tilt);
 const f=fly&&!calm?Math.sin(now*18):0;c.lineCap='round';
 if(!fly){c.strokeStyle='#d9574c';c.lineWidth=3.5;c.beginPath();c.moveTo(-4,14);c.lineTo(-4,34);c.moveTo(6,14);c.lineTo(6,34);c.stroke()}
 if(fly){c.fillStyle='#f7a392';c.beginPath();c.moveTo(-14,-4);c.quadraticCurveTo(-34,-52*f-10,-10,-64*f-8);c.quadraticCurveTo(16,-34*f,14,-4);c.fill()}
 c.fillStyle='#f7a392';c.beginPath();c.moveTo(-20,-6);c.lineTo(-46,4);c.lineTo(-20,10);c.fill();
 ell(c,0,0,28,17,'#fff6f3',-.12);if(!fly)ell(c,-6,1,19,10,'#fbd0c5',-.05);
 c.strokeStyle='#fff6f3';c.lineWidth=11;c.beginPath();c.moveTo(20,-6);c.quadraticCurveTo(31,-14,30,-27);c.stroke();
 c.fillStyle='#fff6f3';c.beginPath();c.moveTo(26,-40);c.lineTo(8,-38);c.lineTo(22,-26);c.fill();
 ell(c,32,-32,12,11,'#fff6f3');ell(c,37,-31,8.5,8,'#e2493d');
 c.strokeStyle='#432a45';c.lineWidth=5;c.beginPath();c.moveTo(43,-29);c.quadraticCurveTo(60,-26,64,-10);c.stroke();
 c.strokeStyle='#e2493d';c.beginPath();c.moveTo(63,-14);c.lineTo(64,-10);c.stroke();
 ell(c,37,-34,3.4,3.8,'#fff');ell(c,38,-34,2,2.6,'#432a45');c.restore()}
function drawTree(){const s=cl(H/430,.5,1.5)*1.05,x=W/2,y=hz()+22*s,p=pop(cl(tree));c.save();c.translate(x,y);c.scale(s,s);
 ell(c,0,2,62,9,'#0002');c.strokeStyle='#8c6357';c.lineCap='round';
 for(const[a,b,w]of[[-62,-104,13],[-30,-138,12],[26,-140,12],[62,-100,13]]){c.lineWidth=w;c.beginPath();c.moveTo(0,-46);c.quadraticCurveTo(a*.3,-84,a,b);c.stroke()}
 c.fillStyle='#8c6357';c.beginPath();c.moveTo(-36,2);c.quadraticCurveTo(-22,-30,-24,-76);c.lineTo(24,-76);c.quadraticCurveTo(22,-30,36,2);c.fill();
 if(p>0)[[-66,-108,38],[66,-104,38],[-34,-144,42],[34,-146,42],[0,-112,46],[0,-166,34]].forEach(([a,b,r],i)=>{ell(c,a*p,b,r*p,r*p*.9,i%2?'#ff9fb8':'#ffb6c8');ell(c,a*p-7,b-9,r*p*.55,r*p*.42,'#ffd3dd')});
 const up=tree>.92;c.strokeStyle='#432a45';c.lineWidth=3;
 for(const m of[-1,1]){if(up)ell(c,m*10,-46,3.5,5,'#432a45');else{c.beginPath();c.arc(m*10,-48,5,.2,2.9);c.stroke()}}
 c.beginPath();up?c.arc(0,-37,8,.2,2.9):c.arc(0,-31,3.5,0,7);c.stroke();
 if(!up){c.fillStyle='#fff';c.font='900 20px "Zen Maru Gothic",sans-serif';const z=calm?0:Math.sin(now*1.5)*4;c.fillText('z',36,-60+z);c.fillText('Z',50,-74+z)}
 c.restore()}
function butterfly(x,y,s,col){const f=calm?1:.35+.65*Math.abs(Math.sin(now*9+x));c.save();c.translate(x,y);
 for(const m of[-1,1]){ell(c,m*s*.24*f,-s*.13,s*.25*f,s*.24,col);ell(c,m*s*.2*f,s*.17,s*.18*f,s*.16,col)}ell(c,0,0,s*.05,s*.26,'#432a45');c.restore()}
function draw(){
 c.setTransform(D,0,0,D,0,0);const h=hz();let g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,mix([176,166,196],[126,205,238],bright));g.addColorStop(1,mix([239,205,205],[255,222,205],bright));c.fillStyle=g;c.fillRect(0,0,W,h+2);
 ell(c,W*.84,h*lerp(1.02,.5,bright),H*.075,H*.075,mix([255,190,150],[255,220,90],bright));
 if(rain>=0){const a=cl(rain*3)*cl((2.6-rain)*2);c.globalAlpha=a*.8;['#ff7f7f','#ffb45e','#ffe36b','#8fd67a','#75bdf0','#b996ea'].forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=H*.018;c.beginPath();c.arc(W/2,h+20,Math.min(W*.46,h*.98)-i*H*.018,Math.PI,Math.PI*(1+cl(rain*1.6)));c.stroke()});c.globalAlpha=1}
 ell(c,W*.16,h+H*.1,W*.36,H*.21,mix([171,170,166],[151,205,126],bright));ell(c,W*.86,h+H*.12,W*.4,H*.2,mix([162,164,158],[134,194,112],bright));
 g=c.createLinearGradient(0,h,0,H);g.addColorStop(0,mix([160,165,146],[142,207,102],bright));g.addColorStop(1,mix([133,142,120],[87,168,78],bright));c.fillStyle=g;c.fillRect(0,h,W,H-h);
 drawTree();
 for(const f of fl){const p=pos(f.u,f.d),q=f.t<0?0:pop((now-f.t)/.45);
  if(q<=0){ell(c,p.x,p.y,3.4*p.s,5*p.s,'#6f8159');ell(c,p.x,p.y-3*p.s,2.4*p.s,3*p.s,'#c9a3ac')}
  else{const s=30*p.s*q;c.drawImage(flowerImg[f.c],p.x-s/2,p.y-s*.7,s,s)}}
 const as=cl(H/470,.45,1.25),met=Object.keys(save.met).map(Number);
 met.filter(k=>k!==friend||S.on===false).slice(-7).forEach((k,i)=>{{const p=pos([.07,.24,.76,.93,.62,.40,.16][i],i>4?.32:.5);animal(c,k,p.x,p.y,as*.75,(S.streak>i)||S.done||!S.on,now+i*.4)}});
 if(S.on){const p=pos(.68,.18);animal(c,friend,W/2+cl(H/430,.5,1.5)*92,p.y+8,as*.9,friendUp,now)}
 // 花だん
 if(S.on&&!S.done){const s=sp(),t=bedTop();c.fillStyle='#8a5b48';c.beginPath();c.roundRect(W/2-5.55*s,t,11.1*s,2.25*s,s*.4);c.fill();
  for(let i=0;i<20;i++){const p=slot(i);ell(c,p.x,p.y,s*.33,s*.3,'#6e4437')}
  if(hintF){const k=Math.min(hintF.f.length-1,Math.floor((now-hintF.t)/hintF.d));hintF.f[k].forEach((v,i)=>{const p=slot(i);if(v===1)ell(c,p.x,p.y,s*.32,s*.32,'#ff9db3');if(v===2)ell(c,p.x,p.y,s*.32,s*.32,'#ffd447');if(v===3){c.strokeStyle='#fff9';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.arc(p.x,p.y,s*.3,0,7);c.stroke();c.setLineDash([])}})}
  if(bed)bed.forEach((b,i)=>{const p=slot(i);
   if(b.fly!==undefined&&now<b.fly)butterfly(p.x,p.y,s,'#ffe27a');
   else if(b.out){const k=now-b.fly;if(k<1.4)butterfly(p.x+k*W*.35,p.y-k*k*H*.5,s,'#ffe27a')}
   if(!b.out&&now>=b.t){const z=s*1.02*pop((now-b.t)/.3);c.drawImage(flowerImg[b.c],p.x-z/2,p.y-z/2,z,z)}
   else if(!b.out&&b.fly===Infinity)butterfly(p.x,p.y,s,'#ffe27a')})}
 // とき
 const k=(now-bird.t)/1.5,home={x:W*.13,y:lerp(h,bedTop(),.62)},bs=cl(H/450,.5,1.4);
 if(k>=0&&k<1){const a=k<.5?k*2:2-k*2,e=a*a*(3-2*a);toki(lerp(home.x,bird.tx*W,e),lerp(home.y,h*[.70,.62,.52,.44][bird.r||0],Math.sin(e*Math.PI/2)),bs,true,-.1-(bird.r>1?6.28319*(bird.r-1)*e*(k<.5?1:-1)*(calm?0:1):0));}
 else toki(home.x,home.y+(calm?0:Math.sin(now*2.2)*2),bs,false,now-bird.sad<.8?.22:0);
 if(big&&now<big.t+1.5){const z=pop((now-big.t)/.3);c.font=`900 ${Math.round(H*.17*z)}px "Zen Maru Gothic",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=H*.035;c.strokeStyle='#d9574c';c.fillStyle='#fff';c.strokeText(big.s,W/2,h*.92);c.fillText(big.s,W/2,h*.92);c.textAlign='start'}
}


V.load=async()=>{cv=document.getElementById('cv');c=cv.getContext('2d');now=1;V.title()};V.time=()=>now;let vis={x:0,y:0,w:1,h:1},jobs=[];const later=(s,fn)=>jobs.push({t:now+s,fn});
V.layout=(w,h,v,dpr)=>{vis=v;W=v.w;H=v.h;D=dpr;cv.width=w*D;cv.height=h*D};
const clear=()=>{jobs=[];bed=hintF=big=null;rain=-1};
V.title=()=>{clear();S={on:false,streak:0};seedField();fl.forEach((f,i)=>{if(i%2)f.t=0});treeGoal=.6;save.met=V.metMap||{}};
V.round=({friend:f,restore})=>{clear();friend=f;friendUp=false;S={on:true,done:false,streak:0};seedField();tree=treeGoal=0;bright=0;V.p=0;if(restore)burst(restore.p*400|0,.5,0)};
V.progress=(i,n,streak)=>{V.p=i/n;treeGoal=i/n*.45;S.streak=streak};V.clearBed=()=>{bed=hintF=null};V.hint=(f,d=1.3)=>{bed=null;hintF={f,d,t:now}};V.sad=()=>{bird.sad=now};
function burst(n,x,delay){fl.filter(f=>f.t<0).map(f=>({f,r:Math.hypot(f.u-x,(f.d-.5)*.6)})).sort((a,b)=>a.r-b.r).slice(0,n).forEach(({f,r})=>f.t=now+(calm?0:delay+r*1.3))}
V.answer=({ans,sub,t0,gap,e,power,fast,rank=1})=>{bird.r=rank;hintF=null;const x=.25+Math.random()*.6;bird.t=now;bird.tx=x;bed=Array.from({length:ans+sub},(_,i)=>i<ans?{t:now+t0+i*gap,c:i%10<5?0:2,fly:sub?now+t0+i*gap:undefined}:{out:true,fly:now+.5+(i-ans)*.05});later(e,()=>{burst(20+power*40|0,x,0);if(fast)rain=0})};
V.sun=()=>{burst(90,.5,0);rain=0};V.rainbow=()=>{rain=0};V.finale=()=>{S.done=true;bed=null;V.p=1;treeGoal=1;burst(999,.5,.2);rain=0;friendUp=true};
V.frame=dt=>{now+=dt;const due=jobs.filter(j=>j.t<=now);if(due.length){jobs=jobs.filter(j=>j.t>now);due.forEach(j=>j.fn())}const goal=S.on?(S.done?1:V.p*.85+.08):.75;bright+=(goal-bright)*Math.min(1,dt*2);tree+=(treeGoal-tree)*Math.min(1,dt*2);if(rain>=0){rain+=dt;if(rain>2.6)rain=-1}};
V.draw=()=>{c.setTransform(1,0,0,1,0,0);c.fillStyle='#8fc476';c.fillRect(0,0,cv.width,cv.height);draw()};V.snap=()=>({});V.unsnap=()=>null;
V.portrait=(el,k,met)=>{const d=260;el.width=el.height=d;const g=el.getContext('2d');animal(g,k,d/2,d*.88,d/118,true,0);if(!met){g.globalCompositeOperation='source-in';g.fillStyle='#a9bd9b';g.fillRect(0,0,d,d)}};
})();

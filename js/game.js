// ゲームの進行（絵は View3D / ViewFlat にまかせる）
{
// ===== しよう（ここを変えると遊びが変わる） =====
const LEVELS=[
 {n:'たしざん',e:'3 + 4',s:'10まで'},{n:'ひきざん',e:'9 − 3',s:'10まで'},
 {n:'くりあがり',e:'8 + 5',s:'たしざん'},{n:'くりさがり',e:'13 − 5',s:'ひきざん'},
 {n:'つなげて',e:'8 + 5 − 3',s:'3つの かず'},{n:'ミックス',e:'＋ と −',s:'いろいろ'},
 {n:'かけざん',e:'2 × 3',s:'じゅんばんに',dan:'k'},{n:'わりざん',e:'6 ÷ 2',s:'じゅんばんに',dan:'w'}];
const PALS=['うさぎ','りす','くま','かえる','きつね','ねこ','いぬ','たぬき','ぱんだ','ひつじ'],SUN_FULL=5,BASE=10,BONUS=20;

const $=i=>document.getElementById(i),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY='hanasaka-v1';
let save={met:{},clr:{},miss:{},n:10,sec:5,fl:30,mute:false,timer:true,best:{}};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
let V=null;const metList=()=>PALS.map((_,i)=>i).filter(i=>save.met[i]);

// ===== もんだい =====  問題は [8,5,-3] の形。かけ算とわり算は ['×',2,3] ['÷',6,2] の形
// 段の遊び: l は 'k2'（2のだん）'w3'（3で わる）'k0' 'w0'（ばらばら）。段は じゅんばんに9問＋おさらい1問
const dan=l=>typeof l==='string'?{op:l[0]==='k'?'×':'÷',d:+l.slice(1)}:null,op=t=>typeof t[0]==='string'?t[0]:'',kq=(o,a,b)=>o==='×'?[o,a,b]:[o,a*b,a];
const KU=['いんいち いんに いんさん いんし いんご いんろく いんしち いんはち いんく','にいち ににん にさん にし にご にろく にしち にはち にく','さんいち さんに さざん さんし さんご さぶろく さんしち さんぱ さんく','しいち しに しさん しし しご しろく ししち しは しく','ごいち ごに ごさん ごし ごご ごろく ごしち ごは ごっく','ろくいち ろくに ろくさん ろくし ろくご ろくろく ろくしち ろくは ろっく','しちいち しちに しちさん しちし しちご しちろく しちしち しちは しちく','はちいち はちに はちさん はちし はちご はちろく はちしち はっぱ はっく','くいち くに くさん くし くご くろく くしち くは くく'].map(s=>s.split(' ')),NUM=['','いち','に','さん','し','ご','ろく','しち','はち','く'];
const kuku=(a,b)=>{const n=a*b,t=n/10|0;return KU[a-1][b-1]+(n<10?'が ':' ')+(t?(t>1?NUM[t]:'')+'じゅう':'')+NUM[n%10]};
const groups=(a,b)=>Array.from({length:b},(_,i)=>Array.from({length:20},(_,k)=>k<a*(i+1)?1+(k/a|0)%2:0));
function gen(l){
 const D=dan(l);if(D)return kq(D.op,R(2,9),R(1,9));
 if(l===5){const p=[0,1,2,2,4,4];if(save.clr[3])p.push(3,3);l=p[R(0,p.length-1)]}
 if(l===0){const a=R(1,9);return[a,R(1,10-a)]}
 if(l===1){const a=R(3,10);return[a,-R(1,a-1)]}
 if(l===2){const a=R(2,9);return[a,R(11-a,9)]}
 if(l===3){const a=R(11,18);return[a,-R(a-9,9)]}
 for(;;){const t=[R(2,9)];let r=t[0],ok=true;
  for(let k=0;k<2;k++){const plus=Math.random()<.5,n=R(1,9);
   if(plus?r+n>18:(r<=10?n>=r:n>r-10)){ok=false;break}
   t.push(plus?n:-n);r+=plus?n:-n}
  if(ok)return t}
}
const sum=t=>op(t)==='×'?t[1]*t[2]:op(t)?t[1]/t[2]:t.reduce((a,b)=>a+b,0),text=t=>op(t)?`${t[1]} ${t[0]} ${t[2]}`:t.map((v,i)=>i?(v<0?' − ':' + ')+Math.abs(v):v).join('');
function makeSet(l){const D=dan(l);if(D&&D.d)return[1,2,3,4,5,6,7,8,9,R(2,8)].map(i=>kq(D.op,D.d,i));const o=[],seen=new Set;for(let g=0;o.length<save.n&&g<900;g++){const t=gen(l),k=text(t);if(!seen.has(k)||g>400){seen.add(k);o.push(t)}}return o}
// 花だんの20マス: 1=はじめ 2=たした 3=いなくなった
function steps(t){const s=Array(20).fill(0),out=[];t.forEach((v,i)=>{
 if(!i)s.fill(1,0,v);else if(v>0){let n=v;for(let k=0;k<20&&n;k++)if(s[k]===0||s[k]===3){s[k]=2;n--}}
 else{let n=-v;for(let k=19;k>=0&&n;k--)if(s[k]===1||s[k]===2){s[k]=3;n--}}out.push([...s])});return out}

// ===== おと =====  やわらかい鉄琴＋ひろい響き
let ac,out;const SC=[0,2,4,7,9];
function wake(){if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.9;const c=ac.createConvolver(),n=ac.sampleRate*2.4|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let s=0;for(let i=0;i<n;i++){s+=((Math.random()*2-1)-s)*.35;d[i]=s*Math.pow(1-i/n,3.2)}}c.buffer=b;const w=ac.createGain();w.gain.value=.55;const lim=ac.createDynamicsCompressor();out.connect(lim);out.connect(c).connect(w).connect(lim);lim.connect(ac.destination)}catch{}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}
const hz=i=>392*2**((SC[((i%5)+5)%5]+12*Math.floor(i/5))/12);
function tone(f,d,v,type,at,att=.004){const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)}
function note(i,d=.5,v=.12,at=0){if(save.mute||!ac||!out)return;const f=hz(i);tone(f,d*1.8,v,'sine',at);tone(f*2.01,d*.8,v*.28,'sine',at);tone(f*3.98,d*.25,v*.12,'sine',at)}
function pad(fs,d,v,at){if(save.mute||!ac||!out)return;for(const f of fs){tone(f,d,v,'triangle',at,d*.35);tone(f*1.004,d,v*.6,'sine',at,d*.4)}}
function song(){ // 満開のテーマ（みじかい曲）
 const C=[[196,246.9,293.7],[164.8,196,246.9],[130.8,196,261.6],[146.8,220,293.7],[196,246.9,392]],M=[[0,5,7,9],[4,7,9,7],[5,7,10,9],[8,9,7,4],[5,10,12,15]];C.forEach((c,i)=>{pad(c,2.6,.05,i*1.6);M[i].forEach((m,k)=>note(m,.9,.10,i*1.6+k*.4))})}

// ===== じかん =====  ゲージの半分までに答えると虹。のこりが多いほどボーナスも多い。切れても失敗にはならない
const rainSec=()=>save.sec+(op(S.qs[S.i])?2:S.qs[S.i].length>2?4:0);
const timing=()=>save.timer&&S.miss===0&&!S.hinted;
const bonusAt=t=>timing()?Math.ceil(BONUS*cl(1-t/(rainSec()*2))):0;
let shown='',now=0;
function tick(){if(!S.on||S.done||busy)return;const t=Math.max(0,now-qStart),b=bonusAt(t),on=b>0;
 $('bar').firstChild.style.transform=`scaleX(${on?cl(1-t/(rainSec()*2)):0})`;
 const k=[Math.floor(t),b].join();if(k===shown)return;shown=k;
 $('sec').textContent=Math.floor(t)+'びょう';$('bon').textContent=on?'+'+b:'ゆっくりOK';$('bar').classList.toggle('rb',t<=rainSec());$('time').classList.toggle('off',!on)}
const again=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const score=up=>{$('score').textContent=`はなびら ${S.pt}まい`;if(up)again($('score'),'up')};
const bestKey=l=>l+'-'+(dan(l)?.d?10:save.n);

// ===== すすみかた =====
let finFn=null,S={on:false},jobs=[],typed='',busy=false,qStart=0,screen='';
const later=(s,fn)=>jobs.push({t:now+s,fn});
function show(n){screen=n;for(const i of['title','danS','bookS','setS','end'])$(i).hidden=i!==n;const p=n==='play';$('hud').hidden=$('score').hidden=!p;$('time').hidden=!save.timer;$('panel').hidden=!p;$('app').className=n;layout();snap();if(n==='title')renderTitle()}
const bestOf=(l,s)=>save.best[bestKey(l)]?'さいこう '+save.best[bestKey(l)].p+'まい':s;
function renderTitle(){$('lv').innerHTML=LEVELS.map((l,i)=>`<button data-l="${i}">${l.n}<b>${l.e}</b><small>${l.dan?l.s:bestOf(i,l.s)}</small></button>`).join('')}
// なんの段で遊ぶかを えらぶ
function openDan(k){show('danS');const w=k==='w';$('danT').textContent=w?'いくつで わる？':'なんの だん？';$('dan').innerHTML=(w?[2,3,4,5,6,7,8,9]:[1,2,3,4,5,6,7,8,9]).map(d=>`<button data-d="${k+d}"><b>${d}</b>${w?'で わる':'の だん'}<small>${bestOf(k+d,w?d+' ÷ '+d+' から':d+' × 1 から')}</small></button>`).join('')+`<button data-d="${k}0" class="mix"><b>ばらばら</b><small>${bestOf(k+'0','いろいろな '+(w?'わりざん':'だん'))}</small></button>`}
function reset(){jobs=[];busy=false;typed='';$('big').className=''}
function pickFriend(){const left=PALS.map((_,i)=>i).filter(i=>!save.met[i]);return left.length?left[0]:R(0,PALS.length-1)}
function start(l){reset();const friend=pickFriend();S={on:true,done:false,l,qs:makeSet(l),i:0,streak:0,sun:0,miss:0,friend,pt:0,bonus:0,time:0};V.round({met:metList(),friend});show('play');ask(.9)}
function ask(wait=0){typed='';busy=false;(V.release||V.clearBed)();S.miss=0;S.hinted=false;qStart=now+wait;shown='';score();$('ex').textContent=text(S.qs[S.i]);$('msg').textContent=S.i===S.qs.length-1?'さいごだよ！ さくらを おこそう':S.streak>1?S.streak+'もん れんぞく！':S.i===0&&dan(S.l)?.d?'じゅんばんに いくよ！':'こたえは いくつ？';ui()}
function ui(){$('a').textContent=typed||'?';$('ok').disabled=busy||!typed;$('hint').disabled=busy;
 $('prog').innerHTML=S.qs.map((_,k)=>`<i class="${k<S.i||S.done?'on':k===S.i?'now':''}"></i>`).join('');
 const full=S.sun>=SUN_FULL;$('sun').style.setProperty('--p',Math.min(1,S.sun/SUN_FULL));$('sun').disabled=!full||busy;$('sun').classList.toggle('full',full&&!busy);snap()}
function key(k){wake();if(busy||screen!=='play')return;if(k==='del')typed=typed.slice(0,-1);else if(k==='ok'){if(typed)return judge()}else if(typed.length<2)typed=typed==='0'?k:typed+k;note(1,.1,.04);ui()}
function hint(){if(busy)return;const BUD=V===window.View3D?'つぼみ':'まる',q=S.qs[S.i];S.hinted=true;
 // かけ算・わり算: 20こまでは 同じ数ずつ色をかえて ならべる。大きい数は ことばで手だすけ
 if(op(q)){const a=op(q)==='×'?q[1]:q[2],n=op(q)==='×'?q[2]:q[1]/a;if(a*n<=20)V.hint(groups(a,n),.7);else(V.clearBed)();$('msg').textContent=op(q)==='÷'?`${a} × ？ = ${a*n}　？は いくつ？`:n===1?`${a}が 1つで いくつ？`:`${a*(n-1)}に ${a}を たすと？`;return}
 V.hint(steps(S.qs[S.i]));$('msg').textContent=S.qs[S.i].some(v=>v<0)?'のこった '+BUD+'を かぞえよう':BUD+'を かぞえよう'}
// トキの動きの段階: もらった花びらの数で決まる。時間を使わない設定では れんぞく正解の数で決める
const rankOf=p=>save.timer?(p>=25?3:p>=20?2:p>BASE?1:0):(S.streak>=7?3:S.streak>=4?2:S.streak>=2?1:0);
function judge(){const t=S.qs[S.i],ans=sum(t);
 if(+typed!==ans){S.miss++;S.streak=0;V.sad();typed='';note(-3,.35,.08);again($('ask'),'no');
  if(S.miss===1){save.miss[text(t)]=(save.miss[text(t)]||0)+1;keep();const j=dan(S.l)?.d?S.qs.length-1:S.i+3;if(j>S.i&&j<S.qs.length)S.qs[j]=[...t]}
  if(S.miss>1)hint();else $('msg').textContent='ムニャ… もういちど';ui();return}
 busy=true;const el=Math.max(0,now-qStart),bo=bonusAt(el),fast=bo>0&&el<=rainSec();S.time+=el;S.bonus+=bo;
 if(S.miss===0)S.streak++;S.sun=Math.min(SUN_FULL,S.sun+(fast?2:1));ui();$('sun').disabled=true;
 $('msg').textContent=op(t)==='×'?kuku(t[1],t[2])+'！':fast?`にじ ボーナス +${bo}！`:bo?`はやさ ボーナス +${bo}！`:S.streak>1?S.streak+'もん れんぞく！':'せいかい！';
 // ひきざんは ちょうちょが とんでいく
 const last=t[t.length-1],sub=last<0?-last:0,t0=sub?1.15:.55,gap=calm?.03:.085,n=Math.min(ans,20),e=t0+n*gap+.1; // 花だんは20こまで。それより多い分は 野原に咲く
 V.answer({ans:n,sub,t0,gap,e,fast,rank:rankOf(BASE+bo),power:cl((save.fl*(1+Math.min(S.streak,5)*.15)+bo)/72,.2,1.4)});
 for(let i=0;i<n;i++)later(t0+i*gap,()=>note(i%15,.4,.08));
 later(e,()=>{$('big').textContent=ans;again($('big'),'go');S.pt+=BASE+bo;score(true);[[0,2,4],[0,2,4,7],[0,2,4,7,9],[0,2,4,7,9,12,14]][rankOf(BASE+bo)].forEach((k,i)=>note(k+Math.min(S.streak,5),.8,.08,i*.07))});
 later(e+1.5,()=>{S.i++;if(S.i<S.qs.length){V.progress(S.i,S.qs.length,S.streak);ask()}else finish()})}
function finish(){V.sheet=0;S.i=S.qs.length-1;S.done=true;const f=S.friend,isNew=!save.met[f];V.finale({friend:f});save.met[f]=(save.met[f]||0)+1;save.clr[S.l]=(save.clr[S.l]||0)+1;
 const bk=bestKey(S.l),old=save.best[bk],rec=!old||S.pt>old.p||(S.pt===old.p&&S.time<old.t);if(rec)save.best[bk]={p:S.pt,t:S.time};keep();ui();$('msg').textContent='';
 $('stat').innerHTML=`<div>はなびら<b>${S.pt}まい</b>${old&&rec?'しんきろく！':old?'さいこう '+old.p:''}</div>`+(save.timer?`<div>ボーナス<b>+${S.bonus}</b></div><div>じかん<b>${Math.floor(S.time)}びょう</b>${old?'きろく '+Math.floor(old.t):''}</div>`:'');
 later(.3,()=>show('bloom'));const big=V===window.View3D&&!calm;if(!big)later(.4,song);else{for(let i=0;i<10;i++)later(.15+i*.07,()=>note(i,.5,.045));later(5.1,()=>{note(4,1.6,.07);note(9,1.6,.05)});later(6.5,()=>note(11,1.4,.06));later(7.3,song)}
 const at=now;finFn=()=>{if(now-at<(big?10:1.5)||screen!=='bloom')return;finFn=null;$('endT').textContent=PALS[f]+(isNew?'が おきて、ともだちに なったよ！':'と また あえたね！');show('end');V.portrait($('newpal'),f,true);V.sheet=innerHeight-document.querySelector('#end .sheet').getBoundingClientRect().top-4};later(big?17.5:calm?1.5:6,()=>finFn&&finFn())}
// 見おわったら、さわって先へ
addEventListener('pointerdown',()=>{if(screen==='bloom'&&finFn)finFn()});
function sunPower(){if(S.sun<SUN_FULL||busy)return;S.sun=0;S.streak=Math.max(S.streak,1);V.sun();for(let i=0;i<10;i++)note(i+3,.6,.07,i*.06);$('msg').textContent='おひさま バースト！';ui()}

// ===== そうさ =====
$('keys').innerHTML=[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')+'<button class="w" id="del" data-k="del">けす</button><button data-k="0">0</button><button class="w" id="ok" data-k="ok">けってい</button>';
$('keys').addEventListener('click',e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)});
addEventListener('keydown',e=>{if(screen!=='play'||e.repeat)return;if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('del');else if(e.key==='Enter'){e.preventDefault();key('ok')}});
$('lv').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&V){wake();const l=+b.dataset.l;LEVELS[l].dan?openDan(LEVELS[l].dan):start(l)}});
$('dan').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&V){wake();start(b.dataset.d)}});
$('hint').onclick=()=>{wake();hint()};$('sun').onclick=()=>{wake();sunPower()};$('again').onclick=()=>start(S.l);
const back=re=>{reset();S={on:false};V.met=metList();V.metMap=save.met;if(re)V.title();show('title')};$('home').onclick=()=>back(true);document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>back(screen==='end'));
const mute=()=>{$('snd').textContent=save.mute?'おと なし':'おと あり'};$('snd').onclick=()=>{save.mute=!save.mute;keep();mute()};mute();
$('toBook').onclick=()=>{show('bookS');$('book').innerHTML=PALS.map((p,i)=>`<div><canvas></canvas><br>${save.met[i]?p:'？'}</div>`).join('');[...$('book').querySelectorAll('canvas')].forEach((el,i)=>V.portrait(el,i,!!save.met[i]))};
const sets=[['sN','oN','n','問'],['sS','oS','sec','秒'],['sF','oF','fl','輪']];
sets.forEach(([i,o,k,u])=>{const f=()=>{$(o).textContent=save[k]+u};$(i).value=save[k];f();$(i).oninput=()=>{save[k]=+$(i).value;f();keep()}});
$('sT').checked=save.timer;$('sT').onchange=()=>{save.timer=$('sT').checked;keep()};
$('toSet').onclick=()=>{show('setS');const m=Object.entries(save.miss).sort((a,b)=>b[1]-a[1]).slice(0,8);$('missed').textContent=m.length?m.map(([k,v])=>`${k}（${v}回）`).join('、'):'まだありません'};

// 更新で読みこみ直しても続きから
function snap(){if(V)window.claude?.hot?.snapshot?.(()=>({screen,S,w:S.on?V.snap():null}))}
function boot(d){d=d||{};V.met=metList();V.metMap=save.met;if(d.screen==='play'&&d.S?.on&&!d.S.done&&d.S.i<d.S.qs.length){S={pt:0,bonus:0,time:0,...d.S};V.round({met:metList().filter(k=>k!==S.friend),friend:S.friend,restore:{p:S.i/S.qs.length,life:V.unsnap(d.w)}});V.progress(S.i,S.qs.length,S.streak);show('play');ask()}else{V.title();show('title')}}

// ===== 画面の大きさと なめらかさの自動調整 =====
// 前の版の記録は捨てる。はじまりは 1.5、余裕があれば 2（それ以上は上げない）まで上がる。その端末に合った値は おぼえておき、毎回ためし直さない
const QK='hanasaka-q4',maxQ=Math.min(2,devicePixelRatio||1),minQ=Math.min(.6,maxQ),baseQ=Math.min(1.5,maxQ);let q=0,topQ=maxQ;try{for(const k of['','2','3'])localStorage.removeItem('hanasaka-q'+k);const o=JSON.parse(localStorage.getItem(QK)||'null');if(o&&o.q>0){q=o.q;topQ=Math.min(maxQ,o.top*1.06||maxQ)}}catch{}
const wasLow=q&&q<.7;q=q?cl(q,minQ,maxQ):baseQ;let lookQ=q,hid=0;const tune=new HATuner(q,maxQ,minQ,topQ);
addEventListener('pointerdown',()=>tune.touch(),{once:true});
// 影・草の量など見た目の段(lookQ)は、もやで かくれている時だけ変わる
function layout(){if(!V)return;if(window.World?.setTier&&V===window.View3D){World.setTier(window.__tier??(window.__manual||lookQ>=baseQ*.95?2:lookQ>=baseQ*.70?1:0));World.eco=lookQ<baseQ*.95&&!window.__manual}const a=$('app').getBoundingClientRect(),f=$('field').getBoundingClientRect();V.layout(Math.max(1,a.width),Math.max(1,a.height),{x:f.left-a.left,y:f.top-a.top,w:Math.max(1,f.width),h:Math.max(1,f.height)},window.__dpr||q);if(window.World?.density)World.density(lookQ<.8?.55:lookQ<1?.75:1);if(screen==='end')V.sheet=innerHeight-document.querySelector('#end .sheet').getBoundingClientRect().top-4}
// 大きさを変えると画面がいったん消えるので、かならず「変える→描く」の順にする（逆だと1コマ まっ黒になる）
let rz=0,dirty=true;const ro=new ResizeObserver(()=>{dirty=true;if(window.__manual){cancelAnimationFrame(rz);rz=requestAnimationFrame(layout)}});
let last=0,kept=0;
function step(dt){V.frame(dt);now=V.time();const due=jobs.filter(j=>j.t<=now);if(due.length){jobs=jobs.filter(j=>j.t>now);due.forEach(j=>j.fn())}tick()}
function loop(ms){const raw=ms-last,dt=Math.min(.1,raw/1000||0);last=ms;
 if(V===window.View3D&&!tune.frame(raw)&&!dirty){requestAnimationFrame(loop);return}
 if(tune.changed){tune.changed=false;q=tune.q;dirty=true}
 if(hid>0){hid--;if(lookQ!==q){lookQ=q;dirty=true}}
 if(!tune.up&&kept!==q+tune.top){kept=q+tune.top;try{localStorage.setItem(QK,JSON.stringify({q:+q.toFixed(3),top:+tune.top.toFixed(3)}))}catch{}}
 if(dirty){dirty=false;layout()}
 step(dt);V.draw();if(V.cut){V.cut=false;tune.cut();hid=5}requestAnimationFrame(loop)}
(async()=>{const low=wasLow||(navigator.hardwareConcurrency||4)<=2&&!/iP(hone|ad)|Macintosh/.test(navigator.userAgent);
 try{if(!window.THREE||!window.HA||window.__flat)throw Error('no 3d');await View3D.load($('cv'),low);V=View3D}
 catch(e){console.warn('3Dなしで動かします:',e.message);const o=$('cv'),c=o.cloneNode();o.replaceWith(c);await new Promise(r=>{const s=document.createElement('script');s.src='js/flat.js?v=dd6ca3e7';s.onload=r;s.onerror=r;document.head.append(s)});V=ViewFlat;await V.load()}
 now=V.time();ro.observe($('app'));ro.observe($('field'));HA_LOAD.finish();const hot=window.claude?.hot;hot?.ready?hot.ready(boot):boot(hot?.data);$('load').classList.add('gone');setTimeout(()=>$('load').remove(),1300);
 window.__ready=true;if(window.__manual)window.__step=(dt,n=1,draw=true)=>{for(let i=0;i<n;i++)step(dt);if(draw)V.draw()};else requestAnimationFrame(t=>{last=t;loop(t)})})();
}

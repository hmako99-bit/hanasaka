// 読みこみ係: モデル・地形・絵を ならべて取りに行き、進みぐあいを見せる（画面は止めない）
// 一覧と大きさは js/files.js（tools/build.py が作る）。1ファイル版では HA_DATA に中身が入っている
(function(){
window.HA={mesh:{},tex:{}};
const F=window.HA_FILES,mem=window.HA_DATA||{},$=i=>document.getElementById(i),SAY=['たにに あさひを よんでいるよ','さくらの つぼみを はこんでいるよ','どうぶつたちは すやすや…','もうすぐ よあけ…'];
let goal=.04,cur=0,build=0,done=false;const got={},total=Object.values(F.list).reduce((a,b)=>a+b[0],0);
const paint=()=>{const b=$('loadbar');if(!b)return;b.style.transform='scaleX('+cur.toFixed(3)+')';b.parentNode.setAttribute('aria-valuenow',Math.round(cur*100));const s=SAY[Math.min(3,cur*4|0)],e=$('loadsay');if(e&&e.textContent!==s)e.textContent=s};
const step=()=>{if(done&&cur>.995){cur=1;paint();return}const n=Object.values(got).reduce((a,b)=>a+b,0);goal=Math.max(goal,.04+.56*Math.min(1,n/total)+.40*build);cur+=(goal-cur)*.12;paint();requestAnimationFrame(step)};requestAnimationFrame(step);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function get(path){const[size,v]=F.list[path];
 if(mem[path]){const b=atob(mem[path]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);delete mem[path];got[path]=size;return a.buffer}
 for(let k=0;;k++)try{const c=new AbortController();let t=setTimeout(()=>c.abort(),20000);const r=await fetch(path+'?v='+v,{signal:c.signal});if(!r.ok)throw Error(r.status);let buf;
   if(r.body&&r.body.getReader){const rd=r.body.getReader(),L=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;clearTimeout(t);t=setTimeout(()=>c.abort(),20000);L.push(value);n+=value.length;got[path]=Math.min(size,n)}const a=new Uint8Array(n);let o=0;for(const x of L){a.set(x,o);o+=x.length}buf=a.buffer}else buf=await r.arrayBuffer();
   clearTimeout(t);if(buf.byteLength!==size)throw Error('大きさが ちがいます');got[path]=size;return buf}
  catch(e){got[path]=0;if(k>=2)throw Error(path+' '+e.message);await wait(500*(k+1))}}
const all={};for(const p in F.list){all[p]=get(p);all[p].catch(()=>{})}
const script=s=>new Promise((ok,ng)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>ng(Error(s));document.head.append(e)});
window.HA_LOAD={
 // モデルが1つでも だめなら、もとの形を取りよせる。地形と絵が だめなら 平面版へ（呼びだし元が受けもつ）
 async all(W){let bad=0;await Promise.all(Object.keys(all).map(async p=>{const n=p.replace(/^.*\/|\.\w+$/g,'');try{const b=await all[p];W.bufs[n]=b;if(/models\//.test(p)&&!W.model(n))bad++}catch(e){if(!/models\//.test(p))throw e;console.warn('読めないモデル: '+e.message);W.model(n);bad++}}));
  if(bad||window.__oldModels){if(window.HA_FALLBACK)window.HA_FALLBACK();else await script('js/fallback.js?v='+F.v)}},
 // 重い組みたての あいまに画面を描かせる
 async breath(k){build=k;await new Promise(r=>{let f=0;const g=()=>{if(!f){f=1;setTimeout(r,0)}};requestAnimationFrame(g);setTimeout(g,60)})},
 finish(){build=1;done=true;goal=1}};
})();
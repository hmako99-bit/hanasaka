// 画質の自動調整。遅いときは「絵が重いのか」「端末が毎秒30コマに抑えているのか」を見分けてから下げ、余裕があれば元へ戻す
window.HATuner=class{
 constructor(q,max,min=.6){Object.assign(this,{q,max,min,ft:[],n:50,hold:30,cap:0,m0:0,probe:0,trial:0,drop:null,wait:40,t:0,next:6000,changed:false})}
 set(q){this.q=q;this.changed=true;this.hold=5;this.ft=[]}
 // 画面を さわると コマ数の制限が外れることがあるので、もういちど測る
 touch(){this.cap=0;if(!this.probe)this.ft=[]}
 // 1コマごとに呼ぶ。false のときは描かない（描かないコマの間隔 = 端末がゆるす速さ）
 frame(raw){
  if(raw>400){this.ft=[];this.probe=0;this.hold=10;return true}
  this.t+=raw;const med=()=>{const a=this.ft.sort((x,y)=>x-y),m=a[a.length>>1];this.ft=[];return m};
  if(this.probe){if(--this.probe<5)this.ft.push(raw);if(this.probe)return false;
   if(med()>this.m0*.8)this.cap=this.m0; // 描かなくても同じ遅さ → 画質のせいではない。下げない
   else{this.cap=0;this.next=this.t+this.wait*1e3;this.drop??={q:this.q,m:this.m0};this.set(Math.max(this.min,this.q*(this.m0>45?.7:.84)))}
   return true}
  if(this.hold>0){this.hold--;return true}
  this.ft.push(raw);if(this.ft.length<this.n)return true;
  const m=med();if(this.cap&&m<this.cap*.8)this.cap=0;
  const good=m<=(this.cap?this.cap*1.15:20),bad=m>(this.cap?this.cap*1.35:25);
  if(this.trial){const old=this.trial;this.trial=0;this.n=50;if(good)this.next=this.t+3000;else{this.wait=Math.min(this.wait*2,360);this.next=this.t+this.wait*1e3;this.set(old)}return true}
  // 画素を半分以下にしても速くならない → 画質は関係ない。もとへ戻して、下げるのをやめる
  if(this.drop){if(good)this.drop=null;else if(this.q<this.drop.q*.72&&m>this.drop.m*.92){const o=this.drop;this.drop=null;this.cap=m;this.set(o.q);return true}}
  if(bad&&this.q>this.min){this.m0=m;this.probe=9;return false}
  if(good&&this.q<this.max-.01&&this.t>=this.next){this.trial=this.q;this.n=24;this.set(Math.min(this.max,this.q*1.15))}
  return true}
};

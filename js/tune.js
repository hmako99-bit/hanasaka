// 画質の自動調整。遊んでいる間は速さを測るだけにして、画質は「朝もやで画面がかくれた時」にだけ変える（途中で変えると ちらついて見えるため）
// ふだんは描く画素の数(q)を1段ずつ。遅いときは「絵が重いのか」「端末が毎秒30コマに抑えているのか」を、もやの間に見分ける
window.HATuner=class{
 constructor(q,max,min=.6,top=max){Object.assign(this,{q,max,min,top:Math.min(max,Math.max(q,top)),ft:[],w:[],hold:60,cap:0,m0:0,probe:0,up:0,drop:null,changed:false})}
 set(q){this.q=q;this.changed=true;this.hold=20;this.ft=[];this.w=[]}
 // 画面を さわると コマ数の制限が外れることがあるので、もういちど測る
 touch(){this.cap=0;this.w=[];if(!this.probe)this.ft=[]}
 med(a){return[...a].sort((x,y)=>x-y)[a.length>>1]}
 // 画面が もやで かくれた瞬間に呼ぶ
 cut(){const w=this.w.slice(-8);this.w=[];if(this.probe)return;
  if(this.drop&&this.cap){const o=this.drop;this.drop=null;this.set(o.q);return} // 下げても速くならなかった → もとの細かさへ
  this.drop=null;if(w.length<2)return;const m=this.med(w),worst=Math.max(...w);
  if(m>(this.cap?this.cap*1.35:25)){
   if(this.up){this.top=this.up;this.up=0;this.set(this.top);return} // 上げてみたら重かった → もどして、もう上げない
   if(this.q>this.min){this.m0=m;this.ft=[];this.probe=10}return}
  this.up=0;if(w.length>2&&worst<=(this.cap?this.cap*1.15:20)&&this.q<this.top-.01){this.up=this.q;this.set(Math.min(this.top,this.q*1.17))}}
 // 1コマごとに呼ぶ。false のときは描かない（もやの中だけ。描かないコマの間隔 = 端末がゆるす速さ）
 frame(raw){
  if(raw>400){this.ft=[];this.probe=0;this.hold=10;return true}
  if(this.probe){if(--this.probe<6)this.ft.push(raw);if(this.probe)return false;const m=this.med(this.ft);this.ft=[];
   if(m>this.m0*.8)this.cap=this.m0; // 描かなくても同じ遅さ → 画質のせいではない
   else{this.cap=0;this.set(Math.max(this.min,this.q*(this.m0>45?.7:.84)));this.top=this.q}
   return true}
  if(this.hold>0){this.hold--;return true}
  this.ft.push(raw);if(this.ft.length<40)return true;const m=this.med(this.ft),p=this.w[this.w.length-1];this.ft=[];this.w.push(m);if(this.w.length>40)this.w.shift();
  if(this.cap&&m<this.cap*.8)this.cap=0;
  // 遊べないほど遅い（毎秒22コマより下が つづく）ときだけ、その場で画素を減らす。効かなければ それ以上は下げない
  if(this.drop&&!this.cap&&m>this.drop.m*.92)this.cap=m;
  if(!this.cap&&m>45&&p>45&&this.q>this.min){this.drop={q:this.drop?this.drop.q:this.q,m};this.up=0;this.set(Math.max(this.min,this.q*.7));this.top=this.q}
  return true}
};

// Blender製モデル(.glb)と地形の読みこみ。軽くした glTF2（KHR_mesh_quantization）を、ゲームの光に合う形へ変える
// 読めないものがあれば null を返し、呼びだし側は もとの形(js/fallback.js)で動きつづける
(function(){
const W=World,T=THREE;
const CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},MX={5120:127,5121:255,5122:32767,5123:65535};
function parse(buf){
 const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67||dv.getUint32(4,true)!==2)throw Error('GLBではありません');
 let o=12,J,bin=0;while(o<buf.byteLength){const n=dv.getUint32(o,true),k=dv.getUint32(o+4,true);if(k===0x4E4F534A)J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,o+8,n)));else if(k===0x004E4942)bin=o+8;o+=8+n}
 const acc=i=>{const a=J.accessors[i],C=CT[a.componentType],k=NC[a.type],n=a.count,out=new(C===Float32Array||a.normalized?Float32Array:C)(n*k);if(a.sparse)throw Error('sparse');if(a.bufferView===undefined)return out;
  const v=J.bufferViews[a.bufferView],st=v.byteStride||C.BYTES_PER_ELEMENT*k,at=bin+(v.byteOffset||0)+(a.byteOffset||0),q=a.normalized&&C!==Float32Array?1/MX[a.componentType]:1,z=C.BYTES_PER_ELEMENT;
  if(at%z||st%z)throw Error('並びが合いません');const S=new C(buf,at,((n-1)*st)/z+k),w=st/z;for(let i=0;i<n;i++)for(let j=0;j<k;j++)out[i*k+j]=q===1?S[i*w+j]:S[i*w+j]*q;return out};
 // 親をたどった位置（向きと大きさは、目や顔の目印だけが使う）
 const N=J.nodes,par=[];N.forEach((n,i)=>(n.children||[]).forEach(c=>par[c]=i));
 const world=i=>{const m=new T.Matrix4();for(;i!==undefined;i=par[i]){const n=N[i];m.premultiply(new T.Matrix4().compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1]))))}return m};
 const out={};
 N.forEach((nd,ni)=>{const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
  // 骨つきの部品は、つながっている骨組みの位置が原点になる
  world(nd.skin!==undefined&&par[ni]!==undefined?par[ni]:ni).decompose(p,q,s);const e=out[nd.name]={t:p,q,s,x:nd.extras||{}};if(nd.mesh===undefined)return;
  let off=null,sc=nd.skin!==undefined?1:s.x;const sk=nd.skin!==undefined?J.skins[nd.skin]:null,slot=sk?sk.joints.map(j=>+(/^b(\d)/.exec(N[j].name)||[0,0])[1]):[];if(sk){e.j=[];sk.joints.forEach((j,i)=>{e.j[slot[i]]=new T.Vector3().setFromMatrixPosition(world(j)).sub(p)});
   // 頂点を「骨組みの原点から見た位置」にそろえる（逆バインド行列のずれを足す。骨は平行移動だけ）
   if(sk.inverseBindMatrices!==undefined){const m=acc(sk.inverseBindMatrices),q=new T.Vector3().setFromMatrixPosition(world(sk.joints[0]));off=[m[12]+q.x-p.x,m[13]+q.y-p.y,m[14]+q.z-p.z];sc=m[0]}}const mn=J.meshes[nd.mesh].extras?.mn||1;
  const L=J.meshes[nd.mesh].primitives.map(pr=>{const A=pr.attributes,P=acc(A.POSITION),n=P.length/3,mt=J.materials?.[pr.material]||{},bf=mt.pbrMetallicRoughness?.baseColorFactor||[1,1,1,1],r={n,P,N:acc(A.NORMAL),C:new Uint8Array(n*4),B:new Uint8Array(n*4),I:pr.indices!==undefined?acc(pr.indices):Uint32Array.from({length:n},(_,i)=>i),part:mt.name||''};
   if(off||sc!==1)for(let i=0;i<n*3;i++)P[i]=P[i]*sc+(off?off[i%3]:0);
   const c=A.COLOR_0!==undefined?acc(A.COLOR_0):null,cs=c?c.length/n:0;for(let i=0;i<n;i++){for(let k=0;k<3;k++)r.C[i*4+k]=Math.round(255*Math.pow(Math.min(1,Math.max(0,(c?c[i*cs+k]:1)*bf[k])),1/2.2));r.C[i*4+3]=cs===4?Math.round(255*Math.min(1,c[i*cs+3])):255}if(A._DATA!==undefined){const c=acc(A._DATA);for(let i=0;i<n*4;i++)r.C[i]=Math.round(c[i]*255)}
   if(sk){const jn=acc(A.JOINTS_0),w=acc(A.WEIGHTS_0);for(let i=0;i<n;i++)for(let k=0;k<4;k++){const b=slot[jn[i*4+k]];if(b)r.B[i*4+b-1]=Math.min(255,r.B[i*4+b-1]+Math.round(w[i*4+k]*255))}}
   const m=pr.targets?.[0];if(m){r.mP=acc(m.POSITION);r.mN=m.NORMAL!==undefined?acc(m.NORMAL):new Float32Array(n*3);for(let i=0;i<n*3;i++){r.mP[i]=r.mP[i]*sc+P[i];r.mN[i]=r.mN[i]*mn+r.N[i]}}return r});
  // 材質ごとに分かれた形を1つにまとめる
  const tot=L.reduce((a,r)=>a+r.n,0),cat=(k,C,w)=>{const a=new C(tot*w);let o=0;for(const r of L){a.set(r[k],o);o+=r.n*w}return a},g=e.geo=new T.BufferGeometry(),at=(k,a,w,nm)=>g.setAttribute(k,new T.BufferAttribute(a,w,nm));
  at('position',cat('P',Float32Array,3),3);at('normal',cat('N',Float32Array,3),3);at('color',cat('C',Uint8Array,4),4,true);at('uv',new Float32Array(tot*2),2);if(sk)at('bone',cat('B',Uint8Array,4),4,true);if(L.every(r=>r.mP)){at('mP',cat('mP',Float32Array,3),3);at('mN',cat('mN',Float32Array,3),3)}
  const I=[];let o=0;e.parts=[];for(const r of L){e.parts.push({name:r.part,from:o,n:r.n});for(const i of r.I)I.push(i+o);o+=r.n}g.setIndex(I);e.tri=I.length/3});
 return out}
const memo={};W.bufs={};W.modelLog={};
W.model=name=>{if(name in memo)return memo[name];let m=null;try{const s=!window.__oldModels&&W.bufs[name];if(s)m=parse(s)}catch(e){console.warn('モデル '+name+' は もとの形で表示します:',e.message)}W.modelLog[name]=!!m;return memo[name]=m};
W.parseGLB=parse;let land;W.land=()=>land||(land=parse(W.bufs.land)); // 棚田・田んぼ・山・島（land.glb）
})();

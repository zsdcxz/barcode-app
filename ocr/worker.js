// 글자 읽기 일꾼: PaddleOCR 모델(PP-OCRv6 small)을 onnxruntime-web으로 실행. 사진은 기기 밖으로 나가지 않음.
// 자산 실사(PC 프로그램)의 serial_ocr.py를 옮긴 것. 모델·실행 파일은 처음 한 번만 받아 저장해 둠
import * as ort from './ort.js';

const STORE='ocr-1', FILES=[['det.onnx',4963591],['rec.onnx',10590664],['ort.wasm',14848852],['chars.txt',74946]];   // 모델을 바꾸면 STORE 이름도 바꿈(sw.js와 같게)
let det=null, rec=null, chars=null, ready=null;

async function grab(name,on){
  const url=new URL(name,import.meta.url).href; let box=null; try{ box=await caches.open(STORE); const hit=await box.match(url); if(hit) return new Uint8Array(await hit.arrayBuffer()); }catch(e){}
  const r=await fetch(url,{cache:'no-store'}); if(!r.ok) throw new Error('글자 인식 파일을 받지 못했습니다'); const parts=[],rd=r.body.getReader(); let n=0;
  for(;;){ const {done,value}=await rd.read(); if(done) break; parts.push(value); n+=value.length; on(value.length); }
  const b=new Uint8Array(n); let at=0; for(const p of parts){ b.set(p,at); at+=p.length; }
  if(n!==FILES.find(f=>f[0]===name)[1]) throw new Error('글자 인식 파일이 온전하지 않습니다');
  try{ if(box) await box.put(url,new Response(b)); }catch(e){}                     // 저장 공간이 없으면 다음에 다시 받음
  return b;
}
function load(){
  return ready||(ready=(async()=>{
    let got=0; const all=FILES.reduce((s,f)=>s+f[1],0), on=n=>{ got+=n; postMessage({load:got/all}); };
    const [d,r,w,c]=await Promise.all(FILES.map(f=>grab(f[0],on)));
    ort.env.wasm.numThreads=1; ort.env.wasm.wasmBinary=w; const o={executionProviders:['wasm'],enableCpuMemArena:false,enableMemPattern:false};
    det=await ort.InferenceSession.create(d,o); rec=await ort.InferenceSession.create(r,o);
    chars=['',...new TextDecoder().decode(c).split('\n'),' '];
  })().catch(e=>{ ready=null; throw e; }));
}

// ---------- 그림 다루기: {d:RGBA, w, h} ----------
const turn180=m=>{ const s=new Uint32Array(m.d.buffer,m.d.byteOffset,m.w*m.h), t=s.slice().reverse(); return {d:new Uint8ClampedArray(t.buffer),w:m.w,h:m.h}; };
// 왼쪽 위 (x,y)에서 가로 (ux,uy)·세로 (vx,vy) 만큼인 평행사변형을 W×H로 폄. 줄일 때는 그 안의 점 여러 개를 평균. 결과는 -1~1, BGR
function warp(m,x,y,ux,uy,vx,vy,W,H,out,off,rowW,plane){
  const {d,w,h}=m, n=Math.max(1,Math.min(4,Math.round(Math.max(Math.hypot(ux,uy)/W,Math.hypot(vx,vy)/H)))), k=1/(n*n*127.5);
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){
    let r=0,g=0,b=0;
    for(let q=0;q<n;q++) for(let p=0;p<n;p++){
      const s=(i+(p+.5)/n)/W, t=(j+(q+.5)/n)/H; let X=x+ux*s+vx*t-.5, Y=y+uy*s+vy*t-.5;
      X=X<0?0:X>w-1.001?w-1.001:X; Y=Y<0?0:Y>h-1.001?h-1.001:Y; const a=X|0,c=Y|0,f=X-a,e=Y-c,o=(c*w+a)*4,o2=o+w*4, A=(1-f)*(1-e),B=f*(1-e),C=(1-f)*e,D=f*e;
      r+=d[o]*A+d[o+4]*B+d[o2]*C+d[o2+4]*D; g+=d[o+1]*A+d[o+5]*B+d[o2+1]*C+d[o2+5]*D; b+=d[o+2]*A+d[o+6]*B+d[o2+2]*C+d[o2+6]*D;
    }
    const z=off+j*rowW+i; out[z]=b*k-1; out[z+plane]=g*k-1; out[z+2*plane]=r*k-1;
  }
}

// ---------- 글자 자리 찾기 ----------
function hull(P){                                                                  // P: [x,y] 목록(x, y 순으로 정렬됨)
  const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]), half=L=>{ const s=[]; for(const p of L){ while(s.length>1&&c(s[s.length-2],s[s.length-1],p)<=0) s.pop(); s.push(p); } s.pop(); return s; };
  return P.length<3?P:half(P).concat(half(P.slice().reverse()));
}
function minRect(P){                                                               // 가장 작은 기운 네모 → {cx,cy,a(가로 방향),w,h}
  let best=null; for(let i=0;i<P.length;i++){ const p=P[i],q=P[(i+1)%P.length], a=Math.atan2(q[1]-p[1],q[0]-p[0]), c=Math.cos(a), s=Math.sin(a); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const [x,y] of P){ const u=x*c+y*s,v=y*c-x*s; if(u<x0) x0=u; if(u>x1) x1=u; if(v<y0) y0=v; if(v>y1) y1=v; }
    const A=(x1-x0)*(y1-y0); if(!best||A<best.A) best={A,a,w:x1-x0,h:y1-y0,cx:(x0+x1)/2*c-(y0+y1)/2*s,cy:(x0+x1)/2*s+(y0+y1)/2*c}; }
  return best;
}
const corners=(r,g)=>{ const c=Math.cos(r.a),s=Math.sin(r.a),w=r.w/2+g,h=r.h/2+g, P=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>[r.cx+x*c-y*s,r.cy+x*s+y*c]).sort((a,b)=>a[0]-b[0]);
  const [tl,bl]=P.slice(0,2).sort((a,b)=>a[1]-b[1]),[tr,br]=P.slice(2).sort((a,b)=>a[1]-b[1]); return [tl,tr,br,bl]; };
async function findText(m,side){                                                   // → [네 꼭짓점(m 기준)], 위에서 아래로
  if(side<=2000||Math.max(m.w,m.h)<=2000) return (await findIn(m,side,0,0,m.w,m.h)).sort((a,b)=>a[0][1]-b[0][1]);
  const out=[], w=Math.ceil(m.w*.57), h=Math.ceil(m.h*.57);                         // 크게 볼 때는 메모리를 아끼려고 겹치게 넷으로 나눔
  for(const y of [0,m.h-h]) for(const x of [0,m.w-w]) for(const b of await findIn(m,side,x,y,w,h)){
    const X=b.map(p=>p[0]),Y=b.map(p=>p[1]), cx=(X[0]+X[2])/2, cy=(Y[0]+Y[2])/2, r=Math.min(Math.hypot(...sub(b[0],b[3])),Math.hypot(...sub(b[0],b[1])))/2;
    if(x&&Math.min(...X)<x+3||y&&Math.min(...Y)<y+3||!x&&Math.max(...X)>w-4||!y&&Math.max(...Y)>h-4) continue;      // 나눈 자리에서 잘린 글자
    if(!out.some(o=>Math.hypot((o[0][0]+o[2][0])/2-cx,(o[0][1]+o[2][1])/2-cy)<r)) out.push(b);
  }
  return out.sort((a,b)=>a[0][1]-b[0][1]);
}
async function findIn(m,side,X0,Y0,mw,mh){
  const k=Math.min(1,side/Math.max(m.w,m.h)), W=Math.max(32,Math.round(mw*k/32)*32), H=Math.max(32,Math.round(mh*k/32)*32), x=new Float32Array(3*W*H);
  warp(m,X0,Y0,mw,0,0,mh,W,H,x,0,W,W*H);
  const o=await det.run({[det.inputNames[0]]:new ort.Tensor('float32',x,[1,3,H,W])}), t=o[det.outputNames[0]], p=t.data, on=new Uint8Array(W*H), out=[];
  for(let y=0;y<H;y++) for(let i=0;i<W;i++) if(p[y*W+i]>.3){ const z=y*W+i; on[z]=1; if(i+1<W) on[z+1]=1; if(y+1<H){ on[z+W]=1; if(i+1<W) on[z+W+1]=1; } }
  const st=new Int32Array(W*H);
  for(let z0=0;z0<W*H;z0++) if(on[z0]===1){
    let n=0; st[n++]=z0; on[z0]=2; const lo=new Map(),hi=new Map();
    while(n){ const z=st[--n],X=z%W,Y=(z-X)/W; if(!(lo.get(Y)<=X)) lo.set(Y,X); if(!(hi.get(Y)>=X)) hi.set(Y,X);
      for(let b=-1;b<2;b++) for(let a=-1;a<2;a++){ const i=X+a,j=Y+b; if(i>=0&&j>=0&&i<W&&j<H&&on[j*W+i]===1){ on[j*W+i]=2; st[n++]=j*W+i; } } }
    const P=[]; for(const [Y,X] of lo) P.push([X,Y]); for(const [Y,X] of hi) if(X!==lo.get(Y)) P.push([X,Y]); P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const r=minRect(hull(P)); if(!r||Math.min(r.w,r.h)<3) continue;
    let s=0,c=0; const q=corners(r,0), y0=Math.max(0,Math.floor(Math.min(...q.map(v=>v[1])))), y1=Math.min(H-1,Math.ceil(Math.max(...q.map(v=>v[1])))), x0=Math.max(0,Math.floor(Math.min(...q.map(v=>v[0])))), x1=Math.min(W-1,Math.ceil(Math.max(...q.map(v=>v[0])))), ca=Math.cos(r.a), sa=Math.sin(r.a);
    for(let y=y0;y<=y1;y++) for(let i=x0;i<=x1;i++){ const u=i-r.cx,v=y-r.cy; if(Math.abs(u*ca+v*sa)<=r.w/2+.5&&Math.abs(v*ca-u*sa)<=r.h/2+.5){ s+=p[y*W+i]; c++; } }
    if(!c||s/c<.5) continue;
    out.push(corners(r,r.w*r.h*1.6/(2*(r.w+r.h))).map(([a,b])=>[Math.max(0,Math.min(m.w-1,X0+a*mw/W)),Math.max(0,Math.min(m.h-1,Y0+b*mh/H))]));
  }
  t.dispose&&t.dispose(); return out;
}

// ---------- 한 줄 읽기 ----------
async function readLine(m,x,y,ux,uy,vx,vy){
  const w=Math.max(8,Math.min(1600,Math.ceil(48*Math.hypot(ux,uy)/Math.hypot(vx,vy)))), W=Math.max(320,Math.ceil(w/32)*32), d=new Float32Array(3*48*W);
  warp(m,x,y,ux,uy,vx,vy,w,48,d,0,W,48*W);
  const o=await rec.run({[rec.inputNames[0]]:new ort.Tensor('float32',d,[1,3,48,W])}), I=o.idx.data, Q=o.prob.data; let t='',s=0,n=0,last=0;
  for(let i=0;i<I.length;i++){ const c=Number(I[i]); if(c&&c!==last){ t+=chars[c]; s+=Q[i]; n++; } last=c; }
  return [t,n?s/n:0];
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
function readBox(m,[tl,tr,br,bl]){
  const u=sub(tr,tl),v=sub(bl,tl); return Math.hypot(...v)>=1.5*Math.hypot(...u)?readLine(m,tr[0],tr[1],v[0],v[1],-u[0],-u[1]):readLine(m,tl[0],tl[1],u[0],u[1],v[0],v[1]);
}

// ---------- 번호 고르기 (serial_ocr.py와 같은 규칙) ----------
const SAMSUNG='[A-Z0-9]{4}H[A-Z0-9]{3}[0-9A-C]\\d{5}[A-Z]', TAIL='[0-9A-C]?\\d{4,5}[A-Z]', full=(p,t)=>new RegExp('^(?:'+p+')$').test(t);
const SHAPES=['K0NE20\\d{9}','798\\d{9}','\\d(?:0[1-9]|1[0-2])[A-Z]{4}[A-Z0-9]{2}\\d{3}','P[CF][A-Z0-9]{6}','V3[A-Z0-9]{6}','\\dC[A-Z]\\d{3}[A-Z0-9]{4}',SAMSUNG];
const norm=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,''), digits=s=>s.replace(/O/g,'0').replace(/I/g,'1');
const isDell=t=>/^(?=.*[A-Z])[A-Z0-9]{6}[1-4]$/.test(t)&&!/^([2-4]\d[A-Z]{1,2}\d{2}|[2-4]\d[A-Z]{2}\d|MEZ|HDM|BN\d|1P)/.test(t)&&!/45\dF|\dHZ$/.test(t)&&!full(TAIL,t);
function candidates(text,score){
  const u=text.toUpperCase().replace(/：/g,':'), n=norm(u), words=[...u.split(/[\s:()]+/).map(norm),n,n.replace(/^.*?(S\/?N|SERIALNO|SERVICETAG(ST)?|ST)/,'')], out=[];
  let m=digits(n).match(new RegExp(SAMSUNG+'$|798\\d{9}$|\\d{3}NT[A-Z0-9]{7}$|K0NE20\\d{9}')); if(m) words.push(m[0]);
  m=n.replace(/O/g,'0').match(/[2Z]?T(HN[A-Z0-9]{2}[0-9A-C]\d{5}[A-Z])$/); if(m&&!new RegExp(SAMSUNG+'$').test(n.replace(/O/g,'0'))) out.push([1.8,score,'0D2T'+m[1]]);
  for(const w of new Set(words.filter(w=>/\d/.test(w)).map(digits))) if(SHAPES.some(p=>full(p,w))) out.push([2,score,w]); else if(isDell(w)) out.push([/TAG|SVC/.test(u)?1.5:1,score,w]);
  return out;
}
const best=L=>L.reduce((a,b)=>!a||b[0]>a[0]||b[0]===a[0]&&(b[1]>a[1]||b[1]===a[1]&&b[2]>a[2])?b:a,null);
// 끊긴 번호의 줄 전체를 각도·높이를 바꿔 여러 번 읽고, 같은 값이 두 번 넘게 나오면 채택
async function reread(m,boxes){
  const votes=new Map();
  for(const [text,,b] of boxes){
    const n=norm(text), left=/^S\/?N/.test(text.toUpperCase().replace(/ /g,'')), tail=!left&&full('[A-Z0-9]{0,5}'+TAIL,n), short=/^\d{2}NT[A-Z0-9]{7}$/.test(n); if(!(left||tail||short)||n.length<2) continue;
    const p0=[(b[0][0]+b[3][0])/2,(b[0][1]+b[3][1])/2], p1=[(b[1][0]+b[2][0])/2,(b[1][1]+b[2][1])/2], w=Math.hypot(...sub(p1,p0)), h=Math.hypot(...sub(b[3],b[0])); if(w<h*.8) continue;
    const L=short?w:Math.max(w,w/text.replace(/\s/g,'').length*(left?21:17)), base=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
    for(const deg of [0,-2,2,-4,4,-7,7]){
      const a=base+deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      for(const k of [1,1.35]){
        const e=left||short?-h*.15:h*.2-L, q=left||short?p0:p1, len=L+h*.3, H=h*k, x=q[0]+c*e+s*H/2, y=q[1]+s*e-c*H/2, [t,z]=await readLine(m,x,y,c*len,s*len,-s*H,c*H);
        for(const [g,z2,v] of candidates(t,z)) if(g===2&&z2>.7){ const o=votes.get(v)||[0,0]; votes.set(v,[o[0]+1,Math.max(o[1],z2)]); }
      }
      const top=[...votes].sort((a,b)=>b[1][0]-a[1][0]); if(top.length&&top[0][1][0]>=2&&(top.length===1||top[0][1][0]>top[1][1][0])) return [2,top[0][1][1],top[0][0]];
    }
  }
  return null;
}
// 아는 모양이 아니어도 'S/N', 'Service Tag' 뒤에 적힌 번호, 델 빠른 서비스 코드(숫자만)
function labelled(text,score){
  const m=text.toUpperCase().match(/(?:\bS\/N|SERIAL\s*(?:NO|NUMBER)?|SERVICE\s*TAG)[\s.:：()#]*([A-Z0-9][A-Z0-9\-]{5,19})\b/); return m&&/\d/.test(m[1])&&score>.9?m[1]:'';
}
async function read(img,sides,area){
  const found=[], extra=new Map(), express=new Set(), near=new Map(); let one=null; const fin=b=>({value:b?b[2].replace(/^K0NE/,'K-ONE'):'',score:b?b[1]:0,extra:[],express:[...express]});
  let up=-1, seen=0;                                                                        // 글자가 또렷이 읽힌 방향을 알면 반대쪽은 보지 않음
  for(const side of sides){
    if(side>2000&&(seen<3||Math.max(img.w,img.h)<2100)) break;                      // 글자가 거의 없는 사진은 더 크게 볼 것이 없음
    for(let t=0;t<2;t++){
      if(up>=0&&up!==t) continue;
      const m=t?(one=one||turn180(img)):img, boxes=[], F=await findText(m,side); seen=Math.max(seen,F.length);
      for(const b of F){ const [s,c]=await readBox(m,b); if(c<.5) continue; boxes.push([s,c,b]); if(area&&c>.88) for(const w of s.toUpperCase().replace(/^.*?(S\/N|SERIAL\s*NO|SERVICE\s*TAG)[\s.:：#]*/,'').split(/[\s:：()]+/).map(w=>w.replace(/[^A-Z0-9\-]/g,''))) if(w.length>3&&/\d/.test(w)) near.set(w,Math.max(c,near.get(w)||0)); found.push(...candidates(s,c)); const v=digits(labelled(s,c)); if(v) extra.set(v,Math.max(c,extra.get(v)||0)); const x=s.replace(/[\s\-]/g,'').match(/(?:^|\D)(\d{9,11})$/); if(x&&/EXPRESS|SERVICECODE/i.test(s.replace(/\s/g,''))&&c>.9) express.add(x[1]); }
      let b=best(found); if(b&&b[0]===2&&b[1]>.9) return fin(b); const r=await reread(m,boxes); if(r) return fin(r); if(b&&b[0]>=1.5&&b[0]<2&&b[1]>.9) return fin(b);
      if(extra.size&&!b) break; if(up<0&&boxes.filter(x=>x[1]>.93&&norm(x[0]).length+(x[0].match(/[가-힣]/g)||[]).length>3).length>2) up=t;
    }
    if(extra.size&&!best(found)) break;
  }
  const b=best(found), o=fin(b&&(b[0]>1||b[1]>.9)?b:null); if(!o.value) o.extra=[...extra].sort((a,b)=>b[1]-a[1]).map(x=>x[0]); if(area&&!o.value) o.near=[...near].sort((a,b)=>b[0].length*b[1]-a[0].length*a[1]).slice(0,4).map(x=>x[0]); return o;
}
let line=Promise.resolve();
onmessage=e=>{ const {id,d,w,h,sides,area}=e.data; line=line.then(async()=>{ try{ await load(); postMessage({id,r:d?await read({d:new Uint8ClampedArray(d),w,h},sides||(area?[960,1700]:[960,1700,3200]),area):{}}); }catch(x){ postMessage({id,err:String(x&&x.message||x)}); } }); };

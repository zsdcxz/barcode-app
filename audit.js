// ===== 이름 읽기(명패·로그인 화면) =====
const SURNAMES='김이박최정강조윤장임한오서신권황안송류유전홍고문양손배백허남심노하곽성차주우구민진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예경봉사부가복태목형피두감음빈동온호범좌팽승간상시갈단견당';
function smallData(img,side,fine){ const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=Math.min(1,side/Math.max(w,h)),c=document.createElement('canvas'); c.width=Math.round(w*k); c.height=Math.round(h*k); const x=c.getContext('2d',{willReadFrequently:true}); if(fine) x.imageSmoothingQuality='high'; x.drawImage(img,0,0,c.width,c.height); return {d:x.getImageData(0,0,c.width,c.height).data,W:c.width,H:c.height,k}; }
// 명패 위쪽 파랑→초록 띠를 찾아 방향을 잡음
function findPlateBand(img){
  const {d,W,H,k}=smallData(img,560), N=W*H, m=new Uint8Array(N);
  for(let i=0;i<N;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2],M=Math.max(r,g,b),n=Math.min(r,g,b),D=M-n; if(M<45||D<M*.4) continue;
    const h=M===r?((g-b)/D*60+360)%360:M===g?(b-r)/D*60+120:(r-g)/D*60+240; if(h>=195&&h<=235) m[i]=1; else if(h>=98&&h<=165) m[i]=2; }
  const seen=new Uint8Array(N),st=new Int32Array(N); let best=null;
  for(let s=0;s<N;s++){ if(!m[s]||seen[s]) continue; let n=0; const P=[]; st[n++]=s; seen[s]=1;
    while(n){ const p=st[--n],x=p%W,y=p/W|0; P.push(p); for(let a=-4;a<=4;a++) for(let c=-4;c<=4;c++){ const X=x+c,Y=y+a; if(X<0||Y<0||X>=W||Y>=H) continue; const q=Y*W+X; if(m[q]&&!seen[q]){ seen[q]=1; st[n++]=q; } } }
    if(P.length<N*.003) continue;
    let bx=0,by=0,bn=0,gx=0,gy=0,gn=0; for(const p of P) if(m[p]===1){ bx+=p%W; by+=p/W|0; bn++; } else { gx+=p%W; gy+=p/W|0; gn++; }
    if(bn<P.length*.12||gn<P.length*.12) continue;
    const mx=(bx+gx)/P.length,my=(by+gy)/P.length; let xx=0,xy=0,yy=0; for(const p of P){ const x=p%W-mx,y=(p/W|0)-my; xx+=x*x; xy+=x*y; yy+=y*y; }
    let a=.5*Math.atan2(2*xy,xx-yy); const vx=gx/gn-bx/bn,vy=gy/gn-by/bn; if(Math.cos(a)*vx+Math.sin(a)*vy<0) a+=Math.PI;
    const ux=Math.cos(a),uy=Math.sin(a),T=[],S=[]; for(const p of P){ const x=p%W-mx,y=(p/W|0)-my; T.push(x*ux+y*uy); S.push(-x*uy+y*ux); }
    T.sort((p,q)=>p-q); S.sort((p,q)=>p-q); const q=(A,f)=>A[Math.min(A.length-1,A.length*f|0)], L=q(T,.995)-q(T,.005), t=q(S,.95)-q(S,.05);
    if(L<t*3) continue;
    if(!best||P.length>best.n) best={n:P.length,a,mx:mx/k,my:my/k,t0:q(T,.005)/k,L:L/k,h:t/k,W:W/k};
  }
  return best;
}
// 띠 아래 흰 칸의 검은 글자만 남겨 이름 그림을 만듦. 벌어진 글자 사이도 좁힘
const mxInk=K=>Math.max(...K.map(q=>q.n));
function platePieces(img,B){
  const w=760,k=w/(B.L*1.14),h=Math.round(w*.56),c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#000'; x.fillRect(0,0,w,h);
  x.imageSmoothingQuality='high'; x.translate(-(B.t0-B.L*.07)*k,-B.h*.4*k); x.scale(k,k); x.rotate(-B.a); x.translate(-B.mx,-B.my); x.drawImage(img,0,0);
  const d=x.getImageData(0,0,w,h).data,N=w*h,g=new Float32Array(N),I=new Float64Array((w+1)*(h+1));
  for(let i=0;i<N;i++){ const r=d[i*4],G=d[i*4+1],b=d[i*4+2],M=Math.max(r,G,b),n=Math.min(r,G,b); g[i]=M-n>Math.max(34,M*.34)&&M>70?-1:(r*.3+G*.59+b*.11); }
  const hs=[...g].filter(v=>v>=0).sort((a,b)=>a-b),hi=hs[hs.length*.8|0]||200;
  for(let i=0;i<N;i++) if(g[i]<0) g[i]=hi;
  for(let y=0;y<h;y++){ let s=0; for(let X=0;X<w;X++){ s+=g[y*w+X]; I[(y+1)*(w+1)+X+1]=I[y*(w+1)+X+1]+s; } }
  const R=70,ink=new Uint8Array(N); for(let y=0;y<h;y++) for(let X=0;X<w;X++){ const a=Math.max(0,X-R),b=Math.min(w,X+R+1),e=Math.max(0,y-R),f=Math.min(h,y+R+1),m=(I[f*(w+1)+b]-I[e*(w+1)+b]-I[f*(w+1)+a]+I[e*(w+1)+a])/((b-a)*(f-e)); ink[y*w+X]=g[y*w+X]<Math.max(m,hi*.6)*.62?1:0; }
  // 덩어리 중 글자 조각만: 너무 크거나(테두리·배경) 가장자리에 닿은 것은 제외
  const seen=new Uint8Array(N),st=new Int32Array(N),C=[];
  for(let s=0;s<N;s++){ if(!ink[s]||seen[s]) continue; let n=0,x0=w,x1=0,y0=h,y1=0; const P=[]; st[n++]=s; seen[s]=1;
    while(n){ const p=st[--n],X=p%w,Y=p/w|0; P.push(p); if(X<x0)x0=X; if(X>x1)x1=X; if(Y<y0)y0=Y; if(Y>y1)y1=Y; for(const q of [X?p-1:-1,X<w-1?p+1:-1,p-w,p+w]) if(q>=0&&q<N&&ink[q]&&!seen[q]){ seen[q]=1; st[n++]=q; } }
    const cw=x1-x0+1,ch=y1-y0+1; if(P.length<60||cw>w*.34||ch>w*.34||x0<2||x1>w-3||y0<2||y1>h-3) continue; if(Math.max(cw,ch)<18) continue; C.push({P,x0,x1,y0,y1,n:P.length,cy:(y0+y1)/2}); }
  if(!C.length) return null;
  // 잉크가 가장 많은 줄(기울기 약간 허용) = 이름 줄
  let bs=null; for(let sl=-.16;sl<=.161;sl+=.04) for(let y=40;y<h-20;y+=6){ let s=0; const hh=w*.105; for(const q of C){ const Y=y+sl*((q.x0+q.x1)/2-w/2); if(Math.abs(q.cy-Y)<hh&&q.y0>Y-hh*1.35&&q.y1<Y+hh*1.35) s+=q.n*(1-.3*Math.abs(q.cy-Y)/hh); } if(!bs||s>bs.s) bs={s,y,sl}; }
  const hh=w*.105,K=C.filter(q=>{ const Y=bs.y+bs.sl*((q.x0+q.x1)/2-w/2); return Math.abs(q.cy-Y)<hh&&q.y0>Y-hh*1.35&&q.y1<Y+hh*1.35; }).sort((a,b)=>a.x0-b.x0);
  const big=K.filter(q=>q.y1-q.y0>w*.065), md=(A,f)=>A.map(f).sort((a,b)=>a-b)[A.length>>1];   // 글자 줄 위의 작은 로고, 아래의 얼룩 제거
  if(big.length){ const tilt=q=>bs.sl*((q.x0+q.x1)/2-w/2), T=md(big,q=>q.y0-tilt(q)), Bt=md(big,q=>q.y1-tilt(q)); for(let i=K.length-1;i>=0;i--){ const q=K[i]; if(q.y1-q.y0<w*.045&&(q.y1-tilt(q)<T+w*.004||q.y0-tilt(q)>Bt+w*.03)||q.n<mxInk(K)*.03) K.splice(i,1); } }
  // 가로로 겹치거나 붙은 조각끼리 한 글자
  const G=[]; for(const q of K){ const l=G[G.length-1]; if(l&&(q.x0<=l.x1+w*.012||(Math.max(q.x1,l.x1)-l.x0<w*.215&&q.x0-l.x1<w*.035))){ l.x1=Math.max(l.x1,q.x1); l.y0=Math.min(l.y0,q.y0); l.y1=Math.max(l.y1,q.y1); l.C.push(q); l.n+=q.n; } else G.push({x0:q.x0,x1:q.x1,y0:q.y0,y1:q.y1,C:[q],n:q.n}); }
  const mxn=Math.max(...G.map(q=>q.n)), Q=G.filter(q=>q.n>mxn*(B.plain?.15:.22)&&q.y1-q.y0>w*(B.plain?.045:.07));
  if(Q.length<2||Q.length>5) return {bad:1,n:Q.length,c};
  // 세로획이 가장 곧게 서는 옆 기울임 찾기
  let sh=0,bv=-1; for(let a=-.4;a<=.401;a+=.04){ let v=0; for(const q of Q){ const H=new Float32Array(400),cy=(q.y0+q.y1)/2; for(const z of q.C) for(const p of z.P) H[Math.max(0,Math.min(399,Math.round(p%w-q.x0+a*((p/w|0)-cy))+100))]++; for(const n of H) v+=n*n; } if(v>bv){ bv=v; sh=a; } }
  return {Q,w,h,g,c,sl:bs.sl,sh};
}
function pieceCanvas(R,H,gap,shear,soft){
  const {Q,w,g,h}=R, hm=Math.max(...Q.map(q=>q.y1-q.y0+1)), k=H/hm, m=Math.round(H*.45), c=document.createElement('canvas'); let W=0; for(const q of Q) W+=(q.x1-q.x0+1)*k+gap*H;
  c.width=Math.round(W+2*m+Math.abs(shear)*H); c.height=H+2*m; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; let X=m;
  for(const q of Q){ const a=q.x1-q.x0+7,b=q.y1-q.y0+7,t=document.createElement('canvas'); t.width=a; t.height=b; const o=t.getContext('2d'),D=o.createImageData(a,b); D.data.fill(255);
    for(const z of q.C) for(const p of z.P){ const px=p%w-q.x0+3,py=(p/w|0)-q.y0+3; for(let e=-1;e<=1;e++) for(let f=-1;f<=1;f++){ const u=((py+e)*a+px+f)*4,s=p+e*w+f; if(s<0||s>=w*h) continue; const v=soft?Math.min(255,g[s]*1.15):(e||f?D.data[u]:0); D.data[u]=D.data[u+1]=D.data[u+2]=v; } }
    o.putImageData(D,0,0); x.save(); x.translate(X,m+(H-(b-6)*k)/2); x.translate(0,H/2); x.transform(1,-R.sl,R.sh+shear,1,0,0); x.translate(0,-H/2); x.drawImage(t,-3*k,-3*k,a*k,b*k); x.restore(); X+=(a-6)*k+gap*H; }
  return c;
}
// 윈도우 로그인 화면처럼 파란 화면이 넓은 사진인지
function isBlueScreen(img){ const {d,W,H}=smallData(img,160); let n=0; for(let i=0;i<W*H;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2]; if(b>70&&b>r*1.6&&b>g*1.35) n++; } return n>W*H*.4; }
// 띠가 없는 명패: 밝은 판 위에 비슷한 크기로 나란히 놓인 검은 글자 2~4개를 찾아 그 둘레를 명패로 봄("과장 홍길동"이면 큰 글자만)
function findPlainPlate(img){
  const {d,W,H,k}=smallData(img,640),N=W*H,g=new Float32Array(N),I=new Float64Array((W+1)*(H+1));
  for(let i=0;i<N;i++) g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
  for(let y=0;y<H;y++){ let s=0; for(let x=0;x<W;x++){ s+=g[y*W+x]; I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+s; } }
  const mean=(x0,y0,x1,y1)=>{ x0=Math.max(0,x0|0); y0=Math.max(0,y0|0); x1=Math.min(W,x1|0); y1=Math.min(H,y1|0); return (I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0])/Math.max(1,(x1-x0)*(y1-y0)); };
  let best=null;
  for(const R of [24,48,90]){
    const ink=new Uint8Array(N); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const m=mean(x-R,y-R,x+R+1,y+R+1); ink[y*W+x]=g[y*W+x]<m*.66&&m>70?1:0; }
    const seen=new Uint8Array(N),st=new Int32Array(N),C=[];
    for(let s=0;s<N;s++){ if(!ink[s]||seen[s]) continue; let n=0,c=0,x0=W,x1=0,y0=H,y1=0; st[n++]=s; seen[s]=1;
      while(n){ const p=st[--n],x=p%W,y=p/W|0; c++; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; for(const q of [x?p-1:-1,x<W-1?p+1:-1,p-W,p+W]) if(q>=0&&q<N&&ink[q]&&!seen[q]){ seen[q]=1; st[n++]=q; } }
      const w=x1-x0+1,h=y1-y0+1; if(c<14||w>W*.34||h>H*.6||w>h*7||x0<1||x1>W-2||y0<1||y1>H-2) continue; C.push({x0,x1,y0,y1,n:c}); }
    // 획 조각 → 글자(가까운 조각끼리 합치되 정사각형에 가까운 크기까지만)
    for(const S of [22,30,42,58,80,110,150]){
      const G=[]; for(const c of C.filter(c=>Math.max(c.x1-c.x0,c.y1-c.y0)<S*1.25).sort((a,b)=>b.n-a.n)){ let t=null; for(const q of G){ const x0=Math.min(q.x0,c.x0),x1=Math.max(q.x1,c.x1),y0=Math.min(q.y0,c.y0),y1=Math.max(q.y1,c.y1); if(x1-x0<S*1.2&&y1-y0<S*1.25&&Math.max(c.x0-q.x1,q.x0-c.x1,c.y0-q.y1,q.y0-c.y1)<S*.2){ t=q; Object.assign(q,{x0,x1,y0,y1,n:q.n+c.n}); break; } } if(!t) G.push({...c}); }
      const L=G.filter(q=>{ const w=q.x1-q.x0,h=q.y1-q.y0,f=q.n/((w+1)*(h+1)); return h>S*.6&&w>S*.4&&f>.14&&f<.62; }).map(q=>({...q,cx:(q.x0+q.x1)/2,cy:(q.y0+q.y1)/2,h:q.y1-q.y0}));
      for(const a of L) for(const b of L){ const dx=b.cx-a.cx,dy=b.cy-a.cy; if(dx<S*.8||dx>S*3.2||Math.abs(dy)>dx*.42||Math.abs(a.h-b.h)>S*.35) continue;
        const T=[a,b]; let l=b; const nx=L.find(q=>Math.abs(q.cx-b.cx-dx)<S*.45&&Math.abs(q.cy-b.cy-dy)<S*.3&&Math.abs(q.h-b.h)<S*.35); if(!nx) continue; T.push(nx); l=nx;
        const x0=Math.min(...T.map(q=>q.x0)),x1=Math.max(...T.map(q=>q.x1)),y0=Math.min(...T.map(q=>q.y0)),y1=Math.max(...T.map(q=>q.y1)); 
        // 글자 사이 바탕이 밝고 고른지
        const bg=[]; for(let i=0;i<2;i++){ const p=T[i],q=T[i+1],x=(p.x1+q.x0)/2,y=(p.cy+q.cy)/2; for(let v=-.4;v<=.4;v+=.1) bg.push(g[Math.round(y+v*S)*W+Math.round(x)]); } for(const q of T) for(const v of [-.62,.62]) bg.push(g[Math.max(0,Math.min(H-1,Math.round(q.cy+v*q.h)))*W+Math.round(q.cx)]);
        bg.sort((p,q)=>p-q); const lo=bg[bg.length*.15|0],hi=bg[bg.length*.85|0]; if(lo<85||hi-lo>lo*.35) continue;
        const sc=T.reduce((s,q)=>s+q.h,0)*(1-Math.abs(nx.cx-b.cx-dx)/S*.5); if(!best||sc>best.sc) best={sc,T,S,a:Math.atan2(l.cy-a.cy,l.cx-a.cx)};
      }
    }
  }
  if(!best) return null; const T=best.T,u=[Math.cos(best.a),Math.sin(best.a)],hm=Math.max(...T.map(q=>q.h)),span=Math.hypot(T[2].cx-T[0].cx,T[2].cy-T[0].cy), L=(span+hm*1.1)/.8;
  // platePieces가 쓰는 형식: 글자 줄 위에 가상의 띠
  const mx=T[1].cx,my=T[1].cy; return {plain:1,a:best.a,mx:(mx+u[1]*L*.27)/k,my:(my-u[0]*L*.27)/k,t0:-L/2/k,L:L/k,h:0,W:W/k};
}
async function readName(img,kor,dbg,plain){
  const votes=new Map(), add=(s,c,w)=>{ const v=votes.get(s)||{n:0,c:0}; v.n+=w||1; v.c=Math.max(v.c,c); votes.set(s,v); };
  const rec=async(c,psm)=>{ await kor.setParameters({tessedit_pageseg_mode:psm}); return (await kor.recognize(c)).data; };
  const B=plain||findPlateBand(img); let kind='';
  if(B){ kind='명패'; const R=platePieces(img,B); if(R&&R.c&&dbg) dbg(R.c,200);
    if(R&&!R.bad){ for(const [H,gap,sh,soft] of [[60,.12,0,1],[44,.12,0,0],[80,.2,0,1],[60,.3,0,0],[52,.12,.07,1],[52,.12,-.07,1],[38,.18,0,1]]){ const c=pieceCanvas(R,H,gap,sh,soft); if(dbg) dbg(c,70); const o=await rec(c,'7'),t=(o.text||'').replace(/[^가-힣]/g,''); if(t.length>=2&&t.length<=4) add(t,o.confidence,t.length===R.Q.length?(SURNAMES.includes(t[0])?2:1):.4); } } }
  if(!votes.size&&!plain){
    const blue=!B&&isBlueScreen(img), minH=blue||B?0:.035, minC=blue||B?45:85;
    const L=img.naturalWidth||img.width, H=img.naturalHeight||img.height; 
    for(const [ang,tw] of B?[[-B.a*180/Math.PI,1000]]:blue?[[0,1200],[0,1700]]:[[0,1200],[-15,900],[15,900]]){
      const c=document.createElement('canvas'),k=tw/Math.max(L,H),D=Math.ceil(Math.hypot(L,H)*k); c.width=ang?D:Math.round(L*k); c.height=ang?D:Math.round(H*k); const x=c.getContext('2d'); x.fillStyle='#888'; x.fillRect(0,0,c.width,c.height); x.translate(c.width/2,c.height/2); x.rotate(ang*Math.PI/180); x.drawImage(img,-L*k/2,-H*k/2,L*k,H*k);
      const o=await rec(c,'11'), W=(o.words||[]).map(w=>({t:w.text.replace(/[^가-힣]/g,''),c:w.confidence,...w.bbox})).filter(w=>w.t&&w.c>45), cs=[];
      for(let i=0;i<W.length;i++){ let a={...W[i],n:1}; cs.push(a); for(let j=i+1;j<W.length&&j<i+4;j++){ const b=W[j],h=a.y1-a.y0; if(Math.abs((b.y0+b.y1)-(a.y0+a.y1))>h||b.x0-a.x1>h*2.2||b.x0<a.x1-h*.3) break; a={t:a.t+b.t,c:(a.c*a.t.length+b.c*b.t.length)/(a.t.length+b.t.length),x0:a.x0,x1:b.x1,y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1)}; cs.push(a); } }
      const ok=cs.filter(q=>q.t.length>=2&&q.t.length<=4&&SURNAMES.includes(q.t[0])&&q.c>=minC&&(q.y1-q.y0)>=Math.max(c.width,c.height)*minH&&(blue||B||q.t.length===3)&&!/^(조연월|제조연|연월|신고번|암호|비밀|번호|로그|전자|제조|모니터|모델|인증|상호|기자재|정격|주의|경고|사용|대한|한국)/.test(q.t)).sort((a,b)=>(b.y1-b.y0)*(b.t.length===3?1.4:1)*b.c-(a.y1-a.y0)*(a.t.length===3?1.4:1)*a.c);
      if(ok[0]){ add(ok[0].t,ok[0].c,ok[0].c>80?2:1); if(ok[0].c>80) break; }
    }
  }
  const best=[...votes].sort((a,b)=>b[1].n-a[1].n||b[1].c-a[1].c);
  return {kind,text:best[0]?best[0][0]:'',n:best[0]?best[0][1].n:0,conf:best[0]?best[0][1].c:0,all:best.map(x=>x[0]+'×'+x[1].n)};
}

// 윈도우 시작 메뉴·잠금 화면의 사람 아이콘(동그란 머리 아래 어깨)을 찾음. 화면을 찍으면 생기는 물결무늬는 줄이고 뭉개서 없앰
function findUserIcon(img){
  let best=null;
  for(const side of [900,1300]){
    const S=smallData(img,side,true),{d,W,H,k}=S,N=W*H; let g=new Float32Array(N); for(let i=0;i<N;i++) g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
    for(let t=0;t<2;t++){ const o=new Float32Array(N); for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const p=y*W+x; o[p]=(g[p]*4+(g[p-1]+g[p+1]+g[p-W]+g[p+W])*2+g[p-W-1]+g[p-W+1]+g[p+W-1]+g[p+W+1])/16; } g=o; }
    const I=new Float64Array((W+1)*(H+1)); for(let y=0;y<H;y++){ let s=0; for(let x=0;x<W;x++){ s+=g[y*W+x]; I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+s; } }
    for(const [pol,R] of [[1,side/36|0],[1,side/18|0],[-1,side/18|0],[-1,side/8|0]]) for(const T of [.07,.16,.3]){
      const m=new Uint8Array(N); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const x0=Math.max(0,x-R),x1=Math.min(W,x+R+1),y0=Math.max(0,y-R),y1=Math.min(H,y+R+1),a=(I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0])/((x1-x0)*(y1-y0)); if((a-g[y*W+x])*pol>Math.max(6,a*T)) m[y*W+x]=1; }
      const seen=new Uint8Array(N),st=new Int32Array(N),C=[];
      for(let s=0;s<N;s++){ if(!m[s]||seen[s]) continue; let n=0,c=0,x0=W,x1=0,y0=H,y1=0,sx=0,sy=0; st[n++]=s; seen[s]=1;
        while(n){ const p=st[--n],x=p%W,y=p/W|0; c++; sx+=x; sy+=y; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; for(const q of [x?p-1:-1,x<W-1?p+1:-1,p-W,p+W]) if(q>=0&&q<N&&m[q]&&!seen[q]){ seen[q]=1; st[n++]=q; } }
        const w=x1-x0+1,h=y1-y0+1; if(w<side*.009||w>side*(pol<0?.22:.12)||h<side*.007||h>side*(pol<0?.16:.09)||c<w*h*.6) continue; C.push({w,h,f:c/(w*h),cx:sx/c,cy:sy/c}); }
      for(const a of C){ if(a.w/a.h>1.35||a.w/a.h<.74||a.f<.68||a.f>.9) continue;                                   // 머리
        for(const b of C){ const dx=b.cx-a.cx,dy=b.cy-a.cy; if(b===a||dy<a.h*.65||dy>a.h*1.6||Math.abs(dx)>dy*.42||b.w<a.w*1.15||b.w>a.w*2.4||b.h<a.h*.45||b.h>a.h*1.35||b.w/b.h<1.25||b.f<.66) continue;   // 어깨
          const e=Math.abs(b.w/a.w-1.65)+Math.abs(b.h/a.h-.8)+Math.abs(dy/a.h-1.15)*1.5+Math.abs(a.w/a.h-1)+Math.abs(a.f-.785)*2+Math.abs(dx/dy)*.7;
          if(!best||e<best.e) best={e,pol,x:(a.cx+b.cx)/2/k,y:(a.cy+b.cy)/2/k,u:b.w/k,tilt:Math.atan2(-dx,dy)}; } }
    }
  }
  return best&&best.e<.9?best:null;
}
// 아이콘 옆(시작 메뉴) 또는 아래(잠금 화면)의 이름 한 줄을 잘라 읽음
async function readIconName(img,ic,kor,dbg){
  const votes=new Map(),u=ic.u; await kor.setParameters({tessedit_pageseg_mode:'7'});
  const cut=(below,H,blur,tilt)=>{                                   // 글자 줄 둘레를 바로 세워 잘라냄
    const w=below?3.6*u:5.6*u,h=below?.95*u:1.5*u,K=H/(below?.36*u:.62*u),c=document.createElement('canvas'); c.width=Math.round(w*K); c.height=Math.round(h*K); const x=c.getContext('2d',{willReadFrequently:true});
    x.fillStyle='#888'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high'; x.filter='blur('+blur+'px)'; if(below) x.translate(c.width/2,c.height/2); else x.translate(-1.15*u*K,c.height/2); x.scale(K,K); x.rotate(-tilt); x.translate(-ic.x,-ic.y); if(below) x.translate(Math.sin(tilt)*1.42*u,-Math.cos(tilt)*1.42*u); x.drawImage(img,0,0);
    return c; };
  const ink=c=>{ const x=c.getContext('2d'),D=x.getImageData(0,0,c.width,c.height),d=D.data,W=c.width,H=c.height,N=W*H,g=new Float32Array(N); for(let i=0;i<N;i++) g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11; const s=Float32Array.from(g).sort(),md=s[N>>1],lo=s[N*.01|0],hi=s[N*.99|0],inv=hi-md>md-lo; return {g,W,H,N,md,lo,hi,inv}; };
  const slope=(c)=>{ const {g,W,H,N,md,lo,hi,inv}=ink(c),t=inv?md+(hi-md)*.5:md-(md-lo)*.5; let bs=0,bv=-1; for(let a=-.2;a<=.2001;a+=.02){ const P=new Float32Array(H*2); for(let y=0;y<H;y++) for(let x=W*.06|0;x<W;x++) if(inv?g[y*W+x]>t:g[y*W+x]<t) P[Math.max(0,Math.min(2*H-1,Math.round(y-a*(x-W/2)+H/2)))]++; let v=0; for(const p of P) v+=p*p; if(v>bv){ bv=v; bs=a; } } return bs; };
  const norm=c=>{ const {g,W,H,N,md,lo,hi,inv}=ink(c),x=c.getContext('2d'),D=x.createImageData(W,H); const far=inv?hi:lo; for(let i=0;i<N;i++){ const v=Math.max(0,Math.min(255,255*(1-(g[i]-md)/(far-md)*1.15))); D.data[i*4]=D.data[i*4+1]=D.data[i*4+2]=v; D.data[i*4+3]=255; } x.putImageData(D,0,0); return c; };
  for(const below of ic.pol<0?[true]:[false]){
    for(const a of [ic.tilt,0]){ if([...votes.values()].some(v=>v.n>=3)) break; let t=a+slope(cut(below,40,2.5,a)); t+=slope(cut(below,40,2.5,t));
      for(const [H,b] of [[40,1],[40,2],[52,1.5],[52,2.5],[32,1],[64,3]]){ const c=norm(cut(below,H,b,t)); if(dbg) dbg(c); const o=(await kor.recognize(c.toDataURL())).data,s=(o.text||'').replace(/[^가-힣]/g,'').replace(/^[롱룡]/,'홍'); if(s.length<2||s.length>4) continue; const v=votes.get(s)||{n:0,c:0}; v.n+=(s.length===3?1:.8)*(SURNAMES.includes(s[0])?1:.4); v.c=Math.max(v.c,o.confidence); votes.set(s,v); } }
  }
  const b=[...votes].sort((a,b)=>b[1].n-a[1].n||b[1].c-a[1].c); return {text:b[0]?b[0][0]:'',n:b[0]?b[0][1].n:0,all:b.map(x=>x[0]+'×'+x[1].n.toFixed(1))};
}

// ===== 자산 실사모드 화면 =====
// 폴더 열기 → 날짜순 정렬 → 인식(이름 사진 다음에 나오는 일련번호 사진은 그 사람 자산) → 확인·수정 → 파일명 변경
const AU={dir:null,items:[],cur:0,flt:'all',busy:false,stop:false,run:0,ops:null,other:new Set(),zoom:1,sel:new Set(),store:{},ids:[],redo:[],tx:0,ty:0,vp:null};
const AU_KEY='auditState_v1', AU_EXT=/\.(heic|heif|jpe?g|png|webp|bmp)$/i;
const auEsc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const auEl=id=>document.getElementById(id);
const auFold=s=>s.normalize('NFC').toLowerCase();
const auClean=s=>String(s||'').normalize('NFC').replace(/[\\\/:*?"<>|\x00-\x1f]/g,'').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'');

const AU_RE='<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.500-3.600M13 2.500v3h-3"/></svg>', AU_ST='<svg aria-hidden="true" viewBox="0 0 16 16"><rect x="4" y="4" width="8" height="8" rx="1"/></svg>멈추기', AU_GO='<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M5 3.500v9l7-4.500z"/></svg>이어서 인식';
function auditStart(){
  if(!auEl('audit')){
    const st=document.createElement('style'); st.textContent=`
#audit{position:fixed;inset:0;z-index:9000;background:#111;color:#e8e8e8;font:14px/1.4 'Malgun Gothic','Segoe UI',sans-serif;display:none;flex-direction:column;min-width:1000px;min-height:520px}
#audit.on{display:flex}#audit *{box-sizing:border-box}#audit button,#audit input,#audit select{font:inherit;color:inherit;margin:0}#audit button{cursor:pointer}
#audit .hd{height:48px;background:#0078d4;color:#fff;display:flex;align-items:center;gap:14px;padding:0 18px;flex:none}#audit .hd b{font-size:16px}#audit .hd span{font-size:13px;opacity:.9}
#audit .hd button{margin-left:auto;background:rgba(0,0,0,.22);border:0;border-radius:8px;padding:6px 14px}#audit .hd button:hover{background:rgba(0,0,0,.36)}
#audit .pb{height:8px;border-radius:4px;background:#333;overflow:hidden}#audit .pb i{display:block;height:100%;width:0;background:#4aa8ff;transition:width .25s}@media (prefers-reduced-motion:reduce){#audit .pb i{transition:none}}
#audit .tb{position:relative;min-height:52px;display:flex;align-items:center;gap:8px;padding:0 18px;border-bottom:1px solid #333;flex:none}
#audit .f{height:36px;background:none;border:0;border-radius:8px;padding:0 12px;color:#b0b0b0}#audit .f:hover{background:#1f1f1f}#audit .f.on{background:#2a2a2a;color:#fff;font-weight:600}#audit .f.bad{color:#ff8080}#audit .f.bad.on{background:#4a2020;color:#ffb3b3}
#audit .b{height:42px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;background:#2a2a2a;border:0;border-radius:8px;padding:0 14px}#audit .b:hover{background:#363636}#audit .b svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}#audit .b kbd{margin-left:0}
#audit .tb .b{height:36px;background:none;padding:0 11px;color:#d2d2d2}#audit .tb .b:hover{background:#2a2a2a}#audit .b.pri,#audit .tb .b.pri{background:#0b6cbf;color:#fff;font-weight:700;padding:0 16px}#audit .b.pri:hover,#audit .tb .b.pri:hover{background:#1580d8}#audit .b.pri kbd{opacity:.85}
@media(max-width:1200px){#audit #auList{width:270px}#audit .ed label{display:none}#audit .sg button{padding:0 9px}}
#auMap{padding:9px 18px 8px;border-bottom:1px solid #333;flex:none}#auBar{height:18px}#auBar canvas{display:block;width:100%;height:18px}#auBar.go canvas{cursor:pointer}
#auLg{display:flex;gap:16px;margin-top:4px;font-size:13px;color:#b5b5b5;font-variant-numeric:tabular-nums;white-space:nowrap}#auLg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}#auLeft{margin-left:auto}
#audit button:disabled{opacity:.45;cursor:default;pointer-events:none}
#auProg{color:#f0f0f0;font-weight:700;overflow:hidden;text-overflow:ellipsis}
#audit .bd{flex:1;min-height:0;display:flex}#auList{width:350px;flex:none;overflow:auto;border-right:1px solid #333}
#audit .u{padding:9px 14px 7px;font-weight:700;display:flex;justify-content:space-between;background:#1b1b1b;position:sticky;top:0;z-index:1}#audit .u small{color:#9a9a9a;font-weight:400}
#audit .r{display:flex;align-items:center;gap:10px;padding:5px 14px;height:50px;cursor:pointer;scroll-margin:40px 0 0}#audit .r:hover{background:#202020}#audit .r.on{background:#12395a}#audit .r.sel{box-shadow:inset 3px 0 #4aa8ff;background:#1a2c3b}#audit .r.on.sel{background:#12395a}#audit .drop{background:#1f4a2e!important}
#audit .u button{background:none;border:0;color:#7cc0ff;padding:0;margin-right:10px;font-size:12px}#audit .ed label{color:#9a9a9a}#audit .uf{padding:6px 22px 18px;display:grid;gap:10px}#audit .uf #auNew{background:#262626;border:1px solid #444;border-radius:5px;font-size:20px;padding:9px 12px;width:100%}
#audit .r i{width:52px;height:39px;border-radius:3px;background:#262626 center/cover;flex:none}#audit .r div{flex:1;min-width:0}#audit .r p{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#audit .r small{color:#9a9a9a}
#audit .d{width:9px;height:9px;border-radius:50%;flex:none;background:#555}#audit .d.s1{background:#4cc38a}#audit .d.s2{background:#f0b429}#audit .d.s3{background:#ff6b6b}
#audit .vw{flex:1;min-width:0;display:flex;flex-direction:column}#auPh{flex:1;min-height:0;background:#000;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#9a9a9a}
#auPv{flex:1;min-height:0;position:relative;display:flex}#auPh.z{cursor:grab}#auPh.z.g{cursor:grabbing}#auTool{position:absolute;right:12px;top:12px;display:flex;align-items:center;background:#1b1b1be6;border-radius:8px;overflow:hidden}#auTool button{background:none;border:0;padding:8px 12px}#auTool button:hover{background:#333}#auTool button:focus-visible{outline-offset:-2px}#auTool i{width:1px;height:20px;background:#444}#auZm{min-width:48px;text-align:center;font-variant-numeric:tabular-nums;color:#bbb}
#auPh img{user-select:none;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
#audit .ed{padding:14px 20px 16px;border-top:1px solid #333;display:grid;gap:10px;flex:none}#audit .rw{display:flex;gap:10px;align-items:center;min-width:0}#auOwner{flex:1;min-width:0}#auVal{flex:1;min-width:0}
#audit .sg{display:flex;flex:none;gap:2px;background:#0a0a0a;border-radius:10px;padding:3px}#audit .sg button{height:36px;background:none;border:0;border-radius:7px;padding:0 12px;color:#b8b8b8;white-space:nowrap}#audit .sg button:hover{background:#222}#audit .sg button.on{background:#3d3d3d;color:#fff;font-weight:600}#audit .sg button:focus-visible{outline-offset:-2px}#audit kbd{font:12px 'Segoe UI',sans-serif;margin-left:7px;opacity:.65}
#auVal{background:#262626;border:1px solid #444;border-radius:5px;font-size:22px!important;padding:8px 12px;font-weight:700;width:100%}#auVal.s2{border-color:#f0b429}#auVal.s3{border-color:#ff6b6b}
#audit select{background:#262626;border:1px solid #444;border-radius:5px;padding:11px 8px}#audit .ed p{grid-column:1/-1;margin:0;color:#9a9a9a;font-size:13px}#audit .ed p b{color:#e8e8e8;font-weight:400}#audit .wn{color:#f0b429!important}#audit .er{color:#ff6b6b!important}
#audit input:focus,#audit button:focus-visible,#audit select:focus{outline:2px solid #4aa8ff;outline-offset:1px}
#auEmpty{margin:auto;text-align:center;max-width:560px}#auEmpty h2{font-size:22px;margin:0 0 10px}#auEmpty p{color:#9a9a9a;margin:0 0 20px}
#auDlg{position:absolute;inset:0;background:#000b;display:none;align-items:center;justify-content:center;z-index:9}#auDlg.on{display:flex}#auDlg .dl{width:940px;max-width:94%;max-height:88%;background:#1b1b1b;border:1px solid #444;border-radius:10px;display:flex;flex-direction:column}
#auDlg h2{font-size:18px;margin:0;padding:18px 22px 4px}#auDlg .dl>p{margin:0;padding:0 22px 12px;color:#9a9a9a}#auDlg .tw{overflow:auto;border-block:1px solid #333}#auDlg table{border-collapse:collapse;width:100%}#auDlg td,#auDlg th{text-align:left;padding:6px 10px;border-bottom:1px solid #262626;font-variant-numeric:tabular-nums}#auDlg td:first-child,#auDlg th:first-child{padding-left:22px}#auDlg th{color:#9a9a9a;font-weight:400;position:sticky;top:0;background:#1b1b1b}#auDlg footer{display:flex;gap:8px;padding:14px 22px;justify-content:space-between}`;
    document.head.appendChild(st);
    const d=document.createElement('div'); d.id='audit'; d.innerHTML=`
<div class="hd"><b>자산 실사</b><span id="auSum"></span><button data-a="close">실사모드 닫기</button></div>
<div class="tb"><button class="f" data-f="all"></button><button class="f" data-f="chk"></button><button class="f bad" data-f="dup"></button><span style="flex:1"></span>
<button class="b" data-a="stop" id="auStop"></button><button class="b" data-a="open"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M2 4.5h4L7.500 6H14v7H2z"/></svg>폴더 열기</button><button class="b" data-a="retry" id="auRetry">${AU_RE}실패한 것만 다시 인식</button><button class="b pri" data-a="confirm" id="auOk"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="m3 8.500 3.200 3.200L13 5"/></svg>확정</button></div>
<div id="auMap"><div id="auBar" role="progressbar" aria-label="진행률" aria-valuemin="0" aria-valuemax="100"><canvas></canvas></div><div id="auLg"><span id="auProg"></span><span><i style="background:#3da876"></i>읽음 <span id="auC1"></span></span><span><i style="background:#ffd166"></i>확인 필요 <span id="auC2"></span></span><span><i style="background:#c93f3f"></i>실패 <span id="auC3"></span></span><span id="auLeft"></span></div></div>
<div class="bd" id="auBody"><div id="auList"></div><div class="vw"><div id="auPv"><div id="auPh"></div><div id="auTool"><button data-a="zout" title="축소" aria-label="축소">－</button><span id="auZm">100%</span><button data-a="zin" title="확대" aria-label="확대">＋</button><button data-a="fit">맞춤</button><i></i><button data-a="rl" title="왼쪽으로 90° 돌리기">↺ 왼쪽</button><button data-a="rr" title="오른쪽으로 90° 돌리기">↻ 오른쪽</button></div></div><div class="ed"><div class="rw"><div class="sg" id="auKind" role="group" aria-label="사진 종류"><button data-k="n">사용자 이름<kbd>F1</kbd></button><button data-k="a">자산 일련번호<kbd>F2</kbd></button><button data-k="x">파일명 바꾸지 않음<kbd>F3</kbd></button></div><label for="auOwner">사용자</label><select id="auOwner"></select><button class="b" data-a="uadd"><svg aria-hidden="true" viewBox="0 0 16 16"><circle cx="6.500" cy="5.500" r="2.500"/><path d="M2 13c0-2.500 2-4 4.500-4S11 10.500 11 13M13 5v4M11 7h4"/></svg>사용자 추가</button></div><div class="rw"><input id="auVal" aria-label="인식된 값" autocomplete="off" spellcheck="false"><button class="b" data-a="redo" id="auRedo">${AU_RE}다시 인식<kbd>F5</kbd></button><button class="b pri" data-a="next">확인하고 다음<kbd>Enter</kbd></button></div><p id="auInfo"></p></div></div></div>
<div class="bd" id="auEmptyBox"><div id="auEmpty"><h2>실사 사진이 든 폴더를 여세요</h2><p>사진을 찍은 날짜순으로 세우고, 이름 사진 다음에 나오는 일련번호 사진을 그 사람의 자산으로 묶습니다. 확정을 누르기 전에는 사진 파일을 바꾸지 않습니다.</p><button class="b pri" data-a="open">폴더 열기</button></div></div>
<div id="auDlg"></div>`;
    document.body.appendChild(d);
    d.addEventListener('click',auClick);
    auEl('auVal').addEventListener('input',e=>{ const p=AU.items[AU.cur]; if(!p) return; p.v=e.target.value; p.u=1; p.ed=1; p.s=auClean(p.v)?1:3; p.h=''; auRefresh(); });
    auEl('auOwner').addEventListener('change',e=>{ const g=+e.target.value, L=auPicked(); auCommit(); auAssign(L,g<0?null:AU.items[g]); });
    const A=auEl('auList'), hot=g=>A.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'))||g!=null&&A.querySelectorAll('[data-g="'+g+'"]').forEach(x=>x.classList.add('drop')); let drag=null, over=null;
    A.addEventListener('dragstart',e=>{ const r=e.target.closest('.r'); if(!r) return; const p=AU.items[+r.dataset.i]; drag=AU.sel.has(p)?auPicked():[p]; e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',p.name); });
    A.addEventListener('dragover',e=>{ const t=e.target.closest('[data-g]'); if(!drag||!t||+t.dataset.g<0){ return; } e.preventDefault(); if(over!==t.dataset.g){ over=t.dataset.g; hot(over); } });
    A.addEventListener('drop',e=>{ const t=e.target.closest('[data-g]'); if(!drag||!t||+t.dataset.g<0) return; e.preventDefault(); const l=drag,u=AU.items[+t.dataset.g]; drag=over=null; hot(); auCommit(); auAssign(l,u); });
    A.addEventListener('dragend',()=>{ drag=over=null; hot(); });
    const mp=auEl('auBar').firstChild, at=e=>{ const b=mp.getBoundingClientRect(); return AU.ld||!AU.items.length?-1:Math.max(0,Math.min(AU.items.length-1,Math.floor((e.clientX-b.left)/b.width*AU.items.length))); };
    mp.addEventListener('click',e=>{ const i=at(e); if(i<0||AU.renaming) return; auCommit(); AU.sel.clear(); if(AU.flt!=='all'&&!auShown().includes(i)){ AU.flt='all'; } auRefresh(); auShow(i); });
    mp.addEventListener('mousemove',e=>{ const p=AU.items[at(e)]; mp.title=p?(AU.items.indexOf(p)+1)+'번째 · '+(p.v||(p.s?'(비어 있음)':'인식 전')):''; });
    new ResizeObserver(()=>auMap()).observe(mp);
    const ph=auEl('auPh'); let pan=null;
    ph.addEventListener('wheel',e=>{ if(!ph.querySelector('img')) return; e.preventDefault(); auZoom(e.deltaY<0?1.25:.8,e.clientX,e.clientY); },{passive:false});
    ph.addEventListener('pointerdown',e=>{ if(e.button||!ph.querySelector('img')) return; e.preventDefault(); if(AU.zoom>1){ pan=[e.clientX-AU.tx,e.clientY-AU.ty]; ph.setPointerCapture(e.pointerId); ph.classList.add('g'); } });
    ph.addEventListener('pointermove',e=>{ if(pan){ AU.tx=e.clientX-pan[0]; AU.ty=e.clientY-pan[1]; auView(); } });
    for(const t of ['pointerup','pointercancel']) ph.addEventListener(t,()=>{ pan=null; ph.classList.remove('g'); });
    ph.addEventListener('dblclick',e=>{ if(AU.zoom>1) auFit(); else auZoom(3,e.clientX,e.clientY); });
    new ResizeObserver(()=>auView()).observe(ph);
    window.addEventListener('keydown',auKey,true);
    window.addEventListener('beforeunload',e=>{ if(AU.renaming) e.preventDefault(); });
  }
  auEl('audit').classList.add('on'); auRefresh(); if(AU.items.length) auShow(AU.cur);
}
const auOn=()=>{ const a=auEl('audit'); return a&&a.classList.contains('on'); };
function auKey(e){
  if(!auOn()||e.isComposing&&e.key!=='ArrowUp'&&e.key!=='ArrowDown') return;
  if(auEl('auDlg').classList.contains('on')){ if(/^F[1-35]$/.test(e.key)) e.preventDefault(); if(e.key==='Escape'&&!AU.renaming) auDlg(''); else if(e.key==='Enter'&&!e.isComposing&&e.target.id==='auNew'){ e.preventDefault(); auUserOk(); } return; }
  if(!AU.items.length||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey) return;
  const fk={F1:'n',F2:'a',F3:'x'}[e.key]; if(fk){ e.preventDefault(); if(!e.repeat) auSetKind(fk); return; }   // 브라우저 도움말(F1)·찾기(F3) 대신
  if(e.key==='F5'){ e.preventDefault(); if(!e.repeat) auRedo(); return; }                 // 새로고침 대신(새로고침은 Ctrl+R)
  if(e.target.tagName==='SELECT') return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); auMove(e.key==='ArrowDown'?1:-1); }
  else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){ e.preventDefault(); auNext(); }
}
function auClick(e){
  const r=e.target.closest('.r'); if(r){ const i=+r.dataset.i,p=AU.items[i];
    if(e.shiftKey){ const v=auShown(),a=v.indexOf(AU.cur),z=v.indexOf(i); if(a>=0) for(const j of v.slice(Math.min(a,z),Math.max(a,z)+1)) AU.sel.add(AU.items[j]); auMarks(); return; }
    if(e.ctrlKey||e.metaKey){ if(!AU.sel.size&&AU.items[AU.cur]) AU.sel.add(AU.items[AU.cur]); AU.sel.has(p)?AU.sel.delete(p):AU.sel.add(p); auMarks(); return; }
    AU.sel.clear(); auMarks(); auShow(i); return; }
  const b=e.target.closest('button'); if(!b) return; const a=b.dataset.a;
  if(b.dataset.k){ auSetKind(b.dataset.k); return; }
  const vw={zin:()=>auZoom(1.5),zout:()=>auZoom(1/1.5),fit:auFit,rl:()=>auRotate(-90),rr:()=>auRotate(90),redo:auRedo}[a]; if(vw){ vw(); auEl('auVal').focus(); return; }
  if(b.dataset.f){ AU.flt=b.dataset.f; auRefresh(); const v=auShown(); if(v.length&&!v.includes(AU.cur)) auShow(v[0]); }
  else if(a==='close'){ if(!AU.renaming) auEl('audit').classList.remove('on'); }
  else if(a==='open') auOpen(); else if(a==='next') auNext(); else if(a==='stop'){ if(AU.busy) AU.stop=true; else auRun(); }
  else if(a==='retry'){ AU.items.forEach(p=>{ if(p.s===3&&!p.u){ p.s=0; p.h=''; } }); AU.halt=null; AU.part=AU.items.filter(p=>!p.s).length; auRun(); }
  else if(a==='confirm') auConfirm(); else if(a==='x') auDlg('');
  else if(a==='todup'){ auDlg(''); AU.flt='dup'; auRefresh(); const v=auShown(); if(v.length) auShow(v[0]); }
  else if(a==='uadd'){ auCommit(); auUserDlg(); } else if(a==='uok') auUserOk(); else if(a==='uedit') auUserDlg(AU.items[+b.closest('.u').dataset.g]);
  else if(a==='udel'){ AU.items[+b.closest('.u').dataset.g].b=''; auRefresh(); auShow(AU.cur,true); }
  else if(a==='rename') auRename(); else if(a==='undo') auUndo();
}

// ---------- 폴더·날짜 ----------
async function auOpen(){
  if(AU.busy||AU.renaming){ toast('지금 하는 일을 먼저 멈추거나 끝내주세요'); return; }
  let dir; try{ dir=await showDirectoryPicker({id:'audit',mode:'read'}); }catch(e){ if(e.name!=='AbortError') toast('폴더를 열 수 없습니다: '+e.message); return; }
  await auLoad(dir);
}
async function auLoad(dir){
  auSay('사진 목록을 읽는 중...');
  const items=[],other=new Set();
  for await(const h of dir.values()){ if(h.kind==='file'&&AU_EXT.test(h.name)) items.push({hd:h,name:h.name}); else other.add(h.name); }
  if(!items.length){ auSay(AU.items.length?AU.said:''); toast('이 폴더에는 사진이 없습니다'); return; }
  let done=0; const q=items.slice();
  await Promise.all(Array.from({length:8},async()=>{ let p; while(p=q.shift()){ try{ const f=await p.hd.getFile(); p.size=f.size; p.mt=f.lastModified; p.t=await auTaken(f)||f.lastModified; }catch(e){ p.t=0; p.gone=1; } if(++done%20===0){ AU.ld=[done,items.length]; auSay('날짜 확인 '+done+' / '+items.length+' ('+auPct(done,items.length)+'%)'); } } })); AU.ld=null;
  items.sort((a,b)=>a.t-b.t||a.name.localeCompare(b.name,'ko',{numeric:true}));
  for(const p of AU.items){ URL.revokeObjectURL(p.th); URL.revokeObjectURL(p.big); }
  let old={}; try{ old=JSON.parse(localStorage.getItem(AU_KEY)||'{}'); }catch(e){} AU.store=old;
  let back=0; for(const p of items){ const o=old[auId(p)]; Object.assign(p,{k:'a',v:'',s:0,h:'',u:0,b:'',kk:0,o:null,th:'',big:''}); if(o){ [p.k,p.v,p.s,p.h,p.u]=o; p.b=o[5]||''; p.kk=o[6]||0; p.oid=o[7]||''; p.rot=o[8]||0; if(!p.kk&&p.u) auFixKind(p); if(p.k==='a') p.v=auCode(p.v); back++; } }
  const byId=new Map(items.map(p=>[auId(p),p])); for(const p of items){ if(p.oid) p.o=byId.get(p.oid)||null; delete p.oid; }
  Object.assign(AU,{dir,items,other,cur:0,flt:'all',ops:null,ids:[...byId.keys()]}); AU.sel.clear();
  auRefresh(); auShow(0); if(back) toast('지난번에 확인하던 '+back+'장을 이어서 엽니다');
  auRun();
}
const auId=p=>p.name+'|'+p.size+'|'+p.mt;
let _auSave=0;
function auSave(now){ clearTimeout(_auSave); const f=()=>{ try{                       // 폴더를 옮겨 다녀도 각각 이어서 할 수 있게 모아 둠
    const o=AU.store; for(const k of AU.ids) delete o[k]; AU.ids=[];
    for(const p of AU.items) if(p.s||p.b||p.o||p.rot){ const k=auId(p); AU.ids.push(k); o[k]=[p.k,p.v,p.s,p.h,p.u,p.b,p.kk,p.o?auId(p.o):'',p.rot||0]; }
    const K=Object.keys(o); for(const k of K.slice(0,Math.max(0,K.length-9000))) delete o[k];
    localStorage.setItem(AU_KEY,JSON.stringify(o)); }catch(e){} }; if(now) f(); else _auSave=setTimeout(f,600); }
// 찍은 날짜(EXIF). HEIC·JPG 모두 앞부분에서 찾음
async function auTaken(f){
  const b=new Uint8Array(await f.slice(0,524288).arrayBuffer());
  for(let i=0;i<b.length-20;i++){
    if(b[i]!==69||b[i+1]!==120||b[i+2]!==105||b[i+3]!==102||b[i+4]||b[i+5]) continue;
    const o=i+6, le=b[o]===73&&b[o+1]===73; if(!le&&!(b[o]===77&&b[o+1]===77)) continue;
    try{
      const v=new DataView(b.buffer,o), ifd=(at,want)=>{ const n=v.getUint16(at,le),r={}; for(let k=0;k<n;k++){ const e=at+2+k*12,t=v.getUint16(e,le); if(want.includes(t)) r[t]=[v.getUint32(e+4,le),v.getUint32(e+8,le),e+8]; } return r; };
      const str=x=>{ let s='',at=x[0]>4?x[1]:x[2]; for(let k=0;k<x[0]-1;k++) s+=String.fromCharCode(v.getUint8(at+k)); return s; };
      const a=ifd(v.getUint32(4,le),[0x8769,0x132]), e=a[0x8769]?ifd(a[0x8769][1],[0x9003,0x9291]):{}, d=e[0x9003]||a[0x132]; if(!d) continue;
      const m=str(d).match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/); if(!m) continue;
      return new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]).getTime()+(e[0x9291]?Math.round(+('0.'+(str(e[0x9291]).match(/^\d+/)||['0'])[0])*1000):0);
    }catch(x){}
  }
  return 0;
}

// ---------- 인식 ----------
function auAhead(p){ if(p&&!p.pic){ p.pic=auPicture(p); p.pic.catch(()=>{}); } }   // 다음 사진을 미리 변환
async function auBlob(p){ const f=await p.hd.getFile(); if(await isHeicFile(f)){ try{ await fileToImage(f); }catch(e){ await loadHeicLib(); return HeicTo({blob:f,type:'image/jpeg',quality:.92}); } } return f; }
async function auPicture(p){                                    // 화면에 열 수 있는 사진으로. HEIC는 변환
  const blob=await auBlob(p), img=await fileToImage(blob), W=img.naturalWidth, H=img.naturalHeight;
  const mk=async(side,q)=>{ const k=Math.min(1,side/Math.max(W,H)),c=document.createElement('canvas'); c.width=Math.round(W*k); c.height=Math.round(H*k); const x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(img,0,0,c.width,c.height); return URL.createObjectURL(await new Promise(r=>c.toBlob(r,'image/jpeg',q))); };
  if(!p.big){ p.big=await mk(1800,.85); p.th=await mk(130,.75); auPaint(p); }
  return {blob,img};
}
let _korWorker=null;
function auKor(){ if(!_korWorker){ _korWorker=Tesseract.createWorker('kor',1); _korWorker.catch(()=>{ _korWorker=null; }); } return _korWorker; }
// 자산 번호로 믿을 만한 모양: LG·삼성 모니터, 레노버, HP
const auSerial=t=>/^K-?ONE\d{11}$/.test(t)||/^798\d{9}$/.test(t)||/^\d{3}[A-Z]{4}[A-Z0-9]{5}$/.test(t)||/^P[CF][A-Z0-9]{6}$/.test(t)||/^[0-9][A-Z]{2}\d{3}[A-Z0-9]{4}$/.test(t)||/^[A-Z0-9]{4}H[A-Z0-9]{3}[0-9A-C]\d{5}[A-Z]$/.test(t);
const auDell=t=>/^(?=.*\d)(?=.*[A-Z])[A-Z0-9]{7}$/.test(t)&&!/^([2-4]\d[A-Z]{2}\d|MEZ)/.test(t)&&!/T45\dF/.test(t);   // 24MK4 같은 모니터 모델명 제외
const auCode=v=>{ const l=String(v).match(/^1S[A-Z0-9]{10}([A-Z0-9]{8})$/); return l?l[1]:v; };   // 레노버 바코드: 1S+모델 10자리+일련번호 8자리
// QR 주소: 신도 프린터는 주소 끝 12자리가 서비스 태그, 그 밖의 주소(전단지 등)는 자산 번호가 아님
const auUrl=v=>{ v=String(v||'').trim(); if(!/^(https?:|www\.)/i.test(v)) return v; const m=/sindoh/i.test(v)&&v.match(/(\d{12})\D*$/); return m?m[1]:''; };
async function auTurn(img,deg){ const W=img.naturalWidth,H=img.naturalHeight,s=deg%180!==0,c=document.createElement('canvas'); c.width=s?H:W; c.height=s?W:H; const x=c.getContext('2d'); x.translate(c.width/2,c.height/2); x.rotate(deg*Math.PI/180); x.drawImage(img,-W/2,-H/2); const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.93)); return {blob,img:await fileToImage(blob)}; }
// only: 'n' 이름만, 'a' 일련번호만(종류를 직접 고른 사진을 다시 인식할 때)
async function auRecognize(p,only){
  auAhead(p); const pic=p.pic; let got; try{ got=await pic; }finally{ p.pic=null; } if(p.rot) got=await auTurn(got.img,p.rot); const {blob,img}=got;
  const codes=only==='n'?[]:[...new Set((await scanBarcode(blob,true)).map(x=>auUrl(x.value)).filter(Boolean).map(v=>auCode(normalizeCodeValue(v))))].filter(v=>v.length>=5);
  if(codes.length){ let g=codes.filter(auSerial); if(!g.length) g=codes.filter(auDell); const v=(g.length?g:codes)[0]; return {k:'a',v,s:g.length===1||codes.length===1?1:2,h:codes.length>1&&g.length!==1?'바코드가 여러 개입니다: '+codes.join(', '):''}; }
  const name=async()=>{ const r=await readName(img,await auKor()); return r.text?{k:'n',v:r.text,s:2,h:'이름을 확인해 주세요'}:null; };
  if(only!=='a'&&findPlateBand(img)) return await name()||{k:'n',v:'',s:3,h:'이름을 읽지 못했습니다'};
  const ic=only==='a'?null:findUserIcon(img); if(ic){ const r=await readIconName(img,ic,await auKor()); if(r.n>=(only?1.6:ic.e>.55?4.5:3)) return {k:'n',v:r.text,s:2,h:'이름을 확인해 주세요'}; }   // 시작 메뉴·잠금 화면
  const pp=only==='a'?null:findPlainPlate(img); if(pp){ const r=await readName(img,await auKor(),null,pp); if(r.n>=2) return {k:'n',v:r.text,s:2,h:'이름을 확인해 주세요'}; }
  if(only==='n') return await name()||{k:'n',v:'',s:3,h:'이름을 읽지 못했습니다'};
  const eng=await getOcrWorker(), l=await readBarLabel(img,eng);
  if(l) return {k:'a',v:l.text,s:l.sure?1:2,h:l.sure?'':'글자로 읽은 값입니다'};
  if(!only&&isBlueScreen(img)){ const n=await name(); if(n) return n; }
  const tag=x=>x.text.replace(/^(SN|S\/N)/,''), w=(await readTagLines(img,eng,x=>auSerial(tag(x))||auDell(tag(x))||x.conf===99&&/^[A-Z0-9]{7}$/.test(tag(x)))).map(tag);   // 99=델 빠른 서비스 코드와 맞아떨어진 값
  if(w.length) return {k:'a',v:w[0],s:2,h:'글자로 읽은 값입니다'};
  if(!only){ const n=await name(); if(n) return n; }
  return {k:'a',v:'',s:3,h:'읽지 못했습니다'};
}
// 지금 사진만 다시 인식(F5). 전체 인식 중이면 다음 차례로 끼워 넣음
function auRedo(){
  const p=AU.items[AU.cur]; if(!p||AU.renaming) return; if(p.rd){ toast('이 사진을 다시 인식하는 중입니다'); return; }
  p.rd=1; p.ed=0; AU.redo.push(p); auButtons(); if(!AU.busy) auRun(true);
}
async function auRedoOne(p){
  const was=p.v, k0=p.k, only=p.kk&&p.k!=='x'?p.k:''; let r=null,err='';
  try{ r=await auRecognize(p,only); }catch(e){ err=window.Tesseract?'사진을 열지 못했습니다':'글자 읽기 도구를 받지 못했습니다. 새로고침 후 다시 해주세요'; }
  p.rd=0; if(!AU.items.includes(p)) return;
  if(p.v!==was||p.k!==k0) return toast('인식하는 동안 고친 값을 그대로 둡니다');
  if(!r||!r.v){ if(!auClean(was)){ p.s=3; p.h=err||'읽지 못했습니다'; } return toast((err||'다시 읽지 못했습니다')+(auClean(was)?' · 원래 값은 그대로입니다':'')); }
  Object.assign(p,r,{u:1}); if(p.k==='n') p.o=null; toast(was===r.v?"같은 값입니다: '"+r.v+"'":(was?"'"+was+"' → ":'')+"'"+r.v+"'");
}
const auPct=(n,t)=>t?Math.floor(Math.min(1,n/t)*100):0;
function auSay(t,left){ if(!AU.ld&&!/^사진 목록/.test(t)) AU.said=t; auEl('auProg').textContent=t; auEl('auLeft').textContent=left||''; auMap(); }
// 진행 막대: 한 칸이 사진 한 장(날짜순). 초록=읽음, 노랑=확인 필요, 빨강=실패, 흰색=지금 읽는 사진, 아래 점=보고 있는 사진
function auMap(){
  const b=auEl('auBar'); if(!b) return; const c=b.firstChild,I=AU.items,N=I.length,ld=AU.ld,cnt=[0,0,0,0]; for(const p of I) cnt[p.s]++;
  auEl('auMap').style.display=N||auEl('auProg').textContent?'':'none'; for(const k of [1,2,3]){ auEl('auC'+k).textContent=cnt[k]; auEl('auC'+k).parentNode.style.display=N&&!ld?'':'none'; }
  b.classList.toggle('go',!!N&&!ld); b.setAttribute('aria-valuenow',ld?auPct(ld[0],ld[1]):auPct(N-cnt[0],N)); b.setAttribute('aria-valuetext',auEl('auProg').textContent+(N&&!ld?' · 읽음 '+cnt[1]+' · 확인 필요 '+cnt[2]+' · 실패 '+cnt[3]:''));
  const d=window.devicePixelRatio||1,W=Math.round(c.clientWidth*d),H=Math.round(18*d),h=Math.round(14*d); if(!W) return; if(c.width!==W||c.height!==H){ c.width=W; c.height=H; }
  const g=c.getContext('2d'); g.clearRect(0,0,W,H); g.fillStyle='#2f2f2f'; g.fillRect(0,0,W,h);
  if(ld){ g.fillStyle='#4aa8ff'; g.fillRect(0,0,W*ld[0]/ld[1],h); return; } if(!N) return;
  const x=i=>Math.round(i*W/N), box=(i,f,y,z,m)=>{ g.fillStyle=f; g.fillRect(Math.min(x(i),W-m),y,Math.max(m,x(i+1)-x(i)),z); };
  for(const [k,f] of [[1,'#3da876'],[2,'#ffd166'],[3,'#c93f3f']]) I.forEach((p,i)=>{ if(p.s===k) box(i,f,0,h,1); });   // 실패를 맨 나중에 그려 장수가 많아도 묻히지 않게
  if(AU.busy){ const i=I.findIndex(p=>!p.s); if(i>=0) box(i,'#fff',0,h,2*d); }
  box(AU.cur,'#fff',H-Math.round(3*d),Math.round(3*d),4*d);
}
const auCnt=(n,t)=>{ auEl('auCnt').innerHTML=n+' / '+t+' ('+auPct(n,t)+'%) · 창을 닫지 마세요.<span class="pb" style="display:block;margin-top:12px"><i style="width:'+(t?n/t*100:0)+'%"></i></span>'; };
async function auRun(only){
  if(AU.busy) return; AU.busy=true; AU.stop=false; const t0=Date.now(); let n=0;
  const todo=()=>AU.items.filter(p=>!p.s);
  try{
    // 멈췄다 이어서 하면 진행률도 이어감. 끝난 수는 남은 수로 셈(인식 중에 직접 입력한 사진도 끝난 것으로)
    const now=todo().length, h=AU.halt, total=h&&h.items===AU.items&&h.left===now?h.total:AU.part||AU.items.length; AU.part=0; if(!only) AU.halt=null; AU.tot=total;
    for(let p;!AU.stop;){
      if(p=AU.redo.shift()){ auSay('다시 인식 중 · '+p.name); auButtons(); await auRedoOne(p); auRefresh(); if(AU.items[AU.cur]===p) auShow(AU.cur,true); await new Promise(r=>setTimeout(r)); continue; }
      if(only||!(p=AU.items.find(x=>!x.s))) break;
      const left=Math.round((Date.now()-t0)/Math.max(1,n)*todo().length/60000);
      { const d=total-todo().length; auSay('인식 중 '+(d+1)+' / '+total+' ('+auPct(d,total)+'%)',n>4?'약 '+Math.max(1,left)+'분 남음':''); } auButtons();
      auAhead(p); auAhead(AU.items.find(x=>!x.s&&x!==p));
      let r; try{ r=await auRecognize(p); }catch(e){ r={k:'a',v:'',s:3,h:!window.Tesseract?'글자 읽기 도구를 받지 못했습니다. 새로고침 후 다시 인식해 주세요':/변환기/.test(e.message||'')?'사진 변환기를 받지 못했습니다(인터넷 확인)':'사진을 열지 못했습니다'}; }
      if(!p.u) Object.assign(p,r); else if(!p.s) Object.assign(p,{v:r.v,s:r.s,h:r.h});                              // 인식 중에 직접 고친 값은 건드리지 않음
      n++; auRefresh(); if(AU.items[AU.cur]===p) auShow(AU.cur,true);
      await new Promise(r=>setTimeout(r));
    }
  }finally{ AU.busy=false; for(const p of AU.redo) p.rd=0; AU.redo=[]; { const l=todo().length, t=AU.halt?AU.halt.total:AU.tot; if((AU.stop||only)&&l){ AU.halt={items:AU.items,left:l,total:Math.max(t||l,l)}; const d=AU.halt.total-l; auSay('멈춤 · '+l+'장 남음 ('+auPct(d,AU.halt.total)+'%)'); } else { AU.halt=null; auSay('인식 끝 · 사진 '+AU.items.length+'장'); } } auRefresh(); auSave(true); }
}

// ---------- 새 이름·겹침 ----------
// 묶음의 주인: 이름 사진(k==='n') 또는 직접 추가한 사용자(b=이름, 그 사진부터 시작). 옮긴 사진은 o가 가리키는 주인을 따름
const auIsUser=p=>p.k==='n'||!!p.b;
const auUserName=a=>!a?'':a.k==='n'?auClean(a.v):auClean(a.b);
function auOwners(){ let c=null; return AU.items.map(p=>{ if(auIsUser(p)) c=p; return p.k==='n'?p:(p.o&&auIsUser(p.o)?p.o:c); }); }
// 값의 모양에 맞춰 종류를 바로잡음: 한글 이름이면 사용자, 숫자가 든 번호면 자산. 종류를 직접 고른 사진은 그대로 둠
function auFixKind(p){ const v=auClean(p.v); if(p.k==='a'&&/^[가-힣 ]{2,}$/.test(v)){ p.k='n'; p.o=null; return 1; } if(p.k==='n'&&/^(?=.*\d)[A-Za-z0-9\-]{6,}$/.test(v)){ p.k='a'; return 1; } return 0; }
function auCommit(){ const p=AU.items[AU.cur]; if(!p||!p.ed) return; p.ed=0; if(!p.kk&&auFixKind(p)){ toast(p.k==='n'?"'"+auClean(p.v)+"' 사용자를 만들었습니다":'자산 사진으로 바꿨습니다'); auRefresh(); } }
let _auO=[],_auPos=[];
function auPlan(){
  const W=auOwners(), P=AU.items.map((p,i)=>{
    const own=auUserName(W[i]);
    const ext=p.name.slice(p.name.lastIndexOf('.')), v=auClean(p.v); let to=p.name, why='';
    if(p.k==='x') why='그대로 둠'; else if(!p.s) why='인식 전'; else if(!v) why='값이 없어 그대로 둠';
    else if(p.k==='n') to=v+ext; else if(!own) why='사용자 이름이 없어 그대로 둠'; else to=own+'_'+v+ext;
    return {p,a:W[i],own,to,why,dup:false};
  });
  const m=new Map(); for(const o of AU.other) m.set(auFold(o),[null]);
  for(const q of P){ const k=auFold(q.to); if(!m.has(k)) m.set(k,[]); m.get(k).push(q); }
  for(const l of m.values()) if(l.length>1) for(const q of l) if(q&&(q.to!==q.p.name||l.every(z=>!z||z.to===z.p.name))) q.dup=true; 
  for(const l of m.values()) if(l.some(q=>q&&q.dup)) for(const q of l) if(q) q.dup=true;
  return P;
}
let _auP=[];
const auNeeds=p=>p.s>1;
const auShown=()=>_auO.filter(i=>AU.flt==='all'||(AU.flt==='dup'?_auP[i].dup:auNeeds(AU.items[i])));

// ---------- 화면 ----------
const auTime=t=>{ const d=new Date(t); return [d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':'); };
const auDate=t=>{ const d=new Date(t); return (d.getMonth()+1)+'/'+d.getDate(); };
function auButtons(){
  const I=AU.items, c=I.filter(auNeeds).length, d=_auP.filter(q=>q.dup).length, f=I.filter(p=>p.s===3&&!p.u).length, q=s=>document.querySelector('#audit [data-f='+s+']');
  q('all').textContent='전체 '+I.length; q('chk').textContent='확인 필요 '+c; q('dup').textContent='이름 겹침 '+d; q('dup').style.display=d||AU.flt==='dup'?'':'none';
  document.querySelectorAll('#audit .f').forEach(b=>{ b.classList.toggle('on',b.dataset.f===AU.flt); b.disabled=!I.length; });
  { const b=auEl('auStop'),w=AU.busy?AU_ST:AU_GO; b.style.display=AU.busy||I.some(p=>!p.s)?'':'none'; if(b.w!==w) b.innerHTML=b.w=w; } auMap(); { const c=AU.items[AU.cur]; auEl('auRedo').disabled=!c||!!c.rd; } auEl('auRetry').disabled=AU.busy||!f; auEl('auOk').disabled=AU.busy||!I.length||!I.some(p=>p.s);
  auEl('auSum').textContent=I.length?AU.dir.name+' · 사진 '+I.length+'장 · 사용자 '+I.filter(auIsUser).length+'명 · 자산 '+I.filter(p=>p.s&&p.k==='a').length+'대':'';
}
function auRefresh(){
  const I=AU.items; auEl('auBody').style.display=I.length?'':'none'; auEl('auEmptyBox').style.display=I.length?'none':'';
  _auP=auPlan(); if(AU.flt==='dup'&&!_auP.some(q=>q.dup)) AU.flt='all'; auButtons(); if(!I.length) return;
  const ix=new Map(I.map((p,i)=>[p,i])), G=new Map(), key=a=>a?ix.get(a):-1;
  _auP.forEach((q,i)=>{ const g=key(q.a); if(!G.has(g)) G.set(g,[]); G.get(g).push(i); });
  for(const a of I) if(a.b&&a.k!=='n'&&!G.has(ix.get(a))) G.set(ix.get(a),[]);   // 자산을 모두 옮겨 비어 있는 추가 사용자
  const gs=[...G.keys()].sort((a,b)=>a-b); for(const g of gs) if(g>=0&&I[g].k==='n') G.get(g).sort((a,b)=>(a===g?-1:b===g?1:a-b));
  _auO=gs.flatMap(g=>G.get(g)); _auPos=[]; _auO.forEach((i,n)=>_auPos[i]=n);
  const ow=auEl('auOwner'), us=gs.filter(g=>g>=0); ow.innerHTML='<option value="-1">사진 순서대로</option>'+us.map(g=>`<option value="${g}">${auEsc(auUserName(I[g])||'(이름 없음)')} · ${auTime(I[g].t)}</option>`).join(''); 
  const L=auEl('auList'), top=L.scrollTop, show=new Set(auShown()); let h='';
  for(const g of gs){ const M=G.get(g).filter(i=>show.has(i)), a=I[g]; if(!M.length&&!(AU.flt==='all'&&a)) continue;
    h+=`<div class="u" data-g="${g}"><span>${auEsc(a?auUserName(a)||'이름 확인 필요':'사용자 이름 없음')}</span><small>${a&&a.k!=='n'?'<button data-a="uedit">이름 수정</button><button data-a="udel">없애기</button>':''}자산 ${G.get(g).filter(i=>I[i].k==='a').length}</small></div>`;
    for(const i of M){ const p=I[i]; h+=`<div class="r${i===AU.cur?' on':''}${AU.sel.has(p)?' sel':''}" draggable="true" data-i="${i}" data-g="${g}"><i${p.th?` style="background-image:url(${p.th})"`:''}></i><div><p>${auEsc(p.v||(p.s?'(비어 있음)':'인식 전'))}</p><small>${_auP[i].dup?'<span class="er">이름 겹침</span>':auTime(p.t)+' · '+(p.k==='n'?'이름':p.k==='a'?(p.o&&_auP[i].a===p.o?'옮긴 자산':'자산'):'그대로 둠')}</small></div><span class="d s${_auP[i].dup?3:p.s}"></span></div>`; } }
  L.innerHTML=h||'<p style="padding:24px 14px;color:#9a9a9a;margin:0">해당하는 사진이 없습니다.</p>'; L.scrollTop=top; auOwnerSel(); auInfo(); auSave();
}
function auPaint(p){ const i=AU.items.indexOf(p); const r=document.querySelector('#auList .r[data-i="'+i+'"] i'); if(r) r.style.backgroundImage='url('+p.th+')'; if(i===AU.cur) auPhoto(); }
function auKindMark(){ const p=AU.items[AU.cur]; document.querySelectorAll('#auKind button').forEach(b=>{ const on=!!p&&b.dataset.k===p.k; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); }
// 종류 바꾸기(단추·F1~F3). 여러 장을 골랐으면 모두 바꿈
function auSetKind(k){
  const L=auPicked(); if(!L.length) return;
  for(const p of L){ p.k=k; p.u=1; p.kk=1; p.ed=0; if(k==='n') p.o=null; if(k==='x'||auClean(p.v)) p.s=1; p.h=''; }
  if(L.length>1) toast(L.length+'장의 종류를 바꿨습니다'); AU.sel.clear(); auRefresh(); auShow(AU.cur);
}
function auInfo(){
  { const c=AU.items[AU.cur]; auEl('auRedo').disabled=!c||!!c.rd; }
  auKindMark(); auMap();
  const p=AU.items[AU.cur],q=_auP[AU.cur]; if(!p) return;
  auEl('auVal').className='s'+(q.dup?3:p.s); auEl('auVal').readOnly=p.k==='x'; auEl('auVal').style.opacity=p.k==='x'?.5:1;
  auEl('auInfo').innerHTML=(AU.sel.size?'<b>'+AU.sel.size+'장 선택됨</b> · ':'')+(AU.cur+1)+' / '+AU.items.length+' · '+auDate(p.t)+' '+auTime(p.t)+' · '+auEsc(p.name)+' → <b>'+auEsc(q.to)+'</b>'+(q.dup?' · <span class="er">같은 파일명이 또 있습니다. 값을 고치거나 \'파일명 바꾸지 않음\'을 고르세요</span>':(p.h||(q.why&&p.k!=='x'))?' · <span class="wn">'+auEsc(p.h||q.why)+'</span>':'');
}
function auOwnerSel(){ const p=AU.items[AU.cur],o=auEl('auOwner'); if(!p) return; const u=p.k==='n'?p:p.o&&auIsUser(p.o)?p.o:null; o.value=u?AU.items.indexOf(u):-1; o.options[0].textContent=p.k==='n'||!_auP[AU.cur].own?'사진 순서대로':'사진 순서대로'+(u?'':' ('+_auP[AU.cur].own+')'); }
// ---------- 다른 사용자로 옮기기 · 사용자 추가 ----------
function auPicked(){ const p=AU.items[AU.cur]; return AU.sel.size?AU.items.filter(q=>AU.sel.has(q)):p?[p]:[]; }
function auAssign(list,to){                                      // to=null 이면 사진 순서대로
  list=list.filter(q=>q!==to); if(!list.length) return; let n=0;
  for(const q of list){ if(q.k==='n'){ q.k='a'; } q.kk=1; q.o=to; q.u=1; if(q.s===2&&/이름/.test(q.h)) q.h='값을 확인해 주세요'; n++; }
  AU.sel.clear(); auRefresh(); auShow(AU.cur); toast(to?n+"장을 '"+(auUserName(to)||'이름 없음')+"' 자산으로 옮겼습니다":n+'장을 사진 순서대로 되돌렸습니다');
}
function auUserDlg(edit){
  const L=auPicked(), p=edit||L[0]; if(!p) return; AU.ud={edit,p,L}; const ph=!edit&&L.length===1&&!(p.k==='a'&&auClean(p.v)&&p.s!==3);
  auDlg(`<h2>${edit?'사용자 이름 수정':'사용자 추가'}</h2><p>${edit?'이 사용자의 자산 파일명에 들어갈 이름입니다.':auEsc(p.name)+' · '+auTime(p.t)+(L.length>1?' 외 '+(L.length-1)+'장 선택됨':'')}</p><div class="uf"><input id="auNew" placeholder="사용자 이름" autocomplete="off" spellcheck="false" value="${auEsc(edit?edit.b:'')}">${edit?'':`
<label><input type="radio" name="auM" value="none" ${ph?'':'checked'} ${p.k==='n'&&L.length===1?'disabled':''}> 이름 사진이 없음 — 이 사진부터 다음 사용자 앞까지 이 사람 자산으로 묶기</label>
<label><input type="radio" name="auM" value="photo" ${ph?'checked':''} ${L.length>1?'disabled':''}> 지금 보는 사진이 이 사람의 이름 사진</label>`}</div><footer><button class="b" data-a="x">취소</button><button class="b pri" data-a="uok">${edit?'수정':'추가'}</button></footer>`);
  auEl('auNew').focus(); auEl('auNew').select();
}
function auUserOk(){
  const n=auClean(auEl('auNew').value), {edit,p,L}=AU.ud; if(!n){ toast('사용자 이름을 넣어주세요'); auEl('auNew').focus(); return; }
  if(edit) edit.b=n;
  else if(document.querySelector('[name=auM]:checked').value==='photo') Object.assign(p,{k:'n',v:n,s:1,h:'',u:1,kk:1,b:'',o:null,ed:0});
  else { for(const q of L) if(q.k==='n'){ q.k='a'; q.kk=1; q.u=1; } p.b=n; p.o=null; for(const q of L) if(q!==p){ q.o=p; q.u=1; } }
  AU.sel.clear(); auDlg(''); auRefresh(); auShow(AU.items.indexOf(p)); toast("'"+n+"' 사용자를 "+(edit?'수정':'추가')+'했습니다');
}
function auPhoto(){
  const p=AU.items[AU.cur],b=auEl('auPh');
  if(AU.vp!==p){ AU.vp=p; AU.zoom=1; AU.tx=AU.ty=0; if(AU.full){ URL.revokeObjectURL(AU.full); AU.full=null; } }
  if(p.big){ let g=b.querySelector('img'); if(!g){ b.innerHTML='<img alt="" draggable="false">'; g=b.firstChild; g.onload=auView; } const u=AU.full||p.big; if(g.getAttribute('src')!==u) g.src=u; auView(); }
  else { b.textContent=p.s===3?'사진을 열지 못했습니다':'사진 여는 중...'; clearTimeout(AU.pt); AU.pt=setTimeout(()=>{ if(AU.items[AU.cur]===p&&!p.big&&!p.ld){ p.ld=1; auPicture(p).catch(()=>{}).finally(()=>{ p.ld=0; }); } },120); }
}
// 확대·이동·회전(보기만 바뀌고 사진 파일은 그대로)
function auView(){
  const b=auEl('auPh'),g=b.querySelector('img'),p=AU.vp; auEl('auTool').style.display=g?'':'none'; if(!g||!p||!g.naturalWidth) return;
  const W=b.clientWidth,H=b.clientHeight,w=g.naturalWidth,h=g.naturalHeight,r=p.rot||0,side=r%180!==0, k0=Math.min(W/w,H/h), k1=side?Math.min(W/h,H/w):k0;
  const mx=Math.max(0,((side?h:w)*k1*AU.zoom-W)/2), my=Math.max(0,((side?w:h)*k1*AU.zoom-H)/2);
  AU.tx=Math.max(-mx,Math.min(mx,AU.tx)); AU.ty=Math.max(-my,Math.min(my,AU.ty));
  g.style.transform=`translate(${AU.tx}px,${AU.ty}px) rotate(${r}deg) scale(${k1/k0*AU.zoom})`; b.classList.toggle('z',AU.zoom>1); auEl('auZm').textContent=Math.round(AU.zoom*100)+'%';
}
function auFit(){ AU.zoom=1; AU.tx=AU.ty=0; auView(); }
function auZoom(f,x,y){
  const b=auEl('auPh').getBoundingClientRect(), cx=x==null?0:x-b.left-b.width/2, cy=y==null?0:y-b.top-b.height/2, z=Math.max(1,Math.min(10,AU.zoom*f)), q=z/AU.zoom;
  AU.tx=cx-(cx-AU.tx)*q; AU.ty=cy-(cy-AU.ty)*q; AU.zoom=z<1.02?1:z; auView();
  const p=AU.vp; if(AU.zoom>1.9&&p&&p.big&&!AU.full&&!p.fl){ p.fl=1; auBlob(p).then(o=>{ if(AU.vp===p&&!AU.full){ AU.full=URL.createObjectURL(o); auPhoto(); } }).catch(()=>{}).finally(()=>{ p.fl=0; }); }   // 크게 보면 원래 해상도로 바꿔 끼움
}
function auRotate(d){ const p=AU.vp; if(!p||!p.big) return; p.rot=((p.rot||0)+d+360)%360; AU.tx=AU.ty=0; auView(); auSave(); }
function auShow(i,keep){
  const p=AU.items[i]; if(!p) return; if(i!==AU.cur) auCommit(); AU.cur=i;
  const L=auEl('auList'),o=L.querySelector('.r.on'),r=L.querySelector('.r[data-i="'+i+'"]'); if(o) o.classList.remove('on'); if(r){ r.classList.add('on'); if(!keep) r.scrollIntoView({block:'nearest'}); }
  auKindMark(); const v=auEl('auVal'); if(v.value!==p.v) v.value=p.v; auOwnerSel(); auInfo(); auPhoto();
  if(!keep&&!auEl('auDlg').classList.contains('on')){ v.focus(); v.select(); }
}
function auMarks(){ document.querySelectorAll('#auList .r').forEach(r=>r.classList.toggle('sel',AU.sel.has(AU.items[+r.dataset.i]))); auInfo(); }
function auMove(d){ auCommit(); if(AU.sel.size){ AU.sel.clear(); auMarks(); } const v=auShown(),c=_auPos[AU.cur]; const j=d>0?v.find(i=>_auPos[i]>c):v.filter(i=>_auPos[i]<c).pop(); if(j!=null) auShow(j); }
function auNext(){
  const p=AU.items[AU.cur]; if(!p) return; auCommit(); const n=auShown().find(i=>_auPos[i]>_auPos[AU.cur]);
  if(p.s&&(auClean(p.v)||p.k==='x')){ p.s=1; p.h=''; p.u=1; } auRefresh();
  if(n!=null) auShow(n); else { auShow(AU.cur); toast('마지막 사진입니다'); }
}
function auDlg(h){ const d=auEl('auDlg'); d.innerHTML=h?'<div class="dl">'+h+'</div>':''; d.classList.toggle('on',!!h); }

// ---------- 파일명 변경 ----------
function auConfirm(){
  auCommit(); auRefresh(); const P=_auP, dup=P.filter(q=>q.dup), ch=P.filter(q=>q.to!==q.p.name), chk=AU.items.filter(auNeeds).length, wait=AU.items.filter(p=>!p.s).length;
  const tie=AU.items.filter((p,i)=>i&&Math.floor(p.t/1000)===Math.floor(AU.items[i-1].t/1000)).length;
  const note=[]; if(chk) note.push('확인하지 않은 사진 '+chk+'장'); if(wait) note.push('인식 전 사진 '+wait+'장'); if(tie) note.push('찍은 시각이 앞 사진과 같은 사진 '+tie+'장(탐색기에서 이 사진끼리는 순서가 바뀔 수 있음)');
  auDlg(`<h2>${dup.length?'파일명이 겹쳐 바꿀 수 없습니다':'이렇게 파일명을 바꿉니다'}</h2><p>${dup.length?`<span class="er">겹치는 사진 ${dup.length}장을 고친 뒤 다시 확정해 주세요.</span>`:`사진 ${ch.length}장 · 찍은 날짜순 그대로${note.length?' · <span class="wn">'+note.join(' · ')+'</span>':''}`}</p>
<div class="tw"><table><tr><th>순서</th><th>찍은 시각</th><th>지금 이름</th><th>새 이름</th><th>비고</th></tr>${P.map((q,i)=>dup.length&&!q.dup?'':`<tr><td>${i+1}</td><td>${auDate(q.p.t)} ${auTime(q.p.t)}</td><td>${auEsc(q.p.name)}</td><td>${auEsc(q.to)}</td><td class="${q.dup?'er':'wn'}">${q.dup?'이름 겹침':q.why||(auNeeds(q.p)?'확인 전':'')}</td></tr>`).join('')}</table></div>
<footer><button class="b" data-a="x">돌아가서 고치기</button>${dup.length?'<button class="b pri" data-a="todup">겹친 사진 보기</button>':`<button class="b pri" data-a="rename" ${ch.length?'':'disabled'}>파일명 바꾸기</button>`}</footer>`);
}
async function auNames(){ const m=new Map(); for await(const h of AU.dir.values()) m.set(auFold(h.name),h); return m; }
// 하나씩 바꾸고 크기·수정한 날짜가 그대로인지 확인. 하나라도 이상하면 그 자리에서 멈춤
async function auMoveAll(list,on){
  const names=await auNames(), done=[]; let left=list.slice(), tmp=0;
  const mv=async(o,to)=>{ if(names.has(auFold(to))&&auFold(to)!==auFold(o.now)) throw new Error("'"+to+"' 파일이 이미 있습니다");
    const h=names.get(auFold(o.now)); if(!h) throw new Error("'"+o.now+"' 파일을 찾을 수 없습니다");
    const a=await h.getFile(), z=a.size, t=a.lastModified; await h.move(to);
    names.delete(auFold(o.now)); const n=await AU.dir.getFileHandle(to); names.set(auFold(to),n); const from=o.now; o.now=to; o.hd=n;
    const b=await n.getFile(); if(b.size!==z||Math.abs(b.lastModified-t)>2000){ o.odd=1; throw new Error("'"+from+"'의 수정한 날짜가 달라져 멈췄습니다"); } };
  let err=null;
  try{
    while(left.length){
      const go=left.filter(o=>!names.has(auFold(o.to))||auFold(o.to)===auFold(o.now));
      if(!go.length){ const o=left.find(o=>left.some(z=>z!==o&&auFold(z.now)===auFold(o.to))); if(!o) throw new Error("'"+left[0].to+"' 파일이 이미 있습니다"); await mv(o,'실사_임시_'+Date.now()+'_'+(tmp++)+o.to.slice(o.to.lastIndexOf('.'))); continue; }   // 서로 이름을 맞바꾸는 경우
      for(const o of go){ await mv(o,o.to); done.push(o); left.splice(left.indexOf(o),1); on(done.length); }
    }
  }catch(e){ err=e; }
  return {done,err,touched:list.filter(o=>o.now!==o.from)};
}
async function auRename(){
  if(AU.renaming) return; const P=auPlan(); if(P.some(q=>q.dup)) return auConfirm();
  if(!window.FileSystemFileHandle||!FileSystemFileHandle.prototype.move){ toast('이 브라우저는 파일명 바꾸기를 지원하지 않습니다. 크롬이나 엣지를 최신으로 올려주세요'); return; }
  AU.renaming=true;
  try{
    if(await AU.dir.requestPermission({mode:'readwrite'})!=='granted'){ toast('폴더 수정 허용이 필요합니다'); return; }
    const ops=P.filter(q=>q.to!==q.p.name).map(q=>({p:q.p,from:q.p.name,now:q.p.name,to:q.to}));
    const disk=await auNames(); for(const o of ops.slice()){                  // 아이폰 보정 정보(.AAE)는 사진과 짝이라 같이 바꿈
      const b=o.from.replace(/\.[^.]+$/,''), a=disk.get(auFold(b+'.aae')); if(a) ops.push({from:a.name,now:a.name,to:o.to.replace(/\.[^.]+$/,'')+a.name.slice(-4)}); }
    const d=new Date(), z=x=>String(x).padStart(2,'0'), log='실사기록_'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'_'+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds())+'.csv', c=x=>'"'+String(x).replace(/"/g,'""')+'"';
    const w=await (await AU.dir.getFileHandle(log,{create:true})).createWritable();   // 먼저 기록을 남기고 바꿈
    await w.write('\ufeff'+['순서,사용자,일련번호,찍은 시각,바꾸기 전,바꾼 뒤'].concat(P.map((q,i)=>[i+1,c(q.own),c(q.p.k==='a'?auClean(q.p.v):''),c(new Date(q.p.t).toLocaleString('ko-KR')),c(q.p.name),c(q.to)].join(','))).join('\r\n')); await w.close();
    AU.other.add(log);
    auDlg('<h2>파일명을 바꾸는 중입니다</h2><p id="auCnt" style="padding-bottom:20px">창을 닫지 마세요.</p>');
    const r=await auMoveAll(ops,n=>auCnt(n,ops.length));
    auApply(r.touched); AU.ops=r.touched.map(o=>({p:o.p,from:o.now,now:o.now,to:o.from}));
    auDlg(`<h2>${r.err?'중간에 멈췄습니다':'파일명 '+r.done.length+'개를 바꿨습니다'}</h2><p>${r.err?'<span class="er">'+auEsc(r.err.message)+'</span><br>'+r.done.length+'개는 바꿨고 '+(ops.length-r.done.length)+'개는 남았습니다.':'찍은 날짜와 수정한 날짜가 그대로인 것을 파일마다 확인했습니다. 날짜순 정렬 순서도 같습니다.'}<br>바꾼 기록은 같은 폴더의 ${auEsc(log)} 에 있습니다.</p><footer><button class="b" data-a="undo" ${AU.ops.length?'':'disabled'}>원래 이름으로 되돌리기</button><button class="b pri" data-a="x">닫기</button></footer>`);
  }catch(e){ auDlg('<h2>파일명을 바꾸지 못했습니다</h2><p>'+auEsc(e.message)+'</p><footer><span></span><button class="b pri" data-a="x">닫기</button></footer>'); }
  finally{ AU.renaming=false; }
}
function auApply(l){ for(const o of l) if(o.p){ o.p.name=o.now; o.p.hd=o.hd; } else { AU.other.delete(o.from); AU.other.add(o.now); } auRefresh(); auSave(true); }
async function auUndo(){
  if(AU.renaming||!AU.ops) return; AU.renaming=true;
  try{ const n=AU.ops.length; auDlg('<h2>원래 이름으로 되돌리는 중입니다</h2><p id="auCnt" style="padding-bottom:20px"></p>');
    const r=await auMoveAll(AU.ops,k=>auCnt(k,n)); auApply(r.touched); AU.ops=r.err?AU.ops.filter(o=>o.now!==o.to):null;
    auDlg(`<h2>${r.err?'일부를 되돌리지 못했습니다':'원래 이름으로 되돌렸습니다'}</h2><p>${r.err?auEsc(r.err.message):r.done.length+'개 파일'}</p><footer><span></span><button class="b pri" data-a="x">닫기</button></footer>`);
  }finally{ AU.renaming=false; }
}

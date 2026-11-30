/* ===== POSES GENÉRICAS (perfil e frente) — ângulos absolutos medidos a partir de "para baixo", positivo = para a frente (+x) ===== */
const Dg=a=>[sin(a),cos(a)],rotP=(p,c,a)=>{const d=sub(p,c);return add(c,[d[0]*cos(a)-d[1]*sin(a),d[0]*sin(a)+d[1]*cos(a)])};
const PDEF={tr:180,nt:0,ns:0,ft:0,fs:0,nu:0,nl:0,fu:0,fl:0,hd:0,fo:[-4,-1]};
function lerpPose(A,B,k){const o={};const ks=new Set([...Object.keys(A),...Object.keys(B)]);ks.forEach(x=>{const a=A[x]??B[x],b=B[x]??A[x];if(typeof a==='number'&&typeof b==='number')o[x]=a+(b-a)*k;else if(Array.isArray(a)&&Array.isArray(b)&&typeof a[0]==='number')o[x]=a.map((v,i)=>v+(b[i]-v)*k);else o[x]=k<.5?a:b});return o}
/* perfil: devolve as articulações com o quadril em [0,0] */
function sagJ(P0){const P=Object.assign({},PDEF,P0);const hip=[0,0],u=Dg(P.tr),sho=add(hip,mul(u,L.tr));const front=[-u[1],u[0]];
 const leg=(t,s,f,off,tl=1,sl=1)=>{const h=add(hip,off);const K=add(h,mul(Dg(t),L.th*tl)),A=add(K,mul(Dg(s),L.sh*sl));const fa=f??(s+90),fd=Dg(fa),sole=[-fd[1],fd[0]];
  const heel=add(add(A,mul(fd,-.22*L.foot)),mul(sole,L.ank)),toe=add(heel,mul(fd,L.foot));return {K,A,heel,toe,up:mul(sole,-1),h}};
 const arm=(a,l,h,off,al=1,ll=1)=>{const s=add(sho,off);const E=add(s,mul(Dg(a),L.ua*al)),W=add(E,mul(Dg(l),L.fa*ll)),Hd=add(W,mul(Dg(h??l),L.hand*.5));return {E,W,Hd,s}};
 const J={hip,sho,front,u};J.n=leg(P.nt,P.ns,P.nf,[0,0],P.ntL,P.nsL);J.f=leg(P.ft,P.fs,P.ff,P.fo,P.ftL,P.fsL);
 J.na=arm(P.nu,P.nl,P.nh,[0,0],P.nuL??1,P.nlL??1);J.fa=arm(P.fu,P.fl,P.fh,mul(P.fo,.8),P.fuL??1,P.flL??1);
 const hu=Dg(P.tr+P.hd);J.head=add(sho,mul(hu,L.neck+L.head*.9));J.face=[-hu[1],hu[0]];J.nk=add(sho,mul(hu,L.neck*.7));return J}
const RAD={hip:11,sho:12,K:6,A:4.5,heel:0,toe:1.5,W:3.5,E:5,head:10,Hd:3};
function place(J,P){let d=[0,0];const pts=[];const push=(p,r)=>pts.push([p,r]);push(J.hip,RAD.hip);push(J.sho,RAD.sho);push(J.head,L.head);['n','f'].forEach(s=>{const g=J[s];push(g.K,RAD.K);push(g.A,RAD.A);push(g.heel,0);push(g.toe,1.5)});['na','fa'].forEach(s=>{const g=J[s];push(g.E,RAD.E);push(g.W,RAD.W);push(g.Hd,RAD.Hd)});
 if(P.fix&&P.fix!=='low'){const p=P.fix.split('.').reduce((o,k)=>o&&o[k],J);if(p)d=sub(P.at,p)}else{const g=P.g??225;const lowY=Math.max(...pts.map(([p,r])=>p[1]+r));d=[P.x??180,0];d[1]=g-lowY-(P.lift||0)}
 const mv=p=>add(p,d);const out={front:J.front,face:J.face,u:J.u,hip:mv(J.hip),sho:mv(J.sho),head:mv(J.head),nk:mv(J.nk)};
 ['n','f'].forEach(s=>{const g=J[s];out[s]={K:mv(g.K),A:mv(g.A),heel:mv(g.heel),toe:mv(g.toe),up:g.up,h:mv(g.h)}});['na','fa'].forEach(s=>{const g=J[s];out[s]={E:mv(g.E),W:mv(g.W),Hd:mv(g.Hd),s:mv(g.s)}});return out}
function sagBody(J,o={}){const s=[];const far=1;
 const lim=(side,isFar)=>{const P=J[side];const c=isFar?'#9c6f55':SKIN;
  s.push(seg(P.h||J.hip,P.K,17,11.5,{c,fr:[.38,2.4],bk:[.45,1.2]}));s.push(seg(P.K,P.A,11,6.5,{c,fr:[.4,.3],bk:[.28,2.6]}));
  if(!o.bare)s.push(shoe(P.heel,P.toe,P.up,isFar));else s.push(seg(P.heel,P.toe,7,5,{c}));
  s.push(seg(P.h||J.hip,lerpP(P.h||J.hip,P.K,.42),20,16.5,{c:isFar?'#1f2a3c':SHORT}))};
 const arm=(side,isFar)=>{const P=J[side];const c=isFar?'#9c6f55':SKIN;
  s.push(seg(P.s||J.sho,P.E,10,7.5,{c,fr:[.45,1.2],bk:[.4,1]}));s.push(seg(P.E,P.W,7.5,5.5,{c,fr:[.3,.8],bk:[.3,.6]}));
  s.push(seg(P.W,add(P.W,mul(nrm(sub(P.Hd,P.W)),L.hand*.8)),6,5,{c,fr:[.4,.6],bk:[.4,.3]}));
  s.push(seg(P.s||J.sho,lerpP(P.s||J.sho,P.E,.35),12.5,11,{c:isFar?'#2a3242':SHIRT}))};
 arm('fa',1);lim('f',1);
 s.push(seg(J.sho,J.hip,25,24,{c:SHIRT,fr:[.3,1.5],bk:[.25,1.2]}));s.push(seg(lerpP(J.sho,J.hip,.72),J.hip,24,22,{c:SHORT}));
 s.push(seg(J.sho,J.nk,9,8,{}));s.push(head(J.head,J.face));lim('n',0);arm('na',0);return s.join('')}
/* frente: pessoa de frente para quem olha. r = direita da pessoa (lado esquerdo da tela), l = esquerda */
const FDEF={tr:180,rt:0,rs:0,lt:0,ls:0,ru:0,rl:0,lu:0,ll:0,hd:0};
function froJ(P0){const P=Object.assign({},FDEF,P0);const u=Dg(P.tr),p=[-u[1],u[0]];// p aponta para a esquerda da pessoa (direita da tela)
 const c=[0,0],hw=.055*HGT,sw=.118*HGT;const hipL=add(c,mul(p,hw)),hipR=add(c,mul(p,-hw)),shC=add(c,mul(u,L.tr)),shoL=add(shC,mul(p,sw)),shoR=add(shC,mul(p,-sw));
 const leg=(h,t,s,tl=1,sl=1)=>{const K=add(h,mul(Dg(t),L.th*tl)),A=add(K,mul(Dg(s),L.sh*sl)),F=add(A,mul(Dg(s),L.ank));return {h,K,A,F}};
 const arm=(sh,a,l,al=1,ll=1)=>{const E=add(sh,mul(Dg(a),L.ua*al)),W=add(E,mul(Dg(l),L.fa*ll)),Hd=add(W,mul(Dg(l),L.hand*.5));return {s:sh,E,W,Hd}};
 const J={c,u,p,shC,hipL,hipR,shoL,shoR,r:leg(hipR,P.rt,P.rs,P.rtL,P.rsL),l:leg(hipL,P.lt,P.ls,P.ltL,P.lsL),ra:arm(shoR,P.ru,P.rl,P.ruL,P.rlL),la:arm(shoL,P.lu,P.ll,P.luL,P.llL)};
 const hu=Dg(P.tr+P.hd);J.head=add(shC,mul(hu,L.neck+L.head*1.05));J.hu=hu;return J}
function froPlace(J,P){const pts=[J.hipL,J.hipR,J.shoL,J.shoR,J.head,J.r.K,J.r.A,J.r.F,J.l.K,J.l.A,J.l.F,J.ra.E,J.ra.W,J.la.E,J.la.W];let d;
 if(P.fix&&P.fix!=='low'){const q=P.fix.split('.').reduce((o,k)=>o&&o[k],J);d=sub(P.at,q)}else{const g=P.g??225;d=[P.x??180,g-Math.max(...pts.map(q=>q[1]))-4-(P.lift||0)]}
 const mv=q=>add(q,d),o={u:J.u,p:J.p,hu:J.hu};['c','shC','hipL','hipR','shoL','shoR','head'].forEach(k=>o[k]=mv(J[k]));['r','l','ra','la'].forEach(k=>{o[k]={};Object.keys(J[k]).forEach(q=>o[k][q]=mv(J[k][q]))});return o}
function froHead(c,u,turn=0){const r=L.head,up=nrm(u),side=[-up[1],up[0]],P=(a,b)=>add(c,add(mul(side,a*r),mul(up,b*r))),q=p=>f1(p[0])+' '+f1(p[1]);
 const face=`M${q(P(-.82,.25))} C${q(P(-.86,.95))} ${q(P(.86,.95))} ${q(P(.82,.25))} C${q(P(.8,-.45))} ${q(P(.45,-1.05))} ${q(P(0,-1.08))} C${q(P(-.45,-1.05))} ${q(P(-.8,-.45))} ${q(P(-.82,.25))}Z`;
 const hair=`M${q(P(-.86,.2))} C${q(P(-.95,1.15))} ${q(P(.95,1.15))} ${q(P(.86,.2))} C${q(P(.6,.62))} ${q(P(-.2,.7))} ${q(P(-.86,.2))}Z`;
 const e1=P(-.33+turn*.2,.12),e2=P(.33+turn*.2,.12);
 return `<ellipse cx="${f1(P(-.86,0)[0])}" cy="${f1(P(-.86,0)[1])}" rx="${f1(r*.16)}" ry="${f1(r*.24)}" fill="${SKIN2}"/><ellipse cx="${f1(P(.86,0)[0])}" cy="${f1(P(.86,0)[1])}" rx="${f1(r*.16)}" ry="${f1(r*.24)}" fill="${SKIN2}"/><path d="${face}" fill="${SKIN}" stroke="rgba(0,0,0,.4)" stroke-width=".8"/><path d="${hair}" fill="#2a1d15"/><circle cx="${f1(e1[0])}" cy="${f1(e1[1])}" r="1.3" fill="#1b1b1b"/><circle cx="${f1(e2[0])}" cy="${f1(e2[1])}" r="1.3" fill="#1b1b1b"/><path d="M${q(P(turn*.2,.02))} L${q(P(turn*.2+.05,-.3))}" stroke="${SKIN2}" stroke-width="1.4" stroke-linecap="round"/><path d="M${q(P(-.25+turn*.2,-.55))} Q${q(P(turn*.2,-.65))} ${q(P(.25+turn*.2,-.55))}" stroke="#8a4f3a" stroke-width="1.1" fill="none"/>`}
function froBody(J,o={}){const s=[],q=p=>f1(p[0])+' '+f1(p[1]);const u=J.u,p=J.p;
 const leg=(g,c)=>{s.push(seg(g.h,g.K,17,11.5,{c,fr:[.4,1.4],bk:[.4,1.4]}));s.push(seg(g.K,g.A,11,6.5,{c,fr:[.35,1.2],bk:[.35,1.2]}));
  const sd=nrm(sub(g.A,g.K)),sp=[-sd[1],sd[0]];const F=g.F;if(!o.bare)s.push(`<path d="M${q(add(F,mul(sp,-6.5*WS)))} Q${q(add(add(F,mul(sd,6*WS)),mul(sp,-7*WS)))} ${q(add(F,mul(sd,7*WS)))} Q${q(add(add(F,mul(sd,6*WS)),mul(sp,7*WS)))} ${q(add(F,mul(sp,6.5*WS)))} Z" fill="${SHOE}" stroke="rgba(0,0,0,.4)" stroke-width=".8"/><path d="M${q(add(add(F,mul(sd,6.5)),mul(sp,-6)))} L${q(add(add(F,mul(sd,6.5)),mul(sp,6)))}" stroke="${SOLE}" stroke-width="2"/>`);
  s.push(seg(g.h,lerpP(g.h,g.K,.4),21,17,{c:SHORT}))};
 const arm=g=>{s.push(seg(g.s,g.E,10.5,8,{fr:[.45,1],bk:[.45,1]}));s.push(seg(g.E,g.W,8,5.5,{fr:[.3,.8],bk:[.3,.8]}));s.push(seg(g.W,add(g.W,mul(nrm(sub(g.Hd,g.W)),L.hand*.8)),6.5,5,{}));s.push(seg(g.s,lerpP(g.s,g.E,.33),13,11.5,{c:SHIRT}))};
 leg(J.r,SKIN);leg(J.l,SKIN);
 const w=lerpP(J.shC,J.c,.62);const ws=.085*HGT;const T=[add(J.shoR,mul(u,-2)),add(J.shoL,mul(u,-2)),add(w,mul(p,ws)),add(J.hipL,mul(p,11*WS)),add(J.hipR,mul(p,-11*WS)),add(w,mul(p,-ws))];
 s.push(`<path d="M${q(T[0])} Q${q(add(J.shC,mul(u,4)))} ${q(T[1])} Q${q(add(J.shoL,mul(p,5)))} ${q(add(lerpP(J.shoL,w,.5),mul(p,ws*.15+4)))} T${q(T[2])} L${q(T[3])} L${q(T[4])} L${q(T[5])} Q${q(add(lerpP(J.shoR,w,.5),mul(p,-ws*.15-4)))} ${q(add(J.shoR,mul(p,-5)))} Z" fill="${SHIRT}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>`);
 s.push(`<path d="M${q(add(w,mul(p,ws+.5)))} L${q(add(J.hipL,mul(p,11.5*WS)))} L${q(add(J.hipR,mul(p,-11.5*WS)))} L${q(add(w,mul(p,-ws-.5)))} Z" fill="${SHORT}"/>`);
 s.push(seg(J.shC,add(J.shC,mul(J.hu,L.neck*.9)),10,9,{}));s.push(froHead(J.head,J.hu,o.turn||0));arm(J.ra);arm(J.la);return s.join('')}
/* ===== equipamento ===== */
function cell(p,ang,eff=0){return `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(ang)})"><rect x="-10" y="-6.5" width="20" height="13" rx="2.5" fill="${ACC}" stroke="#fff" stroke-width="${(1.1+eff*1.2).toFixed(2)}"/><path d="M-5 -2.5h7M-2 2.5h7" stroke="#7a2e08" stroke-width="1.5"/></g>`}
function chain(a,b,eff,lab=1){const m=lerpP(a,b,.5),ang=Math.atan2(b[1]-a[1],b[0]-a[0])/R;const taut=eff>.08;
 const sag=taut?0:6;const mid=add(m,[0,sag]);
 return `<path d="M${f1(a[0])} ${f1(a[1])} Q${f1(mid[0])} ${f1(mid[1]+sag)} ${f1(b[0])} ${f1(b[1])}" stroke="#c8ced6" stroke-width="2.3" stroke-dasharray="4 2.2" fill="none"/>`+cell(add(mid,[0,sag*.5]),ang,eff)+(lab?txt(mid[0],mid[1]+sag+20,'célula de carga',{fs:10,c:'#ffd9c2'}):'')}
function ring(p){return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4" fill="none" stroke="#c8ced6" stroke-width="2.2"/>`}
function bench(x,y,w,g=225,leg=1){return `<rect x="${x}" y="${y}" width="${w}" height="9" rx="3" fill="#6b5a48"/>`+(leg?`<rect x="${x+6}" y="${y+9}" width="7" height="${g-y-9}" fill="#56483a"/><rect x="${x+w-13}" y="${y+9}" width="7" height="${g-y-9}" fill="#56483a"/>`:'')}
function post(x,g,h,lab){return `<rect x="${x-5}" y="${g-h}" width="10" height="${h}" fill="#4a5568" stroke="#5d6b80"/>`+(lab?txt(x,g-h-6,lab,{fs:10,c:'#cfd5dd',fw:600}):'')}
function bar(x,y,g){return `<rect x="${x-3}" y="${y}" width="6" height="${g-y}" fill="#4a5568"/><rect x="${x-14}" y="${y-3}" width="28" height="6" rx="3" fill="#6b7686"/>`}
function mat(x1,x2,g){return `<rect x="${x1}" y="${g-4}" width="${x2-x1}" height="4" rx="2" fill="#3b4a63"/>`}
function glow(p,q,side,eff,frac=.5,sz=1){const u=nrm(sub(q,p)),n=[u[1],-u[0]],c=add(lerpP(p,q,frac),mul(n,side*4*sz)),a=Math.atan2(u[1],u[0])/R,Lg=len(sub(q,p));
 return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(Lg*.3*sz)}" ry="${f1(4.5*sz+eff*1.5)}" transform="rotate(${f1(a)} ${f1(c[0])} ${f1(c[1])})" fill="#ff4d2e" opacity="${(.15+.5*eff).toFixed(2)}" style="mix-blend-mode:screen"/>`}
function effArrow(p,dirv,eff,lab){const d=nrm(dirv),L2=18+26*eff;const a=add(p,mul(d,6)),b=add(p,mul(d,6+L2));return arrow(a,b,BLUE,3)+(lab?txt(b[0]+d[0]*10,b[1]+d[1]*10+4,lab,{fs:11,a:d[0]>.3?'start':d[0]<-.3?'end':'middle'}):'')}

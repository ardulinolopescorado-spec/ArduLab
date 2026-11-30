import re
E=open('/home/claude/esboco/index.html').read()
sc=E[E.index('<script>')+8:E.index('/* ================= TELA')]
# remove esboco kext/kflex scenes (replaced by tests)
i=sc.index('/* ---------- 7. FORÇA'); sc=sc[:i]
sc=sc.replace("function txt(x,y,s,o={}){return","function txt(x,y,s,o={}){if(MINI)return '';{const w=String(s).replace(/<[^>]+>/g,'').length*(o.fs||12)*.56,a=o.a||'middle',l=a==='start'?x:a==='end'?x-w:x-w/2;const dx=l<4?4-l:l+w>(TXW-4)?(TXW-4)-(l+w):0;x+=dx}return")
sc=sc.replace("function caption(s,sub){return","function caption(s,sub){if(MINI)return '';return")
sc=sc.replace("return `<path d=\"M${pts.map(q=>f1(q[0])+' '+f1(q[1])).join(' L')}Z\" fill=\"${ACC}\" stroke=\"#fff\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/>${label?","return `<path d=\"M${pts.map(q=>f1(q[0])+' '+f1(q[1])).join(' L')}Z\" fill=\"${ACC}\" stroke=\"#fff\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/>${label&&!MINI?")
sc=sc.replace("let HGT=150,L={};function setH(h){HGT=h;","let HGT=150,L={},WS=1;function setH(h){HGT=h;WS=h<=200?1:h/175;")
sc=sc.replace("function seg(p,q,w1,w2,o={}){","function seg(p,q,w1,w2,o={}){w1*=WS;w2*=WS;if(o.fr)o.fr=[o.fr[0],o.fr[1]*WS];if(o.bk)o.bk=[o.bk[0],o.bk[1]*WS];")
sc=sc.replace("function shoe(heel,toe,up,far){const u=nrm(sub(toe,heel)),n=up;const h=7;","function shoe(heel,toe,up,far){const u=nrm(sub(toe,heel)),n=up;const h=7*WS;")
assert sc.count('WS')>=5
assert 'if(MINI)return' in sc
parts=[sc,open('/home/claude/figsrc/gen.js').read(),open('/home/claude/figsrc/tests.js').read()]
import os
if os.path.exists('/home/claude/figsrc/ex.js'): parts.append(open('/home/claude/figsrc/ex.js').read())
api=r'''
const effCycle=t=>seq(t%6,[[0,0],[1,0],[1.5,1],[4.1,1],[4.6,0],[6,0]]);
function render(id,o={}){MINI=!!o.mini;const t=o.t||0;let s='',vb=[0,0,360,240];
 try{if(FT[id]){const eff=o.eff!=null?o.eff:effCycle(t);const r=FT[id]({eff,t,mode:o.mode||'guide'});vb=r.vb||vb;s=ground(G,800)+r.pre+r.body+r.post+(o.mode==='live'?'':caption(r.cap))}
 else if(typeof EX!=='undefined'&&EX[id]){const r=exRender(id,t);vb=r.vb||vb;s=r.s}
 else{const c=SC.find(x=>x.id===id);if(!c)return '';const r=c.f(t%c.dur);s=r.s}}catch(e){s=`<text x="10" y="20" fill="red" font-size="10">${e.message}</text>`}
 MINI=false;return {s,vb}}
function svg(id,o={},box=[360,240]){const r=render(id,o);if(!r.s)return '';if(o.mini&&r.vb[2]===360&&r.vb[3]===240)r.vb=[70,40,220,200];const [x,y,w,h]=r.vb,k=Math.min(box[0]/w,box[1]/h),W=w*k,H=h*k;return `<svg x="${f1((box[0]-W)/2)}" y="${f1((box[1]-H)/2)}" width="${f1(W)}" height="${f1(H)}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${r.s}</svg>`}
const has=id=>!!(FT[id]||(typeof EX!=='undefined'&&EX[id])||SC.find(x=>x.id===id));
return {svg,has,render,ids:()=>[...SC.map(x=>x.id),...Object.keys(FT),...(typeof EX!=='undefined'?Object.keys(EX):[])],dur:id=>{const c=SC.find(x=>x.id===id);return c?c.dur:(typeof EX!=='undefined'&&EX[id]?EX[id].dur||4:6)}};
'''
body_js='\n'.join(parts)
import re
def tag(rx,t):
    global body_js
    body_js,k=re.subn(rx,lambda m:m.group(0)+"i:'"+t+"',",body_js)
    return k
cnt=0
cnt+=tag(r"seg\((?:J\.hip|P\.h\|\|J\.hip|g\.h),(?:P|g)\.K,[\d.]+,[\d.]+,\{","coxa")
cnt+=tag(r"seg\((?:P|g)\.K,(?:P|g)\.A,[\d.]+,[\d.]+,\{","canela")
cnt+=tag(r"seg\((?:J\.hip|P\.h\|\|J\.hip|g\.h),lerpP\([^)]*\),[\d.]+,[\d.]+,\{","quadril")
cnt+=tag(r"seg\((?:J\.sho|P\.s\|\|J\.sho|g\.s),(?:P|g)\.E,[\d.]+,[\d.]+,\{","braco")
cnt+=tag(r"seg\((?:J\.sho|P\.s\|\|J\.sho|g\.s),lerpP\([^)]*\),[\d.]+,[\d.]+,\{","braco")
cnt+=tag(r"seg\((?:P|g)\.E,(?:P|g)\.W,[\d.]+,[\d.]+,\{","antebraco")
cnt+=tag(r"seg\((?:P|g)\.W,add\((?:P|g)\.W,mul\(nrm\(sub\((?:P|g)\.Hd,(?:P|g)\.W\)\),L\.hand\*\.8\)\),[\d.]+,[\d.]+,\{","mao")
cnt+=tag(r"seg\(J\.sho,J\.hip,25,24,\{","tronco")
cnt+=tag(r"seg\(lerpP\(J\.sho,J\.hip,\.72\),J\.hip,24,22,\{","quadril")
cnt+=tag(r"seg\((?:J\.sho,J\.nk|J\.shC,add\(J\.shC,mul\(J\.hu,L\.neck\*\.9\)\)),[\d.]+,[\d.]+,\{","pescoco")
print('tags',cnt)
body_js=body_js.replace('return `<path d="M${f1(A[0])} ${f1(A[1])} Q${f1(cf[0])}','return `<path ${o.i?`data-i="${o.i}" `:\'\'}d="M${f1(A[0])} ${f1(A[1])} Q${f1(cf[0])}',1)
body_js=body_js.replace('s.push(`<path d="M${q(T[0])}','s.push(`<path data-i="tronco" d="M${q(T[0])}',1)
body_js=body_js.replace('s.push(`<path d="M${q(add(w,mul(p,ws+.5)))}','s.push(`<path data-i="quadril" d="M${q(add(w,mul(p,ws+.5)))}',1)
wrap=r"""
let LASTJ=null;
const WR=(n,f)=>(...a)=>{const v=f(...a);return v?`<g data-i="${typeof n==='function'?n(...a):n}">${v}</g>`:v};
cell=WR('celula',cell);chain=WR('corrente',chain);ring=WR('ancora',ring);post=WR('ancora',post);bench=WR('banco',bench);bar=WR('barra',bar);mat=WR('colchonete',mat);glow=WR('musculo',glow);arrow=WR('seta',arrow);arcArrow=WR('seta',arcArrow);strap=WR('cinta',strap);
sensor=WR((p,d,label)=>'sensor:'+String(label||'').replace(/"/g,''),sensor);towel=WR('toalha',towel);db=WR('halter',db);plate=WR('anilha',plate);ball=WR('bola',ball);box=WR('caixa',box);wall=WR('parede',wall);shoe=WR('pe',shoe);head=WR('cabeca',head);froHead=WR('cabeca',froHead);caption=WR('fase',caption);
sagBody=(f=>(J,o)=>{LASTJ=J;return f(J,o)})(sagBody);froBody=(f=>(J,o)=>{LASTJ=Object.assign({fro:1},J);return f(J,o)})(froBody);body=(f=>J=>{LASTJ=J;return f(J)})(body);
"""
js="const FIG2=(()=>{let MINI=false,TXW=360;\n"+body_js+wrap+api.replace("return {svg,has,render,","return {lastJ:()=>LASTJ,svg,has,render,")+"})();\n"
open('/home/claude/figsrc/fig2.js','w').write(js)
# preview page
ids_html='''<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{background:#111318;color:#fff;font:12px sans-serif;margin:0}.g{display:grid;grid-template-columns:repeat(3,360px);gap:4px}.c{background:radial-gradient(120% 90% at 50% 100%,#1f2a3a 0%,#141820 60%)}svg{display:block}</style></head><body><div class="g" id="g"></div><script>'''+js+'''
const P=new URLSearchParams(location.search),T=+(P.get('t')||2),L=(P.get('ids')||'').split(',').filter(Boolean),ids=L.length?L:FIG2.ids();
document.getElementById('g').innerHTML=ids.map(id=>`<div class="c"><div>${id}</div><svg width="360" height="240" viewBox="0 0 360 240">${FIG2.svg(id,{t:T,eff:P.get('eff')!=null?+P.get('eff'):undefined})}</svg></div>`).join('');
</script></body></html>'''
open('/home/claude/figsrc/preview.html','w').write(ids_html)
print(len(js))

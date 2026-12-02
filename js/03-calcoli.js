// Planimetria · Calcoli elettrici e di rete
// ——— calcoli elettrici ———
const fs=s=>String(s).replace('.',',');
const SCx=()=>({sys:'TT',ik:6,ra:30,...(proj.sc||{})});
const ENVS=[['res','Residenziale'],['terz','Uffici e terziario'],['pub','Luoghi pubblici / maggior rischio incendio']],SAFE=['lem','lsu','mcp','sir','cen','fum','kp','pirs','mag'];
const short=ct=>(CAVI[ct]||CAVI.FS17).n.split(' ')[0],envOf=()=>proj.env||'terz';
function autoCable(l,c){const env=envOf(),pub=env!=='res',E=c&&c.id?els.filter(e=>e.k==='el'&&e.c===c.id):[],via=l.via||'tt';
 if(c&&(c.sys==='DC'||E.some(e=>e.t==='fv')))return['H1Z2Z2K','circuito in corrente continua (fotovoltaico): cavo solare'];
 if(c&&(/emergen|sicurezz|antincend|allarm|evacuaz/i.test(c.name||'')||(E.length&&E.every(e=>SAFE.includes(e.t)))))return['FTG18OM16','circuito di sicurezza: cavo resistente al fuoco PH120'];
 if(via==='in')return['FG16OR16','posa interrata: multipolare 0,6/1 kV con guaina'];
 if(via==='pa')return[pub?'FG16OM16':'FG16OR16','posa in passerella: multipolare con guaina'+(pub?' a bassa emissione di fumi':'')];
 return pub?['FG17',(env==='pub'?'luogo pubblico':'uffici e terziario')+': unipolare a bassa emissione di fumi, CPR Cca-s1b,d1,a1']:['FS17','residenziale: unipolare in tubo, CPR Cca-s3,d1,a3']}
const lineCt=(l,c)=>l.ct&&l.ct!=='auto'&&CAVI[l.ct]?l.ct:autoCable(l,c||cById(l.c))[0];
function autoMed(l){const env=envOf(),L=plen(l.pts)/100+6,P=l.pts,near=q=>els.some(e=>e.k==='it'&&ITT[e.t]?.cap&&Math.hypot(e.x-q[0],e.y-q[1])<(e.w?Math.max(e.w,e.h)/2:30)+40),rk=[near(P[0]),near(P[P.length-1])],op=[P[0],P[P.length-1]].some(q=>els.some(e=>e.k==='it'&&(e.t==='ont'||e.t==='pto')&&Math.hypot(e.x-q[0],e.y-q[1])<40));
 if(op)return['os2','collegamento alla rete dell\'operatore (ONT/PTO): fibra monomodale OS2'];
 if(l.via==='in')return['os2','posa interrata o tra edifici: fibra monomodale OS2'];
 if(rk[0]&&rk[1])return[L>380?'os2':'om4',`dorsale tra armadi rack: fibra ${L>380?'OS2':'OM4'}`];
 if(L>90)return[L>380?'os2':'om4',`tratta di circa ${Math.round(L)} m, oltre il limite del rame: fibra`];
 return env==='res'?['c6','residenziale: Cat. 6 U/UTP, 1 Gbit/s']:['c6a','uffici e terziario: Cat. 6A U/FTP, 10 Gbit/s su tutto il link']}
const autoCpr=()=>({res:'Eca',terz:'Cca',pub:'B2ca'})[envOf()],medOf=l=>l.med&&l.med!=='auto'&&MED[l.med]?l.med:autoMed(l)[0],cprOf=l=>l.cpr&&l.cpr!=='auto'?l.cpr:autoCpr(),cprName=k=>(CPR.find(x=>x[0]===k)||CPR[2])[1];
function k1(ins,m){if(m==='D')return 1;const i=TAMB.indexOf(+tamb);return(ins==='x'?K1.x:K1.p)[i<0?1:i]}
function k2(m,nc){const t=m==='E'?K2.E:m==='D'?K2.D:m==='C'?K2.C:K2.B;return t[Math.min(Math.max(1,nc|0),9)-1]}
function izAt(ct,sys,si,m,nc){const C=CAVI[ct]||CAVI.FS17;if(C.ins==='dc')return IZT.dc[si]*(+tamb>60?k1('x','C'):1)*k2('C',nc);const ins=C.ins==='xlpe'?'x':'p';let v=IZT[ins][sys==='3F'?3:2][m][si];if(C.ins==='rub')v*=.9;return v*k1(ins,m)*k2(m,nc)}
function calc(c){const E=els.filter(e=>e.k==='el'&&e.c===c.id),Pi=E.reduce((a,e)=>a+(+e.P||0),0),Pc=Pi*c.ku,sys=c.sys||'1F',tri=sys==='3F',dc=sys==='DC',V=dc?(+c.vdc||600):tri?400:230,cos=dc?1:+c.cos||.9,Ib=Pc/((tri?Math.sqrt(3):1)*V*cos);
 const lines=els.filter(e=>e.k==='cable'&&e.c===c.id);
 let M=lines.map(l=>{const ct=lineCt(l,c),C=CAVI[ct],v=VIE[l.via]||VIE.tt;return{ct,C,v:l.via||'tt',m:C.ins==='dc'?'C':v.m[C.mc?1:0],nc:+l.nc||1}});
 if(!M.length){const ct=autoCable({via:'tt'},c)[0],C=CAVI[ct];M=[{ct,C,v:'tt',m:C.ins==='dc'?'C':C.mc?'B2':'B1',nc:1}]}
 const bad=[...new Set(M.filter(x=>!x.m).map(x=>`${short(x.ct)} in ${VIE[x.v].n.toLowerCase()}`))],G=M.filter(x=>x.m);
 const IZ=si=>G.length?Math.min(...G.map(x=>izAt(x.ct,sys,si,x.m,x.nc))):0;
 const sock=E.some(e=>/^p(16|sk|usb|ip|de|tr|ce|ce1)$/.test(e.t)),In=STD.find(x=>x>=Ib&&x>=(sock?16:10))||null,minS=dc?4:(sock||Pi>2000?2.5:1.5);
 let si=c.S?SEC.indexOf(+c.S):SEC.findIndex((s,i)=>s>=minS&&In&&IZ(i)>=In);if(si<0)si=SEC.length-1;
 const xl=M.some(x=>x.C.ins!=='pvc'&&x.C.ins!=='rub'),rho=xl?.023:.0225,Ld=cableLen(c.id)/100,FL=farLen(c),Lf=FL?FL.L:0,L=+c.L||Lf||Ld,Leq=+c.L?L:(FL&&FL.Leq?FL.Leq:L),sin=Math.sqrt(Math.max(0,1-cos*cos)),dVm=dc?0:dVmont();
 const sc={sys:'TT',ik:6,ra:30,...(proj.sc||{})},U0=230,ik=ikQE1(),ikM=tri&&!dc?ik3QE():ik,dv=devOf(c),Zs0=U0/(ikQE1min()*1000),Kc=Math.min(...M.map(x=>x.C.ins==='pvc'?115:x.C.ins==='rub'?141:143)),Im=In?In*+magBand(c)[1]:0,i2t=In?devI2t(dv,In,c.curve||'C',ikM*1000).v:0;
 const dVof=S=>Leq&&Ib?((tri?Math.sqrt(3):2)*Leq*Ib*(rho/S*cos+.00008*sin))/V*100:null,IcmOf=S=>!dc&&L?U0*.95/(Zs0+1.5*.0178*2*L/S):null;
 // sezione automatica: la più piccola che rispetta anche ΔV ≤ 4 %, I²t ≤ K²S² e Icc a fondo linea ≥ soglia magnetica
 let upWhy='';if(!c.S&&In){const si0=si;for(;si<SEC.length-1;si++){const S=SEC[si],d=dVof(S),ic=IcmOf(S),w=[];if(d!=null&&d+dVm>4)w.push('caduta di tensione');if(!dc&&i2t>(Kc*S)**2)w.push('energia passante');if(ic&&ic<Im)w.push('lunghezza protetta');if(!w.length)break;if(si===si0)upWhy=w.join(' e ')}if(si===si0)upWhy=''}
 const S=SEC[si],Iz=IZ(si),dVc=dVof(S),dV=dVc==null?null:dVc+dVm;
 const meth=[...new Set(G.map(x=>x.m))].join(' · ')||'—',ncMax=Math.max(1,...G.map(x=>x.nc)),k=G.length?Math.min(...G.map(x=>k1(x.C.ins==='pvc'||x.C.ins==='rub'?'p':'x',x.m)*k2(x.m,x.nc))):1;
 const dAuto=dc?'none':E.some(e=>['pdc','spl','vmc','mot'].includes(e.t))?'F30':'A30',diff=c.diff&&c.diff!=='auto'?c.diff:dAuto,dtxt=diff==='none'?'—':DIFF.find(x=>x[0]===diff)[1];
 const poles=dc?'2P':tri?'4P':'1P+N',prot=In?(dc?`Sezionatore ${poles} + fusibili gPV ${In} A`:`${diff!=='none'?'MTD':'MT'} ${poles} ${c.curve||'C'}${In} · ${fs(devOf(c).icn)} kA`):'—';
 const iss=[];if(bad.length)iss.push(`${bad.join(', ')}: non ammesso, serve un multipolare`);if(!In)iss.push('corrente oltre 125 A');else if(In>Iz)iss.push('In > Iz: aumenta la sezione');
 if(dV!=null&&dV>4)iss.push(dVm>0?`ΔV oltre 4% (montante ${fs(nf(dVm,2))}% + circuito ${fs(nf(dVc,2))}%)`:'ΔV oltre 4%');if(M.some(x=>x.C.ins==='dc')&&!dc)iss.push('H1Z2Z2-K solo lato continua');if(dc&&M.some(x=>x.C.ins!=='dc'))iss.push('lato continua: usa H1Z2Z2-K');
 const Icm=IcmOf(S),k2s2=(Kc*S)**2,okPdi=dc||ikM<=dv.icn,okI2t=dc||!In||i2t<=k2s2,okMag=!Icm||Icm>=Im,idn=diff.endsWith('300')?.3:.03;
 const okInd=dc?true:sc.sys==='TT'?(diff!=='none'&&(+sc.ra||0)*idn<=50):(diff!=='none'||okMag);
 const lig=E.some(e=>(ELT[e.t]||{}).g==='Illuminazione'),need30=!dc&&((sock&&In&&In<=32)||(lig&&envOf()==='res')),has30=diff!=='none'&&!/300|500/.test(diff);if(need30&&!has30)iss.push(sock?'prese fino a 32 A: serve differenziale da 30 mA (CEI 64-8 art. 411.3.3)':'illuminazione in abitazione: serve differenziale da 30 mA (CEI 64-8 art. 411.3.4)');
 if(!dc&&Icm&&Icm<Im&&sc.sys==='TT')iss.push('Icc a fondo linea sotto la soglia magnetica: verificare I²t con la corrente minima o accorciare la linea');
 if(!dc){if(!okPdi)iss.push(`PdI ${fs(dv.icn)} kA < Icc ${fs(nf(ikM,1))} kA`);if(!okI2t)iss.push('I²t > K²S²: aumenta la sezione');if(!okInd)iss.push(sc.sys==='TT'?(diff==='none'?'TT senza differenziale: contatti indiretti non protetti':'Ra·Idn > 50 V'):'Icc a fondo linea < Im: contatti indiretti non verificati')}
 const formOf=ct=>CAVI[ct].mc?`${tri?'5G':'3G'}${fs(S)}`:`${dc?2:tri?5:3}×1×${fs(S)}`,cts=[...new Set(M.map(x=>x.ct))],form=formOf(cts[0]),cable=cts.map(ct=>short(ct)+' '+formOf(ct)).join(' + ');
 const Lmax=!dc&&Im?Math.max(0,(U0*.95/Im-Zs0)*S/(1.5*.0178*2)):null,Spe=S<=16?S:S<=35?16:S/2;
 return{n:E.length,Lf,FL,Leq,dVc,dVm,Lmax,Spe,upWhy,ik,ikM,dev:dv,Icm,i2t,k2s2,Kc,Im,okPdi,okI2t,okMag,okInd,idn,sc,Pi,Pc,V,Ib,In,S,si,Iz,k,L,Ld,dV,iss,form,formOf,cts,cable,meth,ncMax,prot,diff,dtxt,dAuto,lines:lines.length}}
const LM={lsf:1000,lap:1500,lpl:3600,llin:4400,lstg:4000,lstr:1500,lfa:800,lpro:5000,lex:1600};
const REQ=[[/open space|ufficio|direzione|studio|riunion|postazion|laboratorio|aula/i,500,'uffici, scrittura e lettura'],[/reception|accoglienza/i,300,'reception'],[/ingresso|corridoio|disimpegno|passaggio|scale/i,100,'zone di passaggio'],
 [/bagno|wc|antibagno|spogliatoio|docce/i,200,'servizi igienici'],[/archivio|magazzino|ripostiglio|deposito/i,200,'archivi e depositi'],[/locale tecnico|server|cabina|quadri/i,200,'locali tecnici'],[/break|ristoro|mensa|caffè|attesa/i,200,'zone di sosta e ristoro']];
let MF=.8;
function reqLux(r){if(+r.lux>0)return{v:+r.lux,why:'impostato a mano'};for(const[re,v,why]of REQ)if(re.test(r.name||''))return{v,why:'UNI EN 12464-1: '+why};return null}
function luxRoom(r){const fl=r.fl||1,L=els.filter(e=>e.k==='el'&&(e.fl||1)===fl&&LM[e.t]!=null&&inRoom({x:e.x,y:e.y},r)),A=rArea(r)/1e4,P=rPoly(r),xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),a=(Math.max(...xs)-Math.min(...xs))/100,b=(Math.max(...ys)-Math.min(...ys))/100;
 const hc=(floors.find(f=>f.id===fl)||{}).hc||270,hu=Math.max(.5,(hc-80)/100),k=A>0?(a*b)/(hu*(a+b)):0,CU=Math.min(.85,.25+.25*Math.log(1+2*k)),phi=L.reduce((s,e)=>s+(e.lm??LM[e.t])*(e.t==='lstr'?(e.w||100)/100:1),0),Em=A?phi*CU*MF/A:0,W=L.reduce((s,e)=>s+(+e.P||0),0);
 const q=reqLux(r);return{n:L.length,A,k,CU,phi,Em,W,wm2:A?W/A:0,req:q,ok:!q||Em>=q.v*.95}}
const I2T={6:15000,10:18000,13:22000,16:27000,20:33000,25:40000,32:50000,40:65000,50:85000,63:105000,80:140000,100:180000,125:220000};
function farLen(c){const lines=els.filter(e=>e.k==='cable'&&e.c===c.id);if(!lines.length)return null;
 const N=new Map(),adj=new Map(),node=(fl,x,y)=>{const k=fl+'|'+Math.round(x)+'|'+Math.round(y);if(!N.has(k)){N.set(k,1);adj.set(k,[])}return k},edge=(a,b,w)=>{if(a===b)return;adj.get(a).push([b,w]);adj.get(b).push([a,w])},segs=[];
 for(const l of lines){const fl=l.fl||1;for(let i=0;i<l.pts.length;i++){const k=node(fl,...l.pts[i]);if(i){const a=node(fl,...l.pts[i-1]);edge(a,k,Math.hypot(l.pts[i][0]-l.pts[i-1][0],l.pts[i][1]-l.pts[i-1][1]));segs.push({l,fl,a,b:k,A:l.pts[i-1],B:l.pts[i]})}}}
 const proj=(P,sg)=>{const dx=sg.B[0]-sg.A[0],dy=sg.B[1]-sg.A[1],L2=dx*dx+dy*dy||1;let t=((P[0]-sg.A[0])*dx+(P[1]-sg.A[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const q=[sg.A[0]+t*dx,sg.A[1]+t*dy];return{q,d:Math.hypot(P[0]-q[0],P[1]-q[1])}};
 const attach=(P,fl,ex)=>{let best=null;for(const sg of segs){if(sg.fl!==fl||sg.l===ex)continue;const r=proj(P,sg);if(!best||r.d<best.d)best={...r,s:sg}}return best};
 const split=b=>{const k=node(b.s.fl,...b.q);edge(k,b.s.a,Math.hypot(b.q[0]-b.s.A[0],b.q[1]-b.s.A[1]));edge(k,b.s.b,Math.hypot(b.q[0]-b.s.B[0],b.q[1]-b.s.B[1]));return k};
 for(const l of lines)for(const P of[l.pts[0],l.pts[l.pts.length-1]]){const b=attach(P,l.fl||1,l);if(b&&b.d<=60)edge(node(l.fl||1,...P),split(b),b.d)}
 for(const m of els.filter(e=>e.k==='el'&&e.t==='mont')){const fa=fIdx(m.fl||1),fb=fIdx(m.to??m.fl);if(fa<0||fb<0)continue;let prev=null;
  for(let i=Math.min(fa,fb);i<=Math.max(fa,fb);i++){const fl=floors[i].id,rk='M'+m.id+'|'+fl;N.set(rk,1);adj.set(rk,adj.get(rk)||[]);if(prev)edge(prev,rk,Math.abs(fZ(fl)-fZ(floors[i-1].id)));prev=rk;const b=attach([m.x,m.y],fl,null);if(b&&b.d<=80)edge(rk,split(b),b.d)}}
 const qe=els.find(e=>e.k==='el'&&e.t==='qe')||els.find(e=>e.k==='el'&&e.t==='qz');let src=null;
 if(qe){const b=attach([qe.x,qe.y],qe.fl||1,null);if(b)src={k:split(b),d:b.d}}if(!src)src={k:node(lines[0].fl||1,...lines[0].pts[0]),d:0};
 const dist=new Map([[src.k,src.d]]),done=new Set();for(;;){let u=null,du=Infinity;for(const[k,v]of dist)if(!done.has(k)&&v<du){u=k;du=v}if(u==null)break;done.add(u);for(const[v,w]of adj.get(u)){const nd=du+w;if(nd<(dist.get(v)??Infinity))dist.set(v,nd)}}
 let far=0,who=null,miss=0,sP=0,sPL=0;for(const e of els.filter(e=>e.k==='el'&&e.c===c.id)){const fl=e.fl||1,b=attach([e.x,e.y],fl,null);if(!b||b.d>400){miss++;continue}
  const da=dist.get(b.s.a),db=dist.get(b.s.b);if(da==null&&db==null){miss++;continue}
  const along=Math.min(da==null?Infinity:da+Math.hypot(b.q[0]-b.s.A[0],b.q[1]-b.s.A[1]),db==null?Infinity:db+Math.hypot(b.q[0]-b.s.B[0],b.q[1]-b.s.B[1]));
  const hc=(floors.find(f=>f.id===fl)||{}).hc||270,h=e.hm===''||e.hm==null?hc:+e.hm,via=b.s.l.via||'tt',drop=via==='cf'?Math.max(0,hc-h):['tt','tv','ca'].includes(via)?Math.abs(h-30):h,tot=along+b.d+drop;
  if(tot>far){far=tot;who=e}sP+=+e.P||0;sPL+=(+e.P||0)*tot}
 return{L:far/100,who,miss,Leq:!miss&&sP>0?sPL/sP/100:null}}
function tubeChk(l){const c=cById(l.c),V=VIE[l.via]||VIE.tt;if(!c||!V.tube)return null;const r=calc(c),ct=lineCt(l,c),C=CAVI[ct],tri=c.sys==='3F',dc=c.sys==='DC',nc=+l.nc||1;let n,d;
 if(C.mc){n=nc;d=ODM[tri?5:3][r.si]*(ct==='H07RNF'?1.15:1)}else{n=nc*(dc?2:tri?5:3);d=(ODU[ct]||ODU.FS17)[r.si]}
 const F=n<=12?BF[n]:Math.sqrt(n)*1.2,need=1.3*F*d,sug=+(Object.keys(TUBI).find(x=>TUBI[x]>=need&&(l.via!=='in'||+x>=63))||160),dia=+l.dia||sug;return{n,need,sug,dia,ok:TUBI[dia]>=need}}
function totals(){let Pi=0,Pc=0;for(const c of circ){const r=calc(c);Pi+=r.Pi;Pc+=r.Pc}const E=els.filter(e=>e.k==='el'),fv=E.filter(e=>e.t==='fv');
 const Pk=Pc*kcOf();return{Pi,Pc,Pk,Ib1:Pk/(230*.9),Ib3:Pk/(Math.sqrt(3)*400*.9),pimp:PIMP.find(x=>pdisp(x)>=Pk/1000)||null,nfv:fv.length,kwp:fv.reduce((a,e)=>a+(+e.wp||0),0)/1000,kwi:E.filter(e=>e.t==='invf').reduce((a,e)=>a+(+e.kw||0),0),kwh:E.filter(e=>e.t==='bat').reduce((a,e)=>a+(+e.kwh||0),0)}}
let lastImp='';
function impSummary(){const h=circ.map(c=>{const r=calc(c);return `<div class="li"><span class="dot" style="background:${cCol(c.id)};border:0"></span><b>${esc(c.n)}</b><span class="fx">${esc(c.name)}<small>${esc(r.cable)} · ${r.In?r.In+' A':'—'}</small></span><span class="num muted">${r.n} p. · ${nf(r.Pc/1000,2)} kW</span>${r.iss.length?'<span class="koc" title="'+esc(r.iss.join(', '))+'">!</span>':'<span class="okc" aria-label="verificato">✓</span>'}</div>`}).join('')||'<p class="muted">Nessun circuito.</p>';
 if(h!==lastImp){$('#clist').innerHTML=h;lastImp=h;const s=$('#actc');s.innerHTML=circ.map(c=>`<option value="${c.id}">${esc(c.n+' · '+c.name)}</option>`).join('');s.value=actC;if(!$('#cabpop').hidden)fillPop()}
 const T=totals(),f=`<h2>Fotovoltaico e accumulo</h2><div class="row" style="margin:0 0 8px"><button class="b" id="go-pv">Verifica stringhe e inverter</button></div>${T.nfv||T.kwi||T.kwh?`<p class="muted" style="margin:0">Moduli <b class="num">${T.nfv}</b> · picco <b class="num">${nf(T.kwp,2)} kWp</b>${T.kwi?` · inverter <b class="num">${nf(T.kwi)} kW</b>`:''}${T.kwh?` · accumulo <b class="num">${nf(T.kwh)} kWh</b>`:''}</p><p class="muted">Produzione stimata <b class="num">${Math.round(T.kwp*prodSpec).toLocaleString('it-IT')} kWh/anno</b> con ${prodSpec} kWh/kWp.</p>`:'<p class="muted" style="margin:0">Posa moduli, quadro di campo, inverter e batterie dal gruppo Energia: qui compaiono potenza di picco, accumulo e produzione stimata.</p>'}`;
 if($('#fvbox').innerHTML!==f){$('#fvbox').innerHTML=f;$('#go-pv').onclick=pvModal}}
// ——— calcoli rete e IT ———
function itCalc(){const I=els.filter(e=>e.k==='it'),T=t=>ITT[t]||{};
 const outlets=I.filter(e=>T(e.t).port).reduce((a,e)=>a+(+e.port||0),0),direct=I.filter(e=>T(e.t).direct).length,need=outlets+direct;
 const sws=I.filter(e=>T(e.t).ports),avail=sws.reduce((a,e)=>a+(+e.ports||0),0),ppP=I.filter(e=>e.t==='pp').reduce((a,e)=>a+(+e.pp||0),0);
 const poeD=I.reduce((a,e)=>a+(+e.poe||0),0),poeB=sws.reduce((a,e)=>a+(+e.poeB||0),0),cams=I.filter(e=>e.t==='cam'||e.t==='camd').length,chs=I.filter(e=>e.t==='nvr').reduce((a,e)=>a+(+e.ch||0),0),odfP=I.filter(e=>e.t==='odf').reduce((a,e)=>a+(+e.odf||0),0);
 const racks=I.filter(e=>T(e.t).cap).map(r=>({r,used:rackUsed(r),cap:+r.cap||0}));const rackLoad=I.filter(e=>e.rk).reduce((a,e)=>a+(+e.P||0),0)+poeD,itLoad=I.reduce((a,e)=>a+(+e.P||0),0)+poeD;
 const upsVA=I.filter(e=>e.t==='upsr').reduce((a,e)=>a+(+e.va||0),0),upsNeed=rackLoad/.9*1.25,upsSug=UPSVA.find(v=>v>=upsNeed)||null;
 const med={};let fibers=0,slow=0,plMax=0,plWho=null;for(const l of els.filter(e=>e.k==='link')){const k=medOf(l),M=MED[k],cp=cprOf(l),key=k+'|'+cp,L=plen(l.pts)/100,n=+l.n||1,m=med[key]||(med[key]={k,cpr:cp,runs:0,cables:0,fib:0,drawn:0,tot:0,over:0,plMax:0}),RN=linkRuns(l),PLs=RN.length?RN.map(x=>x.PL):[L+3.3],mx=Math.max(...PLs);
  m.runs++;m.cables+=n;m.drawn+=L*n;m.tot+=(RN.length?PLs.reduce((a,b)=>a+b,0)*1.05*(n/Math.max(1,RN.length)):(L*1.1+3)*n);m.plMax=Math.max(m.plMax,mx);if(mx>plMax){plMax=mx;plWho=RN.find(x=>x.PL===mx)?.e||null}
  if(PLs.some(x=>x>M.max))m.over++;if(M.fo){m.fib+=(+l.fo||4)*n;fibers+=(+l.fo||4)*n}if(M.x10&&PLs.some(x=>x+10>M.x10))slow++}
 const iss=[];if(need>avail)iss.push(`porte switch insufficienti (${need} necessarie, ${avail} disponibili)`);else if(avail&&need>avail*.8)iss.push('riserva porte sotto il 20%');
 if(ppP&&outlets>ppP)iss.push(`patch panel insufficienti (${outlets} punti, ${ppP} porte)`);if(poeD>poeB)iss.push(`budget PoE superato (${Math.round(poeD)} W su ${poeB} W)`);{const PB=poeBySwitch();for(const sw of sws){const w=PB.M.get(sw.id)||0;if(w>(+sw.poeB||0))iss.push(`${netName(sw)}: PoE ${Math.round(w)} W oltre il budget di ${+sw.poeB||0} W`);else if(+sw.poeB&&w>.8*sw.poeB)iss.push(`${netName(sw)}: PoE all'${Math.round(w/sw.poeB*100)} % del budget (riserva sotto il 20 %)`)}if(PB.un.length&&sws.length)iss.push(`${PB.un.length} dispositivi PoE non attestati a uno switch`)}
 if(cams&&chs&&cams>chs)iss.push(`canali NVR insufficienti (${cams} telecamere, ${chs} canali)`);if(cams&&!chs)iss.push('telecamere senza NVR');if(fibers&&odfP&&fibers>odfP)iss.push(`cassetti ottici insufficienti (${fibers} fibre, ${odfP} posizioni)`);
 for(const x of racks)if(x.used>x.cap)iss.push(`${x.r.lbl||'rack'} oltre capienza (${x.used}/${x.cap}U)`);if(upsVA&&upsVA<upsNeed)iss.push('UPS sottodimensionato');
 for(const m of Object.values(med))if(m.over)iss.push(`${m.over} tratte ${MED[m.k].n} oltre ${MED[m.k].max} m di collegamento permanente (calate e scorte comprese)`);
 return{I,outlets,direct,need,avail,ppP,poeD,poeB,cams,chs,odfP,fibers,slow,plMax,plWho,racks,rackLoad,itLoad,upsVA,upsNeed,upsSug,med,iss}}
let lastIt='';
function itSummary(){const R=itCalc(),h=`<div class="li"><span class="fx">Porte rete necessarie / disponibili</span><b class="num">${R.need} / ${R.avail}</b></div><div class="li"><span class="fx">PoE richiesto / budget</span><b class="num">${Math.round(R.poeD)} / ${Math.round(R.poeB)} W</b></div>`+
 R.racks.map(x=>`<div class="li"><span class="fx">${esc(x.r.lbl||'Rack')}</span><b class="num ${x.used>x.cap?'koc':''}">${x.used} / ${x.cap} U</b></div>`).join('')+(R.iss.length?`<p class="koc" style="font-size:13px;margin:8px 0 0">${esc(R.iss[0])}${R.iss.length>1?` (+${R.iss.length-1})`:''}</p>`:'<p class="okc" style="font-size:13px;margin:8px 0 0">Verifiche rete OK</p>');
 const h2=h+connSumHtml();if(h2!==lastIt){$('#itsum').innerHTML=h2;lastIt=h2}}

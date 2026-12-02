// Planimetria · Distribuzione trifase: fasi, squilibrio, neutro, cortocircuito trifase e fase-fase
const PH=['L1','L2','L3'];
// Icc trifase al punto di consegna: valore impostato oppure convenzionale CEI 0-21 per forniture fino a 33 kW (10 kA; oltre, impostare 15 kA)
const ik3Of=()=>{if(+SCx().ik3>0)return+SCx().ik3;// stima senza calc(): evita la ricorsione
 const Pk=pkFast()/1000,pi=PIMP.find(x=>pdisp(x)>=Pk)||100;
 return pdisp(pi)>33?15:10};
// stima rapida della potenza contemporanea senza calc() (evita la ricorsione)
const pkFast=()=>{const cp=circ.map(c=>els.filter(e=>e.k==='el'&&e.c===c.id).reduce((s,e)=>s+(+e.P||0),0)*(+c.ku||1)),n=cp.filter(x=>x>0).length,kc=+proj.kc>0?+proj.kc:(n<=1?1:n<=3?.9:n<=5?.8:n<=9?.7:.6);return cp.reduce((a,b)=>a+b,0)*kc};
// linea di alimentazione (montante) dal contatore al quadro: lunghezza lm (m) e sezione sm (mm²) in Cortocircuito
const montOf=()=>{const s=SCx(),L=+s.lm||0,S=+s.sm||0;return L>0&&S>0?{L,S,R:.0178*L/S,X:.08e-3*L}:null};
// Icc massime al quadro (conduttori freddi) e minima fase-neutro (conduttori caldi, k_t)
const ikQE1=()=>{const m=montOf(),ik=(+SCx().ik||6)*1000;return m?230/(230/ik+2*m.R)/1000:ik/1000};
const ikQE1min=()=>{const m=montOf(),ik=(+SCx().ik||6)*1000;return m?230/(230/ik+2*m.R*(+scfg().rete.kt||1.5))/1000:ik/1000};
const ik3QE=()=>{const m=montOf(),ik3=ik3Of()*1000;if(!m)return ik3/1000;const Zq=1.05*400/(Math.sqrt(3)*ik3);return 1.05*400/(Math.sqrt(3)*(Zq+Math.hypot(m.R,m.X)))/1000};
// caduta di tensione sul montante con la corrente contemporanea del quadro
const dVmont=()=>{const m=montOf();if(!m)return 0;const Pk=pkFast(),tri=circ.some(c=>c.sys==='3F')||Pk>6000,V=tri?400:230,cos=.9,sin=Math.sqrt(1-cos*cos),Ib=Pk/((tri?Math.sqrt(3):1)*V*cos);return(tri?Math.sqrt(3):2)*m.L*Ib*(.023/m.S*cos+.00008*sin)/V*100};
const supplyTri=()=>circ.some(c=>c.sys==='3F')||totals().Pk>6000;
// ripartizione delle fasi: i circuiti monofase con fase "auto" vanno sulla fase più scarica, dal più carico al meno carico
function phaseMap(useSim){const out={},load={L1:0,L2:0,L3:0},cur=c=>useSim&&SIM.S&&SIM.S.c[c.id]?SIM.S.c[c.id].I:calc(c).Ib;
 for(const c of circ){if(c.sys==='3F'){out[c.id]='3F';const i=cur(c);for(const p of PH)load[p]+=i}else if(c.sys==='DC')out[c.id]='DC'}
 const mono=circ.filter(c=>c.sys!=='3F'&&c.sys!=='DC').map(c=>({c,I:calc(c).Ib}));
 for(const x of mono.filter(x=>PH.includes(x.c.ph))){out[x.c.id]=x.c.ph;load[x.c.ph]+=x.I}
 for(const x of mono.filter(x=>!PH.includes(x.c.ph)).sort((a,b)=>b.I-a.I)){const p=PH.reduce((a,b)=>load[a]<=load[b]?a:b);out[x.c.id]=p;load[p]+=x.I}
 if(!supplyTri())for(const x of mono)out[x.c.id]='L1';return out}
// correnti di fase e di neutro (somma vettoriale a 120°, stesso fattore di potenza)
function phaseCalc(I){const L1=I.L1||0,L2=I.L2||0,L3=I.L3||0,re=L1-.5*L2-.5*L3,im=Math.sqrt(3)/2*(L2-L3),N=Math.hypot(re,im),avg=(L1+L2+L3)/3,mx=Math.max(L1,L2,L3);return{L1,L2,L3,N,avg,mx,unb:avg?(mx-avg)/avg*100:0}}
function phaseLoads(useSim,k){const M=phaseMap(useSim),I={L1:0,L2:0,L3:0},kk=k==null?1:k;
 for(const c of circ){const ph=M[c.id],i=(useSim&&SIM.S&&SIM.S.c[c.id]?SIM.S.c[c.id].I:calc(c).Ib)*kk;if(ph==='3F')for(const p of PH)I[p]+=i;else if(PH.includes(ph))I[ph]+=i}return phaseCalc(I)}
// correnti di cortocircuito: massime all'origine (per il potere di interruzione), minime a fondo linea (per la protezione su tutta la lunghezza)
function scCurrents(c){const r=calc(c),C=scfg(),U=400,u0=C.rete.u0,L=r.L||0,S=r.S||1.5,tri=c.sys==='3F',ik1=ikQE1min()*1000,ik3=ik3QE()*1000,ik1max=ikQE1()*1000,Zq=1.05*U/(Math.sqrt(3)*ik3),Rl=C.rete.kt*.0178*L/S,Xl=.08e-3*L,Zl=Math.hypot(Rl,Xl);
 const Ik3end=tri?C.rete.c*U/(Math.sqrt(3)*(Zq+Zl)):0,Ik2end=tri?Ik3end*Math.sqrt(3)/2:0,Ik1end=C.rete.c*u0/(u0/ik1+2*Rl),max=tri?ik3:ik1max,min=tri?Math.min(Ik2end,Ik1end):Ik1end;
 return{tri,Ik1o:ik1,Ik3o:tri?ik3:0,max,Ik3end,Ik2end,Ik1end,min,Zq,Zl,Im:r.In?magBand(c)[1]*r.In:0}}
const magBand=c=>{const d=devOf(c),cv=c.curve||'C';return(d&&d.bands&&d.bands[cv])||scfg().prot[cv]||[5,10]};
function fasiModal(){const M=phaseMap(false),PL=phaseLoads(false,kcOf()),T=supplyTri(),rows=circ.map(c=>({c,r:calc(c),ph:M[c.id],s:scCurrents(c)}));
 const bar=(v,mx,col)=>`<i class="bar" style="margin:4px 0 0"><i style="width:${mx?Math.min(100,v/mx*100):0}%;background:${col}"></i></i>`,mx=Math.max(1,PL.L1,PL.L2,PL.L3,PL.N),G=genInfo(),nOk=PL.N<=Math.min(...circ.filter(c=>c.sys==='3F').map(c=>calc(c).Iz),1e9);
 modal(`<h2>Distribuzione trifase e cortocircuito</h2><p class="muted" style="margin:0">${T?'Fornitura trifase 3F+N 400/230 V: i circuiti monofase si ripartiscono sulle tre fasi. Con «Automatica» la fase la sceglie il programma per bilanciare i carichi.':'Fornitura monofase: tutti i circuiti sono sulla stessa fase. La ripartizione diventa significativa con una fornitura trifase.'}</p>
 <div class="kpis">${PH.map(p=>`<div><b>${nf(PL[p])} A</b><span>fase ${p}</span>${bar(PL[p],mx,'var(--sel)')}</div>`).join('')}<div class="${T&&!nOk?'bad':''}"><b>${nf(PL.N)} A</b><span>neutro (somma vettoriale)</span>${bar(PL.N,mx,'#8a3ffc')}</div><div class="${PL.unb>20?'bad':''}"><b>${nf(PL.unb,1)} %</b><span>squilibrio sulla fase più carica</span></div><div><b>${G.cv}${G.In} A</b><span>generale dimensionato sulla fase più carica (${nf(G.Ib)} A)</span></div></div>
 <p class="muted" style="margin:6px 0 0">Correnti di progetto: Ib di ogni circuito × Kc ${fs(nf(kcOf(),2))}. Lo squilibrio oltre il 20% carica una fase e il neutro, e peggiora le cadute di tensione.</p>
 <h3>Ripartizione dei circuiti</h3><div style="overflow-x:auto"><table class="ctab" id="phtab"><thead><tr><th>Circuito</th><th>Sistema</th><th class="n">Ib</th><th>Fase</th></tr></thead><tbody>${rows.map(({c,r,ph})=>`<tr><td><span class="dot" style="background:${cCol(c.id)};border:0"></span><b>${esc(c.n)}</b> ${esc(c.name)}</td><td>${c.sys==='3F'?'trifase':c.sys==='DC'?'continua':'monofase'}</td><td class="n">${nf(r.Ib)} A</td><td>${c.sys==='3F'?'L1 L2 L3':c.sys==='DC'?'—':`<select data-ph="${c.id}" ${T?'':'disabled'}><option value="auto" ${PH.includes(c.ph)?'':'selected'}>Automatica (${ph})</option>${PH.map(p=>`<option value="${p}" ${c.ph===p?'selected':''}>${p}</option>`).join('')}</select>`}</td></tr>`).join('')}</tbody></table></div>
 ${T?'<div class="row"><button class="b" id="phfix">Fissa la ripartizione automatica</button><button class="b" id="phauto">Torna tutto in automatico</button></div>':''}
 <h3>Correnti di cortocircuito</h3><div class="kv" style="grid-template-columns:auto minmax(0,1fr) auto minmax(0,1fr)"><span>Icc fase-neutro alla consegna</span><b>${fs(SCx().ik)} kA</b><span>Icc trifase alla consegna</span><b>${T?fs(ik3Of())+' kA'+(+SCx().ik3>0?'':' (convenzionale CEI 0-21)'):'—'}</b></div>
 <div style="overflow-x:auto"><table class="ctab"><thead><tr><th>Circuito</th><th class="n">Icc max origine</th><th>Potere di interruzione</th><th class="n">Ik3 fondo</th><th class="n">Ik2 fondo</th><th class="n">Ik1 fondo</th><th class="n">Icc minima</th><th class="n">Soglia magnetica</th><th>Protezione fino in fondo</th></tr></thead><tbody>${rows.filter(x=>x.c.sys!=='DC').map(({c,r,s})=>{const icn=devOf(c).icn,okP=s.max<=icn*1000,okM=!s.Im||s.min>=s.Im;return`<tr><td><b>${esc(c.n)}</b> ${esc(c.name)}</td><td class="n">${nf(s.max/1000,2)} kA</td><td class="${okP?'okc':'koc'}">${fs(icn)} kA ${okP?'sufficiente':'insufficiente'}</td><td class="n">${s.tri?Math.round(s.Ik3end)+' A':'—'}</td><td class="n">${s.tri?Math.round(s.Ik2end)+' A':'—'}</td><td class="n">${Math.round(s.Ik1end)} A</td><td class="n">${Math.round(s.min)} A</td><td class="n">${Math.round(s.Im)} A</td><td class="${okM?'okc':'koc'}">${okM?'verificata':'no: interviene solo il termico'}</td></tr>`}).join('')}</tbody></table></div>
 <p class="muted">Icc massima all'origine per il potere di interruzione; Icc minima a fondo linea (fase-fase o fase-neutro) confrontata con la soglia magnetica massima della banda: se è inferiore il guasto lontano viene eliminato solo dal termico (CEI 64-8, 533.3). Impedenza di rete dalla Icc alla consegna, linee con R a fine guasto e X 0,08 mΩ/m.</p>`);
 $('#box').onchange=e=>{const id=+e.target.dataset.ph;if(!id)return;const b=snap();cById(id).ph=e.target.value==='auto'?'':e.target.value;push(b);lastImp='';render();fasiModal()};
 $('#box').onclick=e=>{if(e.target.id==='phfix'){const b=snap();for(const c of circ)if(c.sys!=='3F'&&c.sys!=='DC')c.ph=M[c.id];push(b);fasiModal()}if(e.target.id==='phauto'){const b=snap();for(const c of circ)c.ph='';push(b);fasiModal()}}}

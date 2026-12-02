// Planimetria · Interazione, viste, azioni, proprietà, librerie
// ——— interazione ———
function toW(ev){const r=svg.getBoundingClientRect();return{x:(ev.clientX-r.left-view.x)/view.s,y:(ev.clientY-r.top-view.y)/view.s}}
function snapP(p,ex){const tol=12/view.s;for(const w of els)if(w.k==='wall'&&w.id!==ex&&onF(w))for(const[x,y]of[[w.x1,w.y1],[w.x2,w.y2]])if(Math.hypot(p.x-x,p.y-y)<tol)return{x,y};return{x:Math.round(p.x/grid)*grid,y:Math.round(p.y/grid)*grid}}
function snapC(p,kinds){const tol=16/view.s,[sk,lk]=kinds;for(const e of els)if(e.k===sk&&!e.rk&&onF(e)&&Math.hypot(p.x-e.x,p.y-e.y)<Math.max(tol,(e.w?Math.min(e.w,e.h)/2:10*symK)))return{x:e.x,y:e.y};for(const c of els)if(c.k===lk&&onF(c))for(const q of c.pts)if(Math.hypot(p.x-q[0],p.y-q[1])<tol)return{x:q[0],y:q[1]};return{x:Math.round(p.x/grid)*grid,y:Math.round(p.y/grid)*grid}}
function hitSym(e,p){if(e.w){const a=-(e.r||0)*Math.PI/180,dx=p.x-e.x,dy=p.y-e.y,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(lx)<=e.w/2&&Math.abs(ly)<=e.h/2}return Math.hypot(p.x-e.x,p.y-e.y)<=Math.max(13*symK,9/view.s)}
function hit(p){const tol=7/view.s,R=els.filter(onF).reverse();
 if(lay.note!==false)for(const e of R)if(e.k==='note'&&Math.hypot(p.x-e.x,p.y-(e.y-21/view.s))<=13/view.s)return e;
 const ord={arch:['text','door','win',lay.furn&&'item','wall','room'],el:['el',lay.cab&&'cable','text'],it:['it',lay.link&&'link','text']}[mode].filter(Boolean);
 for(const k of ord)for(const e of R){if(e.k!==k)continue;
  if(k==='text'){if((e.m||'arch')!==mode)continue;const z=(e.z||16)/view.s;if(p.x>=e.x-4/view.s&&p.x<=e.x+e.s.length*z*.6&&p.y>=e.y-z&&p.y<=e.y+6/view.s)return e}
  else if(k==='door'||k==='win'){const q=opGeo(e);if(q&&Math.hypot(p.x-q.cx,p.y-q.cy)<=e.w/2&&segD(p,q.w).d<=q.w.t/2+tol)return e}
  else if(k==='item'){const a=-(e.r||0)*Math.PI/180,dx=p.x-e.x,dy=p.y-e.y,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);if(Math.abs(lx)<=e.w/2&&Math.abs(ly)<=e.h/2)return e}
  else if(k==='el'||k==='it'){if(!(e.rk&&rackOf(e))&&hitSym(e,p))return e}
  else if(k==='cable'||k==='link'){for(let i=1;i<e.pts.length;i++)if(sd2(p,e.pts[i-1],e.pts[i])<=Math.max(tol,4))return e}
  else if(k==='wall'){if(segD(p,e).d<=e.t/2+tol)return e}
  else if(inRoom(p,e))return e}
 return null}
function fit(){const b=bboxE(),W0=svg.clientWidth,H0=svg.clientHeight,m=60;view.s=Math.max(.1,Math.min(4,Math.min((W0-2*m)/(b[2]-b[0]||1),(H0-2*m)/(b[3]-b[1]||1))));view.x=(W0-(b[2]-b[0])*view.s)/2-b[0]*view.s;view.y=(H0-(b[3]-b[1])*view.s)/2-b[1]*view.s;render()}
function zoomAt(mx,my,f){const ns=Math.max(.08,Math.min(6,view.s*f));view.x=mx-(mx-view.x)*ns/view.s;view.y=my-(my-view.y)*ns/view.s;view.s=ns;render()}
function setTab(p){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.p===p));document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id==='p-'+p))}
$('#tabs').onclick=e=>{const b=e.target.closest('.tab');if(b)setTab(b.dataset.p)};
// ——— viste ———
$('#modes').innerHTML=MODES.map(([k,n,c])=>`<button data-m="${k}" role="tab"><i style="background:${c}"></i>${n}</button>`).join('');
$('#modes').onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
function setMode(m){if(SIM.on&&m==='arch')m='el';if(pv&&(pv.k==='cable'||pv.k==='link'))finishLine();mode=m;pv=null;
 if(sel){const e=byId(sel);if(e&&kMode(e)!==m&&!(e.rk&&m==='it'))sel=null}
 const TM=TOOLS.find(x=>Array.isArray(x)&&x[0]===tool);if(TM&&TM[4]&&TM[4]!==m)tool='sel';
 document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
 $('#tcab').classList.toggle('dim',m==='arch');if(m==='arch')closePop();else if(!$('#cabpop').hidden)fillPop();cabLabel();
 document.querySelectorAll('.t').forEach(b=>{const T=TOOLS.find(x=>Array.isArray(x)&&x[0]===b.dataset.t);b.classList.toggle('dim',!!T[4]&&T[4]!==m)});
 $('#lib-arch').style.display=m==='arch'?'':'none';$('#lib-el').style.display=m==='el'?'':'none';$('#lib-it').style.display=m==='it'?'':'none';$('#symbox').style.display=m==='arch'?'none':'';
 $('#calcb').style.display=m==='arch'?'none':'';$('#calcb').textContent=m==='el'?'Circuiti e calcoli':'Rete e calcoli';$('#cj-tav').value=proj.tav?.[m]||'';$('#cj-tav').placeholder=TAVDEF[m];
 lastImp=lastIt='';layersUI();props();saveMeta();setTool(tool);if(SIM.on){SIM.sel=null;SIM.net=null;simPanel(true);simBar();schShow()}}
function layersUI(){const L=mode==='arch'?[['furn','Arredi'],['dim','Quote'],...(floors.length>1&&fIdx(curF)>0?[['ghost','Piano sotto']]:[]),['note','Commenti']]:mode==='el'?[['furn','Arredi nel sottofondo'],['cab','Linee'],['tag','Sigle circuiti'],['lux','Illuminamento'],['zone','Zone bagno'],['note','Commenti']]:[['furn','Arredi nel sottofondo'],['link','Collegamenti'],['tag','Sigle'],['wifi','Copertura Wi-Fi'],['cam','Visuale telecamere'],['sep','Distanze dai cavi elettrici'],['note','Commenti']];
 $('#layers').innerHTML=L.map(([k,n])=>`<button data-l="${k}" class="${lay[k]?'on':''}">${n}</button>`).join('')+(mode==='arch'?'':`<label>Sottofondo<input type="range" id="bop" min="0.04" max="0.6" step="0.02" value="${baseOp}" aria-label="Opacità della pianta di sottofondo"></label>`);
 if(cmp){const st=cmpStats();$('#layers').insertAdjacentHTML('beforeend',`<label style="border-color:var(--sel);color:var(--ink)">Rev. ${esc(cmp.n)} → ora: <b style="color:#11804a">+${st.a}</b> <b style="color:#c26a00">~${st.m}</b> <b style="color:#d9392a">−${st.d}</b><button id="cmpx" style="min-height:26px;padding:0 8px;margin-left:4px">Esci</button></label>`);$('#cmpx').onclick=()=>{cmp=null;layersUI();render()}}
 const r=$('#bop');if(r)r.oninput=e=>{baseOp=+e.target.value;render()},r&&(r.onchange=saveMeta)}
$('#layers').onclick=e=>{const b=e.target.closest('button');if(!b)return;lay[b.dataset.l]=!lay[b.dataset.l];layersUI();saveMeta();render()};
function finishLine(){if(!pv||(pv.k!=='cable'&&pv.k!=='link'))return;const P=pv.pts.filter((q,i,a)=>!i||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]),k=pv.k;pv=null;if(P.length<2){render();return}
 const b=snap(),o=k==='cable'?{id:nid(),k,c:actC,ct:actCt,via:actVia,nc:actNc,dia:0,pts:P}:{id:nid(),k,med:actM,n:actN,cpr:actCpr,via:actVit,pts:P,fo:actFo,fl:curF};els.push(o);if(k==='link'){attachAuto(o);SIM.net=null;const n=o.at.length;toast(o.home?`Collegati ${n} ${n===1?'punto':'punti'} a ${netName(byId(o.home.id))}${o.at[0]&&o.at[0].pp?' · '+portTxt(o.at[0].pp)+' → '+portTxt(o.at[0].sw):''}`:'Collegamento aperto: finisci la linea su un rack, uno switch o un altro collegamento')}sel=o.id;push(b);props();render()}
function setTool(t){if(pv&&(pv.k==='cable'||pv.k==='link'))finishLine();const T=TOOLS.find(x=>Array.isArray(x)&&x[0]===t);if(T&&T[4]&&T[4]!==mode){mode=T[4];tool=t;setMode(T[4]);return}
 tool=t;pv=null;if(t!=='meas')meas=null;if(t!=='blk'&&$('#blkbox'))blkUI();document.querySelectorAll('.t').forEach(b=>b.classList.toggle('on',b.dataset.t===t));svg.classList.toggle('sel',t==='sel');
 const h=HINT[t];$('#hint span').textContent=typeof h==='string'?h:h[mode];if(['el','it','item'].includes(t))setTab('lib');render()}
$('#tools').innerHTML=TOOLS.map(x=>x==='|'?'<div class="tsep"></div>':x==='|C'?'<button class="tc" id="tcab" title="Tipo di cavo" aria-label="Scegli il tipo di cavo"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M20 12h3"/></svg><span id="tcabl">AUTO</span></button>':`<button class="t" data-t="${x[0]}" title="${x[1]} (${x[2]})" aria-label="${x[1]}"><svg viewBox="0 0 24 24">${x[3]}</svg><span>${x[2]}</span></button>`).join('');
$('#tools').onclick=e=>{if(e.target.closest('#tcab')){togglePop();return}const b=e.target.closest('.t');if(b)setTool(b.dataset.t)};
function rel(p){const r=svg.getBoundingClientRect();return{x:p.x-r.left,y:p.y-r.top}}
const SNAPK=()=>mode==='el'?['el','cable']:['it','link'];
svg.addEventListener('pointerdown',ev=>{pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
 if(pts.size===2){if(drag&&drag.b&&drag.m!=='pan')restore(drag.b);if(pv&&pv.k!=='cable'&&pv.k!=='link')pv=null;const[a,b]=[...pts.values()];drag={m:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,c0:rel({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),s0:view.s,vx:view.x,vy:view.y};render();return}
 if(pts.size>2||ev.button===2)return;svg.setPointerCapture(ev.pointerId);const p=toW(ev),b=snap();
 {const now=performance.now(),dbl=svg._lt&&now-svg._lt<400&&Math.hypot(ev.clientX-svg._lx,ev.clientY-svg._ly)<8;svg._lt=now;svg._lx=ev.clientX;svg._ly=ev.clientY;if(dbl&&pv&&!SIM.on){svg._lt=0;(pv.k==='cable'||pv.k==='link')?finishLine():(pv=null,render());return}}
 if(ev.button===1||space){drag={m:'pan',sx:ev.clientX,sy:ev.clientY,vx:view.x,vy:view.y,b};return}
 if(SIM.on){const e=hit(p);simPick(e);drag={m:'pan',sx:ev.clientX,sy:ev.clientY,vx:view.x,vy:view.y};return}
 if(tool==='cap'){const s=snapP(p);pv={k:'cap',x1:s.x,y1:s.y,x2:s.x,y2:s.y};drag={m:'draw'};render();return}
 if(tool==='blk'){placeBlk(p);return}
 if(tool==='note'){const o={id:nid(),k:'note',x:Math.round(p.x),y:Math.round(p.y),s:'',au:proj.progettista||'',ts:Date.now(),done:'0',m:mode};els.push(o);sel=o.id;push(b);setTool('sel');setTab('sel');props();render();setTimeout(()=>$('#pf-s')?.focus(),0);return}
 if(tool==='sel'){const e=hit(p);sel=e?e.id:null;
  if(!e){drag=bgMove&&bg&&mode==='arch'?{m:'bg',p,ox:bg.x,oy:bg.y}:{m:'pan',sx:ev.clientX,sy:ev.clientY,vx:view.x,vy:view.y,b}}
  else if(e.k==='wall'){const r=Math.max(10/view.s,e.t/2),end=Math.hypot(p.x-e.x1,p.y-e.y1)<r?1:Math.hypot(p.x-e.x2,p.y-e.y2)<r?2:0;
   if(end){const X=end===1?e.x1:e.x2,Y=end===1?e.y1:e.y2,L=[];for(const w of els)if(w.k==='wall'){if(Math.hypot(w.x1-X,w.y1-Y)<1)L.push([w,1]);if(Math.hypot(w.x2-X,w.y2-Y)<1)L.push([w,2])}drag={m:'end',L,id:e.id,b}}
   else drag={m:'move',p,o:JSON.parse(JSON.stringify(e)),b}}
  else if(e.k==='cable'||e.k==='link'){const vi=e.pts.findIndex(q=>Math.hypot(p.x-q[0],p.y-q[1])<9/view.s);drag=vi>=0?{m:'vtx',vi,b}:{m:'move',p,o:JSON.parse(JSON.stringify(e)),b}}
  else if(e.k==='door'||e.k==='win')drag={m:'op',b};else drag={m:'move',p,o:JSON.parse(JSON.stringify(e)),b};setTab('sel');props();render();return}
 if(tool==='wall'){const s=snapP(p);if(!pv)pv={k:'wall',x1:s.x,y1:s.y,x2:s.x,y2:s.y,sx:s.x,sy:s.y,n:0};drag={m:'draw',b};render();return}
 if(tool==='cable'||tool==='link'){const s=snapC(p,SNAPK());if(!pv)pv={k:tool,pts:[[s.x,s.y]],x2:s.x,y2:s.y};else pv.pts.push([pv.x2,pv.y2]);render();return}
 if(tool==='room'){const s=snapP(p);pv={k:'room',x1:s.x,y1:s.y,x2:s.x,y2:s.y};drag={m:'draw',b};render();return}
 if(tool==='meas'){const s=snapP(p);meas={x1:s.x,y1:s.y,x2:s.x,y2:s.y};drag={m:'meas'};render();return}
 if(tool==='door'||tool==='win'){let best=null;for(const w of els)if(w.k==='wall'&&onF(w)){const r=segD(p,w);if(r.d<=w.t/2+14/view.s&&(!best||r.d<best.r.d))best={w,r}}
  if(!best){toast('Clicca sopra un muro');return}const ww=tool==='door'?80:120,L=best.r.g.L;if(L<ww+10){toast('Muro troppo corto');return}
  const pos=Math.max(ww/2+5,Math.min(L-ww/2-5,Math.round(best.r.t/grid)*grid))/L,o={id:nid(),k:tool,wall:best.w.id,pos,w:ww,f:1,h:1,...(tool==='door'?{dt:'b'}:{wt:'f'})};els.push(o);sel=o.id;push(b);props();render();return}
 if(tool==='item'){const s=snapP(p),[n,w,h]=PRE[preset],o={id:nid(),k:'item',name:n,x:s.x,y:s.y,w,h,r:0};els.push(o);sel=o.id;push(b);props();render();return}
 if(tool==='el'){const o=mk('el',elT,snapP(p));els.push(o);sel=o.id;push(b);props();render();return}
 if(tool==='it'){const T=ITT[itT],rk=T.U>0?els.find(r=>r.k==='it'&&ITT[r.t]?.cap&&onF(r)&&hitSym(r,p)):null,o=mk('it',itT,rk?{x:rk.x,y:rk.y}:snapP(p));
  if(rk){o.rk=rk.id;els.push(o);sel=rk.id;push(b);props();render();toast(`${T.n} montato in ${rk.lbl||'rack'} (${rackUsed(rk)}/${rk.cap}U)`);return}
  els.push(o);sel=o.id;push(b);props();render();return}
 if(tool==='text'){const s=snapP(p),o={id:nid(),k:'text',x:s.x,y:s.y,s:'Etichetta',z:16,m:mode};els.push(o);sel=o.id;push(b);setTab('sel');props();render();setTimeout(()=>$('#pf-s')?.select(),0)}});
svg.addEventListener('pointermove',ev=>{if(pts.has(ev.pointerId))pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
 if(drag&&drag.m==='pinch'){if(pts.size<2)return;const[a,b]=[...pts.values()],c=rel({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),ns=Math.max(.08,Math.min(6,drag.s0*Math.hypot(a.x-b.x,a.y-b.y)/drag.d0)),wx=(drag.c0.x-drag.vx)/drag.s0,wy=(drag.c0.y-drag.vy)/drag.s0;
  view.s=ns;view.x=c.x-wx*ns;view.y=c.y-wy*ns;render();return}
 const p=toW(ev);$('#pos').textContent=`x ${m2(p.x)} · y ${m2(p.y)} m`;
 if(pv&&(pv.k==='cable'||pv.k==='link')){let s=snapC(p,SNAPK());const l=pv.pts[pv.pts.length-1];if(!ev.altKey){if(Math.abs(s.y-l[1])<Math.abs(s.x-l[0]))s.y=l[1];else s.x=l[0]}pv.x2=s.x;pv.y2=s.y;render();return}
 if(pv&&(drag?.m==='draw'||tool==='wall')){let s=snapP(p);if(pv.k==='wall'&&!ev.altKey){const dx=s.x-pv.x1,dy=s.y-pv.y1;if(Math.abs(dy)<Math.abs(dx)*.15)s.y=pv.y1;else if(Math.abs(dx)<Math.abs(dy)*.15)s.x=pv.x1}pv.x2=s.x;pv.y2=s.y;render();return}
 if(!drag)return;
 if(drag.m==='pan'){view.x=drag.vx+ev.clientX-drag.sx;view.y=drag.vy+ev.clientY-drag.sy;svg.classList.add('pan');render();return}
 if(drag.m==='meas'){const s=snapP(p);meas.x2=ev.altKey?p.x:s.x;meas.y2=ev.altKey?p.y:s.y;render();return}
 if(drag.m==='bg'){bg.x=drag.ox+p.x-drag.p.x;bg.y=drag.oy+p.y-drag.p.y;setBg();return}
 const e=byId(sel);if(!e)return;
 if(drag.m==='end'){const s=snapP(p,drag.id);for(const[w,k]of drag.L){w['x'+k]=s.x;w['y'+k]=s.y}render();return}
 if(drag.m==='vtx'){const s=snapC(p,SNAPK());e.pts[drag.vi]=[s.x,s.y];render();return}
 if(drag.m==='op'){const q=opGeo(e);if(!q)return;const r=segD(p,q.w),L=r.g.L;e.pos=Math.max(e.w/2+5,Math.min(L-e.w/2-5,Math.round(r.t/grid)*grid))/L;render();return}
 if(drag.m==='move'){const dx=Math.round((p.x-drag.p.x)/grid)*grid,dy=Math.round((p.y-drag.p.y)/grid)*grid,o=drag.o;
  if(e.k==='wall'){e.x1=o.x1+dx;e.y1=o.y1+dy;e.x2=o.x2+dx;e.y2=o.y2+dy}else if(e.k==='cable'||e.k==='link')e.pts=o.pts.map(q=>[q[0]+dx,q[1]+dy]);else if(e.k==='room'&&e.poly)e.poly=o.poly.map(q=>[q[0]+dx,q[1]+dy]);else{e.x=o.x+dx;e.y=o.y+dy;if(e.k==='it'&&e.cap)for(const c of inRack(e)){c.x=e.x;c.y=e.y}}render()}});
function up(ev){pts.delete(ev.pointerId);if(!drag)return;
 if(drag.m==='pinch'){if(pts.size<2)drag=null;return}svg.classList.remove('pan');
 if(drag.m==='bg'){saveBg();drag=null;bgPanel();return}
 if(drag.m==='meas'){drag=null;bgPanel();render();return}
 if(drag.m==='end')autoRoom(byId(drag.id));if(drag.m==='vtx'){const l=byId(sel);if(l&&l.k==='link'){attachAuto(l);SIM.net=null}}
 if(drag.m==='draw'&&pv&&pv.k==='cap'){const r=pv;pv=null;drag=null;render();capBlock(r);return}
 if(drag.m==='draw'&&pv){const{x1,y1,x2,y2}=pv;
  if(pv.k==='wall'){if(Math.hypot(x2-x1,y2-y1)>=10){const nw={id:nid(),k:'wall',x1,y1,x2,y2,t:wallT,...(newGlass?{g:true}:{})};els.push(nw);pv.n++;const closed=pv.n>1&&Math.hypot(x2-pv.sx,y2-pv.sy)<1;const r=autoRoom(nw);pv=closed||r?null:{...pv,x1:x2,y1:y2};if(r)sel=r.id}}
  else{const x=Math.min(x1,x2),y=Math.min(y1,y2),w=Math.abs(x2-x1),h=Math.abs(y2-y1);if(w>=30&&h>=30){const r={id:nid(),k:'room',x,y,w,h,c:0,name:'Stanza '+(els.filter(e=>e.k==='room').length+1)};els.unshift(r);
   if(roomWalls)for(const[a,b2,c,d]of[[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]])els.push({id:nid(),k:'wall',x1:a,y1:b2,x2:c,y2:d,t:wallT});sel=r.id}pv=null}}
 if(drag.b)push(drag.b);drag=null;props();render()}
svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
svg.addEventListener('dblclick',()=>{if(pv){(pv.k==='cable'||pv.k==='link')?finishLine():(pv=null,render())}});
svg.addEventListener('contextmenu',ev=>{ev.preventDefault();if(pv&&(pv.k==='cable'||pv.k==='link')){finishLine();return}if(pv||meas){pv=null;meas=null;render()}});
svg.addEventListener('wheel',ev=>{ev.preventDefault();const r=svg.getBoundingClientRect();
 if(ev.ctrlKey||(ev.deltaX===0&&Math.abs(ev.deltaY)>=40&&Number.isInteger(ev.deltaY))||ev.deltaMode===1)zoomAt(ev.clientX-r.left,ev.clientY-r.top,Math.exp(-ev.deltaY*(ev.deltaMode===1?.05:ev.ctrlKey?.01:.0015)));
 else{view.x-=ev.deltaX;view.y-=ev.deltaY;render()}},{passive:false});
$('#zi').onclick=()=>zoomAt(svg.clientWidth/2,svg.clientHeight/2,1.25);$('#zo').onclick=()=>zoomAt(svg.clientWidth/2,svg.clientHeight/2,.8);$('#fit').onclick=fit;
// ——— azioni ———
function del(){const e=byId(sel);if(!e)return;const b=snap();els=els.filter(x=>x.id!==sel&&!(e.k==='wall'&&x.wall===sel)&&!(x.rk&&x.rk===sel));sel=null;push(b);props();render()}
function undo(){if(!hist.length)return;fut.push(snap());restore(hist.pop());save();props();render()}
function redo(){if(!fut.length)return;hist.push(snap());restore(fut.pop());save();props();render()}
function rot(){const e=byId(sel);if(!e||!['item','el','it'].includes(e.k))return;const b=snap();e.r=((e.r||0)+90)%360;push(b);props();render()}
function copy(){const e=byId(sel);if(e){clip=JSON.stringify(e);return true}}
function paste(){if(!clip)return;const b=snap(),o=JSON.parse(clip),d=50;o.id=nid();
 if(o.k==='wall'){o.x1+=d;o.y1+=d;o.x2+=d;o.y2+=d}else if(o.k==='cable'||o.k==='link')o.pts=o.pts.map(q=>[q[0]+d,q[1]+d]);else if(o.k==='room'&&o.poly)o.poly=o.poly.map(q=>[q[0]+d,q[1]+d]);
 else if(o.k==='door'||o.k==='win'){const w=byId(o.wall);if(!w){toast('Il muro di origine non c\'è più');return}const L=wg(w).L;if(o.pos*L+o.w*1.5+30>L){toast('Non c\'è spazio su quel muro');return}o.pos+=(o.w+20)/L}
 else if(o.rk&&rackOf(o)){}else if((o.k==='el'||o.k==='it')&&CAT(o.k)[o.t]?.wall){const r=(o.r||0)*Math.PI/180;o.x+=Math.cos(r)*d;o.y+=Math.sin(r)*d}else{o.x+=d;o.y+=d}
 if(o.k==='it'&&o.cap)o.lbl='RK'+(els.filter(e=>e.k==='it'&&e.cap).length+1);
 o.fl=curF;o.k==='room'?els.unshift(o):els.push(o);clip=JSON.stringify(o);sel=o.rk&&rackOf(o)?o.rk:o.id;push(b);setTool('sel');props()}
function nudge(dx,dy){const e=byId(sel);if(!e)return;const b=snap();
 if(e.k==='wall'){e.x1+=dx;e.y1+=dy;e.x2+=dx;e.y2+=dy}else if(e.k==='cable'||e.k==='link')e.pts=e.pts.map(q=>[q[0]+dx,q[1]+dy]);else if(e.k==='room'&&e.poly)e.poly=e.poly.map(q=>[q[0]+dx,q[1]+dy]);
 else if(e.k==='door'||e.k==='win'){const q=opGeo(e);if(!q)return;const L=q.g.L;e.pos=Math.max(e.w/2,Math.min(L-e.w/2,e.pos*L+dx*q.g.ux+dy*q.g.uy))/L}else{e.x+=dx;e.y+=dy;if(e.cap)for(const c of inRack(e)){c.x=e.x;c.y=e.y}}push(b);props();render()}
function split(){const w=byId(sel);if(!w||w.k!=='wall')return;const b=snap(),mx=(w.x1+w.x2)/2,my=(w.y1+w.y2)/2,w2={...w,id:nid(),x1:mx,y1:my};w.x2=mx;w.y2=my;
 for(const o of els)if(o.wall===w.id){if(o.pos>=.5){o.wall=w2.id;o.pos=(o.pos-.5)*2}else o.pos*=2}els.push(w2);push(b);props();render();toast('Muro diviso in due')}
addEventListener('keydown',ev=>{const inF=/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName),mod=ev.ctrlKey||ev.metaKey,k=ev.key.toLowerCase();
 if($('#modal').classList.contains('on')){if(ev.key==='Escape')closeModal();return}
 if(ev.key==='Escape'&&!$('#cabpop').hidden&&!inF){closePop();return}
 if(ev.key==='Escape'&&document.querySelector('.menu:not([hidden])')){closeMenus();return}
 if(SIM.on&&!inF){if(ev.code==='Space'){space=true;svg.classList.add('pan');ev.preventDefault();return}
  if(ev.key==='Escape'){SIM.sel=null;sel=null;simPanel(true);render();return}if(k==='1'||k==='2'){setMode('el');return}if(k==='3'){setMode('it');return}
  if(ev.key==='PageUp'||ev.key==='PageDown'){ev.preventDefault();const j=fIdx(curF)+(ev.key==='PageUp'?1:-1);if(floors[j])setFloor(floors[j].id);return}if(ev.key==='?')help();if(mod)ev.preventDefault();return}
 if(mod&&k==='z'){if(inF)return;ev.preventDefault();ev.shiftKey?redo():undo();return}
 if(mod&&k==='y'){if(inF)return;ev.preventDefault();redo();return}
 if(mod&&k==='s'){ev.preventDefault();saveProject();return}
 if(inF)return;
 if(mod&&k==='c'){if(copy())toast('Copiato');return}if(mod&&k==='v'){ev.preventDefault();paste();return}if(mod&&k==='d'){ev.preventDefault();if(copy())paste();return}
 if(ev.code==='Space'){space=true;svg.classList.add('pan');ev.preventDefault();return}
 if(ev.key==='Delete'||ev.key==='Backspace'){ev.preventDefault();del();return}
 if(ev.key==='Escape'&&(tool==='blk'||tool==='cap')){setTool('sel');return}
 if(ev.key==='Escape'||ev.key==='Enter'){if(pv&&(pv.k==='cable'||pv.k==='link'))finishLine();else if(pv)pv=null;else if(meas)meas=null;else{sel=null;props()}render();return}
 const a2={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];if(a2&&sel){ev.preventDefault();const st=ev.shiftKey?grid*10:ev.altKey?1:grid;nudge(a2[0]*st,a2[1]*st);return}
 if(ev.key==='PageUp'||ev.key==='PageDown'){ev.preventDefault();const j=fIdx(curF)+(ev.key==='PageUp'?1:-1);if(floors[j])setFloor(floors[j].id);return}
 if(ev.key==='?'){help();return}if(mod)return;if(k==='q'){rot();return}if(k==='1'||k==='2'||k==='3'){setMode(MODES[+k-1][0]);return}
 const t=TOOLS.find(x=>Array.isArray(x)&&x[2].toLowerCase()===k);if(t)setTool(t[0])});
addEventListener('keyup',ev=>{if(ev.code==='Space'){space=false;svg.classList.remove('pan')}});
// ——— pannello proprietà ———
function props(){const e=byId(sel),P=$('#props');if(!e){P.innerHTML=`<h2>Nessuna selezione</h2><p class="muted" style="margin:0">${{arch:'Vista Pianta: seleziona muri, stanze, aperture e arredi.',el:'Vista Impianto elettrico: seleziona simboli e linee per cambiarne circuito, potenza e posa.',it:'Vista Rete e IT: seleziona apparati, prese dati, rack e collegamenti.'}[mode]}</p>`;return}
 const F=(id,l,v,t='number',ex='')=>`<label class="f">${l}<input id="pf-${id}" type="${t}" value="${esc(v)}" ${ex}></label>`,S=(id,l,opts,v)=>`<label class="f">${l}<select id="pf-${id}">${opts.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
 const CO=[[0,'Nessuno'],...circ.map(c=>[c.id,c.n+' · '+c.name])],dup='<button class="b" id="dup">Duplica</button>';let h='';
 if(e.k==='wall')h='<h2>Muro</h2>'+S('g','Tipo',[['0','Muratura'],['1','Parete vetrata']],e.g?'1':'0')+S('mat','Materiale (Wi-Fi)',[['','Secondo lo spessore'],...Object.entries(WMAT).map(([k,v])=>[k,v[0]+' · '+v[1]+' dB'])],e.mat||'')+F('len','Lunghezza cm',Math.round(wg(e).L),'number','min="10"')+F('t','Spessore cm',e.t,'number','min="5"')+`<div class="row"><button class="b" id="split">Dividi a metà</button>${dup}</div>`;
 else if(e.k==='room')h='<h2>Stanza</h2>'+F('name','Nome',e.name,'text','list="rn"')+(e.poly?'':F('w','Larghezza cm',e.w)+F('h','Profondità cm',e.h))+`<div class="sw">${RC.map((_,i)=>`<button data-c="${i}" class="${(e.c||0)===i?'on':''}" style="background:var(--r${i})" aria-label="Colore ${i+1}"></button>`).join('')}</div><p class="muted" style="margin:0">Superficie <b class="num">${ar(e)} m²</b> · perimetro <b class="num">${m2(rPer(e))} m</b>${e.poly?` · ${e.poly.length} lati`:''}. I muri si spostano a parte.</p>${(()=>{const x=luxRoom(e),q=x.req;return F('lux','Illuminamento richiesto lx',e.lux||'','number',`min="0" step="50" placeholder="${q?q.v+' (auto)':'nessun requisito'}"`)+`<div class="kv"><span>Apparecchi</span><b>${x.n} · ${Math.round(x.phi).toLocaleString('it-IT')} lm</b><span>Illuminamento medio</span><b>${Math.round(x.Em)} lx ${q?(x.ok?'<span class="okc">≥ '+q.v+'</span>':'<span class="koc">&lt; '+q.v+'</span>'):''}</b><span>Potenza specifica</span><b>${nf(x.wm2)} W/m²</b></div>`})()}<div class="row">${dup}</div>`;
 else if(e.k==='item')h='<h2>Arredo</h2>'+F('name','Nome',e.name,'text')+F('w','Larghezza cm',e.w)+F('h','Profondità cm',e.h)+F('r','Rotazione °',e.r||0,'number','step="15"')+`<div class="row"><button class="b" id="rot">Ruota 90°</button>${dup}</div>`;
 else if((e.k==='el'||e.k==='it')&&e.t==='mont'){h=`<h2>${e.k==='el'?'Montante elettrico':'Montante dati'}</h2>`+S('to','Collega al piano',floors.filter(f=>f.id!==(e.fl||1)).map(f=>[f.id,f.n]),e.to)+`<p class="muted" style="margin:4px 0 0">Da ${esc(fName(e.fl||1))} a ${esc(fName(e.to))}: dislivello ${m2(Math.abs(fZ(e.to)-fZ(e.fl||1)))} m, conteggiato nelle lunghezze dei circuiti che lo attraversano. Compare su tutti i piani intermedi.</p>`+F('lbl','Sigla',e.lbl||'','text')+`<div class="row">${dup}</div>`}
 else if(e.k==='el'){const T=ELT[e.t];h=`<h2>${esc(T.n)}</h2>`+S('c','Circuito',CO,e.c||0)+(e.t==='fv'?F('wp','Potenza Wp',e.wp||0,'number','min="0"'):e.t==='invf'?F('kw','Potenza kW',e.kw||0,'number','min="0" step="0.1"'):e.t==='bat'?F('kwh','Capacità kWh',e.kwh||0,'number','min="0" step="0.1"'):F('P','Potenza W',e.P||0,'number','min="0"'))
  +(LM[e.t]!=null?F('lm',e.t==='lstr'?'Flusso lm/m':'Flusso lm',e.lm??LM[e.t],'number','min="0" step="50"'):'')+F('hm','Altezza posa cm',e.hm??'','number','min="0"')+(T.sz?F('w','Larghezza cm',e.w)+F('h','Profondità cm',e.h):'')+F('lbl','Sigla / nota',e.lbl||'','text','placeholder="es. Q1.3"')+F('r','Rotazione °',e.r||0,'number','step="15"')+`<div class="row"><button class="b" id="rot">Ruota 90°</button>${dup}</div>`}
 else if(e.k==='it'){const T=ITT[e.t],rk=rackOf(e);h=`<h2>${esc(T.n)}</h2>`+(rk?`<p class="muted" style="margin:0 0 6px">Montato in <b>${esc(rk.lbl||'rack')}</b>.</p>`:'')+F('lbl',T.cap?'Nome rack':'Sigla / nota',e.lbl||'','text',T.cap?'placeholder="RK1"':'placeholder="es. SW1-12"');
  if(T.cap)h+=F('cap','Capacità U',e.cap,'number','min="4" max="52"');if(T.ports!=null)h+=F('ports','Porte',e.ports,'number','min="1"')+F('poeB','Budget PoE W',e.poeB||0,'number','min="0"');
  if(T.port!=null)h+=F('port','Porte presa',e.port,'number','min="1" max="8"');if(T.pp!=null)h+=F('pp','Porte patch',e.pp,'number','min="1"');if(T.U!=null&&T.U>0)h+=F('U','Altezza U',e.U,'number','min="1" max="10"');
  if(T.va!=null)h+=F('va','Potenza VA',e.va,'number','min="500" step="100"');if(T.P!=null)h+=F('P','Assorbimento W',e.P||0,'number','min="0"');if(T.poe!=null)h+=F('poe','PoE W',e.poe||0,'number','min="0" step="0.5"');if(isCam(e))h+=S('res','Risoluzione',Object.entries(CAMRES).map(([k,v])=>[k,v.n]),e.res||4)+F('fov','Angolo orizzontale °',camFov(e),'number','min="10" max="180"')+F('az','Direzione ° (0 = verso destra)',Math.round(camAz(e)),'number','step="15"')+S('codec','Compressione',[['h265','H.265'],['h264','H.264']],e.codec||'h265')+F('mbps','Bitrate Mbit/s (vuoto = tipico)',e.mbps||'','number','min="0.1" step="0.1"')+`<p class="muted" style="margin:0">Identificazione fino a ${nf(doriOf(e)[3].m,1)} m, riconoscimento fino a ${nf(doriOf(e)[2].m,1)} m (EN 62676-4).</p>`;if(e.t==='nvr')h+=F('ch','Canali',e.ch||16,'number','min="1"')+F('bays','Alloggiamenti dischi',e.bays||netX().bays,'number','min="1" max="16"')+F('inbw','Banda in ingresso Mbit/s',e.inbw||(e.ch||16)*10,'number','min="10"');
  if(!rk){h+=F('hm','Altezza posa cm',e.hm??'','number','min="0"')+(T.sz?F('w','Larghezza cm',e.w)+F('h','Profondità cm',e.h):'')+F('r','Rotazione °',e.r||0,'number','step="15"')+`<div class="row"><button class="b" id="rot">Ruota 90°</button>${dup}</div>`}
  else h+=`<div class="row"><button class="b" id="unrack">Estrai dal rack</button><button class="b" id="back">Torna al rack</button></div>`;
  if(T.cap){const C=inRack(e),U=rackUsed(e),RT=Object.entries(ITT).filter(([,x])=>x.U>0);h+=`<h2 style="margin-top:14px">Apparati nel rack · ${U}/${e.cap} U</h2>`+(C.length?C.map(c=>`<div class="li"><span class="fx">${esc(ITT[c.t].n)}${c.lbl?' · '+esc(c.lbl):''}</span><span class="num muted">${c.U}U</span><button class="b" data-sel="${c.id}" style="min-height:30px;padding:0 8px">Apri</button><button class="b" data-rm="${c.id}" aria-label="Rimuovi" style="min-height:30px;padding:0 8px">×</button></div>`).join(''):'<p class="muted">Vuoto: aggiungi apparati qui sotto o cliccali dentro il rack.</p>')
   +`<label class="f">Aggiungi<select id="rkadd">${RT.map(([k,x])=>`<option value="${k}">${esc(x.n)}</option>`).join('')}</select></label><div class="row"><button class="b p" id="rkgo">Monta nel rack</button></div>`}}
 else if(e.k==='cable'){const c=cById(e.c),r=c?calc(c):null,V=VIE[e.via]||VIE.tt,ct=lineCt(e,c),C=CAVI[ct],au=autoCable(e,c),isA=(e.ct||'auto')==='auto',m=C.ins==='dc'?'C':V.m[C.mc?1:0],tc=tubeChk(e),iz=c&&m?izAt(ct,c.sys||'1F',r.si,m,+e.nc||1):null;
  h='<h2>Linea elettrica</h2>'+S('c','Circuito',circ.map(c=>[c.id,c.n+' · '+c.name]),e.c)+S('ct','Cavo',[['auto','Automatico → '+short(au[0])],...Object.entries(CAVI).map(([k,x])=>[k,x.n])],e.ct||'auto')
  +`<p class="muted" style="margin:-2px 0 6px">${isA?'Scelta automatica: '+esc(au[1])+'.':esc(C.d)+(au[0]!==ct?` · Il consigliato sarebbe ${short(au[0])}.`:'')}</p>`
  +S('via','Via di posa',Object.entries(VIE).map(([k,v])=>[k,v.n]),e.via||'tt')+(V.tube?S('dia','Diametro tubo',[[0,'Automatico'+(tc?' (Ø '+tc.sug+')':'')],...Object.keys(TUBI).map(x=>[x,'Ø '+x+' mm'])],e.dia||0):'')
  +F('nc','Circuiti nella via',e.nc||1,'number','min="1" max="20"')+F('lbl','Sigla',e.lbl||'','text','placeholder="es. dorsale QE-QZ1"')
  +`<div class="kv"><span>Cavo posato</span><b>${r?esc(short(ct)+' '+r.formOf(ct)):'—'}</b><span>Metodo di posa</span>${m?`<b>${m} (IEC 60364-5-52)</b>`:`<b class="koc">non ammesso per cavi unipolari</b>`}<span>Portata in questa via</span><b>${iz?nf(iz)+' A':'—'}${r&&iz?(r.In<=iz?' <span class="okc">≥ In '+r.In+' A</span>':' <span class="koc">&lt; In '+r.In+' A</span>'):''}</b>
  ${tc?`<span>Tubo</span><b>Ø ${tc.dia} mm · ${tc.n} cavi, ingombro ${nf(tc.need)} mm ${tc.ok?'<span class="okc">OK</span>':'<span class="koc">insufficiente, min. Ø '+tc.sug+'</span>'}</b>`:''}<span>Lunghezza</span><b>${m2(plen(e.pts))} m · ${e.pts.length} vertici</b></div><div class="row">${dup}</div>`}
 else if(e.k==='link'){const mk=medOf(e),m=MED[mk],am=autoMed(e),isA=(e.med||'auto')==='auto',L=plen(e.pts)/100,Lt=L+6;h='<h2>Collegamento dati</h2>'+S('med','Cavo',[['auto','Automatico → '+MED[am[0]].n],...Object.entries(MED).map(([k,x])=>[k,x.n])],e.med||'auto')
  +`<p class="muted" style="margin:-2px 0 6px">${isA?'Scelta automatica: '+esc(am[1])+'.':esc(m.app)+(am[0]!==mk?` · Il consigliato sarebbe ${MED[am[0]].n}.`:'')}</p>`+(m.fo?S('fo','Fibre per cavo',[2,4,8,12,24,48].map(x=>[x,x+' fibre']),e.fo||4):'')
  +F('n','Cavi nella tratta',e.n||1,'number','min="1" max="96"')+S('cpr','Classe CPR',[['auto','Automatico → '+cprName(autoCpr())],...CPR],e.cpr||'auto')+S('via','Via di posa',VIT,e.via||'cf')+F('lbl','Sigla',e.lbl||'','text','placeholder="es. PP1 01-04"')
  +`<div class="kv"><span>Cavo posato</span><b>${m.n} · CPR ${cprName(cprOf(e))}</b><span>Prestazioni</span><b>${m.app}</b><span>Lunghezza</span><b>${nf(L,1)} m da disegno · ${nf(Lt,1)} m con salite e scorte</b><span>Verifica</span>${Lt>m.max?`<b class="koc">oltre ${m.max} m</b>`:m.x10&&Lt>m.x10?`<b class="koc">1 Gbit/s sì, 10 Gbit/s no (max ${m.x10} m)</b>`:`<b class="okc">entro ${m.max.toLocaleString('it-IT')} m</b>`}</div>${linkConnHtml(e)}<div class="row">${dup}</div>`}
 else if(e.k==='note')h=noteProps(e);
 else if(e.k==='text')h='<h2>Testo</h2>'+F('s','Testo',e.s,'text')+F('z','Dimensione',e.z||16,'number','min="8" max="60"');
 else{const q=opGeo(e),L=q?q.g.L:0;h=`<h2>${e.k==='door'?'Porta':'Finestra'}</h2>`+(e.k==='door'?S('dt','Tipo',DT,e.dt||'b'):S('wt','Tipo',WT,e.wt||'f'))+F('w','Larghezza cm',e.w)+F('pc','Dall\'inizio cm',Math.round(e.pos*L-e.w/2))+'<div class="row"><button class="b" id="flip">Apri dall\'altro lato</button>'+(e.k==='door'?'<button class="b" id="hinge">Sposta cardine</button>':'')+dup+'</div>'}
 if(e.k==='it')h+=devPortsHtml(e);
 P.innerHTML=h+'<div class="row"><button class="b" id="dl">Elimina</button>'+(e.k==='room'?'<button class="b" id="rblk">Salva il contenuto come blocco</button>':'')+'</div>';
 let before=null;P.onfocusin=()=>before=snap();
 P.oninput=ev=>{const i=ev.target;if(!i.id.startsWith('pf-'))return;if(i.id==='pf-patch'){const b0=snap(),v=i.value;e.patch=v?{id:+v.split(':')[0],port:v.split(':')[1]}:null;SIM.net=null;push(b0);props();render();return}if(i.id==='pf-n')e.nAuto=false;const num=i.type==='number',v=num?parseFloat(i.value):i.value,k=i.id.slice(3);if(num&&k==='lux'&&isNaN(v)){e.lux='';render();return}if(num&&!(v>0||(['r','pc','P','hm','wp','kw','kwh','poe','poeB','lm','lux'].includes(k)&&v>=0)))return;
  if(e.k==='wall'){if(k==='mat'){e.mat=v||undefined;wifiAC.k=null;wifiC={k:null,g:null}}else if(k==='g')e.g=v==='1';else if(k==='len'){const g=wg(e);for(const o of els)if(o.wall===e.id)o.pos=Math.min(1-o.w/2/v,o.pos*g.L/v);e.x2=e.x1+g.ux*v;e.y2=e.y1+g.uy*v}else e.t=v}
  else if(k==='pc'){const q=opGeo(e);if(q)e.pos=Math.max(e.w/2,Math.min(q.g.L-e.w/2,v+e.w/2))/q.g.L}
  else if(k==='c')e.c=+v;else if(k==='fo'||k==='dia'||k==='to')e[k]=+v;else e[k]=v;if(i.tagName==='SELECT'&&before){push(before);before=snap()}render()};
 P.onchange=()=>{if(before){push(before);before=snap()}if(['room','cable','link','it'].includes(e.k))props()};
 P.addEventListener('change',ev=>{if(['pf-ct','pf-med','pf-cpr','pf-via'].includes(ev.target.id)){props();render()}});
 P.onclick=ev=>{const t=ev.target,id=t.id;if(id==='dl')del();if(t.dataset.unat!=null){const b0=snap();e.at.splice(+t.dataset.unat,1);if(e.nAuto!==false)e.n=Math.max(1,e.at.length);SIM.net=null;push(b0);props();render();return}if(id==='lkat'||id==='lkre'){const b0=snap();if(id==='lkre')e.at=(e.at||[]).map(a=>({id:a.id,vi:a.vi,port:a.port}));attachAuto(e);SIM.net=null;push(b0);props();render();toast(id==='lkre'?'Porte riassegnate':`${e.at.length} punti collegati`);return}if(id==='rblk'){const P2=rPoly(e),xs=P2.map(q=>q[0]),ys=P2.map(q=>q[1]),m0=mode;capBlock({x1:Math.min(...xs),y1:Math.min(...ys),x2:Math.max(...xs),y2:Math.max(...ys)})}if(id==='rot')rot();if(id==='split')split();if(id==='dup'){copy();paste()}
  if(t.dataset.c!=null&&t.closest('.sw')){const b=snap();e.c=+t.dataset.c;push(b);props();render()}
  if(id==='flip'||id==='hinge'){const b=snap();id==='flip'?e.f=-(e.f||1):e.h=-(e.h||1);push(b);render()}
  if(t.dataset.sel){sel=+t.dataset.sel;props()}if(id==='back'){sel=e.rk;props();render()}
  if(t.dataset.rm){const b=snap();els=els.filter(x=>x.id!==+t.dataset.rm);push(b);props();render()}
  if(id==='unrack'){const b=snap(),rk=rackOf(e);delete e.rk;e.x=rk.x+(rk.w||60)/2+40;e.y=rk.y;push(b);props();render()}
  if(id==='rkgo'){const b=snap(),o=mk('it',$('#rkadd').value,{x:e.x,y:e.y});o.rk=e.id;els.push(o);push(b);props();render()}}}
// ——— librerie ———
$('#cats').innerHTML=CATS.map(c=>`<button data-c="${c}">${c}</button>`).join('');
$('#cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;markPre()}};
function markPre(){document.querySelectorAll('#cats button').forEach(b=>b.classList.toggle('on',b.dataset.c===cat));
 $('#pre').innerHTML=PRE.map((p,i)=>p[3]===cat?`<button data-i="${i}" class="${i===preset?'on':''}">${p[0]}</button>`:'').join('')}
$('#pre').onclick=e=>{const b=e.target.closest('button');if(!b)return;preset=+b.dataset.i;markPre();setTool('item')};
const icon=(kind,t)=>{const T=CAT(kind)[t],o=T.sz?{w:T.sz[0]>T.sz[1]?26:26*T.sz[0]/T.sz[1],h:T.sz[0]>T.sz[1]?26*T.sz[1]/T.sz[0]:26}:null;return `<svg viewBox="-16 -16 32 32">${o?sym(t,SC,1,o,kind):`<g transform="scale(1.05)">${sym(t,SC,1.1,null,kind)}</g>`}</svg>`};
$('#elcats').innerHTML=ELG.map(g=>`<button data-g="${g}">${g}</button>`).join('');
$('#elcats').onclick=e=>{const b=e.target.closest('button');if(b){elCat=b.dataset.g;elQ='';$('#elq').value='';markEl()}};
const palBtn=(kind,k,T,on)=>`<button data-t="${k}" class="${on?'on':''}" title="${esc(T.n)}">${icon(kind,k)}<span>${esc(T.n)}<small>${esc(T.code)}${T.P?' · '+T.P+' W':''}${T.poe?' · PoE '+T.poe+' W':''}${T.U?' · '+T.U+'U':''}</small></span></button>`;
const qm=(T,q)=>{q=q.trim().toLowerCase();return!q||(T.n+' '+T.code+' '+T.g).toLowerCase().includes(q)};
function markEl(){document.querySelectorAll('#elcats button').forEach(b=>b.classList.toggle('on',!elQ&&b.dataset.g===elCat));
 const L=Object.entries(ELT).filter(([,T])=>elQ?qm(T,elQ):T.g===elCat);$('#elpal').innerHTML=L.map(([k,T])=>palBtn('el',k,T,k===elT)).join('')||'<p class="muted">Nessun simbolo trovato.</p>'}
$('#elpal').onclick=e=>{const b=e.target.closest('button');if(!b)return;elT=b.dataset.t;markEl();setTool('el')};
$('#elq').oninput=e=>{elQ=e.target.value;markEl()};
$('#itcats').innerHTML=ITG.map(g=>`<button data-g="${g}">${g}</button>`).join('');
$('#itcats').onclick=e=>{const b=e.target.closest('button');if(b){itCat=b.dataset.g;itQ='';$('#itq').value='';markIt()}};
function markIt(){document.querySelectorAll('#itcats button').forEach(b=>b.classList.toggle('on',!itQ&&b.dataset.g===itCat));
 const L=Object.entries(ITT).filter(([,T])=>itQ?qm(T,itQ):T.g===itCat);$('#itpal').innerHTML=L.map(([k,T])=>palBtn('it',k,T,k===itT)).join('')||'<p class="muted">Nessun apparato trovato.</p>'}
$('#itpal').onclick=e=>{const b=e.target.closest('button');if(!b)return;itT=b.dataset.t;markIt();setTool('it')};
$('#itq').oninput=e=>{itQ=e.target.value;markIt()};
$('#actfo').onchange=e=>{actFo=+e.target.value};$('#actn').onchange=e=>{actN=Math.max(1,+e.target.value||1)};
$('#actcpr').onchange=e=>{actCpr=e.target.value};$('#actvit').innerHTML=VIT.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('#actvit').value=actVit;$('#actvit').onchange=e=>{actVit=e.target.value};
$('#actvia').innerHTML=Object.entries(VIE).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');$('#actvia').value=actVia;$('#actvia').onchange=e=>{actVia=e.target.value;fillPop()};$('#actnc').onchange=e=>{actNc=Math.max(1,+e.target.value||1)};
const CODE_M={c5e:'5e',c6:'CAT6',c6f:'6F/U',c6a:'6A',c6as:'6A S',om3:'OM3',om4:'OM4',os2:'OS2'};
function cabLabel(){const l=$('#tcabl');if(!l)return;l.textContent=mode==='it'?(actM==='auto'?'AUTO':CODE_M[actM]):(actCt==='auto'?'AUTO':short(actCt).replace('FTG18OM16','FTG18').replace('FG16OR16','FG16R').replace('FG16OM16','FG16M').replace('H1Z2Z2-K','SOLARE'));$('#tcab').title='Tipo di cavo: '+(mode==='it'?(actM==='auto'?'automatico':MED[actM].n):(actCt==='auto'?'automatico':CAVI[actCt].n))}
function fillPop(){const it=mode==='it';$('#pop-el').hidden=it;$('#pop-it').hidden=!it;$('#poptitle').textContent=it?'Cavo dati':'Cavo elettrico';
 if(!it){const c=cById(actC)||circ[0],au=autoCable({via:actVia},c);$('#ctlist').innerHTML=[['auto','Automatico',`Per questa via e questo circuito: ${short(au[0])}. ${au[1]}.`],...Object.entries(CAVI).map(([k,x])=>[k,x.n,x.d])].map(([k,n,d])=>`<button data-ct="${k}" class="${k===actCt?'on':''} ${k===au[0]?'rec':''}"><b>${esc(n)}</b>${esc(d)}</button>`).join('')}
 else{const am=autoMed({pts:[[0,0],[0,0]],via:actVit});$('#mdlist').innerHTML=[['auto','Automatico','Rame o fibra secondo lunghezza, armadi collegati e posa; '+(envOf()==='res'?'Cat. 6':'Cat. 6A')+' per i punti utente.'],...Object.entries(MED).map(([k,x])=>[k,x.n,x.app])].map(([k,n,d])=>`<button data-md="${k}" class="${k===actM?'on':''} ${k===am[0]?'rec':''}"><b>${esc(n)}</b>${esc(d)}</button>`).join('');
  $('#actfo-l').style.display=actM==='auto'||MED[actM].fo?'':'none';$('#actcpr').innerHTML=[['auto','Automatico → '+cprName(autoCpr())],...CPR].map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('#actcpr').value=actCpr}
 cabLabel()}
function togglePop(){const p=$('#cabpop');if(p.hidden){fillPop();p.hidden=false;$('#tcab').classList.add('on')}else closePop()}
function closePop(){$('#cabpop').hidden=true;$('#tcab')?.classList.remove('on')}
$('#popx').onclick=closePop;
$('#ctlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;actCt=b.dataset.ct;fillPop();closePop();setTool('cable');toast('Nuove linee in '+(actCt==='auto'?'cavo automatico':CAVI[actCt].n))};
$('#mdlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;actM=b.dataset.md;fillPop();closePop();setTool('link');toast('Nuovi collegamenti in '+(actM==='auto'?'cavo automatico':MED[actM].n))};
$('#drawl').onclick=()=>{closePop();setTool('cable')};$('#drawk').onclick=()=>{closePop();setTool('link')};
function autoReport(kind){const b=snap(),L=els.filter(e=>e.k===kind);if(!L.length){toast(kind==='cable'?'Nessuna linea elettrica disegnata':'Nessun collegamento disegnato');return}
 for(const l of L){if(kind==='cable')l.ct='auto';else{l.med='auto';l.cpr='auto'}}push(b);closePop();lastImp=lastIt='';props();render();
 const rows=L.map(l=>{if(kind==='cable'){const c=cById(l.c),a=autoCable(l,c);return`<tr><td>${c?`<span class="dot" style="background:${cCol(c.id)};border:0"></span>${esc(c.n+' '+c.name)}`:'—'}</td><td>${esc(VIE[l.via]?.n||'')}</td><td class="n">${m2(plen(l.pts))} m</td><td><b>${esc(CAVI[a[0]].n)}</b></td><td class="muted">${esc(a[1])}</td></tr>`}
  const a=autoMed(l);return`<tr><td>${esc(l.lbl||'Tratta '+l.id)}</td><td>${esc((VIT.find(v=>v[0]===l.via)||['',''])[1])}</td><td class="n">${m2(plen(l.pts))} m</td><td><b>${esc(MED[a[0]].n)}</b> · ${cprName(autoCpr())}</td><td class="muted">${esc(a[1])}</td></tr>`}).join('');
 modal(`<h2>Cavi assegnati in automatico</h2><p class="muted" style="margin:0">Destinazione d'uso: <b>${esc(ENVS.find(x=>x[0]===envOf())[1])}</b> (si cambia nella scheda Progetto). Ogni ${kind==='cable'?'linea':'collegamento'} resta modificabile a mano; Annulla ripristina le scelte precedenti.</p>
 <div style="overflow-x:auto"><table class="ctab"><thead><tr><th>${kind==='cable'?'Circuito':'Collegamento'}</th><th>Via di posa</th><th class="n">Lunghezza</th><th>Cavo scelto</th><th>Motivo</th></tr></thead><tbody>${rows}</tbody></table></div>`)}
$('#autoel').onclick=()=>autoReport('cable');$('#autoit').onclick=()=>autoReport('link');
$('#actc').onchange=e=>{actC=+e.target.value;fillPop()};
$('#addc').onclick=()=>{const b=snap(),id=Math.max(0,...circ.map(c=>c.id))+1;circ.push({id,n:'C'+id,name:'Nuovo circuito',sys:'1F',ku:1,cos:.9,ct:'FS17',curve:'C',diff:'auto',S:0,L:0});actC=id;push(b);lastImp='';render();calcModal()};
$('#symk').onchange=e=>{symK=+e.target.value;saveMeta();render()};

// Planimetria · Sfondo, tavole in scala, esportazioni, unifilare, illuminotecnica, file
// ——— sfondo da ricalcare ———
function setBg(){const im=$('#bgi');if(!bg||!bg.on){im.setAttribute('display','none');return}im.removeAttribute('display');if(im.getAttribute('href')!==bg.src)im.setAttribute('href',bg.src);
 im.setAttribute('x',bg.x);im.setAttribute('y',bg.y);im.setAttribute('width',bg.w);im.setAttribute('height',bg.w/bg.ar);im.style.opacity=bg.op}
function bgPanel(){const P=$('#bgp');
 if(!bg){P.innerHTML='<p class="muted" style="margin:0 0 8px">Carica la foto o la scansione di una pianta (JPG o PNG) e ridisegnala sopra.</p><label class="b file">Carica immagine<input type="file" id="bgf" accept="image/*"></label>';$('#bgf').onchange=loadBg;return}
 const ml=meas?Math.round(Math.hypot(meas.x2-meas.x1,meas.y2-meas.y1)):0;
 P.innerHTML=`<label class="f">Visibile<input type="checkbox" id="bg-on" ${bg.on?'checked':''} style="width:20px;height:20px;justify-self:start"></label>
 <label class="f">Opacità<input type="range" id="bg-op" min="0.1" max="1" step="0.05" value="${bg.op}"></label><label class="f">Larghezza cm<input type="number" id="bg-w" value="${Math.round(bg.w)}" min="10"></label>
 <label class="f">Trascina<input type="checkbox" id="bg-mv" ${bgMove?'checked':''} style="width:20px;height:20px;justify-self:start"></label>
 <p class="muted" style="margin:10px 0 4px"><b>Calibra la scala:</b> con il Metro (M) misura sull'immagine un tratto noto, poi scrivi la sua lunghezza vera.</p>
 <label class="f">Lunghezza vera<input type="number" id="bg-real" placeholder="${ml?'misurati '+ml+' cm':'prima misura'}" min="1"></label><div class="row"><button class="b p" id="bg-cal">Applica scala</button><button class="b" id="bg-rm">Rimuovi</button></div>`;
 P.oninput=ev=>{const id=ev.target.id;if(id==='bg-op')bg.op=+ev.target.value;if(id==='bg-w'&&+ev.target.value>0)bg.w=+ev.target.value;setBg()};
 P.onchange=ev=>{const id=ev.target.id;if(id==='bg-on')bg.on=ev.target.checked;if(id==='bg-mv'){bgMove=ev.target.checked;if(bgMove){setMode('arch');setTool('sel');toast('Trascina un punto vuoto della tavola per spostare l\'immagine')}}setBg();saveBg()};
 P.onclick=ev=>{const id=ev.target.id;if(id==='bg-rm'){bg=null;bgMove=false;saveBg();setBg();bgPanel()}
  if(id==='bg-cal'){const real=+$('#bg-real').value;if(!meas||!ml){toast('Prima misura un tratto con il Metro (M)');return}if(!(real>0)){toast('Scrivi la lunghezza vera in cm');return}
   const f=real/ml;bg.x=meas.x1-(meas.x1-bg.x)*f;bg.y=meas.y1-(meas.y1-bg.y)*f;bg.w*=f;meas.x2=meas.x1+(meas.x2-meas.x1)*f;meas.y2=meas.y1+(meas.y2-meas.y1)*f;setBg();saveBg();bgPanel();render();toast('Scala applicata')}}}
function loadBg(ev){const f=ev.target.files[0];if(!f)return;if(!/^image\//.test(f.type)){toast('Serve un\'immagine JPG o PNG (per un PDF, esportalo prima come immagine)');return}const r=new FileReader();
 r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,2000/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
  const b0=bboxE();bg={src:c.toDataURL('image/jpeg',.85),ar:c.width/c.height,x:b0[0],y:b0[1],w:1000,op:.5,on:true};saveBg();setBg();bgPanel();fit();toast('Immagine caricata: ora calibrala con il Metro')};img.src=r.result};r.readAsDataURL(f)}
// ——— tavola in scala ———
const PAPER={A4:[297,210],A3:[420,297],A2:[594,420],A1:[841,594],A0:[1189,841]},SCALES=[20,25,50,75,100,150,200,250,500];
let exo={fmt:'A3',ori:'o',sc:'auto',dpi:200,m:'cur'};
function sheet(o){const M=o.m&&o.m!=='cur'?o.m:mode;let[W,H]=PAPER[o.fmt];if(o.ori==='v')[W,H]=[H,W];
 const m=10,bot=48,ax=m+4,ay=m+4,aw=W-2*m-8,ah=H-2*m-bot-8,b=bboxE(),bw=b[2]-b[0],bh=b[3]-b[1];
 let sc=o.sc==='auto'?(SCALES.find(x=>bw*10/x<=aw&&bh*10/x<=ah)||SCALES[SCALES.length-1]):+o.sc;const fits=bw*10/sc<=aw+.5&&bh*10/sc<=ah+.5,k=10/sc,s=5*k;
 const date=new Date().toLocaleDateString('it-IT'),T=(x,y,t,z,wt=400,col='#15181c',anc='start')=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anc}" style="font:${wt} ${z}px Arial,sans-serif;fill:${col}">${esc(t)}</text>`,Ln=(a,b2,c,d,w=.25)=>`<line x1="${f1(a)}" y1="${f1(b2)}" x2="${f1(c)}" y2="${f1(d)}" stroke="#15181c" stroke-width="${w}"/>`;
 const bo=baseOp;if(M!=='arch')baseOp=Math.max(bo,.22);const body=build(s,EC,false,M);baseOp=bo;
 let g=`<rect width="${W}" height="${H}" fill="#fff"/><defs><clipPath id="da"><rect x="${ax}" y="${ay}" width="${aw}" height="${ah}"/></clipPath></defs>`;
 g+=`<g clip-path="url(#da)"><g transform="translate(${f1(ax+(aw-bw*k)/2-b[0]*k)} ${f1(ay+(ah-bh*k)/2-b[1]*k)}) scale(${k})">${body}</g></g>`;
 g+=`<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="none" stroke="#15181c" stroke-width=".5"/>`+Ln(m,H-m-bot,W-m,H-m-bot,.5);
 const nx=W-m-16,ny=m+16;g+=`<g transform="translate(${nx} ${ny}) rotate(${+proj.north||0})"><circle r="7" fill="none" stroke="#15181c" stroke-width=".3"/><path d="M0 -6L2.6 3L0 1.5L-2.6 3Z" fill="#15181c"/>${T(0,-8.5,'N',3.2,700,'#15181c','middle')}</g>`;
 const step=[1,2,5,10,20,50].find(x=>x*100*k>=8)||50,bx=ax+4,by=H-m-bot-8;for(let i=0;i<4;i++)g+=`<rect x="${f1(bx+i*step*100*k)}" y="${by}" width="${f1(step*100*k)}" height="1.6" fill="${i%2?'#fff':'#15181c'}" stroke="#15181c" stroke-width=".2"/>`;
 for(let i=0;i<=4;i++)g+=T(bx+i*step*100*k,by-1.2,i===4?i*step+' m':String(i*step),2,400,'#15181c','middle');
 const cw=Math.min(180,W-2*m),cx=W-m-cw,cy=H-m-bot,c5=cw/5,tav=(proj.tav?.[M]||TAVDEF[M])+(floors.length>1?' · '+fName(curF):'');
 g+=Ln(cx,cy,cx,H-m,.5)+Ln(cx,cy+15,W-m,cy+15)+Ln(cx,cy+25,W-m,cy+25)+Ln(cx,cy+35,W-m,cy+35)+Ln(cx+cw/2,cy+15,cx+cw/2,cy+35);for(let i=1;i<5;i++)g+=Ln(cx+i*c5,cy+35,cx+i*c5,H-m);
 const lab=(x,y,l,v,z=2.8,wt=400)=>T(x+2,y+3.2,l,1.8,400,'#686d73')+T(x+2,y+7.8,v||'—',z,wt);
 g+=T(cx+2,cy+4,'Progetto',1.8,400,'#686d73')+T(cx+2,cy+11.5,proj.name||'Planimetria',Math.min(5,cw/(String(proj.name||'Planimetria').length*.62)),700);
 g+=lab(cx,cy+15,'Committente',proj.cliente)+lab(cx+cw/2,cy+15,'Indirizzo',proj.indirizzo)+lab(cx,cy+25,'Tavola',tav,3,700)+lab(cx+cw/2,cy+25,'Progettista',proj.progettista);
 g+=[['Scala','1:'+sc],['Data',date],['Formato',o.fmt],['Revisione',proj.rev||'00'],['Superficie',totA()+' m²']].map(([l,v],i)=>lab(cx+i*c5,cy+35,l,v,2.6,i?400:700)).join('');
 const lw=cx-m,colW=44,rows=9,maxC=Math.floor((lw-4)/colW);let i=0;const slot=()=>{const c=Math.floor(i/rows),r=i%rows;i++;return c<maxC?[m+3+c*colW,cy+8.8+r*4.25]:null};
 const symRow=(kind,t)=>{const p=slot();if(!p)return'';const TT=CAT(kind)[t],o2=TT.sz?{w:TT.sz[0]>TT.sz[1]?6:6*TT.sz[0]/TT.sz[1],h:TT.sz[0]>TT.sz[1]?6*TT.sz[1]/TT.sz[0]:6}:null;return `<g transform="translate(${p[0]+3} ${p[1]})">${o2?sym(t,EC,.2,o2,kind):`<g transform="scale(.2)">${sym(t,EC,1,null,kind)}</g>`}</g>`+T(p[0]+8,p[1]+.7,TT.n,1.85)};
 const lineRow=(col,txt,dash)=>{const p=slot();if(!p)return'';return `<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]+6}" y2="${p[1]}" stroke="${col}" stroke-width=".5" ${dash?`stroke-dasharray="${dash}"`:''}/>`+T(p[0]+8,p[1]+.7,txt,1.85)};
 if(lw>50){let lg='';
  if(M==='el'){const used=[...new Set(els.filter(e=>e.k==='el'&&onF(e)).map(e=>e.t))].sort((a,b2)=>Object.keys(ELT).indexOf(a)-Object.keys(ELT).indexOf(b2));for(const t of used)lg+=symRow('el',t);if(lay.cab){for(const c of circ.filter(c=>els.some(e=>e.k==='cable'&&e.c===c.id))){const r=calc(c);lg+=lineRow(cCol(c.id),`${c.n} ${c.name} · ${r.cable} · ${r.prot.replace(/ ·.*$/,'')}`)}for(const v of[...new Set(els.filter(e=>e.k==='cable').map(e=>e.via||'tt'))])lg+=lineRow('#15181c',VIE[v].n,(VIE[v].dash||'').split(' ').filter(Boolean).map(x=>x*.12).join(' '))}}
  else if(M==='it'){const used=[...new Set(els.filter(e=>e.k==='it'&&!e.rk&&onF(e)).map(e=>e.t))].sort((a,b2)=>Object.keys(ITT).indexOf(a)-Object.keys(ITT).indexOf(b2));for(const t of used)lg+=symRow('it',t);if(lay.link)for(const k2 of[...new Set(els.filter(e=>e.k==='link').map(e=>medOf(e)+'|'+cprOf(e)))]){const[mk2,cp]=k2.split('|');lg+=lineRow(MED[mk2].col,`${MED[mk2].n} · CPR ${(CPR.find(x=>x[0]===cp)||CPR[2])[1]}`,MED[mk2].d?'1.5 .6':'')}}
  else for(const r of els.filter(e=>e.k==='room'&&onF(e))){const p=slot();if(!p)break;lg+=`<rect x="${p[0]}" y="${p[1]-1.6}" width="5" height="3.2" fill="${RC[r.c||0]}" stroke="#15181c" stroke-width=".15"/>`+T(p[0]+8,p[1]+.8,r.name,2.1)+T(p[0]+colW-4,p[1]+.8,ar(r)+' m²',2.1,600,'#15181c','end')}
  if(lg)g+=T(m+3,cy+5,M==='arch'?'Superfici':'Legenda',2.6,700)+lg}
 return{W,H,sc,fits,g,M}}
const svgDoc=(sh,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${sh.W} ${sh.H}">${sh.g}</svg>`;
async function raster(sh,dpi){let ppm=dpi/25.4;if(sh.W*sh.H*ppm*ppm>64e6){ppm=Math.sqrt(64e6/(sh.W*sh.H));dpi=Math.floor(ppm*25.4)}const cw=Math.round(sh.W*ppm),ch=Math.round(sh.H*ppm),img=new Image();
 await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgDoc(sh,cw,ch))});
 const c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cw,ch);x.drawImage(img,0,0,cw,ch);return{c,dpi}}
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
async function pngDpi(blob,dpi){const a=new Uint8Array(await blob.arrayBuffer()),ppm=Math.round(dpi/0.0254),ch=new Uint8Array(21),dv=new DataView(ch.buffer);dv.setUint32(0,9);ch.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);ch[16]=1;dv.setUint32(17,crc32(ch.subarray(4,17)));return new Blob([a.subarray(0,33),ch,a.subarray(33)],{type:'image/png'})}
async function makePdf(c,wmm,hmm){const w=c.width,h=c.height;let data,filter;
 if('CompressionStream' in window){const d=c.getContext('2d').getImageData(0,0,w,h).data,rgb=new Uint8Array(w*h*3);for(let i=0,j=0;i<d.length;i+=4){rgb[j++]=d[i];rgb[j++]=d[i+1];rgb[j++]=d[i+2]}
  data=new Uint8Array(await new Response(new Blob([rgb]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());filter='/FlateDecode'}
 else{data=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.95))).arrayBuffer());filter='/DCTDecode'}
 const pw=(wmm*72/25.4).toFixed(2),ph=(hmm*72/25.4).toFixed(2),enc=new TextEncoder(),parts=[],offs=[];let off=0;const add=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);off+=b.length};
 const obj=(n,s)=>{offs[n]=off;add(`${n} 0 obj\n${s}\nendobj\n`)};const info=`(${(proj.name||'Planimetria').replace(/[()\\]/g,'').replace(/[^\x20-\x7e]/g,'')})`;
 add('%PDF-1.4\n%âã\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>`);
 offs[4]=off;add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter${filter}/Length ${data.length}>>\nstream\n`);add(data);add('\nendstream\nendobj\n');
 const cs=`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;obj(5,`<</Length ${cs.length}>>\nstream\n${cs}\nendstream`);obj(6,`<</Title${info}/Producer(Planimetria)>>`);
 const xo=off;add(`xref\n0 7\n0000000000 65535 f \n${[1,2,3,4,5,6].map(n=>String(offs[n]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 7/Root 1 0 R/Info 6 0 R>>\nstartxref\n${xo}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
function dxf(){const keep=els;els=els.filter(onF);try{return dxf0()}finally{els=keep}}
function dxf0(){const L=[],p=(...a)=>L.push(...a),X=x=>(x*10).toFixed(1),Y=y=>(-y*10).toFixed(1);
 const line=(ly,x1,y1,x2,y2,col)=>p('0','LINE','8',ly,...(col?['62',String(col)]:[]),'10',X(x1),'20',Y(y1),'30','0','11',X(x2),'21',Y(y2),'31','0');
 const circle=(ly,x,y,r)=>p('0','CIRCLE','8',ly,'10',X(x),'20',Y(y),'30','0','40',(r*10).toFixed(1));
 const arc=(ly,cx,cy,r,a1,a2)=>p('0','ARC','8',ly,'10',X(cx),'20',Y(cy),'30','0','40',(r*10).toFixed(1),'50',a1.toFixed(2),'51',a2.toFixed(2));
 const text=(ly,x,y,h,s,rot=0)=>p('0','TEXT','8',ly,'10',X(x),'20',Y(y),'30','0','40',(h*10).toFixed(1),'1',String(s).replace(/[\r\n]/g,' '),'50',rot.toFixed(1),'72','1','11',X(x),'21',Y(y),'31','0','73','2');
 const rect=(ly,x,y,w,h,r=0,col)=>{const a=r*Math.PI/180,c=Math.cos(a),s=Math.sin(a),P=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]);for(let i=0;i<4;i++)line(ly,...P[i],...P[(i+1)%4],col)};
 const ang=(vx,vy)=>Math.atan2(-vy,vx)*180/Math.PI,arcW=(ly,hx,hy,lx,ly2,ex,ey,r)=>{const a1=ang(lx-hx,ly2-hy),a2=ang(ex-hx,ey-hy),d=((a2-a1)%360+360)%360;d<=180?arc(ly,hx,hy,r,a1,a2):arc(ly,hx,hy,r,a2,a1)};
 const LAYS=[['MURI',7],['VETRATE',4],['APERTURE',8],['STANZE',9],['ARREDI',8],['ELETTRICO',1],['ELETTRICO_LINEE',1],['RETE_IT',5],['RETE_CAVI',5],['QUOTE',1],['TESTI',7]];
 p('0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','4','9','$DWGCODEPAGE','3','ANSI_1252','0','ENDSEC');
 p('0','SECTION','2','TABLES','0','TABLE','2','LTYPE','70','1','0','LTYPE','2','CONTINUOUS','70','0','3','Solid line','72','65','73','0','40','0.0','0','ENDTAB','0','TABLE','2','LAYER','70',String(LAYS.length));
 for(const[n,c]of LAYS)p('0','LAYER','2',n,'70','0','62',String(c),'6','CONTINUOUS');p('0','ENDTAB','0','ENDSEC','0','SECTION','2','ENTITIES');
 for(const r of els.filter(e=>e.k==='room')){const P=rPoly(r),c=rCen(r);for(let i=0;i<P.length;i++)line('STANZE',...P[i],...P[(i+1)%P.length]);text('STANZE',c[0],c[1]-8,14,r.name);text('STANZE',c[0],c[1]+12,10,ar(r)+' m²')}
 for(const w of els.filter(e=>e.k==='wall')){const g=wg(w),ht=w.t/2,ly=w.g?'VETRATE':'MURI',ops=els.filter(o=>o.wall===w.id&&(o.k==='door'||o.k==='win')).map(o=>[o.pos*g.L-o.w/2,o.pos*g.L+o.w/2]).sort((a,b)=>a[0]-b[0]),segs=[];let s0=w.g?0:-ht;
  for(const[a,b]of ops){if(a>s0)segs.push([s0,a]);s0=Math.max(s0,b)}const e0=w.g?g.L:g.L+ht;if(e0>s0)segs.push([s0,e0]);const P=(t,sd)=>[w.x1+g.ux*t+g.nx*ht*sd,w.y1+g.uy*t+g.ny*ht*sd];
  for(const[a,b]of segs){line(ly,...P(a,-1),...P(b,-1));line(ly,...P(a,1),...P(b,1));line(ly,...P(a,-1),...P(a,1));line(ly,...P(b,-1),...P(b,1))}
  if(lay.dim&&g.L>=20)text('QUOTE',(w.x1+w.x2)/2+g.nx*(ht+18),(w.y1+w.y2)/2+g.ny*(ht+18),9,m2(g.L)+' m',(()=>{let a=-Math.atan2(g.uy,g.ux)*180/Math.PI;if(a>90.1)a-=180;if(a<-89.9)a+=180;return a})())}
 for(const o of els.filter(e=>e.k==='door'||e.k==='win')){const q=opGeo(o);if(!q)continue;const{w,g,cx,cy}=q,hw=o.w/2,hh=o.h||1,u=[g.ux*hh,g.uy*hh],ht=w.t/2,n=[g.nx*(o.f||1),g.ny*(o.f||1)],ax=cx-u[0]*hw,ay=cy-u[1]*hw,bx=cx+u[0]*hw,by=cy+u[1]*hw;
  const leaf=(X0,Y0,ex,ey,r)=>{const hx=X0+n[0]*ht,hy=Y0+n[1]*ht,lx=hx+n[0]*r,ly2=hy+n[1]*r;line('APERTURE',hx,hy,lx,ly2);arcW('APERTURE',hx,hy,lx,ly2,ex+n[0]*ht,ey+n[1]*ht,r)};
  if(o.k==='door'){const dt=o.dt||'b';if(dt==='b')leaf(ax,ay,bx,by,o.w);else if(dt==='d'){leaf(ax,ay,cx,cy,hw);leaf(bx,by,cx,cy,hw)}else{const off=dt==='s'?ht+5:0,sh=dt==='s'?-.45:-.5;line('APERTURE',ax+n[0]*off+u[0]*o.w*sh,ay+n[1]*off+u[1]*o.w*sh,bx+n[0]*off+u[0]*o.w*sh,by+n[1]*off+u[1]*o.w*sh)}}
  else{for(const k of[-.5,0,.5])line('APERTURE',ax+g.nx*w.t*k,ay+g.ny*w.t*k,bx+g.nx*w.t*k,by+g.ny*w.t*k);if(o.wt==='p'){leaf(ax,ay,cx,cy,hw);leaf(bx,by,cx,cy,hw)}}}
 if(lay.furn)for(const i of els.filter(e=>e.k==='item')){/rotondo|Pianta|Sedia ufficio|Distributore/.test(i.name)?circle('ARREDI',i.x,i.y,i.w/2):rect('ARREDI',i.x,i.y,i.w,i.h,i.r||0);text('ARREDI',i.x,i.y,Math.min(8,i.w/Math.max(4,i.name.length)*1.6),i.name,0)}
 for(const c of els.filter(e=>e.k==='cable'))for(let i=1;i<c.pts.length;i++)line('ELETTRICO_LINEE',...c.pts[i-1],...c.pts[i],DXC[(c.c-1)%8]);
 for(const l of els.filter(e=>e.k==='link'))for(let i=1;i<l.pts.length;i++)line('RETE_CAVI',...l.pts[i-1],...l.pts[i]);
 for(const e of els.filter(e=>e.k==='el'||e.k==='it')){if(e.rk&&rackOf(e))continue;const T=CAT(e.k)[e.t];if(!T)continue;const ly=e.k==='el'?'ELETTRICO':'RETE_IT';if(e.w)rect(ly,e.x,e.y,e.w,e.h,e.r||0);else circle(ly,e.x,e.y,9*symK);text(ly,e.x,e.y,4.5*symK,T.code);
  const c=e.k==='el'?cById(e.c):null,tg=T.cap?`${e.lbl||'RK'} ${rackUsed(e)}/${e.cap}U`:[c?c.n:'',e.lbl||''].filter(Boolean).join(' ');if(tg)text(ly,e.x+14*symK,e.y-12*symK,5*symK,tg)}
 for(const t of els.filter(e=>e.k==='text'))text('TESTI',t.x,t.y,(t.z||16)*.8,t.s);
 p('0','ENDSEC','0','EOF');const s=L.join('\r\n')+'\r\n',b=new Uint8Array(s.length);for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);b[i]=c<256?c:63}return b}
function zipN(files){const enc=new TextEncoder(),parts=[],cds=[];let off=0;
 for(const f of files){const fn=enc.encode(f.name),b=f.bytes,crc=crc32(b),lh=new Uint8Array(30+fn.length),dv=new DataView(lh.buffer);dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x0800,true);dv.setUint16(12,0x21,true);dv.setUint32(14,crc,true);dv.setUint32(18,b.length,true);dv.setUint32(22,b.length,true);dv.setUint16(26,fn.length,true);lh.set(fn,30);
  const cd=new Uint8Array(46+fn.length),cv=new DataView(cd.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);cv.setUint16(14,0x21,true);cv.setUint32(16,crc,true);cv.setUint32(20,b.length,true);cv.setUint32(24,b.length,true);cv.setUint16(28,fn.length,true);cv.setUint32(42,off,true);cd.set(fn,46);
  parts.push(lh,b);cds.push(cd);off+=lh.length+b.length}
 const cdl=cds.reduce((a,c)=>a+c.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,cdl,true);ev.setUint32(16,off,true);return new Blob([...parts,...cds,end],{type:'application/zip'})}
function zip(name,bytes){return zipN([{name,bytes}])}
const slug=()=>(proj.name||'planimetria').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'planimetria';
async function saveFile(name,data,kind){if(DL){try{await DL.save({filename:name,data});toast('File pronto: '+name);return true}catch(e){if(e&&(e.code==='declined'))return false;if(e&&e.code==='rate_limited'){toast('Attendi un attimo e riprova');return false}}}
 if(kind==='text'&&typeof data==='string'){modal(`<h2>${esc(name)}</h2><p class="muted">Lo scaricamento diretto non è disponibile in questa vista: copia il contenuto e salvalo in un file con questo nome.</p><textarea id="ta" spellcheck="false">${esc(data)}</textarea><div class="row"><button class="b p" id="cpt">Copia</button></div>`);$('#cpt').onclick=async()=>{try{await navigator.clipboard.writeText($('#ta').value);toast('Copiato')}catch(e){$('#ta').select()}};return false}
 if(kind==='png'){const url=URL.createObjectURL(data);modal(`<h2>Immagine pronta</h2><p class="muted">Scaricamento diretto non disponibile qui: tasto destro sull'immagine → Salva immagine con nome.</p><img src="${url}" alt="Tavola esportata">`);return false}
 toast('Scaricamento non disponibile in questa vista: apri la pagina su claude.ai da computer');return false}
function exportModal(){const fo=(id,l,opts,v)=>`<label class="f">${l}<select id="${id}">${opts.map(([a,b])=>`<option value="${a}" ${String(a)===String(v)?'selected':''}>${b}</option>`).join('')}</select></label>`;
 modal(`<h2>Esporta tavola</h2><p class="muted" style="margin:0">Una tavola per vista: pianta, impianto elettrico o rete, con cornice, cartiglio, legenda, nord e scala grafica. Nelle tavole impiantistiche la pianta resta in trasparenza.</p><div class="exg"><div>
 ${fo('ex-m','Tavola',[['cur','Vista corrente'],['arch','Pianta'],['el','Impianto elettrico'],['it','Rete e IT']],exo.m)}${fo('ex-fmt','Formato',Object.keys(PAPER).map(k=>[k,k+' ('+PAPER[k].join('×')+' mm)']),exo.fmt)}${fo('ex-ori','Orientamento',[['o','Orizzontale'],['v','Verticale']],exo.ori)}
 ${fo('ex-sc','Scala',[['auto','Automatica'],...SCALES.map(x=>[x,'1:'+x])],exo.sc)}${fo('ex-dpi','Risoluzione',[[150,'150 dpi'],[200,'200 dpi'],[300,'300 dpi']],exo.dpi)}
 <p id="ex-info" class="muted"></p>
 <div class="row"><button class="b p" data-x="pdf">Scarica PDF</button><button class="b" data-x="png">PNG</button><button class="b" data-x="svg">SVG vettoriale</button></div>
 <div class="row"><button class="b" data-x="dxf">DXF per AutoCAD (.zip)</button></div>
 <p class="muted">Stampa al 100% (senza adattamento) per mantenere la scala. Il DXF contiene tutte le viste su livelli separati, in millimetri.</p>
 <p class="muted">Cartiglio: committente, tavola e progettista nella scheda <b>Progetto</b>.</p></div>
 <div class="prev"><img id="ex-prev" alt="Anteprima della tavola"></div></div>`);
 const upd=()=>{exo={m:$('#ex-m').value,fmt:$('#ex-fmt').value,ori:$('#ex-ori').value,sc:$('#ex-sc').value,dpi:+$('#ex-dpi').value};const sh=sheet(exo);
  $('#ex-prev').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgDoc(sh,sh.W*2,sh.H*2));
  $('#ex-info').innerHTML=`Scala <b>1:${sh.sc}</b> su ${exo.fmt} ${exo.ori==='o'?'orizzontale':'verticale'}. `+(sh.fits?'<span class="okc">Il disegno entra nel foglio.</span>':'<span class="koc">Il disegno non entra: scegli una scala più piccola o un formato più grande.</span>')};
 $('#box').onchange=e=>{if(e.target.id.startsWith('ex-'))upd()};upd();
 $('#box').onclick=async e=>{const x=e.target.dataset.x;if(!x)return;const sh=sheet(exo),nm=`${slug()}-${{arch:'pianta',el:'elettrico',it:'rete'}[sh.M]}-${exo.fmt}-1_${sh.sc}`;e.target.disabled=true;const old=e.target.textContent;e.target.textContent='Preparazione…';
  try{if(x==='svg')await saveFile(nm+'.svg',svgDoc(sh,sh.W+'mm',sh.H+'mm'),'text');
   else if(x==='dxf')await saveFile(slug()+'-dxf.zip',zip(slug()+'.dxf',dxf()));
   else{const r=await raster(sh,exo.dpi);if(r.dpi<exo.dpi)toast(`Risoluzione ridotta a ${r.dpi} dpi per questo formato`);
    if(x==='png'){const bl=await new Promise(res=>r.c.toBlob(res,'image/png'));await saveFile(nm+'.png',await pngDpi(bl,r.dpi),'png')}else await saveFile(nm+'.pdf',await makePdf(r.c,sh.W,sh.H))}}
  catch(err){toast('Esportazione non riuscita: prova una risoluzione più bassa')}e.target.disabled=false;e.target.textContent=old}}
// ——— schema unifilare ———
function unifSheet(){const C=circ.map(c=>({c,r:calc(c)})),n=C.length,cw=36,lab=44,sup=46,need=24+lab+sup+n*cw+12,fmt=['A3','A2','A1','A0'].find(f=>PAPER[f][0]>=need)||'A0',[W,H]=PAPER[fmt],m=10,bot=36;
 const T=(x,y,t,z,wt=400,anc='start',col='#15181c')=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anc}" style="font:${wt} ${z}px Arial,sans-serif;fill:${col}">${esc(t)}</text>`,Ln=(a,b,c,d,w=.35,col='#15181c',da='')=>`<line x1="${f1(a)}" y1="${f1(b)}" x2="${f1(c)}" y2="${f1(d)}" stroke="${col}" stroke-width="${w}" ${da?`stroke-dasharray="${da}"`:''}/>`;
 const cut=(t,k)=>t.length>k?t.slice(0,k-1)+'…':t,Tt=totals(),SC=SCx(),tri=circ.some(c=>c.sys==='3F')||Tt.Pc>6000,IbG=tri?Tt.Ib3:Tt.Ib1,InG=STD.find(x=>x>=IbG&&x>=16)||125;
 const brk=(x,y,df,pl,col='#15181c')=>Ln(x,y,x,y+5,.35,col)+Ln(x-1.4,y+3.6,x+1.4,y+6.4,.35,col)+Ln(x+1.4,y+3.6,x-1.4,y+6.4,.35,col)+Ln(x,y+13,x-4.5,y+6.2,.45,col)+Ln(x,y+13,x,y+20,.35,col)+(df?`<ellipse cx="${f1(x-2)}" cy="${f1(y+9.6)}" rx="5.4" ry="2" fill="none" stroke="${col}" stroke-width=".3"/>`:'')+[...Array(pl)].map((_,i)=>Ln(x-1.3,y+17.8-i*.8,x+1.3,y+16.6-i*.8,.3,col)).join('');
 let g=`<rect width="${W}" height="${H}" fill="#fff"/><rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="none" stroke="#15181c" stroke-width=".5"/>`;
 g+=T(m+6,m+12,'Schema unifilare · Quadro elettrico generale QE',6,700)+T(m+6,m+19,`${proj.name||'Progetto'} · sistema ${SC.sys} · ${tri?'3F+N 400 V':'1F+N 230 V'} · Icc al punto di consegna ${fs(SC.ik)} kA · potenza di calcolo ${nf(Tt.Pc/1000,2)} kW`,3,400,'start','#686d73');
 const yb=m+72,xs=m+6+lab+18,x0=m+6+lab+sup,xe=x0+n*cw;
 g+=`<rect x="${xs-9}" y="${m+28}" width="18" height="9" fill="none" stroke="#15181c" stroke-width=".35"/>`+T(xs,m+34,'kWh',3,700,'middle')+T(xs+12,m+31,'Contatore / POD',2.4)+T(xs+12,m+35,`Pot. impegnata ${Tt.pimp?fs(Tt.pimp)+' kW':'—'}`,2.3,400,'start','#686d73');
 g+=Ln(xs,m+37,xs,yb-26)+brk(xs,yb-26,false,tri?4:2)+Ln(xs,yb-6,xs,yb)+T(xs+5,yb-17,`Generale MT ${tri?'4P':'2P'} C${InG}`,2.4,700)+T(xs+5,yb-13.6,`${fs(pdi)} kA · Ib ${nf(IbG)} A`,2.2,400,'start','#686d73');
 g+=`<rect x="${xs-22}" y="${yb-17}" width="8" height="6" fill="none" stroke="#15181c" stroke-width=".3"/>`+Ln(xs-14,yb-14,xs,yb-14,.3)+T(xs-18,yb-8,'SPD T2',2,400,'middle');
 g+=Ln(xs,yb,xe,yb,1.1);
 const PHM=phaseMap(false),rows=[['Circuito',x=>x.c.n,1],['Descrizione',x=>cut(x.c.name,20)],['Fase',x=>PHM[x.c.id]==='3F'?'L1 L2 L3':PHM[x.c.id]||'—'],['Protezione',x=>x.c.sys==='DC'?'Fusibili gPV '+x.r.In+' A':`${x.r.diff!=='none'?'MTD':'MT'} ${x.c.sys==='3F'?'4P':'1P+N'} ${x.c.curve||'C'}${x.r.In||'—'}`],['Differenziale',x=>x.r.dtxt.replace(' · ',' ')],['Cavo',x=>x.r.cable,0,2],['Posa',x=>x.r.meth],
  ['Pc · Ib',x=>`${Math.round(x.r.Pc)} W · ${nf(x.r.Ib)} A`],['In · Iz',x=>`${x.r.In||'—'} A · ${nf(x.r.Iz)} A`],['L max · ΔV',x=>`${x.r.L?nf(x.r.L):'—'} m · ${x.r.dV==null?'—':nf(x.r.dV,2)+'%'}`],['Icc fondo linea',x=>x.r.Icm?Math.round(x.r.Icm)+' A':'—'],['Verifica',x=>x.r.iss.length?'da rivedere':'OK',1]];
 const yt=yb+64,rh=6.4,tw=lab+sup+n*cw;let y=yt;
 g+=`<rect x="${m+6}" y="${yt}" width="${tw}" height="${rows.reduce((a,r)=>a+(r[3]?rh*1.6:rh),0)}" fill="none" stroke="#15181c" stroke-width=".3"/>`;
 for(const[l,f,b,h2]of rows){const h=h2?rh*1.6:rh;g+=T(m+8,y+h/2+1,l,2.3,600)+Ln(m+6,y+h,m+6+tw,y+h,.15,'#9aa0a6');
  C.forEach((x,i)=>{const cx=x0+i*cw+cw/2,v=String(f(x)),col=l==='Verifica'?(x.r.iss.length?'#d9392a':'#11804a'):'#15181c';if(h2&&v.includes(' + ')){const[a,bb]=v.split(' + ');g+=T(cx,y+h/2-.6,a+' +',2.1,400,'middle')+T(cx,y+h/2+2.6,bb,2.1,400,'middle')}else g+=T(cx,y+h/2+1,cut(v,24),b?2.5:2.1,b?700:400,'middle',col)});y+=h}
 g+=Ln(x0,yt,x0,y,.15,'#9aa0a6');C.forEach((x,i)=>{g+=Ln(x0+(i+1)*cw,yt,x0+(i+1)*cw,y,.15,'#9aa0a6')});
 C.forEach((x,i)=>{const cx=x0+i*cw+cw/2,col=cCol(x.c.id);g+=Ln(cx,yb,cx,yb+4)+brk(cx,yb+4,x.r.diff!=='none',x.c.sys==='3F'?4:x.c.sys==='DC'?2:2)+Ln(cx,yb+24,cx,yb+52,.5,col);
  g+=`<g transform="translate(${f1(cx+2.4)} ${f1(yb+50)}) rotate(-90)">${T(0,0,cut(x.r.cable,30),2,400,'start','#15181c')}</g>`+T(cx+3.5,yb+13,`${x.c.curve||'C'}${x.r.In||''}`,2.6,700)+(x.r.diff!=='none'?T(cx+3.5,yb+16.4,x.r.diff.replace(/^([A-Z]+)(\d+)$/,'$2 mA $1'),2,400,'start','#686d73'):'');
  g+=`<circle cx="${f1(cx)}" cy="${f1(yb+54)}" r="1.6" fill="#fff" stroke="#15181c" stroke-width=".35"/>`+T(cx,yb+60.5,x.c.n,2.8,700,'middle',col)});
 const cwd=Math.min(170,W-2*m),cx2=W-m-cwd,cy=H-m-bot;g+=`<rect x="${cx2}" y="${cy}" width="${cwd}" height="${bot}" fill="#fff" stroke="#15181c" stroke-width=".5"/>`+Ln(cx2,cy+14,W-m,cy+14,.25)+Ln(cx2,cy+25,W-m,cy+25,.25);
 const lb=(x,yy,l,v,z=2.7,wt=400)=>T(x+2,yy+3.2,l,1.8,400,'start','#686d73')+T(x+2,yy+7.6,v||'—',z,wt);
 g+=lb(cx2,cy,'Progetto',proj.name||'Planimetria',4.2,700)+lb(cx2,cy+14,'Tavola','Schema unifilare QE',3,700)+lb(cx2+cwd/2,cy+14,'Progettista',proj.progettista)+[['Data',new Date().toLocaleDateString('it-IT')],['Formato',fmt],['Revisione',proj.rev||'00'],['Circuiti',String(n)]].map(([l,v],i)=>lb(cx2+i*cwd/4,cy+25,l,v,2.5)).join('');
 g+=T(m+6,H-m-4,'Predimensionamento: verificare coordinamento e selettività con i dati del costruttore (CEI 64-8).',2.2,400,'start','#686d73');
 return{W,H,g,fmt,sc:'—',fits:true,M:'unif'}}
function unifModal(){if(!circ.length){toast('Nessun circuito');return}const sh=unifSheet();modal(`<h2>Schema unifilare</h2><p class="muted" style="margin:0">Generato dai circuiti: generale, protezioni, differenziali, cavi e verifiche. Formato ${sh.fmt} scelto in base al numero di circuiti.</p>
 <div class="prev" style="background:var(--g1);border-radius:10px;padding:12px;margin-top:12px"><img id="un-prev" alt="Anteprima dello schema unifilare"></div>
 <div class="row"><button class="b p" id="un-pdf">Scarica PDF</button><button class="b" id="un-svg">SVG vettoriale</button><button class="b" id="un-png">PNG</button></div>`);
 $('#un-prev').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgDoc(sh,sh.W*2,sh.H*2));const nm=slug()+'-unifilare-QE';
 const go=async(btn,f)=>{btn.disabled=true;const t=btn.textContent;btn.textContent='Preparazione…';try{await f()}catch(e){toast('Esportazione non riuscita')}btn.disabled=false;btn.textContent=t};
 $('#un-pdf').onclick=e=>go(e.target,async()=>{const r=await raster(sh,200);await saveFile(nm+'.pdf',await makePdf(r.c,sh.W,sh.H))});
 $('#un-svg').onclick=e=>go(e.target,async()=>saveFile(nm+'.svg',svgDoc(sh,sh.W+'mm',sh.H+'mm'),'text'));
 $('#un-png').onclick=e=>go(e.target,async()=>{const r=await raster(sh,200),bl=await new Promise(res=>r.c.toBlob(res,'image/png'));await saveFile(nm+'.png',await pngDpi(bl,r.dpi),'png')})}
// ——— illuminotecnica ———
function luxModal(){const R=els.filter(e=>e.k==='room').sort((a,b)=>fIdx(a.fl||1)-fIdx(b.fl||1));
 const rows=R.map(r=>{const x=luxRoom(r),q=x.req;return`<tr data-r="${r.id}"><td><b>${esc(r.name)}</b>${floors.length>1?`<br><small class="muted">${esc(fName(r.fl||1))}</small>`:''}</td><td class="n">${nf(x.A)}</td><td class="n">${x.n}</td><td class="n">${Math.round(x.phi).toLocaleString('it-IT')}</td><td class="n">${nf(x.k,2)}</td><td class="n">${nf(x.CU,2)}</td>
  <td class="n"><b>${Math.round(x.Em)}</b></td><td><input class="sm" type="number" min="0" step="50" data-k="lux" value="${r.lux||''}" placeholder="${q&&!(+r.lux>0)?q.v:'—'}"></td><td>${q?(x.ok?'<span class="okc">OK</span>':`<span class="koc">mancano ${Math.max(0,Math.round(q.v-x.Em))} lx</span>`):'<span class="muted">nessun requisito</span>'}</td><td class="n">${nf(x.wm2)}</td></tr>`}).join('');
 modal(`<h2>Illuminotecnica</h2><p class="muted" style="margin:0">Metodo del flusso totale: Em = Φ · CU · MF / A, con indice del locale k = a·b / (hu·(a+b)), piano di lavoro a 0,80 m e altezza netta del piano. Requisiti medi da UNI EN 12464-1 in base al nome della stanza, modificabili.</p>
 <label class="f" style="max-width:360px;margin-top:10px">Fattore di manutenzione<input id="mf" type="number" min="0.5" max="1" step="0.05" value="${MF}"></label>
 <div style="overflow-x:auto"><table class="ctab" id="luxt"><thead><tr><th>Stanza</th><th class="n">Area m²</th><th class="n">Apparecchi</th><th class="n">Flusso lm</th><th class="n">k</th><th class="n">CU</th><th class="n">Em lx</th><th>Richiesto lx</th><th>Verifica</th><th class="n">W/m²</th></tr></thead><tbody>${rows||'<tr><td colspan="10" class="muted">Nessuna stanza.</td></tr>'}</tbody></table></div>
 <p class="muted">Valori medi indicativi: per uniformità, abbagliamento (UGR) e resa del colore serve un calcolo illuminotecnico con le fotometrie degli apparecchi. Il flusso di ogni apparecchio si modifica selezionandolo.</p>`);
 $('#luxt').onchange=ev=>{const i=ev.target,tr=i.closest('tr[data-r]');if(!tr)return;const r=byId(+tr.dataset.r),b=snap(),v=parseFloat(i.value);r.lux=v>0?v:'';push(b);render();luxModal()};
 $('#mf').onchange=e=>{const v=+e.target.value;if(v>=.5&&v<=1){MF=v;saveMeta();render();luxModal()}}}
// ——— file progetto ———
const projJson=()=>JSON.stringify({app:'planimetria',v:10,proj,els,uid,circ,floors,blk:BLK},null,1);
function saveProject(){saveFile(slug()+'.json',projJson(),'text')}
function loadProject(o){if(SIM.on)simExit();const b=snap();if(Array.isArray(o.blk)){for(const x of o.blk)if(!BLK.some(y=>y.n===x.n))BLK.push(x);saveBlk()}if(!Array.isArray(o.els))throw 0;els=o.els;uid=o.uid||Math.max(0,...els.map(e=>e.id))+1;circ=o.circ&&o.circ.length?o.circ:defCirc();floors=o.floors&&o.floors.length?o.floors:[{id:1,n:'Piano terra',h:300,hc:270}];curF=floors[0].id;migrate();if(o.proj)proj=normProj({...proj,...o.proj});else if(o.pname)proj.name=o.pname;
 push(b);sel=null;saveMeta();floorUI();projUI();lastImp=lastIt='';props();fit();toast('Progetto aperto')}
const normProj=p=>{if(!p.tav||typeof p.tav!=='object')p.tav={arch:p.tavola||'',el:'',it:''};delete p.tavola;return p};
$('#openf').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{loadProject(JSON.parse(t))}catch(err){toast('File non valido')}});e.target.value=''};
$('#savef').onclick=saveProject;
function modal(h){$('#box').innerHTML=h+'<div class="row" style="justify-content:flex-end"><button class="b" id="mx">Chiudi</button></div>';$('#box').onchange=null;$('#box').onclick=null;$('#modal').classList.add('on');$('#mx').onclick=closeModal}
function closeModal(){$('#modal').classList.remove('on')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal();if(e.target.id==='mx')closeModal()});
function help(){const K=[['Vista Pianta / Elettrico / Rete','1 / 2 / 3'],['Piano sopra / sotto','PagSu / PagGiù'],['Seleziona','V'],['Muro','W'],['Stanza','R'],['Porta','D'],['Finestra','F'],['Arredo','A'],['Simbolo elettrico','E'],['Linea elettrica','L'],['Apparato o punto rete','I'],['Collegamento dati','K'],['Testo','T'],['Commento','N'],['Simulazione: pausa o avvio','pulsante ▶ nella barra'],['Metro','M'],['Annulla / Ripeti','Ctrl+Z / Ctrl+Shift+Z'],['Salva file progetto','Ctrl+S'],['Copia / Incolla','Ctrl+C / Ctrl+V'],['Duplica','Ctrl+D'],['Elimina','Canc'],['Ruota 90°','Q'],['Sposta di 1 passo griglia','Frecce'],['Sposta di 10 passi / di 1 cm','Maiusc / Alt + Frecce'],['Finisci muro, linea o misura','Invio · Esc · doppio clic'],['Angolo libero','Alt mentre disegni'],['Sposta la vista','Spazio + trascina'],['Zoom','Rotella · Ctrl+rotella · pizzico']];
 modal(`<h2 style="margin-bottom:12px">Scorciatoie</h2><div class="keys">${K.map(([a,b])=>`<div><span>${a}</span><kbd>${b}</kbd></div>`).join('')}</div>`)}
$('#help').onclick=help;$('#calcb').onclick=()=>mode==='it'?itModal():calcModal();$('#calcb2').onclick=calcModal;$('#calcb3').onclick=itModal;$('#expb').onclick=exportModal;
$('#new').onclick=()=>{modal(`<h2>Nuovo progetto</h2><p class="muted" style="margin:0">Il progetto attuale resta recuperabile con Annulla; per conservarlo usa prima Salva.</p><div class="tpl">
 <button data-t="empty"><b>Foglio vuoto</b><span>Parti da zero: chiudi un perimetro di muri e la stanza si crea da sola.</span></button>
 <button data-t="office"><b>Ufficio completo</b><span>14 × 9 m, 16 postazioni. Impianto elettrico con 6 circuiti e rete con rack 42U, switch PoE, 32 punti dati, Wi-Fi e videosorveglianza.</span></button>
 <button data-t="home"><b>Bilocale</b><span>9 × 6 m: soggiorno con cucina, camera, bagno.</span></button></div>`);
 $('.tpl').onclick=ev=>{const t=ev.target.closest('button')?.dataset.t;if(!t)return;const b=snap();sel=null;floors=[{id:1,n:'Piano terra',h:300,hc:270}];curF=1;
  if(t==='empty'){els=[];circ=defCirc();proj.name='Nuovo progetto'}else if(t==='office'){office();proj.name='Ufficio open space';cat='Ufficio'}else{sample();proj.name='Bilocale';cat='Casa'}
  floorUI();projUI();saveMeta();push(b);closeModal();markPre();lastImp=lastIt='';props();setMode('arch');setTool(t==='empty'?'wall':'sel');fit()}};
$('#undo').onclick=undo;$('#redo').onclick=redo;$('#dxfb').onclick=()=>{closeMenus();dxfModal()};

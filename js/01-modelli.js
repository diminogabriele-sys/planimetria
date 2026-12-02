// Planimetria · Stanze automatiche e progetti di esempio
// ——— stanze automatiche ———
function offPoly(P,d){if(!d)return P;const go=sg=>{const n=P.length,L=P.map((p,i)=>{const q=P[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,ox=-dy/l*d*sg,oy=dx/l*d*sg;return[[p[0]+ox,p[1]+oy],[q[0]+ox,q[1]+oy]]});
 return P.map((_,i)=>{const A=L[(i-1+n)%n],B=L[i],x1=A[0][0],y1=A[0][1],x2=A[1][0],y2=A[1][1],x3=B[0][0],y3=B[0][1],x4=B[1][0],y4=B[1][1],den=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4);
  if(Math.abs(den)<1e-9)return[x3,y3];const t=((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/den;return[f1(x1+t*(x2-x1)),f1(y1+t*(y2-y1))]})};
 const a=go(1),b=go(-1);return Math.abs(pArea(a))<Math.abs(pArea(b))?a:b}
function autoRoom(w){if(!autoRooms||!w)return null;const K=(x,y)=>Math.round(x)+','+Math.round(y),adj=new Map(),pt=new Map(),add=(a,b)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)};
 for(const x of els)if(x.k==='wall'&&x.id!==w.id&&(x.fl||1)===(w.fl||curF)){const a=K(x.x1,x.y1),b=K(x.x2,x.y2);pt.set(a,[x.x1,x.y1]);pt.set(b,[x.x2,x.y2]);add(a,b);add(b,a)}
 const s=K(w.x2,w.y2),t=K(w.x1,w.y1);if(!adj.has(s)||!adj.has(t)||s===t)return null;
 const prev=new Map([[s,null]]),q=[s];while(q.length){const u=q.shift();if(u===t)break;for(const v of adj.get(u)||[])if(!prev.has(v)){prev.set(v,u);q.push(v)}}
 if(!prev.has(t))return null;const path=[];for(let u=t;u!=null;u=prev.get(u))path.push(u);if(path.length<3||path.length>16)return null;
 let P=path.reverse().map(k=>pt.get(k));P=P.filter((p,i)=>{const a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length];return Math.abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))>1});
 if(P.length<3)return null;P=offPoly(P,(w.t||0)/2)||P;if(Math.abs(pArea(P))<1e4)return null;const tmp={poly:P},c=rCen(tmp);if(els.some(r=>r.k==='room'&&onF(r)&&inRoom({x:c[0],y:c[1]},r)))return null;
 const n=els.filter(e=>e.k==='room').length,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),rect=P.length===4&&P.every((p,i)=>{const q=P[(i+1)%4];return p[0]===q[0]||p[1]===q[1]});
 const r=rect?{id:nid(),k:'room',x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}:{id:nid(),k:'room',poly:P};
 Object.assign(r,{name:'Stanza '+(n+1),c:n%6+1});els.unshift(r);toast(`Stanza creata: ${ar(r)} m²`);return r}
// ——— modelli ———
function mk(kind,t,p){const C=CAT(kind),T=C[t],o={id:nid(),k:kind,t,x:p.x,y:p.y,r:0,hm:T.hm??''};
 if(kind==='el'){o.c=T.c&&circ[T.c-1]?circ[T.c-1].id:0;o.P=T.P;if(t==='fv')o.wp=430;if(t==='invf')o.kw=6;if(t==='bat')o.kwh=10}
 else for(const k of['U','ports','poeB','poe','port','P','va','pp','cap','odf','ch','sfp'])if(T[k]!=null)o[k]=T[k];
 if(T.sz){o.w=T.sz[0];o.h=T.sz[1]}if(t==='mont'){o.fl=curF;const i=fIdx(curF);o.to=(floors[i+1]||floors[i-1]||floors[i]).id}
 if(T.wall){let best=null;for(const w of els)if(w.k==='wall'&&onF(w)){const r=segD(p,w);if(r.d<=w.t/2+45&&(!best||r.d<best.r.d))best={w,r}}
  if(best){const{w,r}=best,g=r.g,px=w.x1+g.ux*r.t,py=w.y1+g.uy*r.t,side=Math.sign((p.x-px)*g.nx+(p.y-py)*g.ny)||1,off=w.t/2+(T.sz?T.sz[1]/2:10*symK);
   o.x=f1(px+g.nx*side*off);o.y=f1(py+g.ny*side*off);o.r=Math.round(Math.atan2(g.nx*side,-g.ny*side)*180/Math.PI)}}
 return o}
function sample(){els=[];uid=1;circ=defCirc();const w=(a,b,c,d,t=30)=>{const o={id:nid(),k:'wall',x1:a,y1:b,x2:c,y2:d,t};els.push(o);return o};
 const rm=(x,y,ww,h,name,c)=>els.push({id:nid(),k:'room',x,y,w:ww,h,name,c});
 rm(0,0,500,600,'Soggiorno e cucina',1);rm(500,0,400,350,'Camera',2);rm(500,350,400,250,'Bagno',3);
 const top=w(0,0,900,0),rt=w(900,0,900,600),bot=w(900,600,0,600);w(0,600,0,0);const mid=w(500,0,500,600,10);w(500,350,900,350,10);
 const op=(k,wall,pos,ww,f=1,h=1,t)=>els.push({id:nid(),k,wall:wall.id,pos,w:ww,f,h,...(k==='door'?{dt:t||'b'}:{wt:t||'f'})});
 op('door',bot,.78,90);op('door',mid,.42,80,-1);op('door',mid,.8,70,-1,-1,'k');op('win',top,.25,160,1,1,'p');op('win',top,.78,120);op('win',rt,.8,60);
 const it=(n,x,y,ww,h,r=0)=>els.push({id:nid(),k:'item',name:n,x,y,w:ww,h,r});
 it('Divano',170,65,200,90);it('Tavolo',310,420,160,90);it('Cucina',45,330,240,60,90);it('Letto matrimoniale',700,115,160,200);it('Comodino',597,40,45,40);it('Comodino',803,40,45,40);it('Armadio',780,315,180,60);it('Doccia',840,400,80,80);it('WC',845,550,40,60);it('Lavabo',650,560,60,45);it('Pianta',460,60,45,45);
 els.push({id:nid(),k:'text',x:150,y:680,s:'Ingresso',z:16})}
function office(){els=[];uid=1;const CI=(id,name,sys,ku,cos,ct)=>({id,n:'C'+id,name,sys,ku,cos,ct,curve:'C',diff:'auto',S:0,L:0});circ=[CI(1,'Illuminazione','1F',1,.95,'FG17'),CI(2,'Prese postazioni','1F',.6,.9,'FG17'),CI(3,'Prese servizi','1F',.5,.9,'FG17'),CI(4,'Climatizzazione','3F',1,.9,'FG16OM16'),CI(5,'Area break','1F',.7,.95,'FG17'),CI(6,'Rack dati (sotto UPS)','1F',1,.95,'FG17'),CI(7,'Emergenze','1F',1,.95,'FTG18OM16')];
 const w=(a,b,c,d,t=30,g)=>{const o={id:nid(),k:'wall',x1:a,y1:b,x2:c,y2:d,t,...(g?{g:true}:{})};els.push(o);return o};
 const rm=(x,y,ww,h,name,c)=>els.push({id:nid(),k:'room',x,y,w:ww,h,name,c});
 rm(0,0,900,600,'Open space',2);rm(900,0,500,450,'Sala riunioni',4);rm(900,450,500,300,'Direzione',1);rm(0,600,400,300,'Reception',6);rm(400,600,500,300,'Area break',5);rm(900,750,250,150,'Locale tecnico',0);rm(1150,750,250,150,'Bagno',3);
 const top=w(0,0,1400,0),rt=w(1400,0,1400,900),bot=w(1400,900,0,900),lf=w(0,900,0,0);
 const gr=w(900,0,900,450,10,1),dr=w(900,450,900,900,10);w(900,450,1400,450,10);const h2=w(900,750,1400,750,10);w(1150,750,1150,900,10);const rc=w(0,600,400,600,10,1),br=w(400,600,400,900,10);
 const op=(k,wall,pos,ww,f=1,t)=>els.push({id:nid(),k,wall:wall.id,pos,w:ww,f,h:1,...(k==='door'?{dt:t||'b'}:{wt:t||'f'})});
 op('door',bot,1200/1400,120,1,'d');op('door',gr,.84,90,-1);op('door',dr,.16,80,-1);op('door',rc,.8,90,-1,'s');op('door',br,.27,90,-1);op('door',h2,.2,80);op('door',h2,.7,70);
 for(const x of[150,450,750,1050])op('win',top,x/1400,150);op('win',rt,.25,120);op('win',rt,.667,120);op('win',lf,.667,150);
 const it=(n,x,y,ww,h,r=0)=>els.push({id:nid(),k:'item',name:n,x,y,w:ww,h,r});
 const IS=[[200,190],[560,190],[200,450],[560,450]];for(const[x,y]of IS)it('Isola 4 postazioni',x,y,280,160);
 it('Stampante',850,60,60,65);it('Armadio archivio',868,250,100,45,90);it('Tavolo riunioni 8 posti',1150,230,300,110);it('Schermo TV',1280,22,160,10);it('Lavagna',1378,330,140,10,90);
 it('Scrivania operativa',1280,540,160,80);it('Scaffale',1300,478,100,35);it('Pianta',940,715,45,45);it('Pianta',40,560,45,45);
 it('Armadio archivio',960,862,100,45);it('WC',1355,855,40,60);it('Lavabo',1220,862,60,45);
 it('Bancone reception',150,690,200,70);it('Divanetto attesa',355,780,150,75,90);it('Angolo caffè',650,855,180,60);it('Tavolo rotondo 4 posti',505,720,100,100);it('Cabina acustica',835,735,100,100);it('Distributore acqua',870,630,35,35);
 const E=(t,x,y,ex)=>{const o=mk('el',t,{x,y});Object.assign(o,ex||{});els.push(o);return o};
 E('qe',30,700);E('cnt',300,930);const HI={lm:4500},MI={lm:4000};for(const x of[150,350,550,750])for(const y of[110,320,530])E('lpl',x,y,HI);
 for(const x of[1040,1260])for(const y of[150,310])E('llin',x,y,{lm:5600});for(const x of[1010,1150])for(const y of[540,680])E('lpl',x,y,HI);E('lpl',80,660,MI);E('lpl',300,660,MI);E('lpl',200,830,MI);E('lpl',520,680,MI);E('lpl',760,690,MI);E('lstg',1030,790,MI);E('lsf',1270,820,{lm:2200});
 const EM={c:7};E('lsu',330,880,EM);E('lem',20,300,EM);E('lem',890,200,EM);E('lem',1385,700,EM);E('lem',1000,880,EM);
 E('dev',285,880);E('pul',420,590);E('int',910,320);E('int',910,600);E('int',410,770);E('int',1065,760);E('int',1300,760);
 for(const[x,y]of IS){E('ptr',x-70,y);E('ptr',x+70,y)}
 const S3={c:3};for(const[x,y]of[[1300,440],[1385,100],[1385,520],[1200,740],[910,660],[20,850],[20,520],[890,520],[850,15]])E('p16',x,y,S3);
 E('pde',650,885,{c:5,P:2000});E('p16',890,820,{c:5});E('p16',420,850,{c:5});E('p16',1145,800,{c:6,P:1200,lbl:'rack'});
 E('spl',20,150);E('spl',20,440);E('spl',1250,440);E('spl',1060,460);E('pdc',1480,450,{r:90,P:6000});
 E('fum',1040,790);E('tst',890,470);E('vc',110,880);E('invf',910,790);E('bat',910,850);E('ct',1145,860);E('sez',60,885);E('cen',150,885);E('kp',230,885);E('pirs',20,40);E('pirs',1385,880);E('mcp',380,885);E('asp',1385,800);E('tir',1300,885);
 const cab=(c,via,P,nc=1)=>els.push({id:nid(),k:'cable',c,ct:'auto',via,nc,pts:P});
 cab(1,'cf',[[35,690],[35,110],[750,110]],2);cab(1,'cf',[[35,320],[750,320]]);cab(1,'cf',[[35,530],[1060,530],[1060,230],[1150,230]]);
 cab(2,'pv',[[35,705],[35,190],[630,190]]);cab(2,'pv',[[35,450],[630,450]]);cab(3,'tt',[[35,715],[35,860],[890,860],[890,520]]);cab(3,'tt',[[890,520],[1385,520],[1385,100]]);
 cab(4,'cf',[[35,40],[1460,40],[1460,450]],2);cab(5,'tt',[[35,725],[650,725],[650,880]]);cab(6,'cf',[[35,735],[35,740],[1120,740],[1120,800],[1145,800]]);
 cab(7,'cf',[[35,745],[35,300],[20,300]]);cab(7,'cf',[[35,745],[330,745],[330,880]]);
 // rete e IT
 const I=(t,x,y,ex)=>{const o=mk('it',t,{x,y});Object.assign(o,ex||{});els.push(o);return o};
 const rk=I('rack',1075,850,{r:90,lbl:'RK1'});for(const t of['pp','cm','pp','cm','sw48','odf','fw','srv','nas','nvr','upsr','pdu']){const o=mk('it',t,{x:rk.x,y:rk.y});o.rk=rk.id;els.push(o)}
 I('ont',1145,775,{lbl:'fibra'});for(const[x,y]of IS){I('rjf',x-70,y+40);I('rjf',x+70,y+40)}
 for(const[x,y]of[[1385,140],[1000,440],[1385,580],[910,700],[20,780],[20,640],[890,700],[850,15]])I('rj45',x,y);
 I('ap',450,320);I('ap',1150,110);I('cam',330,935);I('camd',60,560);I('camd',1120,640);I('proj',1150,350);I('ctl',300,915);I('voip',190,680);I('pc',110,680);I('pc',1280,520);I('prn',850,62);I('disp',1280,45);
 const L=(med,n,P,ex)=>els.push({id:nid(),k:'link',med,n,cpr:'auto',via:'cf',fo:4,pts:P,...(ex||{})});
 IS.forEach(([x,y],i)=>L('auto',4,[[1045,835],[1045-i*6,765],[895-i*6,765],[895-i*6,y+40],[x+70,y+40],[x-70,y+40]]));
 L('c6a',2,[[1100,820],[1100,460],[1385,460],[1385,140]]);L('c6a',4,[[1050,865],[1050,880],[905,880],[905,700],[20,700],[20,780]]);
 L('c6a',1,[[1110,820],[1110,610],[460,610],[460,320],[450,320]]);L('c6a',1,[[1120,820],[1120,110],[1150,110]]);L('c6a',3,[[1060,820],[1060,775],[860,775],[860,15]]);L('os2',1,[[1145,775],[1100,830]],{via:'ca',lbl:'ONT-ODF'});L('c6a',2,[[1100,600],[1385,600],[1385,580]]);L('c6a',1,[[1100,460],[1000,460],[1000,440]]);L('c6a',2,[[905,880],[905,905],[330,905],[330,935]]);L('c6a',1,[[1150,110],[1280,110],[1280,45]]);L('c6a',1,[[20,700],[20,560],[60,560]]);L('c6a',2,[[1100,830],[1100,640],[1120,640]]);
 els.push({id:nid(),k:'text',x:130,y:975,s:'Ingresso',z:16});migrate()}

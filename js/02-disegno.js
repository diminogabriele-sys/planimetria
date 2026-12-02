// Planimetria · Disegno della tavola (SVG)
// ——— disegno ———
const SC={glass:'var(--glass)',fv:'var(--fv)',bg:'var(--bg)',wall:'var(--wall)',item:'var(--item)',ink:'var(--ink)',mute:'var(--mute)',acc:'var(--acc)',sel:'var(--sel)',r:RC.map((_,i)=>`var(--r${i})`)};
const EC={glass:'#cfe6f3',fv:'#dce6f5',bg:'#ffffff',wall:'#1b1e22',item:'#ffffff',ink:'#15181c',mute:'#686d73',acc:'#d9392a',sel:'#1663e0',r:RC};
const ln=(a,b,c,d,st,w,cap='butt',ex='')=>`<line x1="${f1(a)}" y1="${f1(b)}" x2="${f1(c)}" y2="${f1(d)}" style="stroke:${st};stroke-width:${w};stroke-linecap:${cap}${ex}"/>`;
const tx=(x,y,s,z,col,ex='',wt=600)=>`<text x="${f1(x)}" y="${f1(y)}" ${ex} style="font:${wt} ${z}px Archivo,Arial,sans-serif;fill:${col}">${esc(s)}</text>`;
function arcP(hx,hy,lx,ly,ex,ey,r,C,s){const cr=(lx-hx)*(ey-hy)-(ly-hy)*(ex-hx);return `<path d="M${f1(lx)} ${f1(ly)}A${f1(r)} ${f1(r)} 0 0 ${cr>0?1:0} ${f1(ex)} ${f1(ey)}" style="fill:none;stroke:${C.mute};stroke-width:${1/s};stroke-dasharray:${4/s} ${3/s}"/>`}
function sym(t,C,sw,o,kind){const bgf=`fill:${C.item};stroke:${C.ink};stroke-width:${sw}`,fl=`fill:${C.ink};stroke:none`,
 L=(a,b,c,d,w)=>`<line x1="${f1(a)}" y1="${f1(b)}" x2="${f1(c)}" y2="${f1(d)}" style="stroke:${C.ink};stroke-width:${w||sw};stroke-linecap:round"/>`,Ci=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" style="${f||bgf}"/>`,
 Rc=(x,y,w,h,f)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" style="${f||bgf}"/>`,T=(s,y=0,z=6.5,x=0)=>`<text x="${x}" y="${f1(y+z*.36)}" text-anchor="middle" style="font:700 ${z}px Arial,sans-serif;fill:${C.ink}">${s}</text>`,
 X=r=>L(-r*.7,-r*.7,r*.7,r*.7)+L(r*.7,-r*.7,-r*.7,r*.7),sock=f=>`<path d="M-9 2A9 9 0 0 1 9 2Z" style="${f?fl:bgf}"/>`+L(0,2,0,10)+L(-7,-10,7,-10),
 sw1=`${L(2,1.5,8,-8)}${L(8,-8,5,-10)}`,W2=o?o.w/2:0,H2=o?o.h/2:0,dev=(s)=>Rc(-15,-7,30,14)+T(s,0,6.5),box=(s,z=5.5)=>Rc(-11,-11,22,22)+T(s,0,z),earth=(y,k=1)=>L(0,y-6*k,0,y)+L(-6*k,y,6*k,y)+L(-4*k,y+2.5*k,4*k,y+2.5*k)+L(-2*k,y+5*k,2*k,y+5*k),wifi=`<path d="M-7 -11A10 10 0 0 1 7 -11M-4 -8A6 6 0 0 1 4 -8" style="fill:none;stroke:${C.ink};stroke-width:${sw}"/>`;
 if(kind==='it')switch(t){
  case'rack':case'rack24':case'rackw':return Rc(-W2,-H2,o.w,o.h)+Rc(-W2+4,-H2+4,o.w-8,o.h-8,`fill:none;stroke:${C.ink};stroke-width:${sw*.7}`)+L(-W2+4,-H2+4,W2-4,H2-4,sw*.5)+L(W2-4,-H2+4,-W2+4,H2-4,sw*.5);
  case'pp':{let s=Rc(-15,-5,30,10);for(let i=0;i<6;i++)s+=Ci(-11.5+i*4.6,0,1.4,`fill:none;stroke:${C.ink};stroke-width:${sw*.7}`);return s}
  case'sw48':case'sw24':case'sw8':{let s=Rc(-15,-7,30,14);for(let i=0;i<6;i++)s+=Rc(-12+i*4.4,-1,3,4,fl);return s+T(t==='sw8'?'SW8':t==='sw24'?'SW24':'SW48',-4,4.6)}
  case'fw':return Rc(-13,-8,26,16)+L(-13,-2.7,13,-2.7,sw*.6)+L(-13,2.7,13,2.7,sw*.6)+L(-4,-8,-4,-2.7,sw*.6)+L(5,-2.7,5,2.7,sw*.6)+L(-4,2.7,-4,8,sw*.6);
  case'srv':case'srv1':return Rc(-12,-11,24,22)+L(-12,-3.7,12,-3.7,sw*.6)+L(-12,3.7,12,3.7,sw*.6)+Ci(8,-7.3,1.2,fl)+Ci(8,0,1.2,fl)+Ci(8,7.3,1.2,fl);
  case'nas':return Rc(-11,-9,22,18)+L(-4,-9,-4,9,sw*.6)+L(3,-9,3,9,sw*.6)+T('NAS',0,4.2,8.2);case'upsr':return dev('UPS');case'pdu':return Rc(-15,-4,30,8)+[-9,-3,3,9].map(x=>Ci(x,0,1.6)).join('');
  case'ont':return Rc(-12,-7,24,14)+T('ONT',0,6);case'ap':return Ci(0,0,9)+T('AP',0,6)+wifi;case'cam':return Rc(-11,-5,15,10)+`<path d="M4 -3L11 -7V7L4 3Z" style="${bgf}"/>`;case'ctl':return Rc(-7,-10,14,20)+Rc(-4,-6,8,5,fl)+T('B',5,5);
  case'voip':return Rc(-9,-7,18,14)+`<path d="M-7 -4Q0 -9 7 -4" style="fill:none;stroke:${C.ink};stroke-width:${sw*1.8}"/>`+[-4,0,4].map(x=>Ci(x,3,1,fl)).join('');
  case'pc':return Rc(-11,-10,22,14)+L(0,4,0,8)+L(-6,9,6,9,sw*1.6);case'lap':return Rc(-9,-10,18,12)+`<path d="M-12 4H12L10 8H-10Z" style="${bgf}"/>`;
  case'prn':return Rc(-12,-4,24,12)+Rc(-7,-11,14,7)+L(-6,4,6,4);case'disp':return Rc(-14,-9,28,16)+L(-5,10,5,10,sw*1.6)+T('DSP',-1,5);
  case'mont':return Ci(0,0,10)+`<path d="M-3.5 -1.5L0 -7L3.5 -1.5Z M-3.5 1.5L0 7L3.5 1.5Z" style="${fl}"/>`;
  case'cm':return Rc(-15,-4,30,8)+[-9,-3,3,9].map(x=>`<path d="M${x-2} 4V0A2 2 0 0 1 ${x+2} 0V4" style="fill:none;stroke:${C.ink};stroke-width:${sw*.8}"/>`).join('');
  case'odf':{let s=Rc(-15,-5,30,10);for(let i=0;i<6;i++)s+=Rc(-12+i*4.4,-1.5,2.6,3,`fill:none;stroke:${C.ink};stroke-width:${sw*.7}`);return s+T('FO',-9,4.5)}
  case'swc':{let s=Rc(-15,-7,30,14);for(let i=0;i<6;i++)s+=Rc(-12+i*4.4,-1,3,4,`fill:none;stroke:${C.ink};stroke-width:${sw*.7}`);return s+T('CORE',-4,4.4)}
  case'nvr':return dev('NVR');case'apx':return Ci(0,0,9)+T('AP',-1,5.5)+T('E',5,4)+`<path d="M-7 -11A10 10 0 0 1 7 -11" style="fill:none;stroke:${C.ink};stroke-width:${sw}"/>`;
  case'camd':return Ci(0,0,9)+Ci(0,0,4.5)+Ci(0,0,1.6,fl);case'proj':return Rc(-13,-7,26,14)+Ci(6,0,4)+L(-9,-3,-1,-3)+L(-9,1,-1,1);
  case'pto':return Rc(-9,-9,18,18)+L(0,9,0,10)+T('FO',0,6);
  case'rj45':return`<path d="M0 -9L-9 7H9Z" style="${bgf}"/>`+L(0,7,0,10)+T('TD',1.5,5);case'rj2':return`<path d="M0 -10L-10 7H10Z" style="${bgf}"/>`+L(0,7,0,10)+T('2',2,6)+Ci(0,-3.5,1.4,fl);
  case'rjf':return Rc(-10,-10,20,20)+`<path d="M0 -7L-7 5H7Z" style="${bgf}"/>`+T('2',1.5,5)}
 switch(t){
  case'mont':return Ci(0,0,10)+`<path d="M-3.5 -1.5L0 -7L3.5 -1.5Z M-3.5 1.5L0 7L3.5 1.5Z" style="${fl}"/>`;
  case'p16':return sock();case'psk':return sock()+T('S',-3,5.5);case'pusb':return sock()+T('USB',-3,4);case'pip':return sock()+T('IP',-3,4.6)+Ci(0,-13,1.3,fl);case'pde':return sock(1);case'pce':return sock()+T('3P',-3,5);case'pce1':return sock()+T('CEE',-3,3.8);
  case'tir':return Ci(0,0,7)+Ci(0,0,2.5,fl)+L(0,-7,0,-13)+Ci(0,-14.5,1.5);case'tap':return Rc(-9,-10,18,20)+`<path d="M-4 -2L0 -7L4 -2Z M-4 2L0 7L4 2Z" style="${fl}"/>`;case'cre':return Ci(0,0,8)+`<path d="M-4 3A4 4 0 0 1 4 3Z" style="${fl}"/>`+L(0,-3,0,-6)+L(-5,-1,-7,-3)+L(5,-1,7,-3);
  case'lstg':return Rc(-W2,-H2,o.w,o.h)+Rc(-W2+3,-H2+3,o.w-6,o.h-6,`fill:none;stroke:${C.ink};stroke-width:${sw*.6}`)+L(-W2,-H2,-W2+H2*2,H2)+L(W2,-H2,W2-H2*2,H2);
  case'lstr':{let s=Rc(-W2,-H2,o.w,o.h);for(let x=-W2+5;x<W2;x+=10)s+=Ci(x,0,Math.min(1.6,H2*.6),fl);return s}
  case'lpro':return`<path d="M-10 -8H10L6 6H-6Z" style="${bgf}"/>`+L(-6,-5,6,3)+L(6,-5,-6,3)+L(0,6,0,10);case'lsu':return Rc(-13,-7,26,14)+L(-13,-7,-3,7)+L(-3,-7,-13,7)+`<path d="M1 0H9M6 -3L9 0L6 3" style="fill:none;stroke:${C.ink};stroke-width:${sw*1.2}"/>`;
  case'dt':return Ci(0,-3,8)+earth(-1,1.1);case'ct':return Rc(-12,-6,24,12)+[-7,-2,3,8].map(x=>Ci(x,0,1.6,fl)).join('')+L(0,6,0,10);
  case'poz':return Rc(-W2,-H2,o.w,o.h)+Rc(-W2+5,-H2+5,o.w-10,o.h-10,`fill:none;stroke:${C.ink};stroke-width:${sw*.6};stroke-dasharray:${sw*3} ${sw*2}`);
  case'forno':return box('FO');case'ind':return Rc(-11,-11,22,22)+[[-5,-5],[5,-5],[-5,5],[5,5]].map(([x,y])=>Ci(x,y,3.2,`fill:none;stroke:${C.ink};stroke-width:${sw*.8}`)).join('');case'lav':return Rc(-11,-11,22,22)+Ci(0,1,6.5);case'lsv':return box('LSV',5);case'asc':return Rc(-11,-11,22,22)+Ci(0,1,6.5)+T('A',1,5.5);
  case'vmc':return box('VMC',5.5);case'asp':return Ci(0,0,9)+`<path d="M0 0L-3 -8A8 8 0 0 1 3 -8Z M0 0L8 2A8 8 0 0 1 5 7Z M0 0L-5 7A8 8 0 0 1 -8 2Z" style="${fl}"/>`;case'mot':return Ci(0,0,10)+T('M',0,9);
  case'qfv':return Rc(-14,-7,28,14)+`<path d="M-14 7L14 -7V7Z" style="${fl}"/>`+T('QFV',-14,6);
  case'mcp':return Rc(-9,-9,18,18,`fill:${C.item};stroke:${C.ink};stroke-width:${sw*1.6}`)+Ci(0,0,4,fl);case'cen':return Rc(-13,-9,26,18)+T('CA',0,7);case'kp':return Rc(-10,-11,20,22)+[-5,0,5].flatMap(x=>[-4,1,6].map(y=>Ci(x,y,1.2,fl))).join('')+L(-6,-8,6,-8);
  case'pirs':return`<path d="M0 6L-9 -6A12 12 0 0 1 9 -6Z" style="${bgf}"/>`+T('IR',-2,5);case'mag':return Rc(-10,-4,8,8)+Rc(2,-4,8,8,fl);case'knx':return Rc(-11,-11,22,22)+[-5,5].flatMap(x=>[-5,5].map(y=>Rc(x-3,y-3,6,6,`fill:none;stroke:${C.ink};stroke-width:${sw*.7}`))).join('');
  case'cmp':return`<path d="M-8 4Q-8 -9 0 -9Q8 -9 8 4Z" style="${bgf}"/>`+L(-10,4,10,4)+Ci(0,7,2,fl);
  case'ptr':return Rc(-10,-10,20,20)+`<path d="M-6 3A4 4 0 0 1 2 3Z" style="${bgf}"/>`+L(-2,3,-2,6)+T('T',-4,6,4);case'ptv':return Ci(0,0,9)+L(0,9,0,10)+T('TV',0,6);
  case'int':return Ci(0,4,3)+sw1;case'dev':return Ci(0,4,3)+sw1+L(-2,1.5,-8,-8)+L(-8,-8,-5,-10);case'inv':return Ci(0,4,3)+sw1+L(-2,1.5,-8,-8)+L(-8,-8,-5,-10)+L(0,1,0,-10);
  case'pul':return Ci(0,0,7)+Ci(0,0,2.5,fl);case'dim':return Ci(0,4,3)+sw1+`<path d="M-9 -4L-3 -10L-3 -6Z" style="${fl}"/>`;case'pir':return Ci(0,0,9)+T('PIR',0,5.5);
  case'lsf':return Ci(0,0,9)+X(9);case'lap':return Ci(0,0,8)+X(8)+L(0,8,0,10)+L(-8,10,8,10);case'lfa':return Ci(0,0,6)+X(6)+Ci(0,0,2,fl);
  case'lem':return Rc(-11,-6,22,12)+L(-11,-6,11,6)+L(11,-6,-11,6)+Ci(0,0,2.5,fl);case'lex':return Ci(0,0,11)+Ci(0,0,7)+X(7);
  case'qe':return Rc(-14,-7,28,14)+`<path d="M-14 7L14 -7V7Z" style="${fl}"/>`+T('QE',-14,6.5);case'qz':return Rc(-12,-6,24,12)+`<path d="M-12 6L12 -6V6Z" style="${fl}"/>`+T('QZ',-13,6);
  case'cnt':return Rc(-12,-8,24,16)+T('kWh',0,6);case'sd':return Rc(-5,-5,10,10)+L(-5,-5,5,5);case'ups':return Rc(-13,-8,26,16)+T('UPS',0,6);case'sez':return Rc(-9,-9,18,18)+Ci(0,0,5)+L(-3.5,-3.5,3.5,3.5);
  case'invf':return Rc(-11,-11,22,22)+L(-11,11,11,-11)+T('=',4,8,-5)+T('~',-6,8,5);case'bat':return Rc(-13,-8,26,16)+L(-3,-5,-3,5)+L(2,-2.5,2,2.5,sw*2.5)+T('+',-1,6,-8);
  case'ev':return Rc(-10,-12,20,24)+T('EV',-4,7)+L(-4,5,-4,9)+L(4,5,4,9);case'bol':return Ci(0,0,10)+T('B',0,8);
  case'fum':return Ci(0,0,9)+T('RF',0,6);case'tst':return Rc(-8,-8,16,16)+T('TA',0,6);case'vc':return Rc(-9,-11,18,22)+Ci(0,-4,3.5)+L(-5,4,5,4)+L(-5,7,5,7);case'sir':return Ci(0,0,9)+T('AL',0,6);
  case'lpl':return Rc(-W2,-H2,o.w,o.h)+L(-W2,-H2,W2,H2)+L(W2,-H2,-W2,H2);case'llin':return Rc(-W2,-H2,o.w,o.h)+L(-W2+3,0,W2-3,0)+L(-W2,-H2,-W2+H2*2,H2)+L(W2,-H2,W2-H2*2,H2);
  case'fv':{let s=Rc(-W2,-H2,o.w,o.h,`fill:${C.fv};stroke:${C.ink};stroke-width:${sw}`);for(let i=1;i<3;i++)s+=L(-W2+i*o.w/3,-H2,-W2+i*o.w/3,H2,sw*.6);for(let j=1;j<6;j++)s+=L(-W2,-H2+j*o.h/6,W2,-H2+j*o.h/6,sw*.6);return s}
  case'pdc':{const r=H2*.75,cx=W2-H2;return Rc(-W2,-H2,o.w,o.h)+Ci(cx,0,r)+L(cx-r*.7,0,cx+r*.7,0)+L(cx,-r*.7,cx,r*.7)+T('PdC',0,Math.min(10,o.h*.35),-W2+o.w*.3)}
  case'spl':return Rc(-W2,-H2,o.w,o.h)+L(-W2+4,H2-4,W2-4,H2-4)+T('AC',-2,Math.min(9,o.h*.45))}
 return ''}
function det(i,C,s){const w=i.w,h=i.h,W2=w/2,H2=h/2,st=`fill:none;stroke:${C.mute};stroke-width:${1/s}`,n=i.name,
 R=(x,y,a,b,r=3)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(a)}" height="${f1(b)}" rx="${f1(r)}" style="${st}"/>`,E=(x,y,a,b)=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" style="${st}"/>`,L=(a,b,c,d)=>ln(a,b,c,d,C.mute,1/s),
 CH=(x,y,r)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r})"><rect x="-21" y="-17" width="42" height="38" rx="10" style="fill:${C.item};stroke:${C.mute};stroke-width:${1/s}"/>${ln(-17,17,17,17,C.mute,2.5/s,'round')}</g>`,MON=(x,y)=>R(x-24,y-3,48,6,1);
 let m=/Isola (\d) postazioni/.exec(n);
 if(m){const c=+m[1]/2,cw=w/c;let o=ln(-W2,0,W2,0,C.wall,2/s);for(let k=1;k<c;k++)o+=L(-W2+k*cw,-H2,-W2+k*cw,H2);for(let k=0;k<c;k++){const x=-W2+(k+.5)*cw;o+=MON(x,-10)+MON(x,10)+CH(x,-H2-22,180)+CH(x,H2+22,0)}return o}
 if(/Scrivania operativa|Scrivania compatta/.test(n))return MON(0,-H2+14)+CH(0,H2+22,0);
 if(/Postazione a L/.test(n))return MON(0,-H2+14)+L(-W2+70,-H2+70,W2,-H2+70)+L(-W2+70,-H2+70,-W2+70,H2)+CH(-W2+115,-H2+105,0);
 m=/riunioni (\d+) posti/.exec(n);
 if(m){const N=+m[1],hd=N>=8?2:0,per=(N-hd)/2;let o='';for(let k=0;k<per;k++){const x=-W2+(k+.5)*w/per;o+=CH(x,-H2-20,180)+CH(x,H2+20,0)}if(hd)o+=CH(-W2-20,0,90)+CH(W2+20,0,-90);return o}
 if(/rotondo 4 posti/.test(n))return CH(0,-H2-20,180)+CH(0,H2+20,0)+CH(-W2-20,0,90)+CH(W2+20,0,-90);
 if(/Sedia ufficio/.test(n))return ln(-W2*.6,H2*.75,W2*.6,H2*.75,C.mute,2.5/s,'round');
 if(/reception/.test(n))return R(-W2+6,H2-20,w-12,14,2)+MON(-W2*.4,-H2+14)+CH(-W2*.4,-H2-20,180);
 if(/Stampante/.test(n))return R(-W2+8,-H2+8,w-16,18,2)+L(-W2+8,H2-12,W2-8,H2-12);
 if(/Cassettiera/.test(n))return L(-W2,-H2+h/3,W2,-H2+h/3)+L(-W2,-H2+2*h/3,W2,-H2+2*h/3);
 if(/archivio/.test(n)){let o='';for(let x=-W2+50;x<W2-5;x+=50)o+=L(x,-H2,x,H2);return o+L(-W2,H2-6,W2,H2-6)}
 if(/Cabina/.test(n))return R(-W2+6,-H2+6,w-12,h-12,4)+R(-22,-H2+12,44,24,6);
 if(/Distributore/.test(n))return `<circle r="${f1(w*.25)}" style="${st}"/>`;
 if(/Letto/.test(n)){const two=w>120,pw=two?(w-30)/2:w-20;let o='';for(let k=0;k<(two?2:1);k++)o+=R(-W2+10+k*(pw+10),-H2+8,pw,28,6);return o+L(-W2,-H2+46,W2,-H2+46)}
 if(/Divan|Poltrona/.test(n))return L(-W2,-H2+18,W2,-H2+18)+L(-W2+16,-H2+18,-W2+16,H2)+L(W2-16,-H2+18,W2-16,H2);
 if(/WC/.test(n))return R(-W2+3,-H2+2,w-6,14,2)+E(0,6,w*.36,h*.32);
 if(/Bidet|Lavabo/.test(n))return E(0,2,w*.34,h*.3);
 if(/Doccia|Ascensore/.test(n))return L(-W2,-H2,W2,H2)+L(W2,-H2,-W2,H2);
 if(/Vasca/.test(n))return R(-W2+8,-H2+8,w-16,h-16,Math.min(w,h)/3);
 if(/Cucina|Isola cucina|caffè/.test(n)&&w>=120&&h>=50){let o=R(-W2+w*.15,-H2+8,48,h-16,3);for(const[a,b]of[[-12,-11],[12,-11],[-12,11],[12,11]])o+=`<circle cx="${f1(W2-w*.22+a)}" cy="${b}" r="8" style="${st}"/>`;return o}
 if(/Lavatrice|Lavastoviglie/.test(n))return `<circle cx="0" cy="0" r="${f1(Math.min(w,h)*.33)}" style="${st}"/>`;
 if(/^Armadio( |$)/.test(n)&&!/archivio/.test(n))return ln(-W2+5,0,W2-5,0,C.mute,1/s,'butt',`;stroke-dasharray:${5/s} ${4/s}`);
 if(/Scala/.test(n)){let o='';for(let y=-H2+25;y<H2;y+=25)o+=L(-W2,y,W2,y);return o+ln(0,H2-10,0,-H2+14,C.ink,1.4/s)+`<path d="M-8 ${f1(-H2+28)}L0 ${f1(-H2+12)}L8 ${f1(-H2+28)}" style="fill:none;stroke:${C.ink};stroke-width:${1.4/s}"/>`}
 return ''}
function bboxE(){let a=[1e9,1e9,-1e9,-1e9];const add=(x,y,m=0)=>{a[0]=Math.min(a[0],x-m);a[1]=Math.min(a[1],y-m);a[2]=Math.max(a[2],x+m);a[3]=Math.max(a[3],y+m)};
 for(const e of els){if(!onF(e))continue;if(e.k==='wall'){add(e.x1,e.y1,e.t);add(e.x2,e.y2,e.t)}else if(e.k==='room')for(const p of rPoly(e))add(p[0],p[1]);else if(e.k==='item')add(e.x,e.y,Math.max(e.w,e.h)/2);else if(e.k==='el'||e.k==='it'){if(!e.rk)add(e.x,e.y,e.w?Math.max(e.w,e.h)/2:14*symK)}else if(e.k==='cable'||e.k==='link')for(const q of e.pts)add(q[0],q[1]);else if(e.k==='text'){add(e.x,e.y-20);add(e.x+e.s.length*10,e.y)}}
 return a[0]>a[2]?[0,0,500,400]:a}
function symG(e,C,s){const T=CAT(e.k)[e.t];if(!T)return'';const K=symK;return T.sz?`<g transform="translate(${f1(e.x)} ${f1(e.y)}) rotate(${e.r||0})">${sym(e.t,C,1.3/s,e,e.k)}</g>`:`<g transform="translate(${f1(e.x)} ${f1(e.y)}) rotate(${e.r||0}) scale(${K})">${sym(e.t,C,1.3/(s*K),null,e.k)}</g>`}
function tagG(e,txt,col,C,s){const T=CAT(e.k)[e.t],K=symK,z=Math.max(6.5*K,10/s),dx=T.sz?Math.max(e.w,e.h)/2+3:12*K,dy=T.sz?0:-11*K;return tx(e.x+dx,e.y+dy,txt,z,col,'',700)}
function build(s,C,withSel,M=mode){let o='';const by=k=>els.filter(e=>e.k===k&&onF(e));
 // pianta (sottofondo nelle viste impianti)
 o+=M==='arch'?'<g>':`<g style="opacity:${baseOp}">`;
 for(const r of by('room')){const c=rCen(r);o+=r.poly?`<polygon points="${r.poly.map(p=>p.map(f1).join(',')).join(' ')}" style="fill:${C.r[r.c||0]}"/>`:`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" style="fill:${C.r[r.c||0]}"/>`;
  o+=tx(c[0],c[1]-2/s,r.name,14/s,C.ink,'text-anchor="middle"')+tx(c[0],c[1]+15/s,ar(r)+' m²',12/s,C.mute,'text-anchor="middle"',400)}
 if(lay.furn)for(const i of by('item')){const pil=/Pilastro|Schermo/.test(i.name),rnd=/rotondo|Pianta|Sedia ufficio|Distributore/.test(i.name),fs=`fill:${pil?C.wall:C.item};stroke:${C.wall};stroke-width:${1.2/s}`;
  o+=`<g transform="translate(${f1(i.x)} ${f1(i.y)}) rotate(${i.r||0})">`+(rnd?`<ellipse rx="${i.w/2}" ry="${i.h/2}" style="${fs}"/>`:`<rect x="${-i.w/2}" y="${-i.h/2}" width="${i.w}" height="${i.h}" rx="${pil?0:Math.min(4,i.w/8)}" style="${fs}"/>`)+det(i,C,s);
  if(!pil&&!/Isola \d|rotondo \d/.test(i.name)&&i.w*s>46&&i.h*s>16)o+=tx(0,4/s,i.name,Math.min(11,i.w*s/i.name.length*1.7)/s,C.mute,'text-anchor="middle"',400);o+='</g>'}
 if(withSel&&M==='arch'&&lay.ghost&&fIdx(curF)>0){const gf=floors[fIdx(curF)-1].id;for(const w of els)if(w.k==='wall'&&(w.fl||1)===gf)o+=ln(w.x1,w.y1,w.x2,w.y2,C.sel,w.t,'square',';opacity:.12')}
 for(const w of by('wall')){if(!w.g){o+=ln(w.x1,w.y1,w.x2,w.y2,C.wall,w.t,'square');continue}
  const g=wg(w),ht=w.t/2;o+=ln(w.x1,w.y1,w.x2,w.y2,C.glass,w.t);for(const k of[-1,1])o+=ln(w.x1+g.nx*ht*k,w.y1+g.ny*ht*k,w.x2+g.nx*ht*k,w.y2+g.ny*ht*k,C.wall,1.2/s);o+=ln(w.x1,w.y1,w.x2,w.y2,C.wall,.6/s)}
 for(const p of els.filter(e=>(e.k==='door'||e.k==='win')&&onF(e))){const q=opGeo(p);if(!q)continue;const{w,g,cx,cy}=q,hw=p.w/2,hh=p.h||1,u=[g.ux*hh,g.uy*hh],t=w.t,ht=t/2,n=[g.nx*(p.f||1),g.ny*(p.f||1)];
  const ax=cx-u[0]*hw,ay=cy-u[1]*hw,bx=cx+u[0]*hw,by2=cy+u[1]*hw;o+=ln(ax,ay,bx,by2,C.bg,t+2/s);
  for(const[x,y]of[[ax,ay],[bx,by2]])o+=ln(x-g.nx*ht,y-g.ny*ht,x+g.nx*ht,y+g.ny*ht,C.wall,1.5/s);
  const leaf=(X,Y,ex,ey,r)=>{const hx=X+n[0]*ht,hy=Y+n[1]*ht,lx=hx+n[0]*r,ly=hy+n[1]*r;return ln(hx,hy,lx,ly,C.wall,2/s)+arcP(hx,hy,lx,ly,ex+n[0]*ht,ey+n[1]*ht,r,C,s)};
  if(p.k==='door'){const dt=p.dt||'b';
   if(dt==='b')o+=leaf(ax,ay,bx,by2,p.w);else if(dt==='d')o+=leaf(ax,ay,cx,cy,hw)+leaf(bx,by2,cx,cy,hw);
   else if(dt==='s'){const off=ht+3,sx=-u[0]*p.w*.45,sy=-u[1]*p.w*.45,P=[[ax+n[0]*off+sx,ay+n[1]*off+sy],[bx+n[0]*off+sx,by2+n[1]*off+sy]];
    o+=`<polygon points="${[P[0],P[1],[P[1][0]+n[0]*4,P[1][1]+n[1]*4],[P[0][0]+n[0]*4,P[0][1]+n[1]*4]].map(q=>q.map(f1).join(',')).join(' ')}" style="fill:${C.item};stroke:${C.wall};stroke-width:${1.5/s}"/>`}
   else o+=ln(ax,ay,ax-u[0]*p.w,ay-u[1]*p.w,C.bg,t*.35,'butt',`;stroke-dasharray:${5/s} ${3/s}`)+ln(ax-u[0]*hw,ay-u[1]*hw,ax+u[0]*hw,ay+u[1]*hw,C.wall,3/s)}
  else{for(const k of[-.5,0,.5])o+=ln(ax+g.nx*t*k,ay+g.ny*t*k,bx+g.nx*t*k,by2+g.ny*t*k,C.wall,(k?1.5:1)/s);if(p.wt==='p')o+=leaf(ax,ay,cx,cy,hw)+leaf(bx,by2,cx,cy,hw)}}
 for(const t of by('text'))if((t.m||'arch')==='arch')o+=tx(t.x,t.y,t.s,(t.z||16)/s,C.ink,'',700);
 if(M==='arch'&&lay.dim){const B=bboxE(),ccx=(B[0]+B[2])/2,ccy=(B[1]+B[3])/2;for(const w of by('wall')){const g=wg(w);if(g.L<20)continue;
  if(g.nx*((w.x1+w.x2)/2-ccx)+g.ny*((w.y1+w.y2)/2-ccy)<0){g.nx=-g.nx;g.ny=-g.ny}
  const d=w.t/2+9/s,ax=w.x1+g.nx*d,ay=w.y1+g.ny*d,bx=w.x2+g.nx*d,by2=w.y2+g.ny*d;
  o+=ln(ax,ay,bx,by2,C.acc,.8/s);for(const[x,y]of[[ax,ay],[bx,by2]])o+=ln(x-(g.ux+g.nx)*4/s,y-(g.uy+g.ny)*4/s,x+(g.ux+g.nx)*4/s,y+(g.uy+g.ny)*4/s,C.acc,1/s);
  let a=Math.atan2(g.uy,g.ux)*180/Math.PI;if(a>90.1||a<-89.9)a+=180;const ra=a*Math.PI/180,up=Math.sin(ra)*g.nx-Math.cos(ra)*g.ny>0;
  o+=`<g transform="translate(${f1((ax+bx)/2)} ${f1((ay+by2)/2)}) rotate(${f1(a)})">${tx(0,(up?-4:13)/s,m2(g.L)+' m',10.5/s,C.acc,'text-anchor="middle"')}</g>`}}
 o+='</g>';
 // impianto elettrico
 if(M==='el'&&lay.zone)o+=zonesG(s,C,withSel);
 if(M==='el'){if(lay.cab)for(const c of by('cable')){const d=(VIE[c.via]||VIE.tt).dash;o+=`<polyline points="${c.pts.map(q=>q.map(f1).join(',')).join(' ')}" style="fill:none;stroke:${cCol(c.c)};stroke-width:${2/s};stroke-linejoin:round${d?`;stroke-dasharray:${d.split(' ').map(v=>v/s).join(' ')}`:''}"/>`}
  if(lay.lux)for(const r of by('room')){const x=luxRoom(r);if(!x.n&&!x.req)continue;const c=rCen(r),col=x.req?(x.ok?'#11804a':'#d9392a'):'#686d73',t=`${Math.round(x.Em)} lx${x.req?' / '+x.req.v:''}`,w=t.length*7.2/s+12/s;o+=`<rect x="${f1(c[0]-w/2)}" y="${f1(c[1]+24/s)}" width="${f1(w)}" height="${f1(20/s)}" rx="${f1(10/s)}" style="fill:${C.bg};stroke:${col};stroke-width:${1.2/s}"/>`+tx(c[0],c[1]+38/s,t,12/s,col,'text-anchor="middle"',700)}
  for(const e of by('el')){o+=symG(e,C,s);if(e.t==='mont'){o+=tagG(e,'↕ '+fName((e.fl||1)===curF?e.to:e.fl),C.ink,C,s);continue}if(lay.tag&&(e.c||e.lbl)){const c=cById(e.c);o+=tagG(e,[c?c.n:'',e.lbl||''].filter(Boolean).join(' · '),c?cCol(c.id):C.ink,C,s)}}}
 // rete e IT
 if(M==='it'&&lay.wifi&&withSel)o+=wifiG(s);
 if(M==='it')o+=camFovG(s,!lay.cam)+statoG(s);if(M==='it'&&lay.sep)o+=sepG(s);
 if(M==='it'){if(lay.link)for(const l of by('link')){const m=MED[medOf(l)];o+=`<polyline points="${l.pts.map(q=>q.map(f1).join(',')).join(' ')}" style="fill:none;stroke:${m.col};stroke-width:${(l.n>1?2.6:1.8)/s};stroke-linejoin:round${m.d?`;stroke-dasharray:${m.d.split(' ').map(v=>v/s).join(' ')}`:''}"/>`;
   if(lay.tag&&l.n>1){const q=l.pts[l.pts.length-1];o+=tx(q[0]+6/s,q[1]+14/s,'×'+l.n,Math.max(5*symK,9/s),m.col,'',700)}}
  for(const e of by('it')){if(e.rk&&rackOf(e))continue;o+=symG(e,C,s);if(e.t==='mont'){o+=tagG(e,'↕ '+fName((e.fl||1)===curF?e.to:e.fl),'#1f6feb',C,s);continue}
   const T=ITT[e.t];if(lay.tag){const t=T.cap?`${e.lbl||'RK'} · ${rackUsed(e)}/${e.cap}U`:e.lbl||'';if(t)o+=tagG(e,t,'#1f6feb',C,s)}}}
 if(M==='it'&&withSel)o+=cabG(s,C);
 if(M!=='arch')for(const t of by('text'))if(t.m===M)o+=tx(t.x,t.y,t.s,(t.z||16)/s,C.ink,'',700);
 if(withSel&&cmp)o+=cmpG(s,C);
 if(withSel){const e=sel&&byId(sel),sw=2/s,K=symK;
  if(e&&!(e.rk&&rackOf(e))){if(e.k==='wall'){o+=ln(e.x1,e.y1,e.x2,e.y2,C.sel,e.t+6/s,'square',';opacity:.3');for(const[x,y]of[[e.x1,e.y1],[e.x2,e.y2]])o+=`<circle cx="${x}" cy="${y}" r="${6/s}" style="fill:${C.bg};stroke:${C.sel};stroke-width:${sw}"/>`}
   else if(e.k==='room')o+=`<polygon points="${rPoly(e).map(p=>p.join(',')).join(' ')}" style="fill:none;stroke:${C.sel};stroke-width:${sw};stroke-dasharray:${6/s} ${4/s}"/>`;
   else if(e.k==='item'||((e.k==='el'||e.k==='it')&&e.w))o+=`<g transform="translate(${e.x} ${e.y}) rotate(${e.r||0})"><rect x="${-e.w/2-4/s}" y="${-e.h/2-4/s}" width="${e.w+8/s}" height="${e.h+8/s}" style="fill:none;stroke:${C.sel};stroke-width:${sw}"/></g>`;
   else if(e.k==='el'||e.k==='it')o+=`<circle cx="${e.x}" cy="${e.y}" r="${15*K}" style="fill:${C.sel};fill-opacity:.1;stroke:${C.sel};stroke-width:${sw}"/>`;
   else if(e.k==='cable'||e.k==='link'){o+=`<polyline points="${e.pts.map(q=>q.join(',')).join(' ')}" style="fill:none;stroke:${C.sel};stroke-width:${8/s};opacity:.25;stroke-linejoin:round"/>`;for(const q of e.pts)o+=`<circle cx="${q[0]}" cy="${q[1]}" r="${5/s}" style="fill:${C.bg};stroke:${C.sel};stroke-width:${sw}"/>`;const m=e.pts[Math.floor(e.pts.length/2)];o+=tx(m[0]+8/s,m[1]-8/s,m2(plen(e.pts))+' m',13/s,C.sel,'',700)}
   else if(e.k==='text')o+=`<rect x="${e.x-4/s}" y="${e.y-(e.z||16)/s}" width="${(e.s.length*(e.z||16)*.6+8)/s}" height="${((e.z||16)+8)/s}" style="fill:none;stroke:${C.sel};stroke-width:${sw}"/>`;
   else{const q=opGeo(e);if(q)o+=`<circle cx="${q.cx}" cy="${q.cy}" r="${e.w/2}" style="fill:${C.sel};opacity:.15;stroke:${C.sel};stroke-width:${sw}"/>`}}
  if(pv){if(pv.k==='wall'){const L=Math.hypot(pv.x2-pv.x1,pv.y2-pv.y1);o+=`<circle cx="${pv.x1}" cy="${pv.y1}" r="${5/s}" style="fill:${C.sel}"/>`;if(pv.n)o+=`<circle cx="${pv.sx}" cy="${pv.sy}" r="${8/s}" style="fill:none;stroke:${C.sel};stroke-width:${sw}"/>`;
    if(L>0)o+=ln(pv.x1,pv.y1,pv.x2,pv.y2,C.sel,wallT,'square',';opacity:.55')+tx((pv.x1+pv.x2)/2+10/s,(pv.y1+pv.y2)/2-10/s,m2(L)+' m',13/s,C.sel)}
   else if(pv.k==='cable'||pv.k==='link'){const P=[...pv.pts,[pv.x2,pv.y2]],col=pv.k==='cable'?cCol(actC):actM==='auto'?'#1f6feb':MED[actM].col;o+=`<polyline points="${P.map(q=>q.join(',')).join(' ')}" style="fill:none;stroke:${col};stroke-width:${2.5/s};stroke-dasharray:${6/s} ${4/s}"/>`+tx(pv.x2+10/s,pv.y2-10/s,m2(plen(P))+' m',13/s,col,'',700)}
   else{const x=Math.min(pv.x1,pv.x2),y=Math.min(pv.y1,pv.y2),ww=Math.abs(pv.x2-pv.x1),h=Math.abs(pv.y2-pv.y1);o+=`<rect x="${x}" y="${y}" width="${ww}" height="${h}" style="fill:${C.sel};fill-opacity:.08;stroke:${C.sel};stroke-width:${sw}"/>`+tx(x+ww/2,y+h/2,`${m2(ww)} × ${m2(h)} m · ${ar({w:ww,h})} m²`,13/s,C.sel,'text-anchor="middle"')}}
  if(meas){const L=Math.hypot(meas.x2-meas.x1,meas.y2-meas.y1),dx=(meas.x2-meas.x1)/(L||1),dy=(meas.y2-meas.y1)/(L||1),k=7/s;
   o+=ln(meas.x1,meas.y1,meas.x2,meas.y2,C.acc,1.5/s,'butt',`;stroke-dasharray:${6/s} ${4/s}`);for(const[x,y]of[[meas.x1,meas.y1],[meas.x2,meas.y2]])o+=ln(x+dy*k,y-dx*k,x-dy*k,y+dx*k,C.acc,2/s);
   if(L>0)o+=`<rect x="${f1((meas.x1+meas.x2)/2+8/s)}" y="${f1((meas.y1+meas.y2)/2-26/s)}" width="${76/s}" height="${22/s}" rx="${4/s}" style="fill:${C.acc}"/>`+tx((meas.x1+meas.x2)/2+46/s,(meas.y1+meas.y2)/2-10/s,m2(L)+' m',13/s,'#fff','text-anchor="middle"',700)}}
 return o}
function gridSvg(){const s=view.s,mn=grid*s>=6?grid:grid*Math.ceil(6/(grid*s)),X=-view.x/s,Y=-view.y/s,w=svg.clientWidth/s,h=svg.clientHeight/s,op=mode==='arch'?1:.6;
 return `<defs><pattern id="gm" width="${mn}" height="${mn}" patternUnits="userSpaceOnUse"><path d="M${mn} 0H0V${mn}" style="fill:none;stroke:var(--g1);stroke-width:${1/s}"/></pattern><pattern id="gM" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="url(#gm)"/><path d="M100 0H0V100" style="fill:none;stroke:var(--g2);stroke-width:${1/s}"/></pattern></defs><rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="url(#gM)" opacity="${op}"/>`}
function render(){syncLinks();$('#world').setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.s})`);$('#gridg').innerHTML=gridSvg();$('#content').innerHTML=build(view.s,SC,true)+noteG(view.s);
 $('#bar').style.width=100*view.s+'px';$('#zl').textContent=Math.round(view.s*100)+'%';$('#area').textContent='Superficie stanze: '+totA()+' m²';
 if(mode==='el'){const T=totals();$('#pwr').textContent=T.Pc?`Potenza contemporanea: ${nf(T.Pk/1000,2)} kW`:''}else if(mode==='it'){const R=itCalc();$('#pwr').textContent=`Porte ${R.need}/${R.avail} · PoE ${Math.round(R.poeD)}/${Math.round(R.poeB)} W`}else $('#pwr').textContent='';
 $('#undo').disabled=!hist.length;$('#redo').disabled=!fut.length;summary();if(mode==='el')impSummary();if(mode==='it')itSummary();if(SIM.on)simDraw()}
const totAll=()=>(els.filter(e=>e.k==='room').reduce((a,r)=>a+rArea(r),0)/1e4).toFixed(2).replace('.',',');
const totA=()=>(els.filter(e=>e.k==='room'&&onF(e)).reduce((a,r)=>a+rArea(r),0)/1e4).toFixed(2).replace('.',',');
const seats=i=>{let m=/Isola (\d) postazioni/.exec(i.name);if(m)return[+m[1],0];if(/^(Scrivania|Postazione)/.test(i.name))return[1,0];m=/riunioni (\d+) posti/.exec(i.name);return m?[0,+m[1]]:[0,0]};
function seatCount(){let p=0,r=0;for(const i of els)if(i.k==='item'){const[a,b]=seats(i);p+=a;r+=b}return[p,r]}
let lastSum='';
function summary(){const R=els.filter(e=>e.k==='room'&&onF(e)),[p,r]=seatCount(),tot=R.reduce((a,x)=>a+rArea(x),0)/1e4;
 const h='<h2>Riepilogo stanze</h2>'+(!R.length?'<p class="muted" style="margin:0">Nessuna stanza: chiudi un perimetro di muri o usa lo strumento Stanza (R).</p>':
 `<table class="sum"><tbody>${R.map(r=>`<tr data-id="${r.id}" class="${r.id===sel?'on':''}"><td><i class="dot" style="background:var(--r${r.c||0})"></i>${esc(r.name)}</td><td class="n">${r.poly?r.poly.length+' lati':m2(r.w)+' × '+m2(r.h)}</td><td class="n">${ar(r)} m²</td></tr>`).join('')}</tbody><tfoot><tr><td>Totale ${floors.length>1?esc(fName(curF)):''}</td><td></td><td class="n">${totA()} m²</td></tr>${floors.length>1?`<tr><td>Edificio · ${floors.length} piani</td><td></td><td class="n">${totAll()} m²</td></tr>`:''}</tfoot></table>`+
 (p||r?`<p class="muted" style="margin:10px 0 0">Postazioni di lavoro <b class="num">${p}</b>${p?` · <b class="num">${nf(tot/p)} m²</b> per postazione`:''}${r?` · posti riunione <b class="num">${r}</b>`:''}</p>`:'')+'<div class="row"><button class="b" id="tsv">Copia tabella</button></div>');
 if(h!==lastSum){$('#sumbox').innerHTML=h;lastSum=h}}
$('#sumbox').onclick=async ev=>{if(ev.target.id==='tsv'){const R=els.filter(e=>e.k==='room'),t='Stanza\tLarghezza (m)\tProfondità (m)\tSuperficie (m²)\n'+R.map(r=>[r.name,r.poly?'':m2(r.w),r.poly?'':m2(r.h),ar(r)].join('\t')).join('\n')+`\nTotale\t\t\t${totA()}`;
 try{await navigator.clipboard.writeText(t);toast('Tabella copiata: incollala in Excel')}catch(e){toast('Copia non permessa dal browser')}return}
 const tr=ev.target.closest('tr[data-id]');if(tr){if(mode!=='arch')setMode('arch');sel=+tr.dataset.id;setTool('sel');props()}};

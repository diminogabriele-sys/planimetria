// Planimetria · Avvio
// ——— avvio ———
new ResizeObserver(render).observe(wrap);
let ok=false;try{const s=localStorage.getItem('planimetria-v1');if(s){restore(s);ok=els.length>0}const m=JSON.parse(localStorage.getItem('planimetria-meta')||'null');
 if(m){if(m.proj)proj={...proj,...m.proj};else if(m.pname)proj.name=m.pname;grid=m.grid||10;wallT=m.wallT||15;newGlass=!!m.newGlass;roomWalls=m.roomWalls!==false;autoRooms=m.autoRooms!==false;symK=m.symK||2;if(m.lay)lay={...lay,...m.lay};prodSpec=m.prodSpec||1200;baseOp=m.baseOp||.15;if(m.curF)curF=m.curF;if(m.MF)MF=m.MF;tamb=m.tamb||30;pdi=m.pdi||6;if(MODES.some(x=>x[0]===m.mode))mode=m.mode}
 bg=JSON.parse(localStorage.getItem('planimetria-bg')||'null')}catch(e){}
proj=normProj(proj);
if(!ok){office();proj.name=proj.name||'Ufficio open space'}
if(!circ.length)circ=defCirc();
$('#gr').value=grid;$('#wt').value=wallT;$('#wg').value=newGlass?'1':'0';$('#rw').value=roomWalls?'1':'0';$('#ar').value=autoRooms?'1':'0';$('#symk').value=String(symK);
menuUI();floorUI();projUI();markPre();markEl();markIt();bgPanel();setBg();blkUI();setMode(mode);requestAnimationFrame(fit);

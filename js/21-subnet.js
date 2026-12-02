// Planimetria · Indirizzamento IP e subnetting: rete e prefisso per ogni VLAN, gateway, DHCP, verifiche, calcolatore e VLSM
// ——— aritmetica IPv4 (numeri senza segno a 32 bit)
const ip2n=s=>{const p=String(s).trim().split('.');if(p.length!==4||p.some(x=>!/^\d{1,3}$/.test(x)||+x>255))return null;return((+p[0]<<24)>>>0)+(+p[1]<<16)+(+p[2]<<8)+ +p[3]};
const n2ip=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.');
const pfxMask=p=>p<=0?0:(0xFFFFFFFF<<(32-p))>>>0;
const maskStr=p=>n2ip(pfxMask(p));
function mask2pfx(s){const n=ip2n(s);if(n==null)return null;const b=n.toString(2).padStart(32,'0');return/^1*0*$/.test(b)?b.indexOf('0')<0?32:b.indexOf('0'):null}
// accetta «10.0.0.0/22», «10.0.0.0 255.255.252.0» o «10.0.0.0 /22»
function cidrParse(s){s=String(s).trim().replace(/\s*\/\s*/,'/');let m=s.match(/^(\S+)\/(\d{1,2})$/);if(m){const n=ip2n(m[1]),p=+m[2];return n==null||p>32?null:{n,p}}
 m=s.match(/^(\S+)\s+(\S+)$/);if(m){const n=ip2n(m[1]),p=mask2pfx(m[2]);return n==null||p==null?null:{n,p}}return null}
function snCalc(n,p){const M=pfxMask(p),net=(n&M)>>>0,size=2**(32-p),bc=(net+size-1)>>>0,first=p>=31?net:net+1,last=p>=31?bc:bc-1;
 const o=net>>>24,cls=o<128?'A':o<192?'B':o<224?'C':o<240?'D (multicast)':'E';
 const priv=(net>>>24)===10||((net>>>20)===0xAC1)||((net>>>16)===0xC0A8),cgn=(net>>>22)===(0x64400000>>>22);
 return{net,p,size,bc,first,last,hosts:p>=31?size:size-2,mask:maskStr(p),wild:n2ip(~M>>>0),cls,priv,cgn,aligned:n===net}}
const inSn=(ip,S)=>{const n=typeof ip==='number'?ip:ip2n(ip);return n!=null&&n>=S.net&&n<=S.bc};
const snOver=(A,B)=>A.net<=B.bc&&B.net<=A.bc;
const snTxt=S=>`${n2ip(S.net)}/${S.p}`;
// ——— rete di ogni VLAN: se non indicata, 192.168.<VLAN>.0/24 (fino a 254) oppure 10.<VLAN÷256>.<VLAN mod 256>.0/24
function vNet0(id){id=+id;return id>=2&&id<=254?ip2n(`192.168.${id}.0`):ip2n(`10.${(id>>8)&255}.${id&255}.0`)}
function vSn(v){if(v==null)return snCalc(ip2n('192.168.10.0'),24);if(typeof v!=='object')v=netCfg().vlans.find(x=>+x.id===+v)||{id:+v};const p=+v.pfx||24,n=v.net!=null?ip2n(v.net):vNet0(v.id);return snCalc(n==null?vNet0(v.id):n,p)}
const vGwN=v=>{if(typeof v!=='object')v=netCfg().vlans.find(x=>+x.id===+v)||{id:+v};const S=vSn(v),g=v.gw?ip2n(v.gw):null;return g!=null&&g>S.net&&g<S.bc?g:S.first};
const vGw=v=>n2ip(vGwN(v));
// DHCP: d0/d1 sono scostamenti dall'indirizzo di rete (con /24 coincidono con l'ultimo numero dell'indirizzo)
function vDhcp(v){if(typeof v!=='object')v=netCfg().vlans.find(x=>+x.id===+v)||{id:+v,d0:100,d1:199};const S=vSn(v),max=S.size-2,a=Math.max(1,Math.min(max,+v.d0||1)),b=Math.max(a,Math.min(max,+v.d1||max));return{a,b,from:S.net+a,to:S.net+b,n:b-a+1}}
// intervallo DHCP di default per una rete di dimensione data: un quarto circa agli indirizzi fissi, il resto al DHCP
function dhcpDef(p,nst=0){if(p===24&&nst<90)return{d0:100,d1:199};const size=2**(32-p),d0=Math.min(size-3,Math.max(Math.floor(size/4),nst+3));return{d0,d1:size-2}}
const vStatics=id=>{try{return[...netGet().N.values()].filter(x=>x.e&&x.vlan===+id&&x.static&&x.e.t!=='fw').length}catch(e){return 0}};
// porta indirizzi riservati e inoltri nella nuova rete mantenendo la posizione (scostamento) dentro la rete
function remapIps(id,oS,nS){const C=netCfg(),mv=ip=>{const n=ip2n(ip);if(n==null||!inSn(n,oS))return ip;const o=n-oS.net;return o>0&&o<nS.size-1?n2ip(nS.net+o):null};const R={};for(const[k,ip]of Object.entries(C.res)){const x=mv(ip);if(x)R[k]=x}setNet('res',R);const S=svcOf();setSvc('pf',S.pf.map(p=>({...p,ip:mv(p.ip)||p.ip})))}
// ——— assegnazione degli indirizzi (usata da netGet)
function ipAlloc(v,static_,cnt,resv){const S=vSn(v),g=vGwN(v),D=vDhcp(v),k=v.id+(static_?'s':'d');let off;
 for(;;){cnt[k]=(cnt[k]||0)+1;off=static_?cnt[k]:D.a+cnt[k]-1;const ip=S.net+off;
  if(static_){if(ip===g)continue;if(ip>=D.from&&ip<=D.to){cnt[k]=D.b;continue}if(ip>S.last)return null}else if(ip>D.to)return null;
  if(ip===g||resv.has(n2ip(ip)))continue;return n2ip(ip)}}
// ——— regole del subnetting applicate al progetto
function snCheck(){const C=netCfg(),n=netGet(),out=[],V=C.vlans.map(v=>({v,S:vSn(v)})),S=svcOf();
 const add=(lv,t,fix)=>out.push({lv,t,fix});
 for(const{v,S:s}of V){const nm=`VLAN ${v.id} (${snTxt(s)})`;
  if(v.net&&ip2n(v.net)!==s.net)add('err',`${nm}: «${v.net}/${s.p}» non è un indirizzo di rete, i bit di host devono essere a zero. Rete corretta: ${snTxt(s)}`);
  if(s.p<16||s.p>30)add('err',`${nm}: prefisso /${s.p} fuori dall'intervallo usato in una LAN (/16 – /30)`);
  if(!s.priv)add(s.cgn?'warn':'err',`${nm}: ${s.cgn?'spazio CGNAT 100.64.0.0/10 (RFC 6598), riservato agli operatori':'non è un indirizzo privato RFC 1918 (10/8, 172.16/12, 192.168/16)'}`);
  const g=vGwN(v);if(v.gw&&ip2n(v.gw)!==g)add('err',`${nm}: gateway ${v.gw} fuori dalla rete o uguale a rete/broadcast; uso ${n2ip(g)}`);
  const D=vDhcp(v);if(g>=D.from&&g<=D.to)add('err',`${nm}: il gateway ${n2ip(g)} è dentro l'intervallo DHCP`);
  const N=[...n.N.values()].filter(x=>x.e&&x.vlan===v.id&&!['ont'].includes(x.e.t)),dyn=N.filter(x=>!x.static).length,used=N.length+1;
  if(dyn>D.n)add('err',`${nm}: ${dyn} client DHCP ma l'intervallo ne contiene ${D.n}`);
  if(used>s.hosts)add('err',`${nm}: ${used} indirizzi necessari (gateway compreso), la rete ne ha ${s.hosts}`);
  else if(used>s.hosts*.8)add('warn',`${nm}: occupata al ${Math.round(used/s.hosts*100)} %, lascia almeno il 20 % di margine per la crescita`);
  for(const x of N)if(x.ip&&!inSn(x.ip,s))add('err',`${netName(x.e)}: ${x.ip} fuori dalla rete ${snTxt(s)} della VLAN ${v.id}`);
  for(const x of N)if(x.ip&&x.static&&!C.res[x.e.id]&&ip2n(x.ip)>=D.from&&ip2n(x.ip)<=D.to)add('warn',`${netName(x.e)}: indirizzo fisso ${x.ip} dentro l'intervallo DHCP`)}
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)if(snOver(V[i].S,V[j].S))add('err',`VLAN ${V[i].v.id} (${snTxt(V[i].S)}) e VLAN ${V[j].v.id} (${snTxt(V[j].S)}) si sovrappongono`);
 const ont=cidrParse('192.168.100.0/24');for(const{v,S:s}of V)if(snOver(s,snCalc(ont.n,ont.p)))add('err',`VLAN ${v.id} si sovrappone alla rete del modem/ONT 192.168.100.0/24`);
 if(S.vpn!=='none'){const vp=cidrParse(S.vpnNet);if(!vp)add('err',`Rete VPN «${S.vpnNet}» non valida`);else{const vs=snCalc(vp.n,vp.p);for(const{v,S:s}of V)if(snOver(s,vs))add('err',`VLAN ${v.id} si sovrappone alla rete VPN ${snTxt(vs)}`);if(vs.hosts<S.vpnUsers)add('err',`Rete VPN ${snTxt(vs)}: ${vs.hosts} indirizzi per ${S.vpnUsers} utenti`);
  for(const h of['192.168.0.0/24','192.168.1.0/24'])for(const{v,S:s}of V){const x=cidrParse(h);if(snOver(s,snCalc(x.n,x.p)))add('warn',`VLAN ${v.id} usa ${h}, la stessa rete di molti router di casa: gli utenti VPN da casa non la raggiungerebbero`)}}}
 for(const[id,ip]of Object.entries(C.res)){const d=byId(+id);if(!d)continue;if(!ipOk(ip))add('err',`${netName(d)}: indirizzo riservato «${ip}» non valido`)}
 return out}
// rotta riassuntiva (supernet) che contiene tutte le VLAN
function snSummary(){const V=netCfg().vlans.map(vSn);if(!V.length)return null;let lo=Math.min(...V.map(s=>s.net)),hi=Math.max(...V.map(s=>s.bc)),p=32;while(p>0&&((lo&pfxMask(p))>>>0)!==((hi&pfxMask(p))>>>0))p--;const S=snCalc(lo,p),tot=V.reduce((a,s)=>a+s.size,0);return{S,eff:tot/S.size}}
// ——— VLSM: assegna le reti dalla più grande alla più piccola dentro un blocco
function pfxFor(h){let p=30;while(p>0&&2**(32-p)-2<h)p--;return p}
function vlsm(base,req){const B=cidrParse(base);if(!B)return{err:'Blocco di partenza non valido (es. 10.10.0.0/16)'};const bs=snCalc(B.n,B.p);let cur=bs.net;const out=[];
 for(const r of[...req].sort((a,b)=>pfxFor(a.h)-pfxFor(b.h)||a.id-b.id)){const p=pfxFor(r.h),sz=2**(32-p);cur=Math.ceil(cur/sz)*sz;const s=snCalc(cur,p);if(s.bc>bs.bc)return{err:`Il blocco ${snTxt(bs)} non basta: manca spazio per la VLAN ${r.id} (/${p})`,out};out.push({...r,S:s});cur=s.bc+1}
 return{out,used:out.reduce((a,x)=>a+x.S.size,0),tot:bs.size,bs}}
// host necessari per VLAN: apparati del progetto + 30 % di crescita, minimo 6
function vlanNeed(v){const n=netGet(),k=[...n.N.values()].filter(x=>x.e&&x.vlan===v.id&&x.e.t!=='ont').length+1;return Math.max(14,Math.ceil(k*1.5))}
function setVlanNet(id,net,p,gw){const oS=vSn(+id),nst=vStatics(id),V=netCfg().vlans.map(v=>{if(+v.id!==+id)return v;const S=snCalc(ip2n(net),p),keep=(+v.pfx||24)===p;const o={...v,net:n2ip(S.net),pfx:p,...(keep?{}:dhcpDef(p,nst))};if(gw)o.gw=gw;else delete o.gw;return o});setNet('vlans',V);remapIps(id,oS,vSn(+id))}
// ——— finestra «Indirizzi IP e subnetting»
let SNT='plan',SNC='192.168.10.0/24';
function subnetModal(t){if(t)SNT=t;const T=[['plan','Piano IP del progetto'],['calc','Calcolatore'],['vlsm','VLSM'],['reg','Regole']];
 modal(`<h2>Indirizzi IP e subnetting</h2><div class="row" style="gap:6px;margin:6px 0 10px">${T.map(([id,n])=>`<button class="b${id===SNT?' p':''}" data-snt="${id}">${n}</button>`).join('')}</div><div id="sn-body">${SNT==='plan'?snPlanHtml():SNT==='calc'?snCalcHtml():SNT==='vlsm'?snVlsmHtml():snRulesHtml()}</div>`);
 const B=$('#box');
 B.onclick=ev=>{const x=ev.target.closest('button');if(!x)return;if(x.dataset.snt)return subnetModal(x.dataset.snt);
  if(x.id==='sn-go'){SNC=$('#sn-in').value;return subnetModal('calc')}
  if(x.id==='vl-go')return subnetModal('vlsm');
  if(x.id==='vl-apply'){const R=vlsmRun();if(R.err){toast(R.err);return}const b=snap();for(const r of R.out)setVlanNet(r.id,n2ip(r.S.net),r.S.p);SIM.net=null;lastIt='';push(b);chLog(`Piano IP ricalcolato con VLSM dal blocco ${$('#vl-base').value}`);render();toast('Piano IP applicato');return subnetModal('plan')}};
 B.onchange=ev=>{const x=ev.target,d=x.dataset;if(d.snn!=null||d.snp!=null||d.sng!=null||d.snd!=null){snPlanEdit(x);return subnetModal('plan')}
  if(x.id==='vl-base'||d.vlh!=null)return subnetModal('vlsm')};
 const i=$('#sn-in');if(i)i.onkeydown=e=>{if(e.key==='Enter'){SNC=i.value;subnetModal('calc')}}}
function snPlanEdit(x){const d=x.dataset,id=+(d.snn??d.snp??d.sng??d.snd),C=netCfg(),v=C.vlans.find(y=>+y.id===id),S=vSn(v),b=snap();
 if(d.snn!=null){const r=cidrParse(x.value.includes('/')?x.value:x.value+'/'+S.p);if(!r){toast('Rete non valida: es. 10.0.20.0/23');return}const s=snCalc(r.n,r.p);if(!s.aligned)toast(`${x.value} non è un indirizzo di rete: uso ${snTxt(s)}`);setVlanNet(id,n2ip(s.net),r.p)}
 else if(d.snp!=null){const p=+x.value;setVlanNet(id,n2ip(snCalc(S.net,p).net),p)}
 else if(d.sng!=null){const g=x.value.trim();if(g&&!inSn(g,S)){toast(`Il gateway deve stare in ${snTxt(S)}`);return}setNet('vlans',C.vlans.map(y=>+y.id===id?(g?{...y,gw:g}:(({gw,...r})=>r)(y)):y))}
 else{const[a,bb]=x.value.split(/\s*[–-]\s*/).map(s=>s.trim()),A=ip2n(a),Bn=ip2n(bb);if(A==null||Bn==null||!inSn(A,S)||!inSn(Bn,S)||Bn<A||A===S.net||Bn===S.bc){toast(`Intervallo DHCP non valido: due indirizzi di ${snTxt(S)}, es. ${n2ip(S.net+10)} - ${n2ip(S.last)}`);return}setNet('vlans',C.vlans.map(y=>+y.id===id?{...y,d0:A-S.net,d1:Bn-S.net}:y))}
 SIM.net=null;lastIt='';push(b);chLog(`VLAN ${id}: indirizzamento modificato`);render()}
function snPlanHtml(){const C=netCfg(),n=netGet(),iss=snCheck(),sum=snSummary(),pfx=[16,17,18,19,20,21,22,23,24,25,26,27,28,29,30];
 const rows=C.vlans.map(v=>{const S=vSn(v),D=vDhcp(v),used=[...n.N.values()].filter(x=>x.e&&x.vlan===v.id&&x.e.t!=='ont').length+1,pc=Math.round(used/S.hosts*100);
  return`<tr><td class="n"><b>${v.id}</b><br><small class="muted">${esc(v.n)}</small></td><td><input data-snn="${v.id}" value="${n2ip(S.net)}" style="width:118px" aria-label="Rete VLAN ${v.id}"></td>
  <td><select data-snp="${v.id}" aria-label="Prefisso VLAN ${v.id}">${pfx.map(p=>`<option value="${p}" ${p===S.p?'selected':''}>/${p} · ${maskStr(p)}</option>`).join('')}</select></td>
  <td><input data-sng="${v.id}" value="${esc(v.gw||'')}" placeholder="${n2ip(S.first)}" style="width:118px" aria-label="Gateway VLAN ${v.id}"></td><td class="num">${n2ip(S.bc)}</td>
  <td><input data-snd="${v.id}" value="${n2ip(D.from)} - ${n2ip(D.to)}" style="width:210px" aria-label="Intervallo DHCP VLAN ${v.id}"></td><td class="n ${pc>100?'koc':pc>80?'wnc':''}">${used} / ${S.hosts}<br><small class="muted">${pc} %</small></td></tr>`}).join('');
 const E=iss.filter(x=>x.lv==='err'),W=iss.filter(x=>x.lv==='warn');
 return`<p class="muted" style="margin:0 0 6px">Ogni VLAN è una rete IP. Scrivi la rete (o la rete con il prefisso, es. 10.0.20.0/23), scegli il prefisso, il gateway (vuoto = primo indirizzo utile) e l'intervallo DHCP. Le modifiche aggiornano indirizzi, simulazione, configurazioni e relazione.</p>
 <div style="overflow-x:auto"><table class="ctab"><thead><tr><th class="n">VLAN</th><th>Rete</th><th>Prefisso · maschera</th><th>Gateway</th><th>Broadcast</th><th>DHCP</th><th class="n">Usati / utili</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${sum&&sum.S.p<16?`<p class="muted" style="margin:8px 0 0">Le VLAN stanno in blocchi di indirizzi lontani: nessuna rotta riassuntiva utile. Il VLSM le raccoglie in un blocco unico.</p>`:''}${sum&&sum.S.p>=16?`<p style="margin:8px 0 0">Rotta riassuntiva di tutte le VLAN: <b class="num">${snTxt(sum.S)}</b> <span class="muted">(occupata al ${Math.round(sum.eff*100)} %: utile per le rotte VPN e verso altre sedi${sum.eff<.25?'; reti sparse, valuta un blocco unico con il VLSM':''})</span></p>`:''}
 <h3>Verifiche</h3>${E.length||W.length?`<ul style="margin:4px 0 0;padding-left:18px">${E.map(x=>`<li class="koc">${esc(x.t)}</li>`).join('')}${W.map(x=>`<li class="wnc">${esc(x.t)}</li>`).join('')}</ul>`:'<p class="okc" style="margin:0">✓ Piano coerente: reti allineate, nessuna sovrapposizione, gateway e DHCP dentro le reti, spazio sufficiente.</p>'}`}
function snCalcHtml(){const r=cidrParse(SNC);let body='';
 if(!r)body='<p class="koc">Scrivi un indirizzo con prefisso (192.168.10.37/26) o con maschera (192.168.10.37 255.255.255.192).</p>';
 else{const S=snCalc(r.n,r.p),bin=n=>n.toString(2).padStart(32,'0').replace(/(.{8})(?!$)/g,'$1.'),kv=[['Indirizzo',n2ip(r.n)+(S.aligned?' (è l\'indirizzo di rete)':'')],['Rete',snTxt(S)],['Maschera',`${S.mask} (/${S.p})`],['Wildcard (ACL, OSPF)',S.wild],['Broadcast',S.p>=31?'— (nessuno)':n2ip(S.bc)],['Primo utile',n2ip(S.first)],['Ultimo utile',n2ip(S.last)],['Indirizzi utili',S.p===31?'2 (collegamento punto-punto, RFC 3021)':S.p===32?'1 (singolo host)':`${S.hosts.toLocaleString('it-IT')} = 2^${32-S.p} − 2`],['Classe storica',S.cls],['Tipo',S.priv?'privato (RFC 1918)':S.cgn?'CGNAT (RFC 6598)':'pubblico']];
  const up=S.p>0?snCalc(S.net,S.p-1):null;
  body=`<div class="kv" style="grid-template-columns:auto minmax(0,1fr)">${kv.map(([a,b])=>`<span>${a}</span><b class="num">${esc(String(b))}</b>`).join('')}</div>
  <h3>In binario</h3><pre class="con" style="white-space:pre;overflow:auto;margin:0">Indirizzo ${bin(r.n)}\nMaschera  ${bin(pfxMask(S.p))}\nRete      ${bin(S.net)}\n          ${'^'.repeat(S.p).replace(/(.{8})(?!$)/g,'$1 ').padEnd(35)} ${S.p} bit di rete, ${32-S.p} di host</pre>
  ${S.p<30?`<h3>Divisione in sottoreti</h3><div style="overflow-x:auto"><table class="ctab"><thead><tr><th>Diviso in</th><th>Prefisso</th><th class="n">Utili ciascuna</th><th>Prime reti</th></tr></thead><tbody>${[1,2,3,4].filter(k=>S.p+k<=30).map(k=>{const p=S.p+k,sz=2**(32-p);return`<tr><td>${2**k} reti</td><td>/${p} · ${maskStr(p)}</td><td class="n">${(sz-2).toLocaleString('it-IT')}</td><td class="num">${[0,1,2].filter(i=>i<2**k).map(i=>n2ip(S.net+i*sz)+'/'+p).join(' · ')}${2**k>3?' …':''}</td></tr>`}).join('')}</tbody></table></div>`:''}
  ${up?`<p class="muted" style="margin:6px 0 0">Unita alla rete vicina diventa ${snTxt(up)} (${(up.hosts).toLocaleString('it-IT')} indirizzi utili).</p>`:''}`}
 return`<div class="row"><input id="sn-in" value="${esc(SNC)}" style="flex:1;min-width:0;font-family:ui-monospace,monospace" aria-label="Indirizzo e prefisso" placeholder="192.168.10.37/26"><button class="b p" id="sn-go">Calcola</button></div>${body}`}
let VLB='10.10.0.0/16';const VLH={};
function vlsmRun(){const base=$('#vl-base')?.value||VLB;VLB=base;const req=netCfg().vlans.map(v=>{const i=document.querySelector(`[data-vlh="${v.id}"]`);if(i)VLH[v.id]=Math.max(1,+i.value||1);return{id:v.id,n:v.n,h:VLH[v.id]||vlanNeed(v)}});return vlsm(base,req)}
function snVlsmHtml(){const C=netCfg(),req=C.vlans.map(v=>({id:v.id,n:v.n,h:VLH[v.id]||vlanNeed(v)})),R=vlsm(VLB,req);
 return`<p class="muted" style="margin:0 0 6px">Il VLSM (maschere di lunghezza variabile) dà a ogni VLAN la rete più piccola che contiene i suoi host, partendo dalla più grande, così il blocco non si frammenta. Gli host proposti sono gli apparati del progetto più il 50 % di crescita (almeno 14): puoi cambiarli.</p>
 <label class="f">Blocco da suddividere<input id="vl-base" value="${esc(VLB)}" style="font-family:ui-monospace,monospace"></label>
 <div style="overflow-x:auto"><table class="ctab"><thead><tr><th class="n">VLAN</th><th>Nome</th><th class="n">Host richiesti</th><th>Rete assegnata</th><th>Maschera</th><th class="n">Utili</th><th>Gateway</th></tr></thead><tbody>${req.map(r=>{const o=(R.out||[]).find(x=>x.id===r.id);return`<tr><td class="n"><b>${r.id}</b></td><td>${esc(r.n)}</td><td><input type="number" min="1" data-vlh="${r.id}" value="${r.h}" style="width:80px"></td><td class="num">${o?snTxt(o.S):'—'}</td><td class="num">${o?o.S.mask:''}</td><td class="n">${o?o.S.hosts:''}</td><td class="num">${o?n2ip(o.S.first):''}</td></tr>`}).join('')}</tbody></table></div>
 ${R.err?`<p class="koc">${esc(R.err)}</p>`:`<p class="muted" style="margin:6px 0 0">Usati ${R.used.toLocaleString('it-IT')} indirizzi su ${R.tot.toLocaleString('it-IT')} del blocco (${(R.used/R.tot*100).toLocaleString('it-IT',{maximumFractionDigits:1})} %); il resto resta libero per VLAN future.</p>`}
 <div class="row"><button class="b" id="vl-go">Ricalcola</button><button class="b p" id="vl-apply" ${R.err?'disabled':''}>Applica al progetto</button></div>`}
function snRulesHtml(){return`<table class="ctab"><thead><tr><th style="width:30%">Regola</th><th>Che cosa controlla il programma</th></tr></thead><tbody>
<tr><td>Indirizzo di rete allineato</td><td>Con prefisso /p i 32 − p bit di host della rete sono a zero: 10.0.20.0/23 va bene, 10.0.21.0/23 no (la rete è 10.0.20.0).</td></tr>
<tr><td>Indirizzi utili</td><td>2^(32 − p) − 2: si tolgono rete e broadcast. /24 = 254, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2. /31 solo per collegamenti punto-punto (RFC 3021).</td></tr>
<tr><td>Prefissi in una LAN</td><td>Fra /16 e /30. Reti più grandi di /22–/23 sono sconsigliate per un'unica VLAN: troppo traffico broadcast.</td></tr>
<tr><td>Indirizzi privati</td><td>10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (RFC 1918). 100.64.0.0/10 è dello spazio degli operatori (CGNAT).</td></tr>
<tr><td>Nessuna sovrapposizione</td><td>Due VLAN, la rete VPN e la rete del modem/ONT (192.168.100.0/24) non devono condividere indirizzi, altrimenti il routing è ambiguo.</td></tr>
<tr><td>Gateway</td><td>Dentro la rete, diverso da rete e broadcast; di solito il primo utile. Non deve cadere nell'intervallo DHCP.</td></tr>
<tr><td>DHCP e indirizzi fissi</td><td>L'intervallo DHCP sta nella rete e contiene tutti i client automatici; gli indirizzi fissi (server, switch, stampanti) vanno fuori dall'intervallo. Le prenotazioni DHCP sono legate al MAC.</td></tr>
<tr><td>Margine di crescita</td><td>Avviso oltre l'80 % di occupazione della rete.</td></tr>
<tr><td>VPN da casa</td><td>Avviso se una VLAN usa 192.168.0.0/24 o 192.168.1.0/24: molti router domestici usano le stesse reti e l'utente VPN non le raggiungerebbe.</td></tr>
<tr><td>VLSM e riassunto</td><td>Le reti si assegnano dalla più grande alla più piccola, allineate alla propria dimensione. La rotta riassuntiva è il prefisso più lungo che le contiene tutte.</td></tr></tbody></table>`}
// gli errori di subnetting entrano nella verifica «Indirizzi IP e DHCP»
{const _ii=ipIssues;ipIssues=function(){const a=_ii();return[...a,...snCheck().filter(x=>x.lv==='err'&&!/fuori dalla rete/.test(x.t)).map(x=>x.t)]}}

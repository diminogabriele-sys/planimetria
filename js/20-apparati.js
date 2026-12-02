// Planimetria · Apparati: finestra unica di ogni apparato (panoramica, configurazione, CLI) senza passare dalla simulazione
// ——— che tipo di apparato è
const DEVPASS=['pp','mont','cm','odf','pdu','upsr','rj45','rj2','rjf','pto'];
function devKind(e){if(!e||e.k!=='it'||isRack(e)||DEVPASS.includes(e.t))return null;if(isSw(e))return'sw';if(e.t==='fw')return'fw';if(e.t==='ont')return'ont';return'host'}
// nome host personalizzato (comando hostname o campo «Nome host»)
{const _nn=netName;netName=function(e){return e&&typeof e==='object'&&e.host?e.host:_nn(e)}}
function defName(e){const h=e.host;delete e.host;const n=netName(e);if(h)e.host=h;return n}
const DEV={id:null,tab:'ov'},CLI={};
const cliOf=e=>CLI[e.id]||(CLI[e.id]={H:[],m:devKind(e)==='host'?'host':'priv',ifs:[],vl:null,hist:[],hi:0});
function cliPrompt(e){const s=cliOf(e),h=netName(e);if(s.m==='host')return'C:\\>';return h+({exec:'>',priv:'#',conf:'(config)#',if:s.ifs.length>1?'(config-if-range)#':'(config-if)#',vlan:'(config-vlan)#'}[s.m]||'#')}
// ——— modifiche con annulla
function devEdit(fn,log){const b=snap();const r=fn();SIM.net=null;lastIt='';push(b);if(log)chLog(log);render();return r}
const vlanExists=id=>netCfg().vlans.some(v=>+v.id===+id);
function vlanAdd(id,n){const V=netCfg().vlans;if(V.some(v=>+v.id===+id))return false;setNet('vlans',[...V,{id:+id,n:n||'VLAN'+String(id).padStart(4,'0'),d0:100,d1:199}].sort((a,b)=>a.id-b.id));return true}
const vlanOk=id=>Number.isInteger(+id)&&+id>=2&&+id<=4094;
// nomi delle porte: gi1/0/1, g1/0/1, GigabitEthernet1/0/1, te1/1/1 …
const pNorm=s=>String(s).toLowerCase().replace(/\s+/g,'').replace(/^(gigabitethernet|gigabit|gig|gi|g|ge)(?=\d)/,'gi').replace(/^(tengigabitethernet|tengig|te|t|xe)(?=\d)/,'te');
function portsParse(e,txt){const P=portsOf(e),M=new Map(P.map(p=>[pNorm(p),p])),out=[];
 for(const part of txt.split(',').map(x=>x.trim()).filter(Boolean)){const m=part.match(/^(.*?)(\d+)\s*-\s*(?:[a-z]+[\d/]*\/)?(\d+)$/i);
  if(m&&!M.has(pNorm(part))){const a=+m[2],b=+m[3];if(b<a||b-a>96)return null;for(let i=a;i<=b;i++){const p=M.get(pNorm(m[1]+i));if(!p)return null;out.push(p)}}
  else{const p=M.get(pNorm(part));if(!p)return null;out.push(p)}}
 return out.length?[...new Set(out)]:null}
// ——— interprete dei comandi
function devCli(e,raw){const s=cliOf(e),k=devKind(e);let c=raw.trim().replace(/\s+/g,' ');const q=c.toLowerCase();
 if(!c)return'';if(s.m==='host')return hostCli(e,c,q);
 // abbreviazioni comuni
 const ab=q.replace(/^conf(igure)?( t(erminal)?)?$/,'configure terminal').replace(/^en(able)?$/,'enable').replace(/^(wr|write|write mem(ory)?|copy run(ning-config)? start(up-config)?)$/,'write memory').replace(/^sh(ow)? /,'show ').replace(/^int(erface)? /,'interface ').replace(/^sw(itchport)? /,'switchport ').replace(/^desc(ription)? /,'description ').replace(/^shut(down)?$/,'shutdown').replace(/^no shut(down)?$/,'no shutdown');
 if(ab==='?'||ab==='help')return devHelp(e);
 if(ab==='enable'){if(s.m==='exec')s.m='priv';return''}
 if(ab==='disable'){s.m='exec';return''}
 if(ab==='end'||ab==='\x1a'){if(s.m!=='exec')s.m='priv';s.ifs=[];s.vl=null;s.svi=null;return''}
 if(ab==='exit'){if(s.m==='if'||s.m==='vlan'){s.m='conf';s.ifs=[];s.vl=null;s.svi=null}else if(s.m==='conf')s.m='priv';else return'(per chiudere la console usa «Chiudi»)';return''}
 if(ab==='write memory')return s.m==='exec'?'% Serve la modalità privilegiata: digita «enable»':'Building configuration...\n[OK] · le modifiche sono già salvate nel progetto';
 if(ab==='configure terminal'){if(s.m==='exec')return'% Serve la modalità privilegiata: digita «enable»';s.m='conf';return'Modalità di configurazione. Un comando per riga, «end» per uscire.'}
 // in configurazione i comandi show si danno con «do»
 if(/^do /.test(ab))return devShow(e,ab.slice(3).replace(/^sh(ow)? /,'show '));
 if(/^(show|ping|traceroute|tracert) /.test(ab)||ab==='show'){if(['conf','if','vlan'].includes(s.m)&&/^show/.test(ab))return devShow(e,ab)+'\n(suggerimento: in configurazione si scrive «do show …»)';return devShow(e,ab)}
 if(s.m==='exec'||s.m==='priv')return`% Comando non riconosciuto: «${c}». Per modificare digita «configure terminal», «?» per l'aiuto.`;
 // ——— comandi di configurazione validi su tutti gli apparati
 let m;
 if((m=c.match(/^hostname (\S+)$/i))){if(!/^[A-Za-z][\w-]{0,39}$/.test(m[1]))return'% Nome non valido: lettere, numeri, - e _, inizia con una lettera';devEdit(()=>{e.host=m[1]},`${netName(e)}: nome host ${m[1]}`);return''}
 if(/^no hostname$/i.test(c)){devEdit(()=>{delete e.host},'Nome host ripristinato');return''}
 if(k==='sw')return swCli(e,s,c,ab);if(k==='fw')return fwCli(e,s,c,ab);
 return`% Comando non riconosciuto: «${c}»`}
function devHelp(e){const s=cliOf(e),k=devKind(e);
 if(s.m==='exec')return'enable                       entra in modalità privilegiata\nshow …                       vedi «enable» e poi «?»\nping <nome o IP>             verifica la raggiungibilità';
 if(s.m==='priv')return(k==='fw'?'show access-lists           regole tra le VLAN\nshow ip nat                  inoltri di porta pubblicati\nshow ip dhcp pool            intervalli DHCP per VLAN\nshow ip dhcp binding         indirizzi assegnati\nshow ip route                reti collegate e rotta predefinita\nshow vpn                     accesso da remoto\n':'show vlan                    VLAN e porte di accesso\nshow interfaces status       stato di tutte le porte\nshow mac address-table       chi è collegato a quale porta\nshow power inline            consumo PoE per porta\n')+'show ip interface brief      indirizzi dell\'apparato\nshow running-config          configurazione completa\nping / traceroute <dest>     prova di raggiungibilità\nconfigure terminal           entra in configurazione\nwrite memory                 salva';
 if(s.m==='conf')return'hostname <nome>              nome dell\'apparato\n'+(k==='sw'?'interface <porta>            configura una porta (es. interface gi1/0/5)\ninterface range <a-b>        più porte insieme (es. interface range gi1/0/1-12)\nvlan <n>                     crea la VLAN ed entra per darle un nome\nno vlan <n>                  elimina la VLAN\n':'interface vlan <n>           interfaccia (gateway) della VLAN\n  ip address <IP> <maschera>  rete, prefisso e gateway della VLAN\nrule <da> <a> permit|deny    regola tra VLAN (a = numero VLAN o internet)\nip nat port-forward tcp|udp <porta est.> <IP interno> <porta int.> [nome]\nno ip nat port-forward <porta est.>\ndhcp pool <vlan> <da> <a>    intervallo DHCP (es. dhcp pool 10 100 199)\ndhcp reserve <nome> <IP>     indirizzo fisso per un dispositivo\nno dhcp reserve <nome>\nvlan <n> [nome]              crea una VLAN\nno vlan <n>\nip dns <IP>                  server DNS per i client\nvpn wireguard|ipsec|none     accesso da remoto\nqos voice / no qos voice     priorità alla voce\nntp server <nome>\n')+'do show …                    comandi show senza uscire\nend                          torna alla modalità privilegiata';
 if(s.m==='if'&&s.svi)return'ip address <IP> <maschera>   o <IP>/<prefisso>\nno ip address\nexit / end';if(s.m==='if')return'switchport mode access|trunk  tipo di porta\nswitchport access vlan <n>   VLAN della porta\nshutdown / no shutdown       disattiva o riattiva\ndescription <testo>          descrizione\nno description\nexit / end';
 if(s.m==='vlan')return'name <nome>                  nome della VLAN\nexit / end';return''}
function devShow(e,q){const k=devKind(e),C=netCfg(),S=svcOf(),pad=(x,w)=>String(x).padEnd(w).slice(0,w),n=netGet();
 if(k==='fw'){
  if(/^show (access-lists|rules|firewall)/.test(q)){const R=Object.entries(C.rules);return'Da      A          Azione\n'+(R.map(([key,v])=>{const[a,b]=key.split('>');return`${pad('VLAN '+a,8)}${pad(b==='inet'?'internet':'VLAN '+b,11)}${v==='deny'?'deny':'permit'}`}).join('\n')||'(nessuna regola: tutto consentito)')+'\nTra VLAN senza regola: permit · stessa VLAN: sempre permit'}
  if(/^show ip nat/.test(q))return S.pf.length?'Proto  Est.   IP interno         Int.   Nome\n'+S.pf.map(p=>`${pad(p.proto,7)}${pad(p.ext,7)}${pad(p.ip,19)}${pad(p.int,7)}${p.n||''}`).join('\n'):'(nessun inoltro di porta)';
  if(/^show ip dhcp pool/.test(q))return'VLAN  Nome                 Rete               Intervallo\n'+C.vlans.map(v=>`${pad(v.id,6)}${pad(v.n,21)}${pad(snTxt(vSn(v)),19)}${n2ip(vDhcp(v).from)} – ${n2ip(vDhcp(v).to)}`).join('\n')+`\nDNS ${C.dns}`;
  if(/^show ip dhcp binding/.test(q)){const R=[...n.N.values()].filter(x=>x.e&&x.ip&&x.kind!=='rack'&&!['fw','ont'].includes(x.e.t)).sort((a,b)=>a.vlan-b.vlan||a.name.localeCompare(b.name));return'Indirizzo          MAC                  Tipo        Nome\n'+R.map(x=>`${pad(x.ip,19)}${pad(x.mac.toLowerCase(),21)}${pad(C.res[x.e.id]?'riservato':x.static?'statico':'dhcp',12)}${netName(x.e)}`).join('\n')}
  if(/^show ip route/.test(q)){const S=svcOf(),sm=snSummary();return'Codici: C collegata, S statica, * predefinita\n'+C.vlans.map(v=>`C    ${pad(snTxt(vSn(v)),20)}collegata, vlan${v.id} (${vGw(v)})`).join('\n')+(S.vpn!=='none'?`\nC    ${pad(S.vpnNet,20)}collegata, VPN`:'')+`\nS*   ${pad('0.0.0.0/0',20)}via 192.168.100.1, wan1`+(sm&&sm.S.p>=16?`\n(riassunto delle VLAN: ${snTxt(sm.S)})`:'')}
  if(/^show vpn/.test(q))return S.vpn==='none'?'VPN non configurata':`${S.vpn==='wg'?'WireGuard':'IPsec'} · rete ${S.vpnNet} · ${S.vpnUsers} utenti`}
 return cliRun(e,q)}
// ——— switch
function swCli(e,s,c,q){let m;
 if((m=q.match(/^interface range (.+)$/))||(m=q.match(/^interface (.+)$/))){const mv=m[1].match(/^vlan ?(\d+)$/);if(mv){const N=netGet().N.get(e.id);if(+mv[1]!==N?.vlan)return`% L'indirizzo di gestione di questo switch è nella VLAN ${N?.vlan}: usa «interface vlan ${N?.vlan}»`;s.m='if';s.ifs=[];s.svi=+mv[1];return`Gestione: ${N.ip}/${N.pfx} · gateway ${N.gw}`}const P=portsParse(e,m[1]);if(!P)return`% Porta «${m[1]}» inesistente. Porte di questo switch: ${portsOf(e)[0]} … ${portsOf(e).at(-1)}`;s.m='if';s.ifs=P;s.vl=null;return P.length>1?`${P.length} porte selezionate`:''}
 if((m=q.match(/^vlan (\d+)(?: (.+))?$/))){if(!vlanOk(m[1]))return'% VLAN fra 2 e 4094';const nm=m[2]&&c.split(' ').slice(2).join(' ');devEdit(()=>{if(!vlanAdd(m[1],nm)&&nm)setNet('vlans',netCfg().vlans.map(v=>+v.id===+m[1]?{...v,n:nm}:v))},`VLAN ${m[1]} creata`);s.m='vlan';s.vl=+m[1];return''}
 if((m=q.match(/^no vlan (\d+)$/)))return vlanDel(+m[1]);
 if(s.m==='vlan'){if((m=c.match(/^name (.+)$/i))){const nm=m[1].slice(0,32);devEdit(()=>setNet('vlans',netCfg().vlans.map(v=>+v.id===s.vl?{...v,n:nm}:v)),`VLAN ${s.vl}: nome ${nm}`);return''}return`% Comando non valido in configurazione VLAN: «${c}»`}
 if(s.m==='if'&&s.svi){let r;if((m=c.match(/^ip address (\S+)(?:\s+(\S+))?$/i))){const S=vSn(s.svi),ip=m[1].split('/')[0];if(!ipOk(ip))return'% Indirizzo non valido';if(!inSn(ip,S)||ip2n(ip)===S.net||ip2n(ip)===S.bc)return`% ${ip} non è un indirizzo utile della rete ${snTxt(S)} della VLAN ${s.svi}`;const pm=m[1].includes('/')?+m[1].split('/')[1]:m[2]?mask2pfx(m[2]):S.p;if(pm!==S.p)return`% La VLAN ${s.svi} è ${snTxt(S)}: la maschera deve essere ${S.mask} (/${S.p})`;if(ip2n(ip)===vGwN(s.svi))return'% È l\'indirizzo del gateway';devEdit(()=>setNet('res',{...netCfg().res,[e.id]:ip}),`${netName(e)}: gestione ${ip}/${S.p}`);return''}if(/^no ip address$/i.test(c)){const R={...netCfg().res};delete R[e.id];devEdit(()=>setNet('res',R),`${netName(e)}: gestione automatica`);return''}return'% Sull\'interfaccia di gestione: ip address <IP> <maschera> · no ip address · exit'}
 if(s.m==='if'){const P=s.ifs,set=(fn,log)=>{devEdit(()=>{e.pcfg={...(e.pcfg||{})};for(const p of P)e.pcfg[p]=fn({...(e.pcfg[p]||{})})},`${netName(e)} ${P.length>1?P[0]+'…'+P.at(-1):P[0]}: ${log}`);return''};
  if(q==='shutdown')return set(x=>({...x,off:true}),'disattivata');
  if(q==='no shutdown')return set(x=>({...x,off:false}),'attivata');
  if(q==='switchport mode trunk')return set(x=>({...x,vlan:'trunk'}),'trunk');
  if(q==='switchport mode access')return set(x=>({...x,vlan:x.vlan==='trunk'?'auto':x.vlan}),'accesso');
  if((m=q.match(/^switchport access vlan (\d+)$/))){if(!vlanOk(m[1]))return'% VLAN fra 2 e 4094';let w='';if(!vlanExists(m[1])){vlanAdd(m[1]);w=`% La VLAN ${m[1]} non esisteva: creata (dalle un nome con «vlan ${m[1]}» e «name …»)`}set(x=>({...x,vlan:+m[1]}),`VLAN ${m[1]}`);return w}
  if((m=c.match(/^desc(?:ription)? (.+)$/i)))return set(x=>({...x,desc:m[1].slice(0,60)}),'descrizione');
  if(q==='no description')return set(x=>({...x,desc:''}),'descrizione rimossa');
  if(/^switchport/.test(q))return'% Uso: switchport mode access|trunk · switchport access vlan <n>';
  return`% Comando non valido sulla porta: «${c}». Digita «?»`}
 return`% Comando non riconosciuto: «${c}». Digita «?»`}
function vlanDel(id){const C=netCfg();if(!vlanExists(id))return`% La VLAN ${id} non esiste`;if(C.vlans.length<=1)return'% Serve almeno una VLAN';
 const used=els.filter(x=>x.k==='it'&&x.pcfg&&Object.values(x.pcfg).some(p=>+p.vlan===id)).length;
 devEdit(()=>{setNet('vlans',C.vlans.filter(v=>+v.id!==id));for(const x of els)if(x.k==='it'&&x.pcfg)for(const p in x.pcfg)if(+x.pcfg[p].vlan===id)x.pcfg[p]={...x.pcfg[p],vlan:'auto'}},`VLAN ${id} eliminata`);
 return used?`VLAN ${id} eliminata · le porte che la usavano tornano su «Automatica»`:''}
// ——— firewall / router
function fwCli(e,s,c,q){let m;const C=netCfg(),vid=x=>/^(internet|inet|wan)$/.test(x)?'inet':vlanExists(x)?+x:null;
 if((m=q.match(/^interface vlan ?(\d+)$/))){if(!vlanExists(m[1]))return`% La VLAN ${m[1]} non esiste: creala con «vlan ${m[1]}»`;s.m='if';s.ifs=[];s.vl=null;s.svi=+m[1];const S=vSn(+m[1]);return`Interfaccia della VLAN ${m[1]}: ora ${vGw(+m[1])}/${S.p} (${S.mask}). Cambiala con «ip address <IP> <maschera>» o «ip address <IP>/<prefisso>».`}
 if(s.m==='if'&&s.svi){if((m=c.match(/^ip address (\S+)(?:\s+(\S+))?$/i)))return sviAddr(s.svi,m[1],m[2],true);if(/^no ip address$/i.test(c)){devEdit(()=>setNet('vlans',C.vlans.map(v=>{if(+v.id!==s.svi)return v;const{net,pfx,gw,...r}=v;return{...r,...dhcpDef(24)}})),`VLAN ${s.svi}: rete predefinita`);return`VLAN ${s.svi}: torna a ${snTxt(vSn(s.svi))}`}if(/^(shutdown|no shutdown|description .*)$/i.test(c))return'';return`% Su un'interfaccia VLAN del firewall: ip address <IP> <maschera> · no ip address · exit`}
 if((m=q.match(/^vlan (\d+)(?: (.+))?$/))){if(!vlanOk(m[1]))return'% VLAN fra 2 e 4094';if(vlanExists(m[1]))return`VLAN ${m[1]} già presente`;devEdit(()=>vlanAdd(m[1],m[2]&&c.split(' ').slice(2).join(' ')),`VLAN ${m[1]} creata`);return`VLAN ${m[1]} creata · rete ${snTxt(vSn(+m[1]))}, gateway ${vGw(+m[1])} (cambiali con «interface vlan ${m[1]}» e «ip address …»)`}
 if((m=q.match(/^no vlan (\d+)$/)))return vlanDel(+m[1]);
 if((m=q.match(/^(?:rule|access-list|policy) (\w+) (\w+) (permit|allow|deny|block)$/))){const a=vid(m[1]),b=vid(m[2]);if(a==null||a==='inet')return`% Origine «${m[1]}»: indica una VLAN esistente (${C.vlans.map(v=>v.id).join(', ')})`;if(b==null)return`% Destinazione «${m[2]}»: una VLAN esistente o «internet»`;if(a===b)return'% Nella stessa VLAN il traffico è sempre consentito';
  const act=/permit|allow/.test(m[3])?'allow':'deny';devEdit(()=>setNet('rules',{...C.rules,[`${a}>${b}`]:act}),`Firewall: VLAN ${a} → ${b==='inet'?'internet':'VLAN '+b} ${act==='allow'?'consentito':'bloccato'}`);return`VLAN ${a} → ${b==='inet'?'internet':'VLAN '+b}: ${act==='allow'?'consentito':'bloccato'}`}
 if((m=q.match(/^ip nat port-forward (tcp|udp) (\d+) (\d+\.\d+\.\d+\.\d+) (\d+)(?: (.+))?$/))){const ext=+m[2],it=+m[4];if(!ext||ext>65535||!it||it>65535)return'% Porte fra 1 e 65535';if(!ipOk(m[3]))return'% IP interno non valido';const pf=svcOf().pf.filter(p=>!(+p.ext===ext&&p.proto===m[1].toUpperCase()));pf.push({n:m[5]?c.split(' ').slice(7).join(' '):'',proto:m[1].toUpperCase(),ext,ip:m[3],int:it});setSvc('pf',pf);chLog(`Firewall: inoltro ${m[1].toUpperCase()} ${ext} → ${m[3]}:${it}`);return`Inoltro ${m[1].toUpperCase()} ${ext} → ${m[3]}:${it} pubblicato`}
 if((m=q.match(/^no ip nat port-forward (?:(tcp|udp) )?(\d+)$/))){const pf=svcOf().pf,f=pf.filter(p=>!(+p.ext===+m[2]&&(!m[1]||p.proto===m[1].toUpperCase())));if(f.length===pf.length)return`% Nessun inoltro sulla porta ${m[2]}`;setSvc('pf',f);chLog(`Firewall: inoltro ${m[2]} rimosso`);return''}
 if(/^ip nat/.test(q))return'% Uso: ip nat port-forward tcp|udp <porta esterna> <IP interno> <porta interna> [nome]';
 if((m=q.match(/^dhcp pool (\d+) (\S+) (\S+)$/))){if(!vlanExists(m[1]))return`% La VLAN ${m[1]} non esiste`;const v=C.vlans.find(x=>+x.id===+m[1]),S=vSn(v),h=x=>/^\d+$/.test(x)?+x:ip2n(x)==null?-1:ip2n(x)-S.net,a=h(m[2]),b=h(m[3]);if(!(a>=1&&b<=S.size-2&&a<=b))return`% Intervallo non valido: due indirizzi della rete ${snTxt(S)} (es. dhcp pool ${v.id} ${n2ip(S.net+Math.floor(S.size/4))} ${n2ip(S.last)})`;const g=vGwN(v);let w='';if(g>=S.net+a&&g<=S.net+b)w=`\n% Attenzione: il gateway ${n2ip(g)} cade nell'intervallo`;devEdit(()=>setNet('vlans',C.vlans.map(x=>+x.id===+m[1]?{...x,d0:a,d1:b}:x)),`DHCP VLAN ${m[1]}: ${n2ip(S.net+a)}–${n2ip(S.net+b)}`);return`DHCP VLAN ${m[1]}: ${n2ip(S.net+a)} – ${n2ip(S.net+b)} (${b-a+1} indirizzi)`+w}
 if((m=c.match(/^dhcp reserve (\S+) (\d+\.\d+\.\d+\.\d+)$/i))){const d=devByName(m[1]);if(!d)return`% Dispositivo «${m[1]}» non trovato`;if(!ipOk(m[2]))return'% IP non valido';devEdit(()=>setNet('res',{...C.res,[d.id]:m[2]}),`${netName(d)}: indirizzo riservato ${m[2]}`);return`${netName(d)} avrà sempre ${m[2]}`}
 if((m=c.match(/^no dhcp reserve (\S+)$/i))){const d=devByName(m[1]);if(!d||!C.res[d.id])return'% Nessuna prenotazione per questo dispositivo';const r={...C.res};delete r[d.id];devEdit(()=>setNet('res',r),`${netName(d)}: prenotazione rimossa`);return''}
 if((m=q.match(/^(?:ip )?dns(?:-server)? (\S+)$/))){if(!ipOk(m[1]))return'% IP non valido';devEdit(()=>setNet('dns',m[1]),`DNS ${m[1]}`);return''}
 if((m=q.match(/^vpn (wireguard|wg|ipsec|none|off)$/))){const v=/^w/.test(m[1])?'wg':m[1]==='ipsec'?'ipsec':'none';setSvc('vpn',v);chLog(`VPN: ${v}`);return v==='none'?'VPN disattivata':`VPN ${v==='wg'?'WireGuard':'IPsec'} attiva · rete ${svcOf().vpnNet}`}
 if(q==='qos voice'||q==='no qos voice'){setSvc('qos',q==='qos voice');return q==='qos voice'?'Priorità alla voce attiva (DSCP EF)':'Priorità alla voce disattivata'}
 if((m=q.match(/^ntp server (\S+)$/))){setSvc('ntp',m[1]);return''}
 return`% Comando non riconosciuto: «${c}». Digita «?»`}
// «ip address» sull'interfaccia VLAN del firewall: IP del gateway + maschera → rete e prefisso della VLAN
function sviAddr(id,ip,mk,fw){let r;if(ip.includes('/'))r=cidrParse(ip);else if(mk)r=cidrParse(ip+' '+mk);else return'% Manca la maschera: es. ip address 10.0.20.1 255.255.254.0 oppure 10.0.20.1/23';if(!r)return'% Indirizzo o maschera non validi (la maschera deve avere gli 1 tutti a sinistra)';
 const S=snCalc(r.n,r.p);if(r.p<16||r.p>30)return`% Prefisso /${r.p} non adatto a una VLAN: usa fra /16 e /30`;if(r.n===S.net||r.n===S.bc)return`% ${n2ip(r.n)} è l'indirizzo di ${r.n===S.net?'rete':'broadcast'} di ${snTxt(S)}: scegli un indirizzo utile (${n2ip(S.first)} – ${n2ip(S.last)})`;
 const other=netCfg().vlans.filter(v=>+v.id!==+id).find(v=>snOver(vSn(v),S));if(other)return`% ${snTxt(S)} si sovrappone alla VLAN ${other.id} (${snTxt(vSn(other))})`;
 devEdit(()=>{setVlanNet(id,n2ip(S.net),r.p,n2ip(r.n)===n2ip(S.first)?null:n2ip(r.n))},`VLAN ${id}: rete ${snTxt(S)}, gateway ${n2ip(r.n)}`);const D=vDhcp(id);return`VLAN ${id}: rete ${snTxt(S)} · maschera ${S.mask} · gateway ${n2ip(r.n)} · broadcast ${n2ip(S.bc)} · ${S.hosts} indirizzi utili · DHCP ${n2ip(D.from)} – ${n2ip(D.to)}`}
const ipOk=x=>/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(x)&&x.split('.').every(n=>+n<=255);
function devByName(x){x=String(x).toLowerCase();return els.find(d=>devKind(d)&&netName(d).toLowerCase()===x)||null}
// ——— PC, telefoni, telecamere, access point: prompt in stile Windows
function hostCli(e,c,q){const n=netGet(),N=n.N.get(e.id),C=netCfg();let m;
 if(q==='?'||q==='help')return'ipconfig                     indirizzo, maschera e gateway\nipconfig /all                anche MAC, DHCP e DNS\nping <nome o IP>             verifica la raggiungibilità\ntracert <nome o IP>          percorso fino alla destinazione\nip static <IP>               indirizzo fisso (riservato sul firewall)\nip dhcp                      indirizzo automatico\nhostname                     nome del dispositivo\ncls                          pulisce lo schermo';
 if(q==='cls'){cliOf(e).H=[];return''}
 if(q==='hostname')return netName(e);
 if(q==='ipconfig'||q==='ipconfig /all'){if(!N)return'Dispositivo non collegato alla rete';if(!N.ip)return'Indirizzo IPv4 . . . . . . : nessuno (DHCP esaurito o non raggiungibile)';const all=q.endsWith('/all');return`Scheda Ethernet:\n${all?`   Nome host . . . . . . . . : ${netName(e)}\n   Indirizzo fisico  . . . . : ${N.mac.replace(/:/g,'-')}\n   DHCP abilitato  . . . . . : ${N.static?'No':'Sì'}\n`:''}   Indirizzo IPv4  . . . . . : ${N.ip}\n   Subnet mask . . . . . . . : ${maskStr(N.pfx||24)}\n   Gateway predefinito . . . : ${N.gw}${all?`\n   Server DNS  . . . . . . . : ${C.dns}\n   VLAN (dalla porta switch) : ${N.vlan}`:''}`}
 if((m=q.match(/^(ping|tracert|traceroute) (.+)$/)))return cliRun(e,m[1]==='ping'?'ping '+m[2]:'traceroute '+m[2]);
 if((m=q.match(/^ip static (\d+\.\d+\.\d+\.\d+)$/))){if(!ipOk(m[1]))return'IP non valido';devEdit(()=>setNet('res',{...C.res,[e.id]:m[1]}),`${netName(e)}: indirizzo fisso ${m[1]}`);const v=N?.vlan;return`Indirizzo fisso ${m[1]}${v&&!inSn(m[1],vSn(v))?`\nAttenzione: la porta è nella VLAN ${v}, rete ${snTxt(vSn(v))}`:''}`}
 if(q==='ip dhcp'){const r={...C.res};delete r[e.id];devEdit(()=>setNet('res',r),`${netName(e)}: indirizzo da DHCP`);return'Indirizzo automatico (DHCP)'}
 return`«${c}» non è riconosciuto come comando. Digita «help».`}
// ——— finestra dell'apparato
const DEVCHIPS={
 sw:{exec:['enable'],priv:['show vlan','show interfaces status','show mac address-table','show power inline','show running-config','configure terminal'],conf:['interface gi1/0/1','interface range gi1/0/1-8','vlan 40','hostname SW-PIANO1','do show vlan','end'],if:['switchport access vlan 10','switchport mode trunk','shutdown','no shutdown','description ','exit'],vlan:['name ','exit']},
 fw:{exec:['enable'],priv:['show ip route','show access-lists','show ip nat','show ip dhcp pool','show ip dhcp binding','show running-config','configure terminal'],conf:['interface vlan 10','rule 10 30 deny','ip nat port-forward tcp 8443 192.168.30.10 443 NVR','dhcp pool 10 100 199','vlan 40 Ospiti','vpn wireguard','end']},
 ont:{priv:['show ip interface brief','ping 8.8.8.8']},
 host:{host:['ipconfig','ipconfig /all','ping 8.8.8.8','tracert 8.8.8.8','ip static ','ip dhcp']}};
function devTabs(e,t){const k=devKind(e),T=[['ov','Panoramica'],...(k!=='ont'?[['cfg','Configurazione']]:[]),['cli','CLI']];return`<div class="row" role="tablist" style="gap:6px;margin:6px 0 10px">${T.map(([id,n])=>`<button class="b${id===t?' p':''}" data-dt="${id}" role="tab" aria-selected="${id===t}">${n}</button>`).join('')}</div>`}
function devOv(e){const k=devKind(e),n=netGet(),N=n.N.get(e.id),sp=swPortOf(e),cat=catOf?catOf(e):null,C=netCfg(),kv=[];
 kv.push(['Tipo',ITT[e.t].n],['Modello',cat?cat.brand+' '+cat.model:'generico'],['Nome host',netName(e)]);
 if(N&&N.ip)kv.push(['Indirizzo IP',N.ip+(C.res[e.id]?' (riservato)':N.static?' (statico)':' (DHCP)')],['Gateway',N.gw],['VLAN',`${N.vlan} · ${VLN[N.vlan]||''}`],['MAC',N.mac]);else if(N&&N.noip)kv.push(['Indirizzo IP','nessuno: il DHCP della VLAN ha esaurito gli indirizzi']);
 if(k==='host'||k==='ont')kv.push(['Collegato a',sp?`${netName(sp.sw)} porta ${sp.p}${pcfgOf(sp.sw,sp.p).off?' (porta disattivata)':''}`:'non collegato a uno switch']);
 if(ITT[e.t].poe)kv.push(['PoE',`${+e.poe||ITT[e.t].poe} W`]);
 if(k==='sw'){const U=usedPorts(),P=portsOf(e),u=P.filter(p=>U.has(e.id+':'+p)).length,pb=poeBySwitch().M?.get?.(e.id);kv.push(['Porte',`${u}/${P.length} collegate · ${P.filter(p=>pcfgOf(e,p).off).length} disattivate`]);if(+e.poeB)kv.push(['PoE',`budget ${e.poeB} W${pb!=null?` · richiesti ${nf(+pb||0,0)} W`:''}`])}
 if(k==='fw'){const S=svcOf();kv.push(['VLAN',C.vlans.map(v=>v.id+' '+v.n).join(' · ')],['Regole',`${Object.values(C.rules).filter(v=>v==='deny').length} blocchi tra VLAN`],['Inoltri di porta',String(S.pf.length)],['VPN',S.vpn==='none'?'nessuna':S.vpn==='wg'?'WireGuard':'IPsec']);}
 return`<div class="kv" style="grid-template-columns:auto minmax(0,1fr)">${kv.map(([a,b])=>`<span>${a}</span><b>${esc(String(b))}</b>`).join('')}</div>
 <div class="row" style="margin-top:10px">${k!=='ont'?'<button class="b p" data-dt="cfg">Configura</button>':''}<button class="b" data-dt="cli">Apri la CLI</button></div>`}
function devCfg(e){const k=devKind(e),C=netCfg(),n=netGet(),N=n.N.get(e.id),host=`<label class="f">Nome host<input id="dv-host" value="${esc(e.host||'')}" placeholder="${esc(defName(e))}"></label>`;
 if(k==='sw'){swModalId=e.id;return host+swCfgTable(e)}
 if(k==='fw')return host+`<h3 style="margin-top:10px">VLAN e DHCP</h3><div style="overflow-x:auto"><table class="ctab"><thead><tr><th class="n">VLAN</th><th>Nome</th><th>Rete</th><th class="n">DHCP da</th><th class="n">a</th><th></th></tr></thead><tbody>${C.vlans.map(v=>`<tr><td class="n"><b>${v.id}</b></td><td><input data-vn="${v.id}" value="${esc(v.n)}" style="min-width:110px"></td><td class="num">${snTxt(vSn(v))}</td><td><input data-vd0="${v.id}" value="${n2ip(vDhcp(v).from)}" style="width:120px"></td><td><input data-vd1="${v.id}" value="${n2ip(vDhcp(v).to)}" style="width:120px"></td><td>${C.vlans.length>1?`<button class="b" data-vx="${v.id}" aria-label="Elimina VLAN ${v.id}">✕</button>`:''}</td></tr>`).join('')}</tbody></table></div>
 <div class="row"><input id="dv-nid" type="number" min="2" max="254" placeholder="n." style="width:70px"><input id="dv-nn" placeholder="nome, es. Ospiti" style="flex:1;min-width:120px"><button class="b" id="dv-vadd">Aggiungi VLAN</button></div>
 <label class="f">Server DNS per i client<input id="dv-dns" value="${esc(C.dns)}"></label>
 <h3>Regole e servizi</h3><div class="row"><button class="b" id="dv-sn">Indirizzi IP e subnetting</button><button class="b" id="dv-rules">Regole tra le VLAN e prenotazioni</button><button class="b" id="dv-svc">Inoltri di porta, VPN, QoS</button></div>`;
 const sp=swPortOf(e),pv=sp?pcfgOf(sp.sw,sp.p).vlan||'auto':null,rs=C.res[e.id];
 return host+`<h3 style="margin-top:10px">Indirizzo</h3><div class="kv" style="grid-template-columns:auto minmax(0,1fr)"><span>Assegnazione</span><select id="dv-ipm"><option value="dhcp" ${rs?'':'selected'}>Automatica (DHCP)</option><option value="st" ${rs?'selected':''}>Fissa (riservata)</option></select>${rs?`<span>Indirizzo fisso</span><input id="dv-ip" value="${esc(rs)}">`:''}<span>Ora</span><b>${N?.ip?esc(N.ip)+'/'+(N.pfx||24)+' · maschera '+maskStr(N.pfx||24)+' · gateway '+esc(N.gw):'—'}</b></div>
 <h3>VLAN</h3>${sp?`<label class="f">VLAN della porta ${esc(sp.p)} su ${esc(netName(sp.sw))}<select id="dv-vlan">${vlanOpts().filter(([v])=>v!=='trunk').map(([v,t])=>`<option value="${v}" ${String(pv)===String(v)?'selected':''}>${t}</option>`).join('')}</select></label><p class="muted" style="margin:0">«Automatica» usa la VLAN tipica del dispositivo (PC 10, telefoni 20, telecamere 30, access point 99).</p>`:'<p class="muted" style="margin:0">Il dispositivo non è collegato a uno switch: collegalo con un cavo di rete (presa, patch panel e porta dello switch) per scegliere la VLAN.</p>'}`}
function devCliHtml(e){const s=cliOf(e);if(!s.H.length)s.H.push(devKind(e)==='host'?`${netName(e)} · prompt dei comandi · digita «help»`:`${netName(e)} · console · digita «?» per l'aiuto. Funziona anche senza simulazione: le modifiche vanno nel progetto.`);
 const k=devKind(e),ch=s.m==='if'&&s.svi?(k==='fw'?[`ip address ${vGw(s.svi)} ${vSn(s.svi).mask}`,'ip address ','no ip address','exit']:['ip address ','no ip address','exit']):(DEVCHIPS[k]||{})[s.m]||[];
 return`<pre id="dv-out" class="con" style="max-height:46vh;min-height:180px;overflow:auto;white-space:pre-wrap;margin:0">${esc(s.H.join('\n'))}</pre>
 <div class="row" style="margin-top:6px"><span class="num" id="dv-pr" style="white-space:nowrap"><b>${esc(cliPrompt(e))}</b></span><input id="dv-in" style="flex:1 1 180px;min-width:0;min-height:40px;font-family:ui-monospace,monospace" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Comando" placeholder="digita un comando e premi Invio"><button class="b p" id="dv-run">Invia</button></div>
 <div class="row" id="dv-chips" style="gap:6px;margin-top:6px">${ch.map(x=>`<button class="b" data-chip="${esc(x)}" style="font-family:ui-monospace,monospace;font-size:12px;min-height:30px">${esc(x.trim())}${/ $/.test(x)?'…':''}</button>`).join('')}</div>
 <p class="muted" style="margin:6px 0 0">↑ ↓ richiamano i comandi precedenti · Tab completa · i pulsanti eseguono il comando (quelli con … lo preparano da completare).</p>`}
function devModal(id,tab){const e=byId(id);const k=devKind(e);if(!k){toast('Elemento passivo: non ha configurazione');return}
 if(tab)DEV.tab=tab;if(DEV.id!==e.id&&!tab)DEV.tab='ov';if(k==='ont'&&DEV.tab==='cfg')DEV.tab='ov';DEV.id=e.id;const t=DEV.tab;
 modal(`<h2>${esc(netName(e))} · ${esc(ITT[e.t].n)}</h2>${devTabs(e,t)}<div id="dv-body">${t==='ov'?devOv(e):t==='cfg'?devCfg(e):devCliHtml(e)}</div>`);
 const B=$('#box');
 B.onclick=ev=>{const x=ev.target.closest('button');if(!x)return;const d=x.dataset;
  if(d.dt)return devModal(e.id,d.dt);
  if(d.chip!=null){const inp=$('#dv-in');if(/ $/.test(d.chip)){inp.value=d.chip;inp.focus();return}return devRun(e,d.chip)}
  if(x.id==='dv-run')return devRun(e,$('#dv-in').value);
  if(x.id==='dv-rules')return fwModal();if(x.id==='dv-sn')return subnetModal('plan');if(x.id==='dv-svc')return svcModal();
  if(x.id==='dv-vadd'){const i=+$('#dv-nid').value,nm=$('#dv-nn').value.trim();if(!vlanOk(i)){toast('VLAN fra 2 e 254');return}if(vlanExists(i)){toast(`La VLAN ${i} esiste già`);return}devEdit(()=>vlanAdd(i,nm),`VLAN ${i} creata`);return devModal(e.id,'cfg')}
  if(d.vx){const r=vlanDel(+d.vx);if(r&&r[0]==='%')toast(r.slice(2));return devModal(e.id,'cfg')}};
 B.onchange=ev=>{const x=ev.target,d=x.dataset,C=netCfg();
  if(x.id==='dv-host'){const v=x.value.trim();if(v&&!/^[A-Za-z][\w-]{0,39}$/.test(v)){toast('Nome host: lettere, numeri, - e _');return}devEdit(()=>{if(v)e.host=v;else delete e.host},`Nome host ${v||'predefinito'}`);props();return devModal(e.id,'cfg')}
  if(d.vn||d.vd0||d.vd1){const id=+(d.vn||d.vd0||d.vd1);let V=C.vlans.map(v=>{if(+v.id!==id)return v;if(d.vn)return{...v,n:x.value.trim()||v.n};const S=vSn(v),o=ip2n(x.value.trim()),off=o==null?-1:o-S.net;if(!(off>=1&&off<=S.size-2)){toast(`Indirizzo fuori dalla rete ${snTxt(S)}`);return v}const a=d.vd0?off:v.d0,b=d.vd1?off:v.d1;return a<=b?{...v,d0:a,d1:b}:v});devEdit(()=>setNet('vlans',V),`VLAN ${id} modificata`);return devModal(e.id,'cfg')}
  if(x.id==='dv-dns'){if(!ipOk(x.value.trim())){toast('IP non valido');return}devEdit(()=>setNet('dns',x.value.trim()),'DNS modificato');return}
  if(x.id==='dv-ipm'){const N=netGet().N.get(e.id);if(x.value==='st'){const ip=N?.ip||n2ip(vSn(N?.vlan||10).first+49);devEdit(()=>setNet('res',{...C.res,[e.id]:ip}),`${netName(e)}: indirizzo fisso ${ip}`)}else{const r={...C.res};delete r[e.id];devEdit(()=>setNet('res',r),`${netName(e)}: DHCP`)}return devModal(e.id,'cfg')}
  if(x.id==='dv-ip'){const v=x.value.trim();if(!ipOk(v)){toast('IP non valido');return}devEdit(()=>setNet('res',{...C.res,[e.id]:v}),`${netName(e)}: indirizzo fisso ${v}`);return devModal(e.id,'cfg')}
  if(x.id==='dv-vlan'){const sp=swPortOf(e);if(!sp)return;devEdit(()=>{const w=sp.sw;w.pcfg={...(w.pcfg||{})};w.pcfg[sp.p]={...(w.pcfg[sp.p]||{}),vlan:x.value==='auto'?'auto':+x.value}},`${netName(sp.sw)} ${sp.p}: VLAN ${x.value}`);props();return devModal(e.id,'cfg')}};
 const inp=$('#dv-in');if(inp){const out=$('#dv-out');out.scrollTop=1e9;if(!matchMedia('(max-width:760px)').matches)inp.focus();
  inp.onkeydown=ev=>{const s=cliOf(e);if(ev.key==='Enter'){ev.preventDefault();devRun(e,inp.value)}
   else if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();if(!s.hist.length)return;s.hi=Math.max(0,Math.min(s.hist.length,s.hi+(ev.key==='ArrowUp'?-1:1)));inp.value=s.hist[s.hi]||''}
   else if(ev.key==='Tab'){ev.preventDefault();const v=inp.value.toLowerCase(),all=[...new Set([...Object.values(DEVCHIPS[devKind(e)]||{}).flat(),'configure terminal','show running-config','show ip interface brief','ping ','end','exit'])],f=all.filter(x=>x.startsWith(v));if(f.length===1)inp.value=f[0];else if(f.length>1){s.H.push(f.join('   '));out.textContent=s.H.join('\n');out.scrollTop=1e9}}}}}
function devRun(e,c){const s=cliOf(e),pr=cliPrompt(e);c=String(c||'');if(c.trim()){s.hist.push(c.trim());if(s.hist.length>50)s.hist.shift()}s.hi=s.hist.length;
 const r=devCli(e,c);if(c.trim().toLowerCase()!=='cls')s.H.push(pr+' '+c.trim());if(r)s.H.push(r);if(s.H.length>400)s.H.splice(0,s.H.length-400);
 devModal(e.id,'cli');const inp=$('#dv-in');if(inp)inp.focus()}
// elenco degli apparati
function devPick(){const D=els.filter(devKind).sort((a,b)=>({fw:0,ont:1,sw:2,host:3}[devKind(a)]-{fw:0,ont:1,sw:2,host:3}[devKind(b)])||netName(a).localeCompare(netName(b)));
 if(!D.length){toast('Nessun apparato di rete nel progetto');return}const n=netGet();
 modal(`<h2>Apparati di rete</h2><p class="muted" style="margin:0 0 6px">Scegli un apparato per vederlo, configurarlo o usare la sua riga di comando. Puoi anche fare doppio clic su un apparato nella vista Rete.</p>
 <div style="overflow-x:auto"><table class="ctab"><thead><tr><th>Nome</th><th>Tipo</th><th>IP</th><th class="n">VLAN</th><th></th></tr></thead><tbody>${D.map(e=>{const N=n.N.get(e.id);return`<tr><td><b>${esc(netName(e))}</b></td><td>${esc(ITT[e.t].n)}</td><td class="num">${esc(N?.ip||'—')}</td><td class="n">${N?.vlan??'—'}</td><td style="white-space:nowrap">${devKind(e)!=='ont'?`<button class="b" data-dp="${e.id}" data-t="cfg">Configura</button> `:''}<button class="b" data-dp="${e.id}" data-t="cli">CLI</button></td></tr>`}).join('')}</tbody></table></div>`);
 $('#box').onclick=ev=>{const x=ev.target.closest('[data-dp]');if(x)devModal(+x.dataset.dp,x.dataset.t)}}
// ——— collegamenti con il resto dell'app
swModal=function(e){devModal(e.id,'cfg')};
consoleModal=function(id){const e=byId(id)||els.find(x=>devKind(x)==='sw'||devKind(x)==='fw');if(!e){toast('Nessuno switch o firewall nel progetto');return}devModal(e.id,'cli')};
{const _pr=props;props=function(){_pr();const e=byId(sel),P=$('#props');if(!P||!devKind(e))return;const h=P.querySelector('h2');const r=document.createElement('div');r.className='row';r.style.margin='4px 0 8px';
 r.innerHTML=`<button class="b p" id="px-dev" style="flex:1">⚙ Configura e CLI</button>`;h?h.after(r):P.prepend(r)}}
$('#props').addEventListener('click',ev=>{if(ev.target.id==='px-dev'&&sel)devModal(sel,devKind(byId(sel))==='ont'?'ov':'cfg')});
svg.addEventListener('dblclick',()=>{if(typeof pv!=='undefined'&&pv)return;const e=byId(sel);if(mode==='it'&&devKind(e))devModal(e.id,devKind(e)==='ont'?'ov':'cfg')});

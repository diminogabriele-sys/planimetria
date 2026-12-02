// Planimetria · Porte: scelta manuale delle porte, configurazione delle porte degli switch (VLAN, stato, descrizione)
const VLAN_OPT=[['auto','Automatica'],[10,'10 · Dati'],[20,'20 · Voce'],[30,'30 · TVCC'],[99,'99 · Gestione'],['trunk','Trunk']];
const pcfgOf=(sw,p)=>(sw&&sw.pcfg&&sw.pcfg[p])||{};
// porta switch che serve un apparato: diretta o attraverso la presa del cordone
function swPortOf(e){if(!e)return null;let x=attOf(e.id);if(!x&&e.patch){const L=LINKS();for(const l of L)for(const a of l.at||[])if(a.id===e.patch.id&&a.port===e.patch.port)x={l,a}}if(!x||!x.a.sw)return null;const[id,p]=x.a.sw.split(':'),sw=byId(+id);return sw?{sw,p,x}:null}
function portVlan(e){const s=swPortOf(e);if(!s)return null;const v=pcfgOf(s.sw,s.p).vlan;return v&&v!=='auto'&&v!=='trunk'?+v:null}
function portOff(e){const s=swPortOf(e);return s&&pcfgOf(s.sw,s.p).off?s:null}
// opzioni delle porte con quelle occupate disattivate
function portOpts(devs,cur,used,lab){return devs.map(d=>`<optgroup label="${esc(lab(d))}">${portsOf(d).map(p=>{const k=d.id+':'+p,busy=used.has(k)&&k!==cur;return`<option value="${k}" ${k===cur?'selected':''} ${busy?'disabled':''}>${esc(lab(d))} ${esc(p)}${busy?' · occupata':''}</option>`}).join('')}</optgroup>`).join('')}
function attEditHtml(l){const H=l.home?byId(l.home.id):null;if(!H||!isRack(H)||!(l.at||[]).length)return'';const used=usedPorts(),P=[...ppOfRack(H),...odfOfRack(H)],S=swOfRack(H);
 return`<h2 style="margin-top:14px">Porte assegnate</h2><p class="muted" style="margin:0 0 6px">Scegli a mano porta della presa, del patch panel e dello switch. Le porte occupate non sono selezionabili.</p>${l.at.map((a,i)=>{const d=byId(a.id);if(!d||isRack(d)||d.t==='ont')return'';const dp=portsOf(d);
  return`<div class="sec" style="padding:8px 0;margin:0"><b>${esc(netName(d))}</b>${dp.length>1?` <select data-atp="${i}" style="min-height:30px;border:1px solid var(--line);border-radius:6px;background:var(--bg)">${dp.map(p=>{const k=d.id+':'+p,busy=used.has(k)&&p!==a.port;return`<option ${p===a.port?'selected':''} ${busy?'disabled':''}>${p}</option>`}).join('')}</select>`:' '+esc(a.port)}
  <label class="f" style="margin:4px 0">Patch panel<select data-app="${i}"><option value="">—</option>${portOpts(P,a.pp,used,ppName)}</select></label><label class="f" style="margin:4px 0">Switch<select data-asw="${i}"><option value="">—</option>${portOpts(S,a.sw,used,netName)}</select></label></div>`}).join('')}`}
let swShowAll=false;
function swCfgHtml(e){if(!isSw(e))return'';const U=usedPorts(),P0=portsOf(e),nU=P0.filter(p=>U.has(e.id+':'+p)).length,off=P0.filter(p=>pcfgOf(e,p).off).length,vl=P0.filter(p=>{const v=pcfgOf(e,p).vlan;return v&&v!=='auto'}).length;
 return`<h2 style="margin-top:14px">Porte · ${nU}/${P0.length} collegate</h2><p class="muted" style="margin:0">${off?off+' disattivate · ':''}${vl?vl+' con VLAN impostata · ':''}${P0.length-nU} libere</p><div class="row"><button class="b p" id="swcfgo">Configura le porte</button></div>`}
function swCfgTable(e){const used=usedPorts(),P=portsOf(e),who=p=>{for(const l of LINKS())for(const a of l.at||[])if(a.sw===e.id+':'+p)return{l,a,d:byId(a.id)};return null};
 const rows=P.map(p=>({p,w:who(p),c:pcfgOf(e,p)})),act=rows.filter(r=>r.w||r.c.off||(r.c.vlan&&r.c.vlan!=='auto')||r.c.desc),sh=swShowAll?rows:act.concat(rows.filter(r=>!act.includes(r)).slice(0,3)),free=P.filter(p=>!used.has(e.id+':'+p));
 return`<p class="muted" style="margin:0 0 6px">${rows.filter(r=>r.w).length}/${P.length} porte collegate.</p><p class="muted" style="margin:0 0 6px">Come nella configurazione di uno switch: VLAN di accesso, stato e descrizione. La VLAN della porta decide la rete dell'apparato collegato.</p>
 <div style="overflow-x:auto"><table class="ctab" id="swcfg"><thead><tr><th>Porta</th><th>Collegata a</th><th>VLAN</th><th>Stato</th><th>Descrizione</th></tr></thead><tbody>${sh.map(r=>`<tr><td><i class="dot" style="background:${r.c.off?'#d9392a':r.w?'#14935a':'var(--g1)'};border:0"></i><b class="num">${esc(r.p)}</b></td>
  <td>${r.w?`${esc(netName(r.w.d))} ${esc(r.w.a.port)}${r.w.a.pp?' · '+esc(portTxt(r.w.a.pp)):''}<br><select data-mvp="${esc(r.p)}" aria-label="Sposta su un'altra porta" style="min-height:28px;font-size:12px;border:1px solid var(--line);border-radius:6px;background:var(--bg)"><option value="">Sposta su…</option>${free.map(f=>`<option>${esc(f)}</option>`).join('')}</select>`:'<span class="muted">libera</span>'}</td>
  <td><select data-pv="${esc(r.p)}">${vlanOpts().map(([v,t])=>`<option value="${v}" ${String(r.c.vlan||'auto')===String(v)?'selected':''}>${t}</option>`).join('')}</select></td>
  <td><select data-po="${esc(r.p)}"><option value="">Attiva</option><option value="1" ${r.c.off?'selected':''}>Disattivata</option></select></td><td><input data-pd="${esc(r.p)}" value="${esc(r.c.desc||'')}" placeholder="es. postazione 12" style="min-width:120px"></td></tr>`).join('')}</tbody></table></div>
 <div class="row"><button class="b" id="swall">${swShowAll?'Mostra solo le porte usate':'Mostra tutte le '+P.length+' porte'}</button></div>`}
// modifiche dal pannello delle proprietà
let swModalId=null;
function swModal(e){swModalId=e.id;modal(`<h2>${esc(netName(e))} · ${esc(ITT[e.t].n)}</h2>`+swCfgTable(e))}
function portChange(ev,e,inModal){const t=ev.target,d=t.dataset;if(!e)return;
 const done=b=>{SIM.net=null;push(b);props();render();if(inModal)swModal(e);ev.stopImmediatePropagation()};
 if(d.atp!=null||d.app!=null||d.asw!=null){const b=snap(),a=e.at[+(d.atp??d.app??d.asw)];if(d.atp!=null)a.port=t.value;if(d.app!=null)a.pp=t.value||undefined;if(d.asw!=null)a.sw=t.value||undefined;done(b);toast('Porta aggiornata');return}
 if(d.mvp!=null&&t.value){const b=snap(),k=e.id+':'+d.mvp;for(const l of LINKS())for(const a of l.at||[])if(a.sw===k)a.sw=e.id+':'+t.value;if(e.pcfg&&e.pcfg[d.mvp]){e.pcfg[t.value]={...e.pcfg[d.mvp]};delete e.pcfg[d.mvp]}done(b);toast(`Collegamento spostato su ${t.value}`);return}
 if(d.pv!=null||d.po!=null||d.pd!=null){const b=snap(),p=d.pv??d.po??d.pd;e.pcfg={...(e.pcfg||{})};const c={...(e.pcfg[p]||{})};if(d.pv!=null)c.vlan=t.value==='auto'||t.value==='trunk'?t.value:+t.value;if(d.po!=null)c.off=t.value==='1';if(d.pd!=null)c.desc=t.value;e.pcfg[p]=c;done(b);return}}
$('#props').addEventListener('change',ev=>portChange(ev,byId(sel),false),true);
$('#box').addEventListener('change',ev=>{if($('#swcfg')&&swModalId&&ev.target.closest('#swcfg'))portChange(ev,byId(swModalId),true)},true);
$('#props').addEventListener('click',ev=>{if(ev.target.id==='swcfgo')swModal(byId(sel))});
$('#box').addEventListener('click',ev=>{if(ev.target.id==='swall'&&swModalId){swShowAll=!swShowAll;swModal(byId(swModalId))}});

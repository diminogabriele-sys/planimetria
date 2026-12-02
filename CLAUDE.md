# Planimetria · contesto per Claude Code

Questo file riassume tutto il lavoro fatto finora in chat, così una sessione di Claude Code riparte da qui senza perdere il filo.
Rispondi sempre in **italiano**. L'utente è Gabriele (diminogabriele-sys), lavora spesso da telefono.

## Che cos'è
App web statica, tutta in italiano, per progettisti elettrici e di reti: pianta → impianto elettrico → rete dati → verifiche → simulazione (stile Packet Tracer) → documenti di consegna.
- Sito pubblico: https://diminogabriele-sys.github.io/planimetria/ (GitHub Pages da `main`, cartella radice).
- Esiste anche una copia come artifact claude.ai (slug `1de331a4-03bc-4bda-b000-2d7bef72983e`); da Claude Code si aggiorna solo il repo.

## Struttura
- `index.html` carica, in ordine: `js/00-base.js … 21-subnet.js`, poi `99-avvio.js`. Niente build, niente dipendenze.
- Script classici con scope globale condiviso. Due `const` con lo stesso nome in file diversi rompono il caricamento: controlla con `grep` prima di aggiungerne.
- Le `function` si possono riassegnare per estenderle (pattern usato: `{const _pr=props;props=function(){_pr();…}}`); vale per `props`, `portChange`, `setNet`, `setMode`, `swModal`, `consoleModal`, `netName`, `ipIssues`.
- `css/app.css`: stili base **prima** del blocco `@media (max-width:760px)` (versione telefono: header su due righe, strumenti in basso, pannello a foglio `.open`).
- `docs/`: guida d'uso e manuale tecnico in PDF (+ immagini).

### Mappa dei file js
| File | Contenuto |
|---|---|
| 00-base | stato globale (`els`, `sel`, `mode`, `proj`), `ITT` (tipi apparati IT), `snap()/push()` per annulla, `saveMeta`, `toast`, `PIMP`/`pdisp` (livelli ARERA) |
| 01–07 | modelli, disegno SVG, calcoli elettrici (`calc`), interfaccia e `props()`, tavole, documenti Word/PDF |
| 08-ingegneria | livelli CEI 64-8 cap.37, bilancio, Wi-Fi, rack/UPS |
| 09-simulazione | simulazione; `netGet()` costruisce nodi, VLAN e indirizzi (usa `ipAlloc`); `route()`, `netName()` |
| 10–12 | simulazione elettrica, fasi/cortocircuito (`ikQE1`, `ik3QE`, `dVmont`), apparecchi |
| 13-test | `runTests()`: test automatici (oggi **69**, tutti verdi) |
| 14-rete, 15-porte | porte, PoE (`poeBySwitch`), `swPortOf`, `pcfgOf`, tabella porte switch `swCfgTable` |
| 16-documenti-rete | `netCfg()/setNet()` (VLAN, regole, prenotazioni `res`, DNS), `fwModal`, `ipIssues` |
| 17-ordine | menu (`MENUS.ver/con/aiuto`), riepilogo verifiche, aiuti per il telefono |
| 18-rete-calcoli | banda, TVCC/DORI/NVR, fibra, Wi-Fi, separazione EN 50174-2, SPOF, `netCalcModal` |
| 19-progettista | catalogo modelli reali, servizi firewall (`svcOf/setSvc`: port forwarding, VPN, QoS, NTP), generatori config (`cfgCisco`, `cfgArubaCX`, `cfgFortiOS`, `cfgMikroTik`), `cliRun` (show/ping/traceroute), collaudo, richieste d'offerta, `docRete` |
| 20-apparati | finestra unica dell'apparato `devModal(id, 'ov'|'cfg'|'cli')`, CLI con modalità tipo Cisco (`devCli`), comandi firewall, prompt PC; apertura con doppio clic, pulsante «⚙ Configura e CLI», menu Verifiche rete → Apparati |
| 21-subnet | aritmetica IPv4 (`ip2n`, `n2ip`, `snCalc`, `cidrParse`), rete/prefisso/gateway/DHCP per VLAN (`vSn`, `vGw`, `vDhcp`, campi `net`, `pfx`, `gw`, `d0/d1` = scostamenti dalla rete), `snCheck()` regole di subnetting, `vlsm()`, finestra `subnetModal('plan'|'calc'|'vlsm'|'reg')` |

## Norme e formule implementate (dettagli nel manuale tecnico)
CEI 64-8 9ª ed. 2024 (cap.37, 411.3.3/411.3.4, Tab. 41.1), CEI 0-21, livelli ARERA (disponibile = impegnata × 1,1 fino a 30 kW; contatore 182 min, +27 % in 2 min), IEC 60364-5-52, K 115/141/143, EN 50618, EN 50174-2, EN 62676-4 (DORI), TIA-568.3-D e budget IEEE per la fibra, modello E per il MOS, curva UPS tipo Peukert, RFC 1918/6598/3021 per il subnetting.

## Come si prova
Serve Playwright con Chrome. Script in `tests/`:
```
python3 tests/regressione.py      # stampa [numero test, fallimenti] + controlli dei menu
```
Ogni modifica: test verdi, nessun errore in console, controllo anche a 375 px di larghezza (telefono).

## Come si pubblica
Commit su `main` → GitHub Pages si aggiorna in 1–2 minuti. Prima del push fai sempre `git fetch` (l'utente a volte carica file a mano dal sito di GitHub).

## Cose fatte di recente (in ordine)
1. Riordino interfaccia + guida d'uso e manuale tecnico in PDF.
2. Pubblicazione su GitHub Pages, README per l'utente.
3. Versione per telefono.
4. Verifica normativa e calcoli più precisi (montante, carichi distribuiti, sezione automatica, cortocircuito).
5. Pacchetto rete professionale: calcoli di rete, catalogo modelli, varianti, collaudo, richieste d'offerta, configurazioni.
6. CLI e configurazione di ogni apparato **senza** simulazione (20-apparati.js).
7. Subnetting completo: piano IP per VLAN, verifiche, calcolatore, VLSM, `interface vlan` + `ip address` sul firewall (21-subnet.js).
8. Materiale promozionale (video 16:9 e 3 reel 9:16): fatto fuori dal repo, CTA «Scrivi PROGETTO nei commenti o contattami in privato».

## Preferenze dell'utente
- Vuole le cose fatte e pubblicate, con un riepilogo breve in italiano a fine lavoro.
- Interfaccia intuitiva: niente passaggi obbligati (es. la CLI non deve richiedere la simulazione).
- Dopo ogni funzione nuova: aggiornare test, guida/manuale se serve, e pubblicare.

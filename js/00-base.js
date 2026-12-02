// Planimetria · Cataloghi, stato del progetto, geometria
const $=q=>document.querySelector(q),svg=$('#cv'),wrap=$('#wrap');
// ——— cataloghi ———
const MODES=[['arch','Pianta','var(--wall)'],['el','Impianto elettrico','#d9392a'],['it','Rete e IT','#1f6feb']];
const CATS=['Ufficio','Casa','Cucina e bagno','Strutture'];
const PRE=[
 ['Ufficio','Scrivania operativa',160,80],['Ufficio','Scrivania compatta',140,70],['Ufficio','Postazione a L',160,160],['Ufficio','Isola 4 postazioni',280,160],['Ufficio','Isola 6 postazioni',420,160],['Ufficio','Sedia ufficio',55,55],
 ['Ufficio','Tavolo riunioni 6 posti',240,110],['Ufficio','Tavolo riunioni 8 posti',300,110],['Ufficio','Tavolo riunioni 10 posti',400,120],['Ufficio','Tavolo rotondo 4 posti',110,110],['Ufficio','Bancone reception',220,75],['Ufficio','Divanetto attesa',150,75],
 ['Ufficio','Tavolino',60,60],['Ufficio','Cassettiera',42,60],['Ufficio','Armadio archivio',100,45],['Ufficio','Stampante',60,65],['Ufficio','Cabina acustica',100,100],
 ['Ufficio','Lavagna',180,10],['Ufficio','Schermo TV',160,10],['Ufficio','Angolo caffè',180,60],['Ufficio','Distributore acqua',35,35],
 ['Casa','Letto matrimoniale',160,200],['Casa','Letto singolo',90,200],['Casa','Comodino',45,40],['Casa','Armadio',180,60],['Casa','Divano',200,90],['Casa','Poltrona',80,80],['Casa','Mobile TV',160,45],['Casa','Tavolo',160,90],['Casa','Tavolo rotondo',110,110],['Casa','Sedia',45,45],['Casa','Scrivania',120,60],['Casa','Scaffale',100,35],
 ['Cucina e bagno','Cucina',240,60],['Cucina e bagno','Isola cucina',200,90],['Cucina e bagno','Frigo',60,65],['Cucina e bagno','Lavastoviglie',60,60],['Cucina e bagno','WC',40,60],['Cucina e bagno','Bidet',40,55],['Cucina e bagno','Lavabo',60,45],['Cucina e bagno','Doccia',80,80],['Cucina e bagno','Vasca',170,70],['Cucina e bagno','Lavatrice',60,60],
 ['Strutture','Pilastro',30,30],['Strutture','Scala',100,300],['Strutture','Ascensore',150,150],['Strutture','Pianta',45,45]].map(([c,n,w,h])=>[n,w,h,c]);
const ELG=['Prese','Comandi','Illuminazione','Quadri e terra','Utilizzatori','Energia','Sicurezza e domotica'];
// n nome · g gruppo · P potenza W · c circuito predefinito (n° d'ordine) · wall a parete · hm altezza cm · sz misure reali cm · code sigla
const ELT={
 p16:{n:'Presa 2P+T 10/16A',g:'Prese',P:200,c:2,wall:1,hm:30,code:'P16'},psk:{n:'Presa Schuko 16A',g:'Prese',P:300,c:2,wall:1,hm:30,code:'PS'},pusb:{n:'Presa 2P+T con USB',g:'Prese',P:200,c:2,wall:1,hm:30,code:'PU'},
 pip:{n:'Presa stagna IP55',g:'Prese',P:300,c:2,wall:1,hm:110,code:'PIP'},pde:{n:'Presa dedicata 16A',g:'Prese',P:2000,c:3,wall:1,hm:60,code:'PD'},ptr:{n:'Torretta a pavimento',g:'Prese',P:400,c:2,hm:0,code:'TP'},
 pce1:{n:'Presa CEE 16A 2P+T',g:'Prese',P:2000,c:3,wall:1,hm:110,code:'CEE'},pce:{n:'Presa CEE 16A 3P+N+T',g:'Prese',P:5000,c:3,wall:1,hm:110,code:'CEE3'},ptv:{n:'Presa TV/SAT',g:'Prese',P:0,c:0,wall:1,hm:30,code:'TV'},
 int:{n:'Interruttore',g:'Comandi',P:0,c:1,wall:1,hm:110,code:'I'},dev:{n:'Deviatore',g:'Comandi',P:0,c:1,wall:1,hm:110,code:'D'},inv:{n:'Invertitore',g:'Comandi',P:0,c:1,wall:1,hm:110,code:'INV'},pul:{n:'Pulsante',g:'Comandi',P:0,c:1,wall:1,hm:110,code:'PL'},
 tir:{n:'Pulsante a tirante',g:'Comandi',P:0,c:1,wall:1,hm:225,code:'PT'},dim:{n:'Dimmer',g:'Comandi',P:0,c:1,wall:1,hm:110,code:'DIM'},tap:{n:'Comando tapparella',g:'Comandi',P:0,c:1,wall:1,hm:110,code:'TAP'},
 pir:{n:'Rilevatore di presenza',g:'Comandi',P:0,c:1,code:'PIR'},cre:{n:'Interruttore crepuscolare',g:'Comandi',P:0,c:1,wall:1,hm:250,code:'CR'},
 lsf:{n:'Punto luce a soffitto',g:'Illuminazione',P:40,c:1,code:'L'},lap:{n:'Applique a parete',g:'Illuminazione',P:25,c:1,wall:1,hm:200,code:'LA'},lpl:{n:'Pannello LED 60×60',g:'Illuminazione',P:36,c:1,sz:[60,60],code:'LP'},
 llin:{n:'Lampada lineare LED',g:'Illuminazione',P:40,c:1,sz:[120,15],code:'LL'},lstg:{n:'Plafoniera stagna IP65',g:'Illuminazione',P:36,c:1,sz:[130,14],code:'LST'},lstr:{n:'Striscia LED (1 m)',g:'Illuminazione',P:15,c:1,sz:[100,5],code:'LED'},
 lfa:{n:'Faretto da incasso',g:'Illuminazione',P:8,c:1,code:'LF'},lpro:{n:'Proiettore LED',g:'Illuminazione',P:50,c:1,wall:1,hm:300,code:'PR'},lex:{n:'Luce esterna',g:'Illuminazione',P:20,c:1,wall:1,hm:220,code:'LE'},
 lem:{n:'Lampada di emergenza',g:'Illuminazione',P:5,c:1,wall:1,hm:220,code:'SE'},lsu:{n:'Emergenza segnaletica USCITA',g:'Illuminazione',P:5,c:1,wall:1,hm:240,code:'SU'},
 qe:{n:'Quadro elettrico generale',g:'Quadri e terra',P:0,c:0,wall:1,hm:150,code:'QE'},qz:{n:'Quadro di zona',g:'Quadri e terra',P:0,c:0,wall:1,hm:150,code:'QZ'},cnt:{n:'Contatore / POD',g:'Quadri e terra',P:0,c:0,wall:1,hm:150,code:'kWh'},
 sd:{n:'Scatola di derivazione',g:'Quadri e terra',P:0,c:0,wall:1,hm:220,code:'SD'},mont:{n:'Montante tra piani',g:'Quadri e terra',P:0,c:0,code:'MV'},sez:{n:'Pulsante di sgancio',g:'Quadri e terra',P:0,c:0,wall:1,hm:150,code:'SG'},ups:{n:'UPS',g:'Quadri e terra',P:0,c:0,code:'UPS'},
 dt:{n:'Dispersore di terra',g:'Quadri e terra',P:0,c:0,code:'DT'},ct:{n:'Collettore di terra',g:'Quadri e terra',P:0,c:0,wall:1,hm:30,code:'CT'},poz:{n:'Pozzetto',g:'Quadri e terra',P:0,c:0,sz:[40,40],code:'PZ'},
 forno:{n:'Forno',g:'Utilizzatori',P:2500,c:3,wall:1,hm:60,code:'FO'},ind:{n:'Piano a induzione',g:'Utilizzatori',P:3500,c:3,code:'IND'},lav:{n:'Lavatrice',g:'Utilizzatori',P:2000,c:3,wall:1,hm:60,code:'LV'},
 lsv:{n:'Lavastoviglie',g:'Utilizzatori',P:2000,c:3,wall:1,hm:60,code:'LSV'},asc:{n:'Asciugatrice',g:'Utilizzatori',P:2500,c:3,wall:1,hm:60,code:'AS'},bol:{n:'Scaldacqua elettrico',g:'Utilizzatori',P:1200,c:3,wall:1,hm:180,code:'B'},
 vmc:{n:'Unità VMC',g:'Utilizzatori',P:80,c:4,code:'VMC'},asp:{n:'Aspiratore',g:'Utilizzatori',P:30,c:1,wall:1,hm:220,code:'ASP'},mot:{n:'Motore / pompa',g:'Utilizzatori',P:1500,c:3,code:'M'},
 fv:{n:'Modulo fotovoltaico',g:'Energia',P:0,c:0,sz:[113,172],code:'FV'},qfv:{n:'Quadro di campo FV',g:'Energia',P:0,c:0,wall:1,hm:150,code:'QFV'},invf:{n:'Inverter FV',g:'Energia',P:0,c:0,wall:1,hm:150,code:'INV-FV'},
 bat:{n:'Accumulo (batteria)',g:'Energia',P:0,c:0,wall:1,hm:0,code:'BAT'},ev:{n:'Wallbox ricarica EV',g:'Energia',P:7400,c:5,wall:1,hm:120,code:'EV'},pdc:{n:'Pompa di calore (esterna)',g:'Energia',P:3000,c:4,sz:[90,35],code:'PdC'},
 spl:{n:'Split climatizzatore',g:'Energia',P:0,c:4,wall:1,hm:220,sz:[90,22],code:'AC'},
 fum:{n:'Rivelatore di fumo',g:'Sicurezza e domotica',P:0,c:0,code:'RF'},mcp:{n:'Pulsante allarme incendio',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:140,code:'PA'},sir:{n:'Sirena allarme',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:250,code:'AL'},
 cen:{n:'Centrale allarme',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:150,code:'CA'},kp:{n:'Tastiera allarme',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:150,code:'TS'},pirs:{n:'Rivelatore volumetrico',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:220,code:'RV'},
 mag:{n:'Contatto magnetico',g:'Sicurezza e domotica',P:0,c:0,code:'CM'},vc:{n:'Videocitofono',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:150,code:'VC'},tst:{n:'Termostato ambiente',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:150,code:'TA'},
 knx:{n:'Pulsantiera domotica',g:'Sicurezza e domotica',P:0,c:1,wall:1,hm:110,code:'KNX'},cmp:{n:'Campanello',g:'Sicurezza e domotica',P:0,c:0,wall:1,hm:200,code:'CB'}};
const ITG=['Rack','Apparati','Dispositivi','Prese dati'];
// U unità rack · cap capacità rack · ports porte switch · poeB budget PoE W · poe assorbimento PoE W · port porte presa · odf fibre attestabili · ch canali NVR · P W · va UPS · direct richiede una porta propria
const ITT={
 rack:{n:'Armadio rack 42U',g:'Rack',sz:[60,100],cap:42,code:'RK'},rack24:{n:'Armadio rack 24U',g:'Rack',sz:[60,80],cap:24,code:'RK'},rackw:{n:'Rack a muro 12U',g:'Rack',sz:[60,45],cap:12,wall:1,hm:180,code:'RK'},
 pp:{n:'Patch panel 24 porte',g:'Rack',U:1,pp:24,code:'PP'},mont:{n:'Montante dati tra piani',g:'Rack',code:'MV'},cm:{n:'Pannello passacavi 1U',g:'Rack',U:1,code:'PC'},odf:{n:'Cassetto ottico 24 fibre',g:'Rack',U:1,odf:24,code:'ODF'},pdu:{n:'Multipresa PDU',g:'Rack',U:1,code:'PDU'},
 sw48:{n:'Switch 48 porte PoE',g:'Apparati',U:1,ports:48,poeB:740,P:90,code:'SW'},sw24:{n:'Switch 24 porte PoE',g:'Apparati',U:1,ports:24,poeB:370,P:60,code:'SW'},sw8:{n:'Switch 8 porte',g:'Apparati',U:0,ports:8,poeB:0,P:15,code:'SW'},
 swc:{n:'Switch core 24 SFP+',g:'Apparati',U:1,sfp:24,P:80,code:'SWC'},fw:{n:'Firewall / router',g:'Apparati',U:1,P:40,code:'FW'},srv:{n:'Server 2U',g:'Apparati',U:2,P:450,code:'SRV'},srv1:{n:'Server 1U',g:'Apparati',U:1,P:300,code:'SRV'},
 nas:{n:'NAS 1U',g:'Apparati',U:1,P:60,code:'NAS'},nvr:{n:'NVR 16 canali',g:'Apparati',U:2,ch:16,P:40,code:'NVR'},upsr:{n:'UPS rack 2U',g:'Apparati',U:2,va:3000,code:'UPS'},ont:{n:'Modem / ONT fibra',g:'Apparati',U:0,P:15,wall:1,hm:150,code:'ONT'},
 ap:{n:'Access point Wi-Fi',g:'Dispositivi',poe:15,direct:1,code:'AP'},apx:{n:'Access point da esterno',g:'Dispositivi',poe:20,direct:1,wall:1,hm:300,code:'APE'},camd:{n:'Telecamera IP dome',g:'Dispositivi',poe:7,direct:1,code:'CMD'},
 cam:{n:'Telecamera IP bullet',g:'Dispositivi',poe:8,direct:1,wall:1,hm:250,code:'CAM'},ctl:{n:'Lettore badge',g:'Dispositivi',poe:6,direct:1,wall:1,hm:120,code:'BDG'},voip:{n:'Telefono VoIP',g:'Dispositivi',poe:5,code:'TEL'},
 pc:{n:'PC desktop',g:'Dispositivi',P:150,code:'PC'},lap:{n:'Notebook con dock',g:'Dispositivi',P:90,code:'NB'},prn:{n:'Stampante di rete',g:'Dispositivi',P:300,code:'PRN'},disp:{n:'Display sala riunioni',g:'Dispositivi',P:120,code:'DSP'},
 proj:{n:'Videoproiettore',g:'Dispositivi',P:300,code:'VP'},
 rj45:{n:'Presa dati RJ45',g:'Prese dati',port:1,wall:1,hm:30,code:'TD'},rj2:{n:'Presa dati doppia',g:'Prese dati',port:2,wall:1,hm:30,code:'TD2'},rjf:{n:'Presa dati a pavimento',g:'Prese dati',port:2,code:'TDP'},
 pto:{n:'Presa ottica PTO (FTTH)',g:'Prese dati',wall:1,hm:30,code:'PTO'}};
const MED={
 c5e:{n:'Cat. 5e U/UTP',col:'#5e6b78',max:90,d:'',app:'fino a 1 Gbit/s'},c6:{n:'Cat. 6 U/UTP',col:'#1f6feb',max:90,x10:55,d:'',app:'1 Gbit/s; 10 Gbit/s solo entro 55 m'},
 c6f:{n:'Cat. 6 F/UTP',col:'#4f46e5',max:90,x10:55,d:'',app:'1 Gbit/s schermato; 10 Gbit/s entro 55 m'},c6a:{n:'Cat. 6A U/FTP',col:'#0a8a9e',max:90,d:'',app:'10 Gbit/s fino a 90 m'},
 c6as:{n:'Cat. 6A S/FTP',col:'#047857',max:90,d:'',app:'10 Gbit/s, schermatura totale'},om3:{n:'Fibra OM3 50/125 µm',col:'#00a3c4',max:300,fo:1,d:'10 3',app:'multimodale, 10 Gbit/s fino a 300 m'},
 om4:{n:'Fibra OM4 50/125 µm',col:'#9d2a8f',max:400,fo:1,d:'10 3',app:'multimodale, 10 Gbit/s fino a 400 m'},os2:{n:'Fibra OS2 9/125 µm',col:'#c99a00',max:10000,fo:1,d:'10 3',app:'monomodale, fino a 10 km'}};
const CPR=[['Eca','Eca'],['Dca','Dca-s2,d2,a2'],['Cca','Cca-s1b,d1,a1'],['B2ca','B2ca-s1a,d1,a1']];
const VIT=[['cf','Controsoffitto'],['pa','Passerella a filo'],['ca','Canalina'],['tt','Tubo sottotraccia'],['pf','Pavimento flottante'],['in','Cavidotto interrato']];
// cavi di energia: ins isolante (pvc, xlpe = HEPR 90 °C, rub gomma, dc solare) · mc multipolare
const CAVI={
 FS17:{n:'FS17 450/750 V',d:'Unipolare PVC senza guaina, solo in tubo o canale · CPR Cca-s3,d1,a3',ins:'pvc',mc:0},
 FG17:{n:'FG17 450/750 V',d:'Unipolare HEPR a bassa emissione di fumi, per luoghi pubblici · CPR Cca-s1b,d1,a1',ins:'xlpe',mc:0},
 FG16OR16:{n:'FG16OR16 0,6/1 kV',d:'Multipolare HEPR con guaina PVC: tubo, canale, passerella, interrato · CPR Cca-s3,d1,a3',ins:'xlpe',mc:1},
 FG16OM16:{n:'FG16OM16 0,6/1 kV',d:'Multipolare HEPR con guaina LSZH, per luoghi pubblici · CPR Cca-s1b,d1,a1',ins:'xlpe',mc:1},
 FTG18OM16:{n:'FTG18OM16 0,6/1 kV',d:'Resistente al fuoco PH120 per circuiti di sicurezza',ins:'xlpe',mc:1},
 H07RNF:{n:'H07RN-F',d:'Gomma flessibile per posa mobile o all\'esterno',ins:'rub',mc:1},
 H1Z2Z2K:{n:'H1Z2Z2-K 1,5 kV DC',d:'Unipolare solare per stringhe fotovoltaiche (lato continua)',ins:'dc',mc:0}};
// vie di posa per le linee elettriche · m metodo IEC 60364-5-52 per [unipolari, multipolari]
const VIE={tt:{n:'Tubo corrugato sottotraccia',m:['B1','B2'],tube:1,dash:'8 4'},pv:{n:'Tubo sotto pavimento',m:['B1','B2'],tube:1,dash:'10 3 2 3'},cf:{n:'Tubo in controsoffitto',m:['B1','B2'],tube:1,dash:'2 3'},
 tv:{n:'Tubo rigido a vista',m:['B1','B2'],tube:1,dash:'14 3'},ca:{n:'Canale / canalina',m:['B1','B2'],dash:''},pa:{n:'Passerella',m:[null,'E'],dash:'18 3 3 3'},in:{n:'Cavidotto interrato',m:[null,'D'],tube:1,dash:'14 4 4 4'}};
// portate Iz (A) rame, sezioni 1,5…50 mm² · p PVC 70 °C · x HEPR/XLPE 90 °C · 2 o 3 conduttori caricati
const IZT={p:{2:{B1:[17.5,24,32,41,57,76,101,125,151],B2:[16.5,23,30,38,52,69,90,111,133],C:[19.5,27,36,46,63,85,112,138,168],E:[22,30,40,51,70,94,119,148,180],D:[22,29,38,47,63,81,104,125,148]},3:{B1:[15.5,21,28,36,50,68,89,110,134],B2:[15,20,27,34,46,62,80,99,118],C:[17.5,24,32,41,57,76,96,119,144],E:[18.5,25,34,43,60,80,101,126,153],D:[18,24,31,39,52,67,86,103,122]}},
 x:{2:{B1:[23,31,42,54,75,100,133,164,198],B2:[22,30,40,51,69,91,119,146,175],C:[24,33,45,58,80,107,138,171,209],E:[26,36,49,63,86,115,149,185,225],D:[26,34,44,56,73,95,121,146,173]},3:{B1:[20,28,37,48,66,88,117,144,175],B2:[19.5,26,35,44,60,80,105,128,154],C:[22,30,40,52,71,96,119,147,179],E:[23,32,42,54,75,100,127,158,192],D:[22,29,37,46,61,79,101,122,144]}},
 dc:[30,41,55,70,98,132,176,218,276]};
const TAMB=[25,30,35,40,45,50],K1={p:[1.03,1,.94,.87,.79,.71],x:[1.02,1,.96,.91,.87,.82]},K2={C:[1,.85,.79,.75,.73,.72,.72,.71,.7],B:[1,.8,.7,.65,.6,.57,.54,.52,.5],E:[1,.88,.82,.77,.75,.73,.73,.72,.72],D:[1,.85,.75,.7,.65,.6,.57,.54,.52]};
const ODU={FS17:[2.8,3.4,4,4.6,5.9,7,8.6,9.8,11.6],FG17:[3,3.6,4.2,4.8,6.2,7.3,8.9,10.1,12],H1Z2Z2K:[4.6,5,5.4,6,7.2,8.4,10,11.4,13.2]},ODM={3:[8.6,9.8,11.2,12.4,15,17.6,21.5,24,28],5:[10.2,11.8,13.6,15.2,18.8,22.4,27.5,31,36]};
const TUBI={16:10.7,20:14.1,25:18.3,32:24.3,40:31.2,50:39.6,63:50.6,75:61,90:76,110:94,125:107,160:137},BF=[0,1,2,2.155,2.414,2.701,3,3,3.304,3.613,4.029,4.029,4.154];
const DIFF=[['auto','Automatico'],['A30','Tipo A · 30 mA'],['F30','Tipo F · 30 mA'],['B30','Tipo B · 30 mA'],['AC30','Tipo AC · 30 mA'],['A300','Tipo A · 300 mA'],['none','Nessuno']],PDI=[4.5,6,10,15];
const CC=['#d9392a','#1f6feb','#14935a','#c26a00','#8a3ffc','#0a8a9e','#c2187a','#5e6b78'],DXC=[1,5,3,30,6,4,210,8];
const STD=[6,10,13,16,20,25,32,40,50,63,80,100,125],SEC=[1.5,2.5,4,6,10,16,25,35,50],IZ2=[17.5,24,32,41,57,76,101,125,151],IZ3=[15.5,21,28,36,50,68,89,110,134],PIMP=[1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,7,8,9,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100],UPSVA=[1000,1500,2200,3000,5000,6000,8000,10000,15000,20000];
const TOOLS=[['sel','Seleziona','V','<path d="M5 3l14 8-6 1.5L10 19z"/>',''],'|',['wall','Muro','W','<path d="M3 17h18M3 7h18" stroke-width="3"/>','arch'],['room','Stanza','R','<rect x="4" y="5" width="16" height="14"/>','arch'],['door','Porta','D','<path d="M5 20V5M5 5a14 14 0 0 1 14 14M5 20h14"/>','arch'],['win','Finestra','F','<path d="M3 9h18M3 15h18M3 12h18M3 9v6M21 9v6"/>','arch'],['item','Arredo','A','<rect x="4" y="8" width="16" height="9" rx="2"/><path d="M6 8V6h12v2"/>','arch'],'|',
 ['el','Simbolo elettrico','E','<circle cx="12" cy="12" r="7"/><path d="M7 7l10 10M17 7L7 17"/>','el'],['cable','Linea elettrica','L','<path d="M4 20V8h8v8h8V4" stroke-dasharray="3 2"/>','el'],'|',
 ['it','Apparato o punto rete','I','<rect x="3" y="6" width="18" height="8" rx="1"/><path d="M6 10h2M10 10h2M14 10h2M8 14v4M16 14v4M5 18h14"/>','it'],['link','Collegamento dati','K','<path d="M4 18c4 0 4-12 8-12s4 12 8 12"/><circle cx="4" cy="18" r="1.6"/><circle cx="20" cy="18" r="1.6"/>','it'],'|C','|',
 ['text','Testo','T','<path d="M5 6h14M12 6v13"/>',''],['note','Commento','N','<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',''],['meas','Metro','M','<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>','']];
const HINT={sel:{arch:'Pianta: clicca per selezionare, trascina per spostare. Trascina il capo di un muro per allungarlo.',el:'Impianto elettrico: si selezionano solo simboli e linee; la pianta resta sotto come riferimento.',it:'Rete e IT: si selezionano solo apparati, prese dati e collegamenti; la pianta resta sotto come riferimento.'},
 wall:'Clicca o trascina per tracciare muri uno dopo l\'altro. Quando chiudi un perimetro la stanza si crea da sola. Doppio clic, Invio o Esc per finire. Alt: angolo libero.',room:'Trascina un rettangolo: crea la stanza con i suoi muri e calcola i m².',door:'Clicca su un muro per inserire una porta.',win:'Clicca su un muro per inserire una finestra o una portafinestra.',item:'Clicca sulla tavola per posare l\'arredo scelto nella Libreria.',
 el:'Clicca per posare il simbolo scelto nella Libreria. Vicino a un muro si aggancia e si orienta da solo.',cable:'Clicca punto per punto per tracciare la linea del circuito scelto; si aggancia ai simboli. Doppio clic, Invio o Esc per finire.',
 it:'Clicca per posare l\'apparato scelto. Gli apparati da rack cliccati dentro un armadio vengono montati nel rack.',link:'Clicca punto per punto per tracciare un collegamento dati; si aggancia ad apparati e prese. Doppio clic, Invio o Esc per finire.',
 text:'Clicca per aggiungere un\'etichetta nella vista corrente.',note:'Clicca sulla tavola per appoggiare un commento di revisione: lo vedono tutte le viste e il visualizzatore in sola lettura.',cap:'Trascina un rettangolo attorno agli elementi da salvare come blocco riutilizzabile.',blk:'Clicca sulla tavola per posare il blocco scelto. Esc per finire.',meas:'Trascina per misurare una distanza. Serve anche a calibrare un\'immagine da ricalcare.'};
const DT=[['b','Battente'],['d','A due ante'],['s','Scorrevole esterna'],['k','Scorrevole a scomparsa']],WT=[['f','Finestra'],['p','Portafinestra']];
const RC=['#f2f0ea','#f6eadb','#e3ecf6','#dcefec','#e6f0df','#f5e4e8','#e6e6e4'];
const TAVDEF={arch:'Pianta arredata',el:'Impianto elettrico',it:'Rete dati e impianti IT'};
// ——— stato ———
let floors=[{id:1,n:'Piano terra',h:300,hc:270}],curF=1,els=[],uid=1,circ=[],sel=null,tool='sel',mode='arch',view={x:80,y:70,s:.8},grid=10,wallT=15,newGlass=false,roomWalls=true,autoRooms=true,symK=2,preset=0,cat='Ufficio',elT='p16',elCat='Prese',itT='rj2',itCat='Prese dati',actC=2,actM='auto',actN=1,actVia='tt',actNc=1,actFo=4,actCpr='auto',actCt='auto',actVit='cf',tamb=30,pdi=6,elQ='',itQ='',
 pv=null,meas=null,drag=null,space=false,hist=[],fut=[],clip=null,bg=null,bgMove=false,prodSpec=1200,baseOp=.15,
 lay={furn:true,dim:true,cab:true,link:true,tag:true,ghost:true,lux:true,zone:true,wifi:false,cam:false,sep:true,note:true},proj={env:'terz',name:'',cliente:'',indirizzo:'',tav:{arch:'',el:'',it:''},progettista:'',rev:'00',north:0};
const pts=new Map();
const defCirc=()=>[{id:1,n:'C1',name:'Illuminazione',sys:'1F',ku:1,cos:.95,ct:'FS17',curve:'C',diff:'auto',S:0,L:0},{id:2,n:'C2',name:'Prese FM',sys:'1F',ku:.5,cos:.9,ct:'FS17',curve:'C',diff:'auto',S:0,L:0},{id:3,n:'C3',name:'Prese dedicate',sys:'1F',ku:.7,cos:.9,ct:'FS17',curve:'C',diff:'auto',S:0,L:0},{id:4,n:'C4',name:'Climatizzazione',sys:'1F',ku:1,cos:.9,ct:'FS17',curve:'C',diff:'auto',S:0,L:0},{id:5,n:'C5',name:'Ricarica EV',sys:'1F',ku:1,cos:.99,ct:'FG16OR16',curve:'C',diff:'auto',S:0,L:0}];
const fIdx=id=>floors.findIndex(f=>f.id===id),fName=id=>(floors.find(f=>f.id===id)||{n:'—'}).n,onF=e=>{const f=e.fl||1;if(f===curF)return true;if(e.t==='mont'&&e.to!=null){const a=fIdx(f),b=fIdx(e.to),c=fIdx(curF);return c>=Math.min(a,b)&&c<=Math.max(a,b)}return false},fZ=id=>floors.slice(0,Math.max(0,fIdx(id))).reduce((a,f)=>a+(+f.h||300),0);
const nid=()=>uid++,byId=id=>els.find(e=>e.id===id),cById=id=>circ.find(c=>c.id===id),cCol=id=>CC[(id-1)%8],snap=()=>JSON.stringify({els,uid,circ,floors});
const MIG={prj:'rj45',ap:'ap',tvc:'cam'};
function migrate(){const f0=(floors[0]||{id:1}).id;for(const e of els){if(e.fl==null||!floors.some(f=>f.id===e.fl))e.fl=f0;if(e.k==='el'&&MIG[e.t]){const t=MIG[e.t],T=ITT[t];e.k='it';e.t=t;delete e.c;delete e.P;for(const k of['U','ports','poeB','poe','port','P','va','pp','cap'])if(T[k]!=null&&e[k]==null)e[k]=T[k]}
 if(e.k==='cable'){if(!e.ct){const c=circ.find(x=>x.id===e.c);e.ct=c&&c.ct?c.ct:'auto'}if(!e.via){e.via={st:'tt',ca:'ca',pa:'pv',cs:'cf',in:'in'}[e.posa]||'tt';delete e.posa}e.nc=e.nc||1}
 if(e.k==='link'){e.cpr=e.cpr||'auto';e.med=e.med||'auto';e.via=e.via||'cf';e.fo=e.fo||4}}
 if(typeof attachAuto==='function'){let ch=0;const L0=els.filter(l=>l.k==='link'&&!l.at),rkEnd=l=>[l.pts[0],l.pts[l.pts.length-1]].some(q=>{const d=devAt(q[0],q[1],l.fl||1);return d&&isRack(d)})?1:0;L0.sort((a,b)=>rkEnd(b)-rkEnd(a));for(const l of L0){attachAuto(l,0);ch=1}for(const l of L0)attachAuto(l,70);if(ch){const u=usedPorts();for(const e of els)if(endDev(e)&&!e.patch&&!attOf(e.id))patchAuto(e,u)}}
 for(const c of circ){c.ct=c.ct||(c.sys==='3F'?'FG16OM16':'FS17');c.curve=c.curve||'C';c.diff=c.diff||'auto'}}
function restore(s){const o=JSON.parse(s);els=o.els;uid=o.uid;circ=o.circ&&o.circ.length?o.circ:defCirc();floors=o.floors&&o.floors.length?o.floors:[{id:1,n:'Piano terra',h:300,hc:270}];if(!floors.some(f=>f.id===curF))curF=floors[0].id;migrate();if(sel&&!byId(sel))sel=null}
function push(b){for(const e of els)if(e.fl==null)e.fl=e.rk&&byId(e.rk)?byId(e.rk).fl||curF:curF;if(b===snap())return;hist.push(b);if(hist.length>150)hist.shift();fut=[];save()}
function save(){try{localStorage.setItem('planimetria-v1',snap())}catch(e){}}
function saveMeta(){try{localStorage.setItem('planimetria-meta',JSON.stringify({MF,curF,proj,grid,wallT,newGlass,roomWalls,autoRooms,symK,lay,prodSpec,baseOp,mode,tamb,pdi}))}catch(e){}}
function saveBg(){try{bg?localStorage.setItem('planimetria-bg',JSON.stringify(bg)):localStorage.removeItem('planimetria-bg')}catch(e){toast('Immagine troppo pesante per il salvataggio automatico')}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)}
let DL=null;try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
// ——— geometria ———
function wg(w){const dx=w.x2-w.x1,dy=w.y2-w.y1,L=Math.hypot(dx,dy)||1;return{L,ux:dx/L,uy:dy/L,nx:-dy/L,ny:dx/L}}
const f1=n=>Math.round(n*10)/10,m2=n=>(n/100).toFixed(2).replace('.',','),nf=(n,d=1)=>(+n).toFixed(d).replace('.',',');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rPoly=r=>r.poly||[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
const pArea=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
const rArea=r=>r.poly?Math.abs(pArea(r.poly)):r.w*r.h,ar=r=>(rArea(r)/1e4).toFixed(2).replace('.',',');
const rPer=r=>{const P=rPoly(r);let s=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];s+=Math.hypot(q[0]-P[i][0],q[1]-P[i][1])}return s};
function rCen(r){if(!r.poly)return[r.x+r.w/2,r.y+r.h/2];const P=r.poly,A=pArea(P);let cx=0,cy=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],f=p[0]*q[1]-q[0]*p[1];cx+=(p[0]+q[0])*f;cy+=(p[1]+q[1])*f}const c=[cx/(6*A),cy/(6*A)];return inPoly({x:c[0],y:c[1]},P)?c:[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length]}
function inPoly(p,P){let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
const inRoom=(p,r)=>r.poly?inPoly(p,r.poly):p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
function opGeo(o){const w=byId(o.wall);if(!w)return null;const g=wg(w),cx=w.x1+g.ux*o.pos*g.L,cy=w.y1+g.uy*o.pos*g.L;return{w,g,cx,cy}}
function segD(p,w){const g=wg(w);let t=((p.x-w.x1)*g.ux+(p.y-w.y1)*g.uy);t=Math.max(0,Math.min(g.L,t));return{d:Math.hypot(p.x-w.x1-g.ux*t,p.y-w.y1-g.uy*t),t,g}}
function sd2(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((p.x-a[0])*dx+(p.y-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)}
const plen=P=>P.reduce((a,q,i)=>i?a+Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]):0,0);
const cableLen=id=>els.filter(e=>e.k==='cable'&&e.c===id).reduce((a,e)=>a+plen(e.pts),0);
const CAT=k=>k==='el'?ELT:ITT,EM={el:'el',cable:'el',it:'it',link:'it'},kMode=e=>EM[e.k]||(e.k==='text'?e.m||'arch':'arch');
const rackOf=e=>e.rk?byId(e.rk):null,inRack=r=>els.filter(e=>e.k==='it'&&e.rk===r.id),rackUsed=r=>inRack(r).reduce((a,e)=>a+(+e.U||0),0);

// potenza disponibile (ARERA): impegnata + 10% per forniture fino a 30 kW con limitatore
const pdisp=p=>p?p*(p<=30?1.1:1):0;

# Planimetria

**Progetta l'impianto elettrico e la rete dati direttamente sulla pianta dell'edificio.**
Disegni una volta: Planimetria calcola cavi e protezioni, controlla le norme, simula l'impianto nel tempo e prepara i documenti da consegnare.

### 👉 [Prova l'app](https://diminogabriele-sys.github.io/planimetria/)

Funziona nel browser, anche da **telefono e tablet**: non si installa niente e non serve un account.

![Impianto elettrico sulla pianta](docs/img/impianto-elettrico.jpg)

---

## Che cosa fa

### ⚡ Impianto elettrico
- Posi prese, luci, comandi e quadri, poi tracci le linee: **sezione del cavo e interruttore li sceglie il programma**.
- Calcola caduta di tensione, correnti di cortocircuito, potere di interruzione, energia passante e protezione contro i contatti indiretti.
- Gestisce impianti monofase, trifase (con bilanciamento delle fasi) e fotovoltaico con accumulo.
- Prepara il fronte quadro, verifica il calore dissipato e la selettività tra le protezioni.
- Controlla i locali da bagno e i livelli prestazionali delle abitazioni secondo la CEI 64-8.

### 🌐 Rete e IT
- Monti switch, patch panel, firewall e UPS nel rack. Posi prese dati, access point e telecamere.
- I cavi **si collegano da soli alle porte**, oppure scegli tu porta per porta.
- Configuri VLAN, DHCP e regole del firewall. Il programma assegna gli indirizzi IP e trova i conflitti.
- Mostra la copertura Wi-Fi stanza per stanza, il budget PoE e l'autonomia dell'UPS.
- Calcola banda degli switch e linea Internet, archiviazione e distanze di identificazione delle telecamere (EN 62676-4), perdite in fibra, capacità e canali Wi-Fi, distanze dai cavi elettrici (EN 50174-2) e punti singoli di guasto.
- Genera le **configurazioni pronte** per switch (Cisco, HPE Aruba) e firewall (FortiOS, MikroTik), il rapporto di collaudo, la relazione di rete e le richieste d'offerta per fornitore.
- Catalogo di apparati reali, requisiti del cliente, rilievo dell'esistente, confronto tra varianti e registro delle modifiche.

![Rete e IT](docs/img/rete.jpg)

### ✅ Verifiche sempre aggiornate
Il **Riepilogo delle verifiche** mette in una pagina tutti i controlli del progetto. Ogni voce ha l'esito ✓, ! oppure ✗ e porta al dettaglio con un clic.

![Riepilogo delle verifiche](docs/img/verifiche.jpg)

### ▶ Simulazione
Come in Packet Tracer, puoi vedere l'impianto al lavoro:
- i carichi cambiano durante la giornata, il fotovoltaico segue il sole, le protezioni intervengono quando devono;
- puoi provocare un cortocircuito o un guasto a terra e vedere chi interviene e in quanto tempo;
- gli strumenti virtuali (multimetro, pinza, prova differenziali, anello di guasto, terra, isolamento) misurano come in un collaudo;
- sulla rete fai ping e traceroute, segui i pacchetti cavo per cavo, guarda la qualità delle telefonate quando la rete si satura e usa la riga di comando degli switch.

![Simulazione](docs/img/simulazione.jpg)

### 📄 Documenti da consegnare
Tavole in scala (PDF, PNG, DXF), schema unifilare, fronte quadro, schema di rete, etichette per prese e patch panel, relazione tecnica, dichiarazione di conformità, preventivo e un pacchetto zip con tutto.

---

## Come iniziare

1. **Apri l'app**, dal computer o dal telefono. All'avvio trovi già un progetto di esempio, un ufficio completo, da esplorare.
2. Usa le tre viste in alto: **Pianta**, **Impianto elettrico**, **Rete e IT**.
3. Apri **Verifiche → Riepilogo delle verifiche** per vedere lo stato del progetto.
4. Premi **▶ Simula** per vedere l'impianto in funzione.
5. Da **File → Nuovo progetto** parti da un foglio vuoto o da un modello.

Il menu **?** → *Come si usa* riassume i passi direttamente nell'app.

### Dal telefono
- Gli strumenti sono nella barra in basso; con due dita sposti e ingrandisci la pianta.
- Il pulsante in basso a sinistra apre il pannello con proprietà, libreria e progetto; la ✕ lo richiude.
- Durante la simulazione il pulsante ⋯ mostra le altre impostazioni.
- Dal menu del browser puoi scegliere *Aggiungi a schermata Home* per aprirla come un'app.

### Usarla senza internet
Scarica il repository (pulsante verde **Code → Download ZIP**), scompattalo e apri `index.html` con Chrome, Edge, Firefox o Safari.

---

## I tuoi progetti

- Il lavoro **si salva da solo nel tuo browser**. Nessun dato viene inviato a un server.
- Per conservarlo o passarlo a un collega usa **File → Salva file progetto** (`Ctrl+S`): ottieni un file `.json` da riaprire quando vuoi.
- Se cancelli i dati del browser, il salvataggio automatico si perde: tieni sempre una copia in file dei progetti importanti.

---

## Manuali

| Documento | Per chi |
|---|---|
| [Guida all'uso (PDF)](docs/guida-uso.pdf) | chi usa il programma: interfaccia, flusso di lavoro, scorciatoie, domande frequenti |
| [Manuale tecnico (PDF)](docs/manuale-tecnico.pdf) | chi vuole controllare i calcoli: norme di riferimento, regole e formule usate |

---

## Scorciatoie principali

| Azione | Tasti |
|---|---|
| Vista Pianta / Elettrico / Rete | `1` `2` `3` |
| Muro · Stanza · Porta · Finestra | `W` `R` `D` `F` |
| Simbolo elettrico · Linea elettrica | `E` `L` |
| Apparato di rete · Collegamento dati | `I` `K` |
| Finisci muro o linea | `Invio` o doppio clic |
| Annulla / Ripeti | `Ctrl+Z` / `Ctrl+Shift+Z` |

L'elenco completo è nel menu **?** → *Scorciatoie da tastiera*.

---

## Avvertenza

Planimetria è uno strumento di supporto alla progettazione. I calcoli seguono le norme indicate nel manuale tecnico, ma i risultati vanno verificati da un progettista abilitato, che resta responsabile delle scelte. Questa è una versione dimostrativa: segnalazioni e suggerimenti sono benvenuti nella sezione **Issues** del repository.

---

Realizzato da **NeuralisAI** · [neuralisai.net](https://neuralisai.net)

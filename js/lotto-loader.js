document.addEventListener("DOMContentLoaded", async () => {
  const errorBox = document.getElementById("error-box");
  const errorMsg = document.getElementById("error-msg");
  const lottoContent = document.getElementById("lotto-content");

  const mostraErrore = (messaggio) => {
    lottoContent.hidden = true;
    errorBox.hidden = false;
    errorMsg.textContent = messaggio;
    document.title = "NODE — Lotto non trovato";
  };

  const setText = (id, valore) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = valore ?? "—";
    }
  };

  const params = new URLSearchParams(window.location.search);
  const rawId = params.get("id");

  if (!rawId || !rawId.trim()) {
    mostraErrore("Nessun codice lotto specificato nell'URL. Scansiona il QR Code sull'etichetta o seleziona un lotto dall'archivio.");
    return;
  }

  const lottoId = rawId.trim().toUpperCase();

  const breadcrumbId = document.getElementById('breadcrumb-lotto-id');
  if (breadcrumbId && lottoId) {
    breadcrumbId.textContent = lottoId;
  }

  try {
    const response = await fetch("data/lotti.json");
    if (!response.ok) {
      throw new Error(`Errore HTTP ${response.status}`);
    }

    const database = await response.json();
    const dati = database[lottoId];

    if (!dati) {
      mostraErrore(`Il codice lotto "${lottoId}" non è presente nell'archivio NODE.`);
      return;
    }

    document.title = `NODE — ${dati.titolo} (${lottoId})`;

    setText("lotto-id", lottoId);
    setText("lotto-titolo", dati.titolo);
    setText("lotto-botanico", dati.nome_botanico);
    setText("lotto-origine", dati.origine);
    setText("val-metodo", dati.metodo);
    setText("val-raccolta", dati.raccolta);
    setText("val-produzione", dati.produzione);
    setText("val-volume", dati.volume);

    if (dati.parametri) {
      setText("val-biomassa", dati.parametri.biomassa_g);
      setText("val-resa", dati.parametri.resa);
      setText("val-densita", dati.parametri.densita);
      setText("val-chemiotipo", dati.parametri.chemiotipo);
      setText("val-note", dati.parametri.note_olfattive);
    }

    const timelineContainer = document.getElementById("timeline-container");
    timelineContainer.innerHTML = "";

    if (Array.isArray(dati.timeline)) {
      dati.timeline.forEach((tappa) => {
        const card = document.createElement("article");
        card.className = "timeline-card";

        const header = document.createElement("div");
        header.className = "timeline-card-header";

        const fase = document.createElement("h3");
        fase.className = "timeline-title";
        fase.textContent = tappa.fase;

        const data = document.createElement("time");
        data.className = "mono timeline-date";
        data.textContent = tappa.data;

        header.appendChild(fase);
        header.appendChild(data);
        card.appendChild(header);

        if (tappa.immagine) {
          const img = document.createElement("img");
          img.className = "timeline-img";
          img.src = tappa.immagine;
          img.alt = tappa.fase;
          img.loading = "lazy";
          // Se la foto non è ancora stata caricata, nasconde il riquadro rotto senza errori visivi
          img.onerror = () => {
            img.style.display = "none";
          };
          card.appendChild(img);
        }

        const desc = document.createElement("p");
        desc.className = "timeline-desc";
        desc.textContent = tappa.descrizione;
        card.appendChild(desc);

        timelineContainer.appendChild(card);
      });
    }
  } catch (err) {
    mostraErrore("Impossibile caricare i dati del lotto in questo momento.");
    console.error(err);
  }
});
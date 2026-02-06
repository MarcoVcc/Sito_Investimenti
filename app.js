const etfCards = [
  {
    name: "Vanguard FTSE All-World",
    ticker: "VWCE",
    price: 118.4,
    change: 1.24,
    trend: "up",
    note: "Segnale forte su trend a 30 giorni",
    history: [114.2, 116.4, 117.1, 118.4],
  },
  {
    name: "iShares Core MSCI World",
    ticker: "IWDA",
    price: 77.9,
    change: 0.62,
    trend: "up",
    note: "Sconto NAV interessante",
    history: [75.1, 76.2, 77.3, 77.9],
  },
  {
    name: "Lyxor MSCI Emerging Markets",
    ticker: "EEME",
    price: 28.15,
    change: -0.48,
    trend: "down",
    note: "Volatilità elevata",
    history: [29.1, 28.8, 28.4, 28.15],
  },
];

const state = {
  alerts: [],
};

const container = document.getElementById("etf-cards");
const alertForm = document.getElementById("alert-form");
const alertList = document.getElementById("alert-list");
const mlForm = document.getElementById("ml-form");
const mlOutput = document.getElementById("ml-output");
const mlEtfSelect = document.getElementById("ml-etf");

const formatCurrency = (value) =>
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(
    value
  );

const formatPercent = (value) =>
  `${value > 0 ? "+" : ""}${value.toFixed(2).replace(".", ",")}%`;

const renderCards = () => {
  if (!container) return;
  container.innerHTML = etfCards
    .map(
      (etf) => `
        <div class="card">
          <div>
            <strong>${etf.name}</strong>
            <span>${etf.ticker} · ${etf.note}</span>
          </div>
          <div class="trend ${etf.trend}">${formatPercent(etf.change)}</div>
          <span>Prezzo attuale</span>
          <strong>${formatCurrency(etf.price)}</strong>
        </div>
      `
    )
    .join("");
};

const renderAlertList = () => {
  if (!alertList) return;
  if (state.alerts.length === 0) {
    alertList.innerHTML =
      "<p class=\"empty\">Nessun alert creato. Imposta il primo dal form.</p>";
    return;
  }

  alertList.innerHTML = state.alerts
    .map(
      (alert) => `
        <div class="alert-item">
          <header>
            <strong>${alert.etf}</strong>
            <span>${formatCurrency(alert.threshold)}</span>
          </header>
          <small>Canale: ${alert.channelLabel}</small>
          <small>Ultimo aggiornamento: ${alert.updatedAt}</small>
          <div class="alert-actions">
            <button class="ghost" data-action="test" data-id="${
              alert.id
            }">Invia test</button>
            <button class="ghost" data-action="remove" data-id="${
              alert.id
            }">Rimuovi</button>
          </div>
        </div>
      `
    )
    .join("");
};

const renderMlOptions = () => {
  if (!mlEtfSelect) return;
  mlEtfSelect.innerHTML = etfCards
    .map((etf) => `<option value="${etf.ticker}">${etf.name}</option>`)
    .join("");
};

const updateMlOutput = (message, details = []) => {
  if (!mlOutput) return;
  mlOutput.innerHTML = `
    <strong>${message}</strong>
    ${details.map((detail) => `<span>${detail}</span>`).join("")}
  `;
};

const simulateDataRefresh = () => {
  etfCards.forEach((etf) => {
    const delta = Number((Math.random() * 2 - 1).toFixed(2));
    etf.price = Number((etf.price + delta).toFixed(2));
    etf.change = Number(delta.toFixed(2));
    etf.trend = delta >= 0 ? "up" : "down";
    etf.history = [...etf.history.slice(1), etf.price];
  });
  renderCards();
};

const downloadReport = () => {
  const header = "ETF,Ticker,Prezzo,Var,% Note\n";
  const rows = etfCards
    .map(
      (etf) =>
        `${etf.name},${etf.ticker},${etf.price},${etf.change},${etf.note}`
    )
    .join("\n");
  const blob = new Blob([header, rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "report-etf.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const handleAlertSubmit = (event) => {
  event.preventDefault();
  const etf = document.getElementById("alert-etf").value.trim();
  const threshold = Number(document.getElementById("alert-threshold").value);
  const channel = document.getElementById("alert-channel").value;
  if (!etf || Number.isNaN(threshold)) return;
  const channelLabel =
    channel === "email" ? "Email" : channel === "whatsapp" ? "WhatsApp" : "Push";

  const alert = {
    id: crypto.randomUUID(),
    etf,
    threshold,
    channel,
    channelLabel,
    updatedAt: new Date().toLocaleString("it-IT"),
  };
  state.alerts.unshift(alert);
  renderAlertList();
  alertForm.reset();
};

const sendTestNotification = (alert) => {
  const message = `Alert test per ${alert.etf} a ${formatCurrency(
    alert.threshold
  )}`;
  if (alert.channel === "email") {
    window.location.href = `mailto:?subject=Alert ETF&body=${encodeURIComponent(
      message
    )}`;
    return;
  }
  if (alert.channel === "whatsapp") {
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
    return;
  }
  alert.updatedAt = new Date().toLocaleString("it-IT");
  renderAlertList();
  updateMlOutput(
    "Notifica push inviata (demo)",
    ["Controlla l'app mobile per la conferma."]
  );
};

const handleAlertListClick = (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { action, id } = button.dataset;
  const alertIndex = state.alerts.findIndex((alert) => alert.id === id);
  if (alertIndex === -1) return;
  if (action === "remove") {
    state.alerts.splice(alertIndex, 1);
    renderAlertList();
    return;
  }
  if (action === "test") {
    sendTestNotification(state.alerts[alertIndex]);
  }
};

const handleMlSubmit = (event) => {
  event.preventDefault();
  const selectedTicker = mlEtfSelect.value;
  const horizon = Number(document.getElementById("ml-horizon").value);
  const risk = document.getElementById("ml-risk").value;
  const etf = etfCards.find((item) => item.ticker === selectedTicker);
  if (!etf) return;
  const momentum = etf.history[etf.history.length - 1] - etf.history[0];
  const volatility = etf.history.reduce(
    (acc, price) => acc + Math.abs(price - etf.price),
    0
  );
  const riskFactor = risk === "high" ? 1.2 : risk === "low" ? 0.8 : 1;
  const score = Math.max(
    0,
    Math.min(100, (momentum * 4 - volatility) * riskFactor + 50)
  );
  const direction = score >= 55 ? "Crescita" : score <= 45 ? "Rallentamento" : "Stabile";
  const suggestion =
    score >= 55
      ? "Possibile finestra di acquisto su ritracciamenti."
      : "Monitorare e attendere segnali più chiari.";

  updateMlOutput(`${direction} prevista (${score.toFixed(0)} / 100)`, [
    `Orizzonte: ${horizon} mesi · Rischio: ${risk}.`,
    `Momentum: ${momentum.toFixed(2)} · Volatilità: ${volatility.toFixed(2)}.`,
    suggestion,
  ]);
};

const bindButtons = () => {
  document
    .getElementById("refresh-data-button")
    ?.addEventListener("click", simulateDataRefresh);
  document
    .getElementById("export-report-button")
    ?.addEventListener("click", downloadReport);
  document.getElementById("login-button")?.addEventListener("click", () => {
    updateMlOutput("Accesso demo completato", [
      "Ora puoi gestire alert e preferenze.",
    ]);
  });
  document
    .getElementById("create-alert-button")
    ?.addEventListener("click", () => {
      document.getElementById("alert-settings")?.scrollIntoView({
        behavior: "smooth",
      });
    });
  document
    .getElementById("start-monitoring-button")
    ?.addEventListener("click", () => {
      simulateDataRefresh();
      updateMlOutput("Monitoraggio attivo", [
        "I dati vengono aggiornati periodicamente.",
      ]);
    });
  document.getElementById("view-demo-button")?.addEventListener("click", () => {
    updateMlOutput("Demo attiva", [
      "Esplora le sezioni per alert e previsioni.",
    ]);
  });
};

renderCards();
renderAlertList();
renderMlOptions();
updateMlOutput("Nessuna previsione calcolata", [
  "Compila il form ML per generare una strategia.",
]);
bindButtons();

alertForm?.addEventListener("submit", handleAlertSubmit);
alertList?.addEventListener("click", handleAlertListClick);
mlForm?.addEventListener("submit", handleMlSubmit);

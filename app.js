const etfCards = [
  {
    name: "Vanguard FTSE All-World",
    ticker: "VWCE",
    price: "€118,40",
    change: "+1,24%",
    trend: "up",
    note: "Segnale forte su trend a 30 giorni",
  },
  {
    name: "iShares Core MSCI World",
    ticker: "IWDA",
    price: "€77,90",
    change: "+0,62%",
    trend: "up",
    note: "Sconto NAV interessante",
  },
  {
    name: "Lyxor MSCI Emerging Markets",
    ticker: "EEME",
    price: "€28,15",
    change: "-0,48%",
    trend: "down",
    note: "Volatilità elevata",
  },
];

const container = document.getElementById("etf-cards");

if (container) {
  container.innerHTML = etfCards
    .map(
      (etf) => `
        <div class="card">
          <div>
            <strong>${etf.name}</strong>
            <span>${etf.ticker} · ${etf.note}</span>
          </div>
          <div class="trend ${etf.trend}">${etf.change}</div>
          <span>Prezzo attuale</span>
          <strong>${etf.price}</strong>
        </div>
      `
    )
    .join("");
}

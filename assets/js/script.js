// ==== ELEMENTOS DEL DOM ====
const amountInput = document.getElementById("amount");
const currencySelect = document.getElementById("currency");
const convertBtn = document.getElementById("convert-btn");
const resultText = document.getElementById("result-text");
const chartCanvas = document.getElementById("chart");

let chart; // Gráfico dinámico

// ==== FUNCIÓN PRINCIPAL ====
convertBtn.addEventListener("click", async () => {
  const amount = parseFloat(amountInput.value);
  const currency = currencySelect.value;

  // Validaciones básicas
  if (!amount || amount <= 0) {
    resultText.textContent = "Por favor ingresa un monto válido.";
    return;
  }
  if (!currency) {
    resultText.textContent = "Por favor selecciona una moneda.";
    return;
  }

  try {
    // === Consulta API ===
    const res = await fetch(`https://mindicador.cl/api/${currency}`);
    if (!res.ok) throw new Error("Error al obtener datos del servidor.");

    const data = await res.json();

    // === Cálculo del valor convertido ===
    const valorActual = data.serie[0].valor;
    const convertido = (amount / valorActual).toFixed(2);

    // Mostrar resultado
    resultText.innerHTML = `
      💵 ${amount.toLocaleString("es-CL")} CLP equivalen a 
      <strong>${convertido} ${data.codigo.toUpperCase()}</strong>
      <br><small>Valor actual: ${valorActual.toLocaleString("es-CL")} CLP</small>
    `;

    // === Preparar datos para gráfico ===
    const ultimos10 = data.serie.slice(0, 10).reverse();

    const labels = ultimos10.map(item =>
      new Date(item.fecha).toLocaleDateString("es-CL")
    );
    const valores = ultimos10.map(item => item.valor);

    renderChart(labels, valores, currency);
  } catch (error) {
    resultText.textContent = `⚠️ Error: ${error.message}`;
    console.error(error);
  }
});

// ==== FUNCIÓN PARA RENDERIZAR CHART ====
function renderChart(labels, data, currency) {
  // Si ya existe un gráfico previo, destruirlo antes de crear uno nuevo
  if (chart) chart.destroy();

  chart = new Chart(chartCanvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: `Historial de ${currency.toUpperCase()}`,
          data: data,
          borderColor: "#1c3738",
          backgroundColor: "rgba(139, 170, 173, 0.3)",
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: "#000f08",
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true, labels: { color: "#1c3738" } },
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: { color: "#4d4847" },
        },
        x: {
          ticks: { color: "#4d4847" },
        },
      },
    },
  });
}

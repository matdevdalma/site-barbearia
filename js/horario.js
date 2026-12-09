// =========================================================
// HORÁRIO — aberto agora? (selos do topo e do "Onde fica") e
// expediente de cada dia (usado pelo selo aberto/fechado). DIAS vem do montar.js.
// =========================================================
const NOMES_DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// "09:30" → 570 (minutos desde a meia-noite). Fica fácil comparar.
function paraMinutos(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// Devolve [abre, fecha] em minutos para uma data, ou null se fechado
function expedienteDoDia(data) {
  const faixa = CFG.horarios?.[DIAS[data.getDay()]];
  if (!faixa) return null;
  return [paraMinutos(faixa[0]), paraMinutos(faixa[1])];
}

function situacaoAgora(agora = new Date()) {
  const minutos = agora.getHours() * 60 + agora.getMinutes();
  const hoje = expedienteDoDia(agora);

  if (hoje && minutos >= hoje[0] && minutos < hoje[1]) {
    return { aberto: true, texto: `Aberto agora · até ${CFG.horarios[DIAS[agora.getDay()]][1]}` };
  }

  // fechado: procura a próxima abertura (hoje mais tarde ou nos próximos 7 dias)
  for (let i = 0; i < 8; i++) {
    const dia = new Date(agora);
    dia.setDate(agora.getDate() + i);
    const exp = expedienteDoDia(dia);
    if (!exp) continue;
    if (i === 0 && minutos >= exp[0]) continue;           // hoje já passou da abertura
    const abre = CFG.horarios[DIAS[dia.getDay()]][0];
    const quando = i === 0 ? "hoje" : i === 1 ? "amanhã" : NOMES_DIAS[dia.getDay()];
    return { aberto: false, texto: `Fechado · abre ${quando} às ${abre}` };
  }
  return { aberto: false, texto: "Fechado no momento" };
}

// Atualiza todos os selos [data-status] e repete a cada minuto
function atualizarSelos() {
  const s = situacaoAgora();
  document.querySelectorAll("[data-status]").forEach((selo) => {
    selo.classList.toggle("status--aberto", s.aberto);
    selo.classList.toggle("status--fechado", !s.aberto);
    selo.querySelector(".status__texto").textContent = s.texto;
  });
}
atualizarSelos();
setInterval(atualizarSelos, 60 * 1000);

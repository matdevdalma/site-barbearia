// =========================================================
// MONTAR — lê o config.js e preenche o site
// =========================================================
// Roda ANTES das animações, para que o GSAP já encontre os
// textos certos (o título é quebrado em letras depois disso).

const CFG = window.BARBEARIA || {};
const servicos = CFG.servicos || [];
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];   // índice = Date.getDay()

// ---------------------------------------------------------
// escapar(): transforma < > & " ' em texto inofensivo.
// Todo dado do config que vai para innerHTML passa aqui antes:
// se alguém digitar "<script>" num serviço, aparece o texto e
// NÃO roda código (proteção contra XSS).
// ---------------------------------------------------------
function escapar(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Link do WhatsApp com a mensagem já escrita (null se não houver número)
function linkWhatsApp(mensagem) {
  const numero = String(CFG.whatsapp || "").replace(/\D/g, "");   // só dígitos
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}` : null;
}

// 60 → "R$ 60,00"
const formatarPreco = (valor) =>
  Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });


// ---------------------------------------------------------
// 1. Cor de destaque → variáveis CSS (tons claro e escuro saem dela)
// ---------------------------------------------------------
{
  const hex = String(CFG.corDestaque || "").replace("#", "");
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    const n = parseInt(hex, 16);
    const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];        // "D4A24C" → [212, 162, 76]
    // anda "quanto" do caminho até o alvo: até o branco = mais claro
    const misturar = (alvo, quanto) =>
      `rgb(${rgb.map((c, i) => Math.round(c + (alvo[i] - c) * quanto)).join(", ")})`;

    const raiz = document.documentElement.style;
    raiz.setProperty("--ouro", `#${hex}`);
    raiz.setProperty("--ouro-rgb", rgb.join(", "));                 // para rgba(var(--ouro-rgb), 0.3)
    raiz.setProperty("--ouro-claro", misturar([255, 255, 255], 0.45));
    raiz.setProperty("--ouro-escuro", misturar([0, 0, 0], 0.4));
  }
}


// ---------------------------------------------------------
// 2. Textos e imagens simples
//    <span data-cfg="nome">  recebe CFG.nome (textContent: nunca vira HTML)
//    <img data-cfg-src="fotoLocal">  recebe CFG.fotoLocal
// ---------------------------------------------------------
const extras = { inicial: (CFG.nome || "B").trim().charAt(0).toUpperCase() };

document.querySelectorAll("[data-cfg]").forEach((el) => {
  const valor = extras[el.dataset.cfg] ?? CFG[el.dataset.cfg];
  if (valor) el.textContent = valor;
});
document.querySelectorAll("[data-cfg-src]").forEach((img) => {
  if (CFG[img.dataset.cfgSrc]) img.src = CFG[img.dataset.cfgSrc];
});
document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));
if (CFG.nome) document.title = `${CFG.nome} — Barbearia`;


// ---------------------------------------------------------
// 3. Ícones SVG usados no HTML gerado
// ---------------------------------------------------------
const ICONES = {
  tesoura: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>',
  relogio: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  seta: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

// Atalho: preenche um [data-lista="x"] com HTML
const preencher = (nome, html) => {
  const alvo = document.querySelector(`[data-lista="${nome}"]`);
  if (alvo) alvo.innerHTML = html;
};


// ---------------------------------------------------------
// 4. Cards de serviço
// ---------------------------------------------------------
preencher("servicos", servicos.map((s, i) => `
  <article class="servico${s.destaque ? " servico--destaque" : ""}">
    <div class="servico__midia">
      ${s.foto
        ? `<img src="${escapar(s.foto)}" alt="${escapar(s.nome)}" loading="lazy" decoding="async">`
        : `<div class="servico__sem-foto">${ICONES.tesoura}</div>`}
    </div>
    <span class="servico__brilho" aria-hidden="true"></span>
    <span class="servico__num">${String(i + 1).padStart(2, "0")}</span>
    ${s.destaque ? '<span class="servico__selo">Mais pedido</span>' : ""}
    <div class="servico__corpo">
      <h3 class="servico__nome">${escapar(s.nome)}</h3>
      <p class="servico__desc">${escapar(s.descricao)}</p>
      <div class="servico__meta">
        <span class="servico__tempo">${ICONES.relogio}${Number(s.duracao)} min</span>
        <strong class="servico__preco">${formatarPreco(s.preco)}</strong>
      </div>
      <button type="button" class="servico__pedir" data-pedir-servico="${i}" data-cursor="Pedir">
        <svg aria-hidden="true"><use href="#i-zap"/></svg> Pedir pelo WhatsApp
      </button>
    </div>
  </article>`).join(""));


// ---------------------------------------------------------
// 5. Horários da semana (hoje em destaque)
// ---------------------------------------------------------
const NOMES_SEMANA = { seg: "Segunda", ter: "Terça", qua: "Quarta", qui: "Quinta", sex: "Sexta", sab: "Sábado", dom: "Domingo" };
const hojeChave = DIAS[new Date().getDay()];

preencher("horarios", Object.keys(NOMES_SEMANA).map((d) => {
  const faixa = CFG.horarios?.[d];
  const hoje = d === hojeChave;
  return `<li${hoje ? ' class="hoje"' : ""}>
    <span>${NOMES_SEMANA[d]}${hoje ? " <em>hoje</em>" : ""}</span>
    <span>${faixa ? `${escapar(faixa[0])} – ${escapar(faixa[1])}` : "Fechado"}</span>
  </li>`;
}).join(""));


// ---------------------------------------------------------
// 6. Links que dependem do config (sem o dado, o botão some)
// ---------------------------------------------------------
const links = {
  mapa: CFG.endereco && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CFG.endereco)}`,
  instagram: CFG.instagram && `https://instagram.com/${encodeURIComponent(CFG.instagram)}`,
};
document.querySelectorAll("[data-link]").forEach((a) => {
  const url = links[a.dataset.link];
  if (url) a.href = url;
  else a.remove();
});

// ---------------------------------------------------------
// 7. Pedir pelo WhatsApp
// ---------------------------------------------------------
// O site NÃO agenda: ele leva o cliente ao WhatsApp com o pedido
// escrito, e o barbeiro responde com o horário livre.
// [data-pedir] = pedido geral · [data-pedir-servico="2"] = serviço 2
function mensagemPedido(servico) {
  const ola = `Olá, ${CFG.nome || ""}! Vi no site e quero marcar`;
  return servico
    ? `${ola}: ${servico.nome} (${formatarPreco(servico.preco)}). Quais horários vocês têm?`
    : `${ola} um horário. Quais horários vocês têm?`;
}

function pedirNoWhatsApp(mensagem) {
  const url = linkWhatsApp(mensagem);
  if (url) {
    window.open(url, "_blank", "noopener");
    return;
  }
  // Modo vitrine (sem número no config): mostra a mensagem numa janelinha
  const janela = document.querySelector(".previa-zap");
  janela.querySelector(".previa-zap__msg").textContent = mensagem;   // textContent: nada vira HTML
  janela.showModal();
}

document.addEventListener("click", (e) => {
  const botao = e.target.closest("[data-pedir], [data-pedir-servico]");
  if (!botao) return;
  const i = botao.dataset.pedirServico;
  pedirNoWhatsApp(mensagemPedido(i === undefined ? null : servicos[Number(i)]));
});

// clicar fora da janelinha (no fundo escuro) também fecha
document.querySelector(".previa-zap")?.addEventListener("click", (e) => {
  if (e.target === e.currentTarget) e.currentTarget.close();
});

// aviso de demonstração no rodapé (só na vitrine)
if (CFG.demonstracao) {
  document.querySelector("[data-credito]")?.insertAdjacentHTML("beforebegin",
    '<p class="rodape__demo">Barbearia fictícia · site de demonstração</p>');
}

// crédito "Site por ..." no rodapé
const credito = document.querySelector("[data-credito]");
const dev = CFG.desenvolvedor || {};
if (credito && dev.nome) {
  credito.innerHTML = dev.link
    ? `Site por <a href="${escapar(dev.link)}" target="_blank" rel="noopener">${escapar(dev.nome)}</a>`
    : `Site por ${escapar(dev.nome)}`;
}

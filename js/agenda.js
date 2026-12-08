// =========================================================
// CENA 3 — AGENDA (serviço → barbeiro → dia → horário → WhatsApp)
// =========================================================
// Ideia central: um objeto "escolha" guarda o que a pessoa já
// escolheu. Toda vez que algo muda, redesenhamos a etapa atual a
// partir dele. Os dados (serviços, horários...) vêm do config.js.

{
  const secao = document.querySelector(".agenda");

  const etapas = [...secao.querySelectorAll(".agenda__etapa")];
  const passos = [...secao.querySelectorAll(".agenda__passos li")];
  const voltar = secao.querySelector(".agenda__voltar");
  const total = secao.querySelector(".agenda__total");
  const form = secao.querySelector(".agenda__form");
  const campoNome = form.querySelector("#ag-nome");
  const campoObs = form.querySelector("#ag-obs");
  const erroNome = form.querySelector(".campo__erro");
  const opcoes = (tipo) => secao.querySelector(`[data-opcoes="${tipo}"]`);

  const conf = { intervalo: 30, diasAFrente: 14, antecedencia: 60, ...CFG.agenda };

  // o que já foi escolhido (null = ainda não)
  const escolha = { servico: null, barbeiro: null, dia: null, hora: null };
  let etapaAtual = 0;

  // sem barbeiros cadastrados: pula a etapa "Com quem?" (-1 = qualquer um)
  const semBarbeiros = barbeiros.length === 0;
  const barbeiroPadrao = () => (semBarbeiros ? -1 : null);
  escolha.barbeiro = barbeiroPadrao();
  if (semBarbeiros) passos[1].hidden = true;

  // ---------- ajudantes de data/hora ----------
  const doisDigitos = (n) => String(n).padStart(2, "0");
  const paraHHMM = (min) => `${doisDigitos(Math.floor(min / 60))}:${doisDigitos(min % 60)}`;
  const mesmoDia = (a, b) => a.toDateString() === b.toDateString();
  const nomeDia = (d) => d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  const dataCurta = (d) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  const dataLonga = (d) => d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" });

  // Todos os horários possíveis de um dia para o serviço escolhido.
  // Ex.: abre 09:00, fecha 20:00, corte 45 min, intervalo 30
  //      → 09:00, 09:30 ... 19:00 (19:30 + 45 min passaria das 20:00)
  function horariosDoDia(dia) {
    const exp = expedienteDoDia(dia);                    // de horario.js
    if (!exp || escolha.servico === null) return [];
    const duracao = Number(servicos[escolha.servico].duracao) || 30;
    const agora = new Date();
    const minimo = mesmoDia(dia, agora)
      ? agora.getHours() * 60 + agora.getMinutes() + conf.antecedencia   // hoje: só daqui a X min
      : 0;

    const lista = [];
    for (let m = exp[0]; m + duracao <= exp[1]; m += conf.intervalo) {
      if (m >= minimo) lista.push(m);
    }
    return lista;
  }

  // Próximos N dias (a partir de hoje), com "tem horário?" já calculado
  function proximosDias() {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return Array.from({ length: conf.diasAFrente }, (_, i) => {
      const d = new Date(hoje);
      d.setDate(hoje.getDate() + i);
      return { data: d, livre: horariosDoDia(d).length > 0, i };
    });
  }


  // ---------- desenhar as opções de cada etapa ----------
  function desenharServicos() {
    opcoes("servico").innerHTML = servicos.map((s, i) => `
      <button type="button" class="opcao${escolha.servico === i ? " escolhida" : ""}" data-valor="${i}">
        <span class="opcao__titulo">${escapar(s.nome)}</span>
        <span class="opcao__detalhe">${Number(s.duracao)} min</span>
        <strong class="opcao__preco">${formatarPreco(s.preco)}</strong>
      </button>`).join("");
  }

  function desenharBarbeiros() {
    const todos = [{ nome: "Sem preferência", especialidade: "O primeiro livre", foto: "", qualquer: true }, ...barbeiros];
    opcoes("barbeiro").innerHTML = todos.map((b, j) => {
      const valor = j - 1;                                  // -1 = qualquer um
      const avatar = b.foto
        ? `<img src="${escapar(b.foto)}" alt="" loading="lazy">`
        : `<span>${b.qualquer ? "★" : escapar(b.nome.charAt(0))}</span>`;
      return `
      <button type="button" class="opcao opcao--pessoa${escolha.barbeiro === valor ? " escolhida" : ""}" data-valor="${valor}">
        <span class="opcao__avatar">${avatar}</span>
        <span class="opcao__titulo">${escapar(b.nome)}</span>
        <span class="opcao__detalhe">${escapar(b.especialidade)}</span>
      </button>`;
    }).join("");
  }

  function desenharDias() {
    opcoes("dia").innerHTML = proximosDias().map(({ data, livre, i }) => `
      <button type="button" class="opcao opcao--dia${escolha.dia && mesmoDia(escolha.dia, data) ? " escolhida" : ""}"
              data-valor="${i}" ${livre ? "" : "disabled"} aria-label="${dataLonga(data)}${livre ? "" : " (sem horários)"}">
        <span class="opcao__semana">${i === 0 ? "hoje" : i === 1 ? "amanhã" : nomeDia(data)}</span>
        <span class="opcao__numero">${data.getDate()}</span>
        <span class="opcao__mes">${livre ? data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") : "fechado"}</span>
      </button>`).join("");
  }

  function desenharHoras() {
    const lista = horariosDoDia(escolha.dia);
    // agrupa por período do dia
    const grupos = { Manhã: [], Tarde: [], Noite: [] };
    lista.forEach((m) => grupos[m < 720 ? "Manhã" : m < 1080 ? "Tarde" : "Noite"].push(m));

    opcoes("hora").innerHTML = Object.entries(grupos)
      .filter(([, horas]) => horas.length)
      .map(([periodo, horas]) => `
        <div class="horas__grupo">
          <p class="horas__periodo">${periodo}</p>
          <div class="horas__lista">
            ${horas.map((m) => `
              <button type="button" class="opcao opcao--hora${escolha.hora === paraHHMM(m) ? " escolhida" : ""}" data-valor="${paraHHMM(m)}">${paraHHMM(m)}</button>`).join("")}
          </div>
        </div>`).join("") || `<p class="horas__vazio">Sem horários neste dia. Escolha outro.</p>`;
  }

  function desenharResumo() {
    const s = servicos[escolha.servico];
    const b = escolha.barbeiro >= 0 ? barbeiros[escolha.barbeiro].nome : "Sem preferência";
    const linhas = [
      ["Serviço", `${s.nome} · ${s.duracao} min`, 0],
      ["Barbeiro", b, 1],
      ["Dia", dataLonga(escolha.dia), 2],
      ["Horário", escolha.hora, 3],
    ].filter((linha) => !(semBarbeiros && linha[2] === 1));   // sem barbeiros: some a linha
    form.querySelector("[data-resumo]").innerHTML = linhas.map(([rotulo, valor, etapa]) => `
      <div class="resumo__linha">
        <span>${rotulo}</span>
        <strong>${escapar(valor)}</strong>
        <button type="button" class="resumo__trocar" data-ir="${etapa}">trocar</button>
      </div>`).join("") + `
      <div class="resumo__linha resumo__linha--total"><span>Total</span><strong>${formatarPreco(s.preco)}</strong></div>`;
  }

  const desenhar = [desenharServicos, desenharBarbeiros, desenharDias, desenharHoras, desenharResumo];


  // ---------- trocar de etapa (com animação) ----------
  // primeira etapa que ainda falta escolher
  function proximaQueFalta() {
    if (escolha.servico === null) return 0;
    if (escolha.barbeiro === null) return 1;
    if (escolha.dia === null) return 2;
    if (escolha.hora === null) return 3;
    return 4;
  }

  function atualizarTotal() {
    if (escolha.servico === null) { total.textContent = ""; return; }
    const s = servicos[escolha.servico];
    total.innerHTML = `${escapar(s.nome)} · <strong>${formatarPreco(s.preco)}</strong>`;
  }

  function irPara(nova, animar = true) {
    const antiga = etapaAtual;
    etapaAtual = nova;
    desenhar[nova]();
    atualizarTotal();

    passos.forEach((li, i) => {
      li.classList.toggle("ativo", i === nova);
      li.classList.toggle("feito", i < nova || (i < 4 && i !== nova && [escolha.servico, escolha.barbeiro, escolha.dia, escolha.hora][i] !== null));
    });
    voltar.hidden = nova === 0;

    const sai = etapas[antiga];
    const entra = etapas[nova];
    const direcao = nova >= antiga ? 1 : -1;               // avançando: entra pela direita

    if (!animar || reduzirMovimento || sai === entra) {
      etapas.forEach((e) => (e.hidden = e !== entra));
      return;
    }

    gsap.timeline()
      .to(sai, { x: -60 * direcao, opacity: 0, duration: 0.3, ease: "power2.in" })
      .add(() => { sai.hidden = true; entra.hidden = false; gsap.set(sai, { clearProps: "all" }); })
      .fromTo(entra, { x: 60 * direcao, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" })
      .from(entra.querySelectorAll(".opcao, .resumo__linha, .campo, .agenda__form .botao"), {
        y: 20, opacity: 0, duration: 0.4, stagger: 0.025, ease: "power2.out", clearProps: "all",
      }, "<0.1");
  }


  // ---------- cliques nas opções (delegação: um ouvinte por lista) ----------
  function aoEscolher(tipo, converter) {
    opcoes(tipo).addEventListener("click", (e) => {
      const botao = e.target.closest(".opcao");
      if (!botao || botao.disabled) return;

      escolha[tipo] = converter(botao.dataset.valor);

      // trocou o serviço ou o dia? o horário antigo pode não valer mais
      if (tipo === "servico" || tipo === "dia") escolha.hora = null;
      if (tipo === "servico" && escolha.dia && !horariosDoDia(escolha.dia).length) escolha.dia = null;

      opcoes(tipo).querySelectorAll(".opcao").forEach((b) => b.classList.toggle("escolhida", b === botao));

      // "estouro" dourado no botão escolhido e segue para a próxima etapa
      if (!reduzirMovimento) {
        gsap.fromTo(botao, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" });
      }
      setTimeout(() => irPara(proximaQueFalta()), reduzirMovimento ? 0 : 280);
    });
  }

  aoEscolher("servico", Number);
  aoEscolher("barbeiro", Number);
  aoEscolher("dia", (i) => proximosDias()[Number(i)].data);
  aoEscolher("hora", (h) => h);

  voltar.addEventListener("click", () => {
    let anterior = Math.max(0, etapaAtual - 1);
    if (anterior === 1 && semBarbeiros) anterior = 0;      // pula a etapa escondida
    irPara(anterior);
  });

  // clicar num passo já feito (ou em "trocar" no resumo) volta para ele
  passos.forEach((li, i) => {
    li.addEventListener("click", () => {
      if (li.classList.contains("feito") || i <= proximaQueFalta()) irPara(i);
    });
  });
  form.addEventListener("click", (e) => {
    const trocar = e.target.closest("[data-ir]");
    if (trocar) irPara(Number(trocar.dataset.ir));
  });


  // ---------- enviar para o WhatsApp ----------
  campoNome.value = localStorage.getItem("barbearia:nome") || "";   // lembra o nome da última vez

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = campoNome.value.trim();

    if (nome.length < 2) {
      erroNome.textContent = "Digite seu nome para o barbeiro saber quem é.";
      campoNome.focus();
      if (!reduzirMovimento) gsap.fromTo(campoNome.parentElement, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
      return;
    }
    erroNome.textContent = "";
    localStorage.setItem("barbearia:nome", nome);

    const s = servicos[escolha.servico];
    const b = escolha.barbeiro >= 0 ? barbeiros[escolha.barbeiro].nome : "Sem preferência";
    const obs = campoObs.value.trim();

    const mensagem = [
      `Olá, ${CFG.nome}! Quero agendar um horário:`,
      ``,
      `✂️ Serviço: ${s.nome} (${formatarPreco(s.preco)} · ${s.duracao} min)`,
      semBarbeiros ? null : `💈 Barbeiro: ${b}`,
      `📅 Dia: ${dataLonga(escolha.dia)} (${dataCurta(escolha.dia)})`,
      `🕒 Horário: ${escolha.hora}`,
      `🙋 Nome: ${nome}`,
      obs ? `📝 Obs.: ${obs}` : null,
      ``,
      `Pode confirmar?`,
    ].filter((l) => l !== null).join("\n");

    // Sem número no config = modo vitrine: mostra a mensagem em vez de abrir o WhatsApp
    const url = linkWhatsApp(mensagem);
    if (url) window.open(url, "_blank", "noopener");
    mostrarSucesso(url ? null : mensagem);
  });

  function mostrarSucesso(previa) {
    const palco = secao.querySelector(".agenda__palco");
    const aviso = document.createElement("div");
    aviso.className = "agenda__sucesso";
    aviso.innerHTML = `
      <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
      <h3>Mensagem pronta!</h3>
      ${previa
        ? `<p>Demonstração: no site de uma barbearia de verdade, esta mensagem abre direto no WhatsApp dela.</p>
           <pre class="agenda__previa">${escapar(previa)}</pre>`
        : "<p>Envie no WhatsApp que abriu. A barbearia responde confirmando seu horário.</p>"}
      <button type="button" class="botao botao--vazado botao--pequeno"><span class="botao__texto">Agendar outro</span></button>`;
    palco.appendChild(aviso);
    etapas.forEach((e) => (e.hidden = true));

    if (!reduzirMovimento) {
      gsap.timeline()
        .from(aviso, { opacity: 0, scale: 0.9, duration: 0.5, ease: "back.out(1.6)" })
        .fromTo(aviso.querySelectorAll("circle, path"),
          { strokeDasharray: 160, strokeDashoffset: 160 },
          { strokeDashoffset: 0, duration: 0.9, stagger: 0.25, ease: "power2.out" }, "<0.1");
    }

    aviso.querySelector("button").addEventListener("click", () => {
      aviso.remove();
      Object.keys(escolha).forEach((k) => (escolha[k] = null));
      escolha.barbeiro = barbeiroPadrao();
      campoObs.value = "";
      irPara(0, false);
    });
  }


  // ---------- "Agendar este" num card de serviço ----------
  // rola até a agenda já com o serviço escolhido
  function abrirComServico(indice) {
    secao.querySelector(".agenda__sucesso")?.remove();
    escolha.servico = indice;
    escolha.hora = null;

    if (lenis) lenis.scrollTo(secao, { duration: 1.6, force: true });   // lenis vem do main.js
    else secao.scrollIntoView();

    irPara(proximaQueFalta(), false);
    if (!reduzirMovimento) {
      gsap.fromTo(".agenda__cartao", { boxShadow: "0 0 0 0 rgba(var(--ouro-rgb), 0.9)" },
        { boxShadow: "0 0 0 24px rgba(var(--ouro-rgb), 0)", duration: 1.4, delay: 1.2, ease: "power2.out", clearProps: "boxShadow" });
    }
  }

  document.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-agendar-servico]");
    if (botao) abrirComServico(Number(botao.dataset.agendarServico));
  });


  // ---------- interações de cena ----------
  irPara(0, false);

  if (!reduzirMovimento) {
    luzSegueMouse(secao, secao.querySelector(".agenda__luz"));

    gsap.from(".agenda__cartao", {
      y: 80, opacity: 0, rotateX: 10, transformPerspective: 1200, duration: 1.2, ease: "power3.out",
      scrollTrigger: { trigger: ".agenda__cartao", start: "top 85%", toggleActions: "play none none reverse" },
    });

    // brilho dentro das opções seguindo o mouse (variáveis CSS --mx/--my)
    if (temMouse) {
      secao.addEventListener("mousemove", (e) => {
        const opcao = e.target.closest(".opcao");
        if (!opcao) return;
        const caixa = opcao.getBoundingClientRect();
        opcao.style.setProperty("--mx", `${e.clientX - caixa.left}px`);
        opcao.style.setProperty("--my", `${e.clientY - caixa.top}px`);
      });
    }
  }

}

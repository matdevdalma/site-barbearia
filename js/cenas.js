// =========================================================
// CENAS 2 e 4 + RODAPÉ (o topo está no main.js, a agenda no agenda.js)
// =========================================================
// Cada cena fica dentro de { chaves }: as variáveis de uma não
// "vazam" para a outra (escopo de bloco do const/let).


// ---------------------------------------------------------
// PEÇAS COMUNS — títulos e rótulos das seções
// ---------------------------------------------------------
if (!reduzirMovimento) {
  document.querySelectorAll(".titulo-secao").forEach((t) => {
    // "cortina" de baixo para cima + sobe um pouco
    gsap.fromTo(t,
      { clipPath: "inset(0 0 100% 0)", y: 40 },
      {
        clipPath: "inset(0 0 -20% 0)", y: 0, duration: 1.2, ease: "power4.out",
        scrollTrigger: { trigger: t, start: "top 85%", toggleActions: "play none none reverse" },
      });
  });
  document.querySelectorAll("main > section:not(.hero) .rotulo").forEach((r) => {
    gsap.from(r, {
      opacity: 0, x: -30, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: r, start: "top 88%", toggleActions: "play none none reverse" },
    });
  });
}


// =========================================================
// CENA 2 — SERVIÇOS (scroll horizontal travado no PC)
// =========================================================
{
  const secao = document.querySelector(".servicos");
  const trilho = secao.querySelector(".servicos__trilho");
  const lista = secao.querySelector(".servicos__lista");
  const barra = secao.querySelector(".servicos__barra span");
  const cards = secao.querySelectorAll(".servico");

  if (!ehCelular && !reduzirMovimento) {
    // quanto o trilho precisa andar: largura total − largura da tela
    // (é função: recalcula sozinha quando a janela muda de tamanho)
    const distancia = () => trilho.scrollWidth - window.innerWidth;
    const entortar = criarEntortador(cards, "skewX", 4, -500);

    const horizontal = gsap.to(trilho, {
      x: () => -distancia(),
      ease: "none",
      scrollTrigger: {
        trigger: secao,
        start: "top top",
        end: () => "+=" + distancia(),     // rolar X px na vertical = andar X px de lado
        pin: true,                         // a seção "gruda" na tela enquanto isso
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          gsap.set(barra, { scaleX: self.progress });
          entortar(self.getVelocity());    // cards "entortam" com a velocidade
        },
      },
    });

    // a foto de cada card cresce e acende quando ele entra na tela
    // (anima a .servico__midia e não o card, que já inclina com o mouse)
    cards.forEach((card) => {
      gsap.from(card.querySelector(".servico__midia"), {
        opacity: 0.15, scale: 1.25, ease: "none",
        scrollTrigger: {
          trigger: card,
          containerAnimation: horizontal,  // a "tela" aqui é o trilho que anda de lado
          start: "left 100%",
          end: "left 60%",
          scrub: true,
        },
      });
    });
  } else {
    // celular ou sem animação: carrossel de arrastar, a barra acompanha
    if (!ehCelular) secao.classList.add("servicos--livre");
    lista.addEventListener("scroll", () => {
      const max = lista.scrollWidth - lista.clientWidth;
      barra.style.transform = `scaleX(${max > 0 ? lista.scrollLeft / max : 0})`;
    }, { passive: true });
  }

  // card inclina e o brilho segue o mouse
  cards.forEach((card) => {
    inclinarComMouse(card, card, 9, (nx, ny) => {
      card.style.setProperty("--mx", `${nx * 100}%`);
      card.style.setProperty("--my", `${ny * 100}%`);
    });
  });
}


// =========================================================
// CENA 4 — ONDE FICA (o mapa só carrega quando chega perto)
// =========================================================
{
  const mapa = document.querySelector(".local__mapa");

  ScrollTrigger.create({
    trigger: ".local",
    start: "top 150%",          // 1,5 tela antes de aparecer
    once: true,
    onEnter: () => {
      if (!CFG.endereco) return mapa.remove();
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(CFG.endereco)}&output=embed`;
      iframe.title = `Mapa: ${CFG.endereco}`;
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      mapa.replaceChildren(iframe);
    },
  });

  if (!reduzirMovimento) {
    gsap.fromTo(".local__fundo", { yPercent: -8 }, {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: ".local", start: "top bottom", end: "bottom top", scrub: true },
    });
    gsap.from([".local__endereco", ".local .status", ".local__horarios li", ".local__botoes .botao"], {
      opacity: 0, y: 25, duration: 0.8, stagger: 0.06, ease: "power3.out",
      scrollTrigger: { trigger: ".local__info", start: "top 75%", toggleActions: "play none none reverse" },
    });
    gsap.from(mapa, {
      opacity: 0, scale: 0.9, rotateY: -15, duration: 1.3, ease: "power3.out",
      scrollTrigger: { trigger: mapa, start: "top 85%", toggleActions: "play none none reverse" },
    });
    inclinarComMouse(mapa, mapa, 4);
  }
}


// =========================================================
// RODAPÉ + WHATSAPP FLUTUANTE
// =========================================================
{
  // Nome gigante sempre cabe na largura, seja "Zé" ou "Barbearia do Fulano":
  // mede com fonte de 100px e faz regra de três para achar o tamanho certo.
  const gigante = document.querySelector(".rodape__gigante");
  const caber = () => {
    gigante.style.fontSize = "100px";
    const pai = gigante.parentElement;
    const largura = pai.clientWidth - parseFloat(getComputedStyle(pai).paddingLeft) * 2;
    gigante.style.fontSize = `${Math.min((100 * largura * 0.96) / gigante.scrollWidth, 240)}px`;
  };
  document.fonts.ready.then(() => { caber(); ScrollTrigger.refresh(); });
  window.addEventListener("resize", caber);

  if (!reduzirMovimento) {
    gsap.from(gigante, {
      yPercent: 60, opacity: 0, ease: "none",
      scrollTrigger: { trigger: ".rodape", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
    });
  }

  // aparece depois do topo e some com a agenda na tela (ela já tem botão)
  const zap = document.querySelector(".zap-flutuante");
  const agenda = document.querySelector(".agenda");
  if (zap) {
    const atualizar = () => {
      const tela = window.innerHeight;
      const caixa = agenda.getBoundingClientRect();
      const naAgenda = caixa.top < tela * 0.6 && caixa.bottom > tela * 0.4;
      zap.classList.toggle("visivel", window.scrollY > tela * 0.8 && !naAgenda);
    };
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: atualizar });
    atualizar();
  }
}


// Fotos carregam depois → medidas mudam → recalcula os gatilhos
window.addEventListener("load", () => ScrollTrigger.refresh());

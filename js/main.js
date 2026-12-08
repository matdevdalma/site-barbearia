// =========================================================
// 0. PREPARO — perguntas que o código faz ao navegador
// =========================================================
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ehCelular = window.matchMedia("(max-width: 768px)").matches;
// "tem mouse de verdade?" (PC sim; celular/tablet não)
const temMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (reduzirMovimento) document.body.classList.add("sem-movimento");

gsap.registerPlugin(ScrollTrigger);

const hero = document.querySelector(".hero");
const menu = document.querySelector(".menu");


// =========================================================
// 1. ROLAGEM SUAVE (Lenis) + links "#" rolando suave
// =========================================================
let lenis = null;

if (!reduzirMovimento) {
  lenis = new Lenis({ duration: 1.2 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((tempo) => lenis.raf(tempo * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();                     // travado enquanto a tela de carregamento aparece
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const alvo = document.querySelector(link.getAttribute("href"));
    if (!alvo) return;
    e.preventDefault();
    fecharMenu();
    if (lenis) lenis.scrollTo(alvo, { duration: 1.6, force: true });
    else alvo.scrollIntoView();
  });
});


// =========================================================
// 2. BARRA DE PROGRESSO (fio dourado no topo)
// =========================================================
gsap.to(".progresso", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
});


// =========================================================
// 3. MENU — fica fosco ao rolar, some descendo, volta subindo
//    + hambúrguer no celular
// =========================================================
ScrollTrigger.create({
  start: 80,
  end: "max",
  onUpdate: (self) => {
    menu.classList.toggle("menu--solido", self.scroll() > 80);
    if (!reduzirMovimento && !menu.classList.contains("menu--aberto")) {
      gsap.to(menu, { yPercent: self.direction === 1 ? -100 : 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
    }
  },
  onLeaveBack: () => {
    menu.classList.remove("menu--solido");
    gsap.to(menu, { yPercent: 0, duration: 0.4 });
  },
});

const hamburguer = document.querySelector(".menu__hamburguer");

function fecharMenu() {
  menu.classList.remove("menu--aberto");
  hamburguer.setAttribute("aria-expanded", "false");
  if (lenis) lenis.start();
}

hamburguer.addEventListener("click", () => {
  const abriu = menu.classList.toggle("menu--aberto");
  hamburguer.setAttribute("aria-expanded", String(abriu));
  if (lenis) abriu ? lenis.stop() : lenis.start();     // menu aberto = página parada atrás

  if (abriu && !reduzirMovimento) {
    gsap.from(".menu__links a", { y: 40, opacity: 0, duration: 0.7, stagger: 0.07, delay: 0.25, ease: "power3.out" });
  }
});


// =========================================================
// 4. QUEBRAR O TÍTULO EM LETRAS
// =========================================================
// "Corte que" vira:
// <span class="palavra"> <span class="letra"><span class="letra__miolo">C</span></span> ... </span>
// A .letra tem overflow:hidden → o miolo começa "abaixo da linha" e sobe.
// Cada palavra fica inteira (nowrap) para o navegador não quebrar no meio.
function quebrarEmLetras(elemento) {
  const texto = elemento.textContent.trim();
  const palavras = texto.split(/\s+/);

  elemento.innerHTML = palavras
    .map((p) => {
      const letras = [...p]                     // [...p] separa certo até acentos/emoji
        .map((l) => `<span class="letra"><span class="letra__miolo">${escapar(l)}</span></span>`)
        .join("");
      return `<span class="palavra" aria-hidden="true">${letras}</span>`;
    })
    .join(" ");

  // leitores de tela leem a frase inteira, não letra por letra
  elemento.setAttribute("aria-label", texto);
  return elemento.querySelectorAll(".letra__miolo");
}

const titulo = document.querySelector(".hero__titulo");
const letrasTitulo = quebrarEmLetras(titulo);
const palavrasTitulo = titulo.querySelectorAll(".palavra");
palavrasTitulo[palavrasTitulo.length - 1].classList.add("palavra--destaque");


// =========================================================
// 5. TELA DE CARREGAMENTO → ENTRADA DO HERO
// =========================================================
const video = document.querySelector(".hero__video");

// Espera o vídeo conseguir tocar (ou 2,5 s, o que vier primeiro).
// Promise.race = "quem chegar primeiro ganha".
function esperarMidia() {
  const videoPronto = new Promise((ok) => {
    if (video.readyState >= 3) ok();
    else video.addEventListener("canplay", ok, { once: true });
  });
  const limite = new Promise((ok) => setTimeout(ok, 2500));
  return Promise.race([videoPronto, limite]);
}

function entradaDoHero() {
  return gsap.timeline({ defaults: { ease: "power4.out" } })
    .from(".hero__midia", { scale: 1.25, duration: 2.6, ease: "power2.out" })
    .from(".hero__overlay", { opacity: 0.5, duration: 1.8 }, "<")
    .from(".hero__linhas span", { scaleY: 0, transformOrigin: "top", duration: 1.4, stagger: 0.12 }, "<0.2")
    .from(".hero__rotulo", { opacity: 0, x: -30, duration: 0.8 }, "<0.2")
    .from(letrasTitulo, {
      yPercent: 115,
      rotate: 8,
      duration: 1,
      stagger: 0.025,              // uma letra a cada 25 ms: efeito "máquina de escrever" fluido
    }, "<0.1")
    .from(".hero__sub", { opacity: 0, y: 24, duration: 0.9 }, "-=0.7")
    .from(".hero__botoes .botao", { opacity: 0, y: 24, duration: 0.8, stagger: 0.12 }, "-=0.6")
    .from([".hero__status", ".hero__scroll", ".hero__ritual"], { opacity: 0, y: 14, duration: 0.8, stagger: 0.08 }, "-=0.6")
    .from(".menu", { opacity: 0, y: -20, duration: 0.8 }, "<");
}

if (reduzirMovimento) {
  document.body.classList.remove("carregando");
} else {
  gsap.set(".loader__navalha", { x: -40, opacity: 0 });

  // A barra anda até 85% sozinha; os últimos 15% só quando a mídia chegar
  const barra = gsap.to(".loader__barra span", { scaleX: 0.85, duration: 1.6, ease: "power2.out" });
  gsap.to(".loader__navalha", { x: 0, opacity: 1, duration: 0.9, ease: "power3.out" });
  gsap.from(".loader__nome", { opacity: 0, y: 12, duration: 0.9, delay: 0.2 });

  esperarMidia().then(() => {
    barra.kill();
    gsap.timeline()
      .to(".loader__barra span", { scaleX: 1, duration: 0.35, ease: "power2.in" })
      // a navalha "corta" a tela na horizontal...
      .to(".loader__navalha", { x: "60vw", duration: 0.55, ease: "power3.in" })
      .to([".loader__nome", ".loader__barra"], { opacity: 0, duration: 0.3 }, "<")
      // ...e as duas metades se abrem
      .to(".loader__metade--cima", { yPercent: -100, duration: 1.1, ease: "power4.inOut" }, "-=0.1")
      .to(".loader__metade--baixo", { yPercent: 100, duration: 1.1, ease: "power4.inOut" }, "<")
      .add(() => {
        document.body.classList.remove("carregando");
        if (lenis) lenis.start();
      }, "<0.3")
      .add(entradaDoHero(), "<0.1")
      .set(".loader", { display: "none" });
  });
}


// =========================================================
// 6. CENA 1 — reações ao SCROLL
// =========================================================
if (!reduzirMovimento) {
  // rolar = avançar o "filme" de saída do hero
  const saida = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
  });

  saida
    .to(".hero__conteudo", { yPercent: -25, opacity: 0 }, 0)
    .to(".hero__linhas", { yPercent: -40, opacity: 0 }, 0)
    .to([".hero__status", ".hero__scroll", ".hero__ritual"], { opacity: 0 }, 0);

  if (!ehCelular) saida.to(".hero__midia", { yPercent: 14, scale: 1.1 }, 0);

  // título "entorta" com a velocidade da rolagem e endireita quando para
  const entortarTitulo = criarEntortador(titulo, "skewY", 5, -320);
  ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "bottom top",
    onUpdate: (self) => entortarTitulo(self.getVelocity()),
  });
}

// Contador do ritual: 00 → 45 min conforme você rola o hero
const ritualNumero = document.querySelector(".hero__ritual-numero");
ScrollTrigger.create({
  trigger: hero,
  start: "top top",
  end: "bottom top",
  onUpdate: (self) => {
    ritualNumero.textContent = String(Math.round(self.progress * 45)).padStart(2, "0");
  },
});


// =========================================================
// 7. CENA 1 — reações ao MOUSE (só computador)
// =========================================================
if (temMouse && !reduzirMovimento) {
  const midiaX = gsap.quickTo(".hero__midia", "x", { duration: 1.2, ease: "power3.out" });
  const midiaY = gsap.quickTo(".hero__midia", "y", { duration: 1.2, ease: "power3.out" });
  const textoX = gsap.quickTo(".hero__conteudo", "x", { duration: 1.2, ease: "power3.out" });
  const textoY = gsap.quickTo(".hero__conteudo", "y", { duration: 1.2, ease: "power3.out" });

  // luz quente seguindo o mouse (função de utilidades.js)
  luzSegueMouse(hero, document.querySelector(".hero__luz"));

  hero.addEventListener("mousemove", (e) => {
    const caixa = hero.getBoundingClientRect();
    const nx = ((e.clientX - caixa.left) / caixa.width) * 2 - 1;   // -1 a 1
    const ny = ((e.clientY - caixa.top) / caixa.height) * 2 - 1;
    // vídeo vai para o lado OPOSTO, texto vai JUNTO = profundidade
    midiaX(nx * -22);
    midiaY(ny * -14);
    textoX(nx * 10);
    textoY(ny * 6);
  });
  hero.addEventListener("mouseleave", () => { midiaX(0); midiaY(0); textoX(0); textoY(0); });

  // cada letra "salta" e brilha quando o mouse passa por cima
  letrasTitulo.forEach((letra) => {
    letra.addEventListener("mouseenter", () => {
      gsap.fromTo(letra,
        { y: 0, rotate: 0 },
        { y: -18, rotate: gsap.utils.random(-10, 10), duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1, overwrite: "auto" });
    });
  });
}


// =========================================================
// 8. BOTÕES MAGNÉTICOS — "puxados" pelo mouse
// =========================================================
if (temMouse && !reduzirMovimento) {
  document.querySelectorAll(".magnetico").forEach((el) => {
    const texto = el.querySelector(".botao__texto");
    const moverX = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
    const moverY = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });

    el.addEventListener("mousemove", (e) => {
      const caixa = el.getBoundingClientRect();
      const dx = e.clientX - (caixa.left + caixa.width / 2);
      const dy = e.clientY - (caixa.top + caixa.height / 2);
      moverX(dx * 0.35);
      moverY(dy * 0.35);
      if (texto) gsap.to(texto, { x: dx * 0.12, y: dy * 0.12, duration: 0.4 });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
      if (texto) gsap.to(texto, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
    });
  });
}


// =========================================================
// 9. CURSOR PERSONALIZADO
// =========================================================
if (temMouse && !reduzirMovimento) {
  const cursor = document.querySelector(".cursor");
  const bola = cursor.querySelector(".cursor__bola");
  const rotulo = cursor.querySelector(".cursor__texto");
  gsap.set([bola, rotulo], { xPercent: -50, yPercent: -50 });
  const cursorX = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3.out" });
  const cursorY = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => {
    cursorX(e.clientX);
    cursorY(e.clientY);
    gsap.to(cursor, { opacity: 1, duration: 0.3, overwrite: "auto" });
  });
  document.addEventListener("mouseleave", () => gsap.to(cursor, { opacity: 0, duration: 0.3 }));

  // delegação: um ouvinte só no documento, vale até para elementos criados depois
  let alvoAtual = null;
  document.addEventListener("mouseover", (e) => {
    const alvo = e.target.closest("a, button, [data-cursor]");
    if (alvo === alvoAtual) return;
    alvoAtual = alvo;

    if (!alvo) {
      gsap.to(bola, { scale: 1, duration: 0.35, ease: "power3.out" });
      gsap.to(rotulo, { opacity: 0, duration: 0.15 });
      return;
    }
    const texto = alvo.dataset.cursor;
    gsap.to(bola, { scale: texto ? 5.5 : 2.5, duration: 0.35, ease: "power3.out" });
    if (texto) {
      rotulo.textContent = texto;
      gsap.to(rotulo, { opacity: 1, duration: 0.25, delay: 0.1 });
    } else {
      gsap.to(rotulo, { opacity: 0, duration: 0.15 });
    }
  });
}


// =========================================================
// 10. CELULAR — toque no hero acende a luz no ponto tocado
// =========================================================
if (!temMouse && !reduzirMovimento) {
  const luz = document.querySelector(".hero__luz");
  hero.addEventListener("pointerdown", (e) => {
    const caixa = hero.getBoundingClientRect();
    gsap.set(luz, { x: e.clientX - caixa.left, y: e.clientY - caixa.top, scale: 0.4 });
    gsap.timeline()
      .to(luz, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" })
      .to(luz, { opacity: 0, duration: 1.2 }, "+=0.2");
  });
}


// =========================================================
// 11. POEIRA DOURADA (canvas) — fiapos de cabelo na luz
// =========================================================
// Canvas = uma "tela de pintura". A cada quadro (60x por segundo)
// apagamos tudo e redesenhamos cada partícula um pouquinho mais
// à frente. O mouse (ou o dedo) EMPURRA as partículas.
const poeira = (() => {
  const canvas = document.querySelector(".hero__poeira");
  const ctx = canvas.getContext("2d");
  const cor = getComputedStyle(document.documentElement).getPropertyValue("--ouro-rgb").trim();
  const quantidade = ehCelular ? 45 : 110;
  const toque = { x: -9999, y: -9999 };   // posição do mouse/dedo (longe = sem efeito)
  let largura, altura, escala;
  let empurraoScroll = 0;
  let rodando = false;
  let particulas = [];

  function medir() {
    escala = Math.min(window.devicePixelRatio || 1, 2);   // telas retina, mas no máx. 2x
    largura = canvas.clientWidth;
    altura = canvas.clientHeight;
    canvas.width = largura * escala;
    canvas.height = altura * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
  }

  function nova(emQualquerAltura) {
    return {
      x: Math.random() * largura,
      y: emQualquerAltura ? Math.random() * altura : altura + 10,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.15 + Math.random() * 0.45),       // sobe devagar
      r: 0.6 + Math.random() * 1.8,
      // alguns são "fiapos" (risquinhos) e não pontos
      fiapo: Math.random() < 0.35,
      angulo: Math.random() * Math.PI,
      giro: (Math.random() - 0.5) * 0.02,
      brilho: 0.25 + Math.random() * 0.6,
      pisca: Math.random() * Math.PI * 2,
    };
  }

  function desenhar() {
    ctx.clearRect(0, 0, largura, altura);

    for (const p of particulas) {
      // empurrão do mouse: quanto mais perto, mais forte
      const dx = p.x - toque.x;
      const dy = p.y - toque.y;
      const dist2 = dx * dx + dy * dy;
      if (dist2 < 160 * 160) {
        const forca = (1 - Math.sqrt(dist2) / 160) * 0.6;
        const d = Math.sqrt(dist2) || 1;
        p.vx += (dx / d) * forca;
        p.vy += (dy / d) * forca;
      }

      p.vx *= 0.96;                              // atrito: perde velocidade aos poucos
      p.vy = p.vy * 0.96 - 0.012;                // ...mas sempre volta a subir
      p.x += p.vx;
      p.y += p.vy + empurraoScroll;
      p.angulo += p.giro;
      p.pisca += 0.03;

      // saiu da tela? renasce embaixo
      if (p.y < -20 || p.x < -20 || p.x > largura + 20 || p.y > altura + 40) Object.assign(p, nova(false));

      const alfa = p.brilho * (0.6 + Math.sin(p.pisca) * 0.4);
      ctx.fillStyle = ctx.strokeStyle = `rgba(${cor}, ${alfa})`;
      if (p.fiapo) {
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(p.x - Math.cos(p.angulo) * p.r * 3, p.y - Math.sin(p.angulo) * p.r * 3);
        ctx.lineTo(p.x + Math.cos(p.angulo) * p.r * 3, p.y + Math.sin(p.angulo) * p.r * 3);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    empurraoScroll *= 0.9;
  }

  function quadro() {
    if (!rodando) return;
    desenhar();
    requestAnimationFrame(quadro);
  }

  medir();
  particulas = Array.from({ length: quantidade }, () => nova(true));
  window.addEventListener("resize", medir);

  hero.addEventListener("pointermove", (e) => {
    const caixa = canvas.getBoundingClientRect();
    toque.x = e.clientX - caixa.left;
    toque.y = e.clientY - caixa.top;
  });
  hero.addEventListener("pointerleave", () => { toque.x = toque.y = -9999; });

  return {
    ligar() { if (!rodando) { rodando = true; quadro(); } },
    desligar() { rodando = false; },
    desenharUmaVez: desenhar,
    // rolagem rápida "sopra" a poeira para cima/baixo
    soprar(velocidade) { empurraoScroll = gsap.utils.clamp(-6, 6, -velocidade / 400); },
  };
})();


// =========================================================
// 12. ECONOMIA — vídeo e poeira só rodam com o hero na tela
// =========================================================
if (reduzirMovimento) {
  video.pause();               // fica parado no poster
  poeira.desenharUmaVez();     // poeira estática
} else {
  poeira.ligar();
  ScrollTrigger.create({
    trigger: hero,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => poeira.soprar(self.getVelocity()),
    onLeave: () => { video.pause(); poeira.desligar(); },
    onEnterBack: () => { video.play(); poeira.ligar(); },
  });
}

// =========================================================
// UTILIDADES — efeitos de mouse/scroll usados por várias cenas
// (carrega ANTES do main.js; as funções só são chamadas depois,
//  quando temMouse e reduzirMovimento já existem)
// =========================================================


// ---------------------------------------------------------
// 1. LUZ QUE SEGUE O MOUSE dentro de uma área
// ---------------------------------------------------------
function luzSegueMouse(area, luz) {
  if (!temMouse || reduzirMovimento || !area || !luz) return;

  const luzX = gsap.quickTo(luz, "x", { duration: 0.7, ease: "power3.out" });
  const luzY = gsap.quickTo(luz, "y", { duration: 0.7, ease: "power3.out" });

  area.addEventListener("mousemove", (e) => {
    const caixa = area.getBoundingClientRect();
    luzX(e.clientX - caixa.left);
    luzY(e.clientY - caixa.top);
  });
  area.addEventListener("mouseenter", () => gsap.to(luz, { opacity: 1, duration: 0.6 }));
  area.addEventListener("mouseleave", () => gsap.to(luz, { opacity: 0, duration: 0.6 }));
}


// ---------------------------------------------------------
// 2. INCLINAR EM 3D seguindo o mouse
// ---------------------------------------------------------
// aoMover(nx, ny) é opcional: recebe a posição do mouse de 0 a 1
function inclinarComMouse(area, alvo, forca = 8, aoMover) {
  if (!temMouse || reduzirMovimento) return;
  const giroX = gsap.quickTo(alvo, "rotationX", { duration: 0.8, ease: "power3.out" });
  const giroY = gsap.quickTo(alvo, "rotationY", { duration: 0.8, ease: "power3.out" });

  area.addEventListener("mousemove", (e) => {
    const caixa = area.getBoundingClientRect();
    const nx = (e.clientX - caixa.left) / caixa.width;
    const ny = (e.clientY - caixa.top) / caixa.height;
    giroY((nx - 0.5) * 2 * forca);
    giroX((ny - 0.5) * -2 * forca);
    if (aoMover) aoMover(nx, ny);
  });
  area.addEventListener("mouseleave", () => { giroX(0); giroY(0); });
}


// ---------------------------------------------------------
// 3. "ENTORTAR" COM A VELOCIDADE DO SCROLL e voltar ao normal
// ---------------------------------------------------------
// Devolve uma função: chame com a velocidade a cada atualização.
// Quando o scroll para, um "timer" volta o elemento para 0.
function criarEntortador(alvo, propriedade, maximo = 6, divisor = -300) {
  const entortar = gsap.quickTo(alvo, propriedade, { duration: 0.5, ease: "power3.out" });
  let voltar = null;

  return (velocidade) => {
    entortar(gsap.utils.clamp(-maximo, maximo, velocidade / divisor));
    if (voltar) voltar.kill();
    voltar = gsap.delayedCall(0.15, () => entortar(0));   // parou de rolar → endireita
  };
}

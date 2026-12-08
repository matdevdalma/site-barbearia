// =========================================================
// CONFIGURAÇÃO DA BARBEARIA — o ÚNICO arquivo que muda por cliente
// =========================================================
// Troque só o que está aqui. O resto do site lê estes dados e se
// monta sozinho (js/montar.js).
// Por ser .js (e não .json), funciona até abrindo o index.html direto.
//
// Fotos: caminho em assets/img/ ou link https://...
// Foto vazia ("") = o site mostra um fundo dourado com ícone.

window.BARBEARIA = {
  nome: "Navalha Dourada",
  rotulo: "Barbearia clássica · desde 2014",
  // título do topo (a ÚLTIMA palavra fica na cor de destaque)
  titulo: "Corte que fala por você",
  subtitulo: "Tesoura, navalha e toalha quente. Um ritual de 45 minutos que você vai querer repetir toda semana.",

  // cor de destaque do site inteiro (#RRGGBB). Os tons claro/escuro saem dela.
  corDestaque: "#D4A24C",

  // só números: 55 + DDD + número.
  // Vazio = modo vitrine: a agenda MOSTRA a mensagem em vez de abrir o WhatsApp
  // (é assim na demo pública, para ninguém mandar mensagem a um número real).
  whatsapp: "",

  // true = aparece "Barbearia fictícia · site de demonstração" no rodapé.
  // No site de um cliente de verdade: false.
  demonstracao: true,

  instagram: "",                          // sem o @. Vazio = botão some
  endereco: "Rua Augusta, 1200 — Consolação, São Paulo/SP",   // usado no mapa e no "Como chegar"
  fotoLocal: "assets/img/local.jpg",      // fundo da seção "Onde fica"

  // ["abre", "fecha"] em "HH:MM". null = fechado.
  horarios: {
    dom: null,
    seg: ["13:00", "20:00"],
    ter: ["09:00", "20:00"],
    qua: ["09:00", "20:00"],
    qui: ["09:00", "21:00"],
    sex: ["09:00", "21:00"],
    sab: ["08:00", "18:00"],
  },

  // duracao em minutos (a agenda usa para montar os horários)
  servicos: [
    { nome: "Corte", preco: 60, duracao: 45, descricao: "Tesoura ou máquina, lavagem e finalização com pomada.", foto: "assets/img/servico-corte.jpg" },
    { nome: "Barba", preco: 45, duracao: 30, descricao: "Toalha quente, navalha e óleo. O ritual completo.", foto: "assets/img/servico-barba.jpg" },
    { nome: "Corte + Barba", preco: 95, duracao: 75, descricao: "O combo da casa. Você sai outra pessoa.", foto: "assets/img/servico-combo.jpg", destaque: true },
    { nome: "Pigmentação", preco: 40, duracao: 30, descricao: "Disfarça falhas na barba ou no cabelo.", foto: "assets/img/servico-pigmentacao.jpg" },
    { nome: "Sobrancelha", preco: 20, duracao: 15, descricao: "Na navalha ou na pinça, alinhamento discreto.", foto: "" },
    { nome: "Luzes / Platinado", preco: 150, duracao: 120, descricao: "Descoloração com tratamento para não detonar o fio.", foto: "" },
  ],

  // aparecem na agenda ("Com quem?"). Lista vazia [] = a etapa é pulada.
  barbeiros: [
    { nome: "Rafael", especialidade: "Degradê e navalhado", foto: "assets/img/barbeiro-1.jpg" },
    { nome: "Diego", especialidade: "Barba e visagismo", foto: "assets/img/barbeiro-2.jpg" },
    { nome: "Lucas", especialidade: "Tesoura e clássicos", foto: "assets/img/barbeiro-3.jpg" },
  ],

  agenda: {
    intervalo: 30,        // minutos entre um horário e outro
    diasAFrente: 14,      // quantos dias aparecem para escolher
    antecedencia: 60,     // minutos mínimos de antecedência para hoje
  },

  // crédito no rodapé: a SUA marca. nome vazio = some.
  desenvolvedor: { nome: "Matheus Dalmacio", link: "https://matdevdalma.github.io/site-portfolio/" },
};

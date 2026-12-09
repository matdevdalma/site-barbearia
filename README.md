# Navalha Dourada: modelo de site para barbearias

Site de uma página, cinematográfico (HTML, CSS e JS puros, com GSAP, ScrollTrigger e Lenis via CDN), feito para **revender**: cada cliente muda só o `config.js`.

## Rodar
```
python -m http.server 5501
```
Abra http://localhost:5501. Também abre com duplo clique no `index.html`, mas o mapa precisa de servidor.

## Seções
1. **Topo:** vídeo, poeira dourada que reage ao mouse, título letra a letra, selo aberto/fechado ao vivo.
2. **Serviços:** scroll horizontal travado no PC, carrossel de arrastar no celular, cards com 3D. "Pedir pelo WhatsApp" abre a conversa com o serviço e o preço já escritos.
3. **Onde fica:** endereço, horários da semana, mapa escuro do Google e botões Chamar no WhatsApp, Como chegar e Instagram.
4. **Rodapé:** nome gigante (se ajusta ao tamanho), crédito "Site por" e WhatsApp flutuante.

**O site não agenda.** Todo botão de pedido (topo, menu, cards, "Onde fica" e o flutuante) abre o WhatsApp da barbearia com a mensagem pronta, por exemplo "quero marcar: Corte (R$ 60,00). Quais horários vocês têm?", e o barbeiro responde com o horário livre. Sem número no config (a demo), os botões mostram essa mensagem numa janelinha. Quem quer agenda de verdade tem a [Agenda da Barbearia](https://github.com/matdevdalma/agenda-barbearia).

## Arquivos
| Arquivo | O que faz |
|---|---|
| `config.js` | **todos os dados do cliente** |
| `js/montar.js` | lê o config: cor, textos, cards de serviço, horários, links e os botões de pedido pelo WhatsApp (com proteção contra XSS) |
| `js/horario.js` | aberto/fechado e expediente de cada dia |
| `js/utilidades.js` | luz que segue o mouse, inclinação 3D, efeito de entortar com a velocidade do scroll |
| `js/main.js` | rolagem suave, menu, cursor, tela de carregamento e topo |
| `js/cenas.js` | serviços, onde fica e rodapé |

## Créditos das mídias da DEMO (Pexels, licença gratuita)
Troque pelas fotos reais do cliente antes de publicar o site oficial.
- Vídeo do topo: [Close-up of barber cutting hair](https://www.pexels.com/video/close-up-of-barber-cutting-hair-9738001/)
- Fundo do "Onde fica": [Vintage Style Barber Chair in Modern Barbershop](https://www.pexels.com/photo/vintage-style-barber-chair-in-modern-barbershop-30547746/)
- Serviços: [4625632](https://www.pexels.com/photo/a-man-in-barber-shop-4625632/), [7697433](https://www.pexels.com/photo/a-man-at-a-barber-7697433/), [4663134](https://www.pexels.com/photo/a-man-having-a-haircut-4663134/), [19028067](https://www.pexels.com/photo/man-at-a-barbershop-19028067/)

O nome "Navalha Dourada" e os dados da demo são **fictícios**.

/* =====================================================================
   Forma3D – comportamento do site
   Parte 1: catálogo (produtos, carrossel, estoque, link da Shopee)
   Parte 2: fundo interativo de partículas + botão de pausar
   ===================================================================== */

/* ################ PARTE 1 – CATÁLOGO ################ */
/* =====================================================================
   PASSO 1 – SEUS PRODUTOS
   Para adicionar um produto novo, copie um bloco { ... } e mude os dados.
   - fotos:    lista de imagens (troque pelos caminhos reais, ex: "fotos/vaso1.jpg")
   - cores:    nome, código da cor e se tem estoque (true = disponível, false = em falta)
   - tamanhos: opcional. Se o produto não tem tamanhos, use  tamanhos: []
   - shopee:   link do produto na Shopee
   ===================================================================== */

// Gera uma imagem de exemplo (só para testar). Apague quando tiver suas fotos reais.
function fotoExemplo(fundo, forma, rotulo){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="${fundo}"/>
    <circle cx="200" cy="190" r="95" fill="${forma}" opacity=".85"/>
    <text x="200" y="360" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#272340">${rotulo}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const produtos = [
  {
    nome: 'Vaso geométrico',
    preco: 39.90,
    shopee: 'https://shopee.com.br/',  // troque pelo link do produto
    fotos: [fotoExemplo('#EEE9FD','#6D4FE8','Foto 1'), fotoExemplo('#D6F5E8','#17785A','Foto 2'), fotoExemplo('#FBE4EB','#A8405F','Foto 3')],
    cores: [
      { nome:'Lilás',  hex:'#B7A5F5', estoque:true  },
      { nome:'Menta',  hex:'#8EE0BE', estoque:true  },
      { nome:'Branco', hex:'#FFFFFF', estoque:false }
    ],
    tamanhos: [
      { nome:'P', estoque:true  },
      { nome:'M', estoque:true  },
      { nome:'G', estoque:false }
    ]
  },
  {
    nome: 'Porta-caneta colmeia',
    preco: 24.90,
    shopee: 'https://shopee.com.br/',
    fotos: [fotoExemplo('#D6F5E8','#17785A','Foto 1'), fotoExemplo('#EEE9FD','#6D4FE8','Foto 2')],
    cores: [
      { nome:'Preto', hex:'#2B2B35', estoque:true },
      { nome:'Azul',  hex:'#7DB8F5', estoque:true }
    ],
    tamanhos: []   // sem tamanhos
  },
  {
    nome: 'Luminária lua',
    preco: 59.90,
    shopee: 'https://shopee.com.br/',
    fotos: [fotoExemplo('#FBE4EB','#A8405F','Foto 1'), fotoExemplo('#EEE9FD','#6D4FE8','Foto 2'), fotoExemplo('#D6F5E8','#17785A','Foto 3'), fotoExemplo('#FAF9FF','#B7A5F5','Foto 4')],
    cores: [
      { nome:'Branco quente', hex:'#FFE9B8', estoque:false },
      { nome:'Lilás',         hex:'#B7A5F5', estoque:false }
    ],
    tamanhos: [
      { nome:'10 cm', estoque:false },
      { nome:'15 cm', estoque:false }
    ]
  }
];

/* =====================================================================
   PASSO 2 – MONTAR UM CARD (a "ficha") PARA CADA PRODUTO
   ===================================================================== */
const catalogo = document.getElementById('catalogo');

// Cria o HTML dos botões de cor ou tamanho
function htmlOpcoes(lista, tipo){
  return lista.map((o, i) => `
    <button class="opcao ${o.estoque ? '' : 'esgotada'}" data-tipo="${tipo}" data-i="${i}" aria-pressed="${i===0}">
      ${o.hex ? `<span class="bolinha" style="background:${o.hex}"></span>` : ''}${o.nome}
    </button>`).join('');
}

function criarCard(p){
  // Guarda qual cor e tamanho estão selecionados (começa na primeira opção)
  const escolha = { cor: 0, tam: 0 };

  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="carrossel">
      <div class="faixa" tabindex="0" aria-label="Fotos de ${p.nome}">
        ${p.fotos.map((f,i) => `<img src="${f}" alt="${p.nome}, foto ${i+1}" draggable="false" loading="lazy">`).join('')}
      </div>
      <button class="seta esq" aria-label="Foto anterior">&#8249;</button>
      <button class="seta dir" aria-label="Próxima foto">&#8250;</button>
      <div class="pontos">${p.fotos.map(() => '<span></span>').join('')}</div>
      <span class="selo"></span>
    </div>
    <div class="info">
      <h2>${p.nome}</h2>
      <div class="preco">R$ ${p.preco.toFixed(2).replace('.', ',')}</div>
      <div>
        <div class="grupo-titulo">Cor</div>
        <div class="opcoes">${htmlOpcoes(p.cores, 'cor')}</div>
      </div>
      ${p.tamanhos.length ? `
      <div>
        <div class="grupo-titulo">Tamanho</div>
        <div class="opcoes">${htmlOpcoes(p.tamanhos, 'tam')}</div>
      </div>` : ''}
      <a class="botao" target="_blank" rel="noopener">Comprar na Shopee</a>
    </div>`;

  const faixa  = card.querySelector('.faixa');
  const pontos = card.querySelectorAll('.pontos span');
  const selo   = card.querySelector('.selo');
  const botao  = card.querySelector('.botao');

  // --- Carrossel: setas (só visíveis no computador) ---
  card.querySelector('.esq').onclick = () => faixa.scrollBy({ left: -faixa.clientWidth });
  card.querySelector('.dir').onclick = () => faixa.scrollBy({ left:  faixa.clientWidth });

  // --- Carrossel: atualiza as bolinhas conforme a foto visível ---
  function atualizarPontos(){
    const atual = Math.round(faixa.scrollLeft / faixa.clientWidth);
    pontos.forEach((b, i) => b.classList.toggle('ativo', i === atual));
  }
  faixa.addEventListener('scroll', atualizarPontos);
  atualizarPontos();

  // --- Estoque: o produto só está disponível se a cor E o tamanho escolhidos tiverem estoque ---
  function atualizarEstoque(){
    const corOk = p.cores[escolha.cor].estoque;
    const tamOk = p.tamanhos.length ? p.tamanhos[escolha.tam].estoque : true;
    const disponivel = corOk && tamOk;

    selo.textContent = disponivel ? 'Disponível' : 'Em falta';
    selo.className = 'selo ' + (disponivel ? 'ok' : 'falta');

    if (disponivel){
      botao.href = p.shopee;                  // manda para a Shopee
      botao.removeAttribute('aria-disabled');
      botao.textContent = 'Comprar na Shopee';
    } else {
      botao.removeAttribute('href');          // sem link = não clica
      botao.setAttribute('aria-disabled', 'true');
      botao.textContent = 'Em falta';
    }
  }

  // --- Seleção de cor/tamanho ---
  card.querySelectorAll('.opcao').forEach(btn => {
    btn.onclick = () => {
      const tipo = btn.dataset.tipo;
      escolha[tipo] = Number(btn.dataset.i);
      // marca só o botão clicado dentro do mesmo grupo
      btn.parentElement.querySelectorAll('.opcao').forEach(b => b.setAttribute('aria-pressed', b === btn));
      atualizarEstoque();
    };
  });

  atualizarEstoque();
  return card;
}

// Cria um card para cada produto da lista
produtos.forEach(p => catalogo.appendChild(criarCard(p)));

/* ################ PARTE 2 – FUNDO DE PARTÍCULAS ################ */
/* =====================================================================
   FUNDO INTERATIVO DE PARTÍCULAS
   Pontos que flutuam e se ligam por linhas finas quando estão perto.
   O mouse (ou o dedo) também vira um ponto: liga linhas às partículas
   próximas e afasta as mais coladas.
   As cores vêm das variáveis CSS do site (:root), então a paleta é a mesma.
   ===================================================================== */
(function () {
  const canvas = document.getElementById('fundo-particulas');
  const ctx = canvas.getContext('2d');

  // Pega as cores direto do CSS: se você mudar :root, o fundo acompanha
  const css = getComputedStyle(document.documentElement);
  const COR_LILAS = css.getPropertyValue('--lilas-forte').trim();
  const COR_MENTA = css.getPropertyValue('--menta-forte').trim();

  // ----- Configurações (pode mexer à vontade) -----
  const DISTANCIA_LINHA = 130;  // até que distância duas partículas se ligam
  const RAIO_PONTEIRO   = 160;  // alcance das linhas até o mouse/dedo
  const VELOCIDADE      = 0.25; // quanto maior, mais rápido elas andam
  const MAX_PARTICULAS  = 90;   // limite no computador (no celular ficam menos)

  // Quem prefere menos animação vê o fundo parado
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let largura = 0, altura = 0;
  let particulas = [];
  let pausado = false;   // true = fundo parado (botão do canto superior direito)
  let quadro = null;     // guarda o pedido de animação atual, para poder cancelar ao pausar
  const ponteiro = { x: -9999, y: -9999 };  // começa longe, fora da tela

  // Cria as partículas com posição, velocidade e tamanho aleatórios
  function criarParticulas() {
    // A quantidade depende do tamanho da tela (menos partículas = celular mais leve)
    const qtd = Math.max(18, Math.min(MAX_PARTICULAS, Math.round(largura * altura / 12000)));
    particulas = Array.from({ length: qtd }, () => ({
      x: Math.random() * largura,
      y: Math.random() * altura,
      vx: (Math.random() - 0.5) * VELOCIDADE * 2,
      vy: (Math.random() - 0.5) * VELOCIDADE * 2,
      raio: 1.5 + Math.random() * 1.5,
      cor: Math.random() < 0.25 ? COR_MENTA : COR_LILAS   // ~1 em cada 4 é menta
    }));
  }

  // Ajusta o canvas ao tamanho da tela (e deixa nítido em telas de alta resolução)
  function ajustarTamanho() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const larguraAntes = largura;
    largura = window.innerWidth;
    altura = window.innerHeight;
    canvas.width = largura * dpr;
    canvas.height = altura * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // No celular a altura muda quando a barra do navegador some/aparece;
    // só recria as partículas se a LARGURA mudou, para não "piscar"
    if (largura !== larguraAntes) criarParticulas();
    if (semMovimento || pausado) desenhar();   // redesenha o quadro parado
  }

  function desenhar() {
    ctx.clearRect(0, 0, largura, altura);

    for (let i = 0; i < particulas.length; i++) {
      const p = particulas[i];

      if (!semMovimento && !pausado) {   // parado = não move nada
        // 1) mover
        p.x += p.vx;
        p.y += p.vy;
        // 2) quicar nas bordas da tela
        if (p.x < 0 || p.x > largura) p.vx *= -1;
        if (p.y < 0 || p.y > altura)  p.vy *= -1;
        // 3) interação: empurra de leve as partículas que o ponteiro encosta
        const dx = p.x - ponteiro.x, dy = p.y - ponteiro.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 70) { p.x += (dx / d) * 0.8; p.y += (dy / d) * 0.8; }
      }

      // 4) linhas entre partículas próximas (quanto mais perto, mais forte)
      ctx.strokeStyle = COR_LILAS;
      ctx.lineWidth = 1;
      for (let j = i + 1; j < particulas.length; j++) {
        const q = particulas[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < DISTANCIA_LINHA) {
          ctx.globalAlpha = (1 - dist / DISTANCIA_LINHA) * 0.28;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }

      // 5) linha até o mouse/dedo
      const distPonteiro = Math.hypot(p.x - ponteiro.x, p.y - ponteiro.y);
      if (distPonteiro < RAIO_PONTEIRO) {
        ctx.globalAlpha = (1 - distPonteiro / RAIO_PONTEIRO) * 0.55;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ponteiro.x, ponteiro.y); ctx.stroke();
      }

      // 6) o ponto em si
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = p.cor;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Repete a cada quadro (o navegador pausa sozinho quando a aba está escondida)
    if (!semMovimento && !pausado) quadro = requestAnimationFrame(desenhar);
  }

  // ----- Ponteiro: mouse no computador, dedo no celular/tablet -----
  function moverPonteiro(x, y) { ponteiro.x = x; ponteiro.y = y; }
  function tirarPonteiro()     { ponteiro.x = -9999; ponteiro.y = -9999; }

  window.addEventListener('mousemove', e => moverPonteiro(e.clientX, e.clientY));
  document.addEventListener('mouseleave', tirarPonteiro);
  // passive:true avisa o navegador que não vamos bloquear a rolagem da página
  const doDedo = e => moverPonteiro(e.touches[0].clientX, e.touches[0].clientY);
  window.addEventListener('touchstart', doDedo, { passive: true });
  window.addEventListener('touchmove',  doDedo, { passive: true });
  window.addEventListener('touchend', tirarPonteiro);
  window.addEventListener('resize', ajustarTamanho);

  // ----- Botão de pausar / retomar -----
  const botao = document.getElementById('botao-pausar');
  if (semMovimento) botao.hidden = true;   // já está parado, não precisa do botão

  botao.addEventListener('click', () => {
    pausado = !pausado;
    botao.setAttribute('aria-pressed', pausado);   // troca o ícone (veja o CSS)
    const texto = pausado ? 'Retomar fundo animado' : 'Pausar fundo animado';
    botao.setAttribute('aria-label', texto);
    botao.title = texto;
    if (pausado) {
      cancelAnimationFrame(quadro);                // para a animação (o desenho fica congelado)
    } else {
      quadro = requestAnimationFrame(desenhar);    // volta a animar
    }
  });

  ajustarTamanho();   // define o tamanho e cria as partículas
  desenhar();         // começa a animação
})();

document.addEventListener('DOMContentLoaded', () => {
    const carousel = document.querySelector('.carrossel');
    if (!carousel) return;

    const slides = Array.from(carousel.querySelectorAll('.card'));
    if (slides.length === 0) return;

    // criar clones para loop infinito
    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides[slides.length - 1].cloneNode(true);
    carousel.appendChild(firstClone);
    carousel.insertBefore(lastClone, carousel.firstChild);

    let slideWidth = carousel.clientWidth;
    let index = 1; // começa no primeiro real (porque inserimos um clone no início)
    carousel.scrollLeft = slideWidth * index;

    const intervalTime = 3000; // tempo entre slides em ms
    let autoplay = setInterval(nextSlide, intervalTime);

    function updateSlideWidth() {
        slideWidth = carousel.clientWidth;
        // reposicionar sem animação para manter o slide atual visível
        carousel.scrollLeft = slideWidth * index;
    }

    function smoothTo(i) {
        carousel.scrollTo({ left: slideWidth * i, behavior: 'smooth' });
    }

    function nextSlide() {
        index++;
        smoothTo(index);
    }

    function prevSlide() {
        index--;
        smoothTo(index);
    }

    // detectar fim do movimento e ajustar se estiver em clone
    let scrollEndTimer;
    carousel.addEventListener('scroll', () => {
        clearTimeout(scrollEndTimer);
        scrollEndTimer = setTimeout(() => {
            const totalReal = slides.length;
            const approxIndex = Math.round(carousel.scrollLeft / slideWidth);
            index = approxIndex;

            if (index === 0) {
                // estamos no clone do último -> pular para o último real
                index = totalReal;
                carousel.scrollLeft = slideWidth * index; // sem animação
            } else if (index === totalReal + 1) {
                // estamos no clone do primeiro -> pular para o primeiro real
                index = 1;
                carousel.scrollLeft = slideWidth * index; // sem animação
            }
        }, 120); // espera pequena para terminar o smooth scroll
    }, { passive: true });

    // pausar/reiniciar autoplay em hover/touch
    function pauseAutoplay() { clearInterval(autoplay); }
    function resumeAutoplay() { clearInterval(autoplay); autoplay = setInterval(nextSlide, intervalTime); }

    carousel.addEventListener('mouseenter', pauseAutoplay);
    carousel.addEventListener('mouseleave', resumeAutoplay);
    carousel.addEventListener('touchstart', pauseAutoplay, { passive: true });
    carousel.addEventListener('touchend', resumeAutoplay, { passive: true });

    // botões prev/next (se existirem no HTML)
    const prevBtn = document.querySelector('.carousel-button.prev');
    const nextBtn = document.querySelector('.carousel-button.next');
    if (prevBtn) prevBtn.addEventListener('click', () => { pauseAutoplay(); prevSlide(); resumeAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { pauseAutoplay(); nextSlide(); resumeAutoplay(); });

    // ajustar ao redimensionar
    window.addEventListener('resize', () => {
        // recalcula largura e reposiciona sem animação
        updateSlideWidth();
    });
});






const botoes = document.querySelectorAll(".produto_passedebatalha, .produto_assinaturas, .produto_recarga_diamantes");
const carrinho = document.getElementById("carrinho");
const totalSpan = document.getElementById("valorTotal");
let itens = [];

botoes.forEach(botao => {
  botao.addEventListener("click", () => {
    const nome = botao.dataset.nome;
    const preco = parseFloat(botao.dataset.preco);

    // Verifica se o item já está no carrinho
    const existente = itens.find(item => item.nome === nome);
    if (existente) {
      existente.qtd++;
    } else {
      itens.push({ nome, preco, qtd: 1 });
    }

    atualizarCarrinho();
  });
});

function atualizarCarrinho() {
  if (!carrinho) return;
  carrinho.innerHTML = "";
  
  if (itens.length === 0) {
    carrinho.innerHTML = "<p>O carrinho está vazio</p>";
    totalSpan && (totalSpan.textContent = "0");
    return;
  }

  itens.forEach((item, index) => {
    const div = document.createElement("div");
    div.classList.add("item-carrinho");
    div.innerHTML = `
      <span>${item.nome}</span>
      <input type="number" min="1" value="${item.qtd}" data-index="${index}">
      <span>${(item.preco * item.qtd)} KZ</span>
    `;
    carrinho.appendChild(div);
  });

  calcularTotal();
  
  const secaoPagamento = document.getElementById('secaoPagamento');
  if (secaoPagamento) {
    secaoPagamento.scrollIntoView({ 
      behavior: 'smooth',
      block: 'center'
    });
  }
}

function calcularTotal() {
  let total = itens.reduce((soma, item) => soma + item.preco * item.qtd, 0);
  totalSpan.textContent = total.toLocaleString("pt-AO");
}

carrinho.addEventListener("input", e => {
  if (e.target.matches("input[type='number']")) {
    const index = e.target.dataset.index;
    itens[index].qtd = parseInt(e.target.value);
    atualizarCarrinho();
  }
});

const limparCarrinho = document.getElementById("limparCarrinho");

limparCarrinho.addEventListener("click", () => {
  itens = []; 
  atualizarCarrinho();
});




// Botão de pagamento via WhatsApp
const botaoPagamento = document.querySelector('.botaopagamento button');


botaoPagamento.addEventListener('click', () => {
  const mensagem = `Olá, gostaria de comprar AlexChop:\n\n${itens.map(item => `${item.qtd}x ${item.nome} - ${item.preco * item.qtd} KZ`).join('\n')}\n\nTotal: ${totalSpan.textContent} KZ`;
  const whatsappUrl = `https://wa.me/+244954355425?text=${encodeURIComponent(mensagem)}`;
  window.open(whatsappUrl, '_blank');
});

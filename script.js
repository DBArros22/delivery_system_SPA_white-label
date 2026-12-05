/* =========================================================
   1. CONFIGURAÇÃO CENTRAL DO ESTABELECIMENTO (FÁCIL DE ADAPTAR)
   ========================================================= */
const STORE_CONFIG = {
  nome: "Brasa & Pão Lanches",
  emoji: "🍔",
  corPrimaria: "#e11d48",
  corEscura: "#be123c",
  whatsapp: "5521999999999", // DDI + DDD + Número (apenas dígitos)
  tempoEntrega: "30–45 min",
  tempoRetirada: "15–25 min",
  enderecoLoja: "Rua das Flores, 120 - Centro",
  taxaEntregaPadrao: 6.0,
  // Estrutura pronta para ativar Pix real futuramente
  pixFuturo: {
    habilitadoParaEntrega: true,
    chavePix: "SUA_CHAVE_PIX_AQUI",
    favorecido: "Nome do Estabelecimento",
    observacao: "Pagamento via Pix na entrega será configurado oficialmente na próxima etapa."
  },
  categorias: [
    "Todos",
    "Hambúrgueres",
    "Hotdogs",
    "Bebidas",
    "Sobremesas"
  ],
  produtos: [
    {
      id: "burg-1",
      nome: "Clássico da Casa",
      categoria: "Hambúrgueres",
      preco: 24.9,
      emoji: "🍔",
      descricao: "Pão brioche, blend 150g, queijo cheddar, alface, tomate e molho especial."
    },
    {
      id: "burg-2",
      nome: "Duplo Bacon Supremo",
      categoria: "Hambúrgueres",
      preco: 32.0,
      emoji: "🥓",
      descricao: "Dois hambúrgueres suculentos, bacon crocante, cheddar duplo e cebola caramelizada."
    },
    {
      id: "dog-1",
      nome: "Hotdog Tradicional",
      categoria: "Hotdogs",
      preco: 16.5,
      emoji: "🌭",
      descricao: "Duas salsichas, purê cremoso, milho, batata palha, ketchup e mostarda."
    },
    {
      id: "dog-2",
      nome: "Hotdog Calabresa & Catupiry",
      categoria: "Hotdogs",
      preco: 21.0,
      emoji: "🧀",
      descricao: "Calabresa acebolada, catupiry original, vinagrete e batata palha."
    },
    {
      id: "beb-1",
      nome: "Refrigerante Lata 350ml",
      categoria: "Bebidas",
      preco: 6.0,
      emoji: "🥤",
      descricao: "Coca-Cola, Guaraná ou Soda bem gelados."
    },
    {
      id: "beb-2",
      nome: "Suco Natural 400ml",
      categoria: "Bebidas",
      preco: 9.5,
      emoji: "🍊",
      descricao: "Laranja ou maracujá feito na hora."
    },
    {
      id: "sob-1",
      nome: "Brownie com Calda",
      categoria: "Sobremesas",
      preco: 15.0,
      emoji: "🍫",
      descricao: "Brownie artesanal quentinho com calda de chocolate."
    },
    {
      id: "sob-2",
      nome: "Milkshake Ovomaltine 400ml",
      categoria: "Sobremesas",
      preco: 18.0,
      emoji: "🍨",
      descricao: "Cremoso com flocos crocantes."
    }
  ]
};

/* =========================================================
   2. ESTADO DA APLICAÇÃO (SEM BACKEND / SEM LOGIN)
   ========================================================= */
const STORAGE_KEYS = {
  cart: "delivery_spa_cart_v1",
  pickupOrders: "delivery_spa_pickup_orders_v1"
};

const state = {
  route: "/cardapio",
  categoriaAtiva: "Todos",
  cart: loadFromStorage(STORAGE_KEYS.cart, []),
  pickupOrders: loadFromStorage(STORAGE_KEYS.pickupOrders, [])
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora falhas de storage em modo privado restrito
  }
}

function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function escapeHTML(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* =========================================================
   3. ROTEAMENTO SPA (HASH: #/cardapio, #/carrinho, #/acompanhar)
   ========================================================= */
const VALID_ROUTES = ["/cardapio", "/carrinho", "/acompanhar"];

function getCurrentRoute() {
  const hash = window.location.hash.replace(/^#/, "");
  const clean = hash.startsWith("/") ? hash : `/${hash}`;
  return VALID_ROUTES.includes(clean) ? clean : "/cardapio";
}

function navigateTo(route) {
  const target = VALID_ROUTES.includes(route) ? route : "/cardapio";
  window.location.hash = `#${target}`;
}

window.addEventListener("hashchange", () => {
  state.route = getCurrentRoute();
  renderApp();
});

/* =========================================================
   4. LÓGICA DO CARRINHO
   ========================================================= */
function addToCart(productId) {
  const product = STORE_CONFIG.produtos.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      nome: product.nome,
      preco: product.preco,
      emoji: product.emoji,
      qty: 1,
      obs: ""
    });
  }

  saveToStorage(STORAGE_KEYS.cart, state.cart);
  updateHeaderBadges();
  showToast(`${product.nome} adicionado ao pedido!`);
}

function updateQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  saveToStorage(STORAGE_KEYS.cart, state.cart);
  renderApp();
}

function updateItemObs(index, obs) {
  if (!state.cart[index]) return;
  state.cart[index].obs = obs;
  saveToStorage(STORAGE_KEYS.cart, state.cart);
}

function getSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.preco * item.qty, 0);
}

/* =========================================================
   5. STATUS DE RETIRADA & NOTIFICAÇÃO
   ========================================================= */
function registerPickupOrder(orderData) {
  const newOrder = {
    id: `RET-${Math.floor(1000 + Math.random() * 9000)}`,
    cliente: orderData.cliente,
    resumo: orderData.resumoItens,
    total: orderData.total,
    status: "Em preparo", // "Em preparo" | "Pronto para retirada"
    notificado: false,
    criadoEm: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  };
  state.pickupOrders.unshift(newOrder);
  saveToStorage(STORAGE_KEYS.pickupOrders, state.pickupOrders);
  return newOrder;
}

function setPickupStatus(orderId, nextStatus) {
  const order = state.pickupOrders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = nextStatus;

  if (nextStatus === "Pronto para retirada") {
    order.notificado = true;
    notifyReadyOrder(order);
  }

  saveToStorage(STORAGE_KEYS.pickupOrders, state.pickupOrders);
  renderApp();
}

function notifyReadyOrder(order) {
  showToast(`🔔 Pedido ${order.id} está PRONTO para retirada!`);

  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(`${STORE_CONFIG.nome} — Pedido Pronto!`, {
      body: `Pedido ${order.id} (${order.cliente}) já pode ser retirado no balcão.`
    });
  }

  // Bip sonoro simples via Web Audio API (sem arquivos externos)
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Ignora caso o navegador bloqueie áudio
  }
}

function requestBrowserNotifications() {
  if (!("Notification" in window)) {
    showToast("Seu navegador não suporta notificações do sistema.");
    return;
  }
  Notification.requestPermission().then((perm) => {
    if (perm === "granted") {
      showToast("Notificações ativadas! Avisaremos quando ficar pronto.");
    } else {
      showToast("Aviso na tela ativado mesmo sem permissão do navegador.");
    }
  });
}

/* =========================================================
   6. ENVIO DO PEDIDO PARA O WHATSAPP
   ========================================================= */
function buildWhatsAppMessage(payload) {
  const lines = [
    `Olá! Gostaria de fazer um pedido na *${STORE_CONFIG.nome}*:`,
    "",
    `*Modalidade:* ${payload.modo === "entrega" ? "Entrega" : "Retirada no estabelecimento"}`
  ];

  if (payload.pickupId) {
    lines.push(`*Código de Retirada:* ${payload.pickupId}`);
  }

  lines.push(`*Cliente:* ${payload.cliente}`);
  if (payload.telefone) lines.push(`*Telefone:* ${payload.telefone}`);

  if (payload.modo === "entrega") {
    lines.push(`*Endereço de entrega:* ${payload.endereco}`);
    if (payload.complemento) lines.push(`*Complemento/Referência:* ${payload.complemento}`);
  } else {
    lines.push(`*Local de retirada:* ${STORE_CONFIG.enderecoLoja}`);
  }

  lines.push("", "*Itens do pedido:*");
  payload.itens.forEach((item) => {
    const sub = formatBRL(item.preco * item.qty);
    lines.push(`• ${item.qty}x ${item.nome} — ${sub}`);
    if (item.obs && item.obs.trim()) {
      lines.push(`   _Obs: ${item.obs.trim()}_`);
    }
  });

  lines.push("");
  lines.push(`*Subtotal:* ${formatBRL(payload.subtotal)}`);
  if (payload.modo === "entrega") {
    lines.push(`*Taxa de entrega:* ${formatBRL(payload.taxaEntrega)}`);
  }
  lines.push(`*Total:* *${formatBRL(payload.total)}*`);
  lines.push(`*Forma de pagamento:* ${payload.pagamento}`);

  if (payload.pagamento === "Pix na entrega (integração futura)") {
    lines.push("_Obs: Pagamento via Pix na entrega (módulo Pix será ativado futuramente)._");
  }
  if (payload.troco) {
    lines.push(`*Troco para:* ${payload.troco}`);
  }

  return lines.join("\n");
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (state.cart.length === 0) {
    showToast("Seu carrinho está vazio!");
    return;
  }

  const form = event.target;
  const modo = form.dataset.modo || "entrega";
  const cliente = form.cliente.value.trim();
  const telefone = form.telefone.value.trim();
  const endereco = modo === "entrega" ? form.endereco.value.trim() : "";
  const complemento = modo === "entrega" ? form.complemento.value.trim() : "";
  const pagamento = form.pagamento.value;
  const troco = form.troco ? form.troco.value.trim() : "";

  if (!cliente) {
    showToast("Informe seu nome para o pedido.");
    return;
  }

  if (modo === "entrega" && !endereco) {
    showToast("Preencha o endereço completo para entrega.");
    return;
  }

  const subtotal = getSubtotal();
  const taxaEntrega = modo === "entrega" ? STORE_CONFIG.taxaEntregaPadrao : 0;
  const total = subtotal + taxaEntrega;

  let pickupOrder = null;
  if (modo === "retirada") {
    const resumoItens = state.cart.map((i) => `${i.qty}x ${i.nome}`).join(", ");
    pickupOrder = registerPickupOrder({
      cliente,
      resumoItens,
      total
    });
  }

  const message = buildWhatsAppMessage({
    modo,
    pickupId: pickupOrder ? pickupOrder.id : null,
    cliente,
    telefone,
    endereco,
    complemento,
    itens: state.cart,
    subtotal,
    taxaEntrega,
    total,
    pagamento,
    troco
  });

  const waUrl = `https://wa.me/${STORE_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

  // Limpa carrinho após montar o pedido
  state.cart = [];
  saveToStorage(STORAGE_KEYS.cart, state.cart);
  updateHeaderBadges();

  window.open(waUrl, "_blank", "noopener,noreferrer");

  if (modo === "retirada") {
    navigateTo("/acompanhar");
  } else {
    showToast("Pedido enviado para o WhatsApp!");
    renderApp();
  }
}

/* =========================================================
   7. RENDERIZAÇÃO DAS PÁGINAS (SPA)
   ========================================================= */
function applyStoreBranding() {
  document.documentElement.style.setProperty("--primary", STORE_CONFIG.corPrimaria);
  document.documentElement.style.setProperty("--primary-dark", STORE_CONFIG.corEscura);
  document.title = `${STORE_CONFIG.nome} — Delivery`;
  document.getElementById("store-badge").textContent = STORE_CONFIG.emoji;
  document.getElementById("store-name").textContent = STORE_CONFIG.nome;
  document.getElementById("store-meta").textContent =
    `Entrega (${STORE_CONFIG.tempoEntrega}) • Retirada (${STORE_CONFIG.tempoRetirada})`;
  document.getElementById("footer-store-info").textContent =
    `${STORE_CONFIG.nome} • ${STORE_CONFIG.enderecoLoja}`;
}

function updateHeaderBadges() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-count").textContent = totalQty;

  const hasReady = state.pickupOrders.some((o) => o.status === "Pronto para retirada");
  const pill = document.getElementById("ready-pill");
  pill.hidden = !hasReady;

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.route === state.route);
  });
}

function renderCatalogPage() {
  const filtered =
    state.categoriaAtiva === "Todos"
      ? STORE_CONFIG.produtos
      : STORE_CONFIG.produtos.filter((p) => p.categoria === state.categoriaAtiva);

  const categoriesHtml = STORE_CONFIG.categorias
    .map(
      (cat) => `
      <button
        type="button"
        class="cat-btn ${state.categoriaAtiva === cat ? "active" : ""}"
        data-category="${escapeHTML(cat)}"
      >
        ${escapeHTML(cat)}
      </button>
    `
    )
    .join("");

  const cardsHtml = filtered
    .map(
      (prod) => `
      <article class="card">
        <div class="product-top">
          <div class="product-emoji">${escapeHTML(prod.emoji)}</div>
          <div>
            <span class="product-cat">${escapeHTML(prod.categoria)}</span>
            <h2 class="product-name">${escapeHTML(prod.nome)}</h2>
            <p class="product-desc">${escapeHTML(prod.descricao)}</p>
          </div>
        </div>
        <div class="product-footer">
          <span class="price">${formatBRL(prod.preco)}</span>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-add-id="${escapeHTML(prod.id)}"
          >
            + Adicionar
          </button>
        </div>
      </article>
    `
    )
    .join("");

  return `
    <section class="hero-banner">
      <div>
        <h1>Peça rápido, sem cadastro</h1>
        <p>Escolha entre Hambúrgueres, Hotdogs, Bebidas e Sobremesas. Entrega ou retirada no balcão.</p>
      </div>
      <div class="hero-actions">
        <a href="#/carrinho" class="btn btn-light">Ver Pedido</a>
        <a href="#/acompanhar" class="btn btn-secondary">Acompanhar Retirada</a>
      </div>
    </section>

    <div class="category-bar" id="category-bar">
      ${categoriesHtml}
    </div>

    <div class="section-title">
      <span>${escapeHTML(state.categoriaAtiva)}</span>
      <small style="color: var(--muted)">${filtered.length} opção(ões)</small>
    </div>

    <div class="products-grid" id="products-grid">
      ${cardsHtml}
    </div>
  `;
}

function renderCartCheckoutPage(modoInicial = "entrega") {
  const subtotal = getSubtotal();

  const itemsHtml =
    state.cart.length === 0
      ? `
        <div style="text-align: center; padding: 24px 0; color: var(--muted);">
          <p style="margin-bottom: 12px;">Seu carrinho ainda está vazio.</p>
          <a href="#/cardapio" class="btn btn-primary btn-sm">Explorar Cardápio</a>
        </div>
      `
      : state.cart
          .map(
            (item, idx) => `
            <div class="cart-item">
              <div class="cart-item-row">
                <div>
                  <strong>${escapeHTML(item.emoji)} ${escapeHTML(item.nome)}</strong>
                  <div style="font-size: 0.84rem; color: var(--muted);">
                    ${formatBRL(item.preco)} cada
                  </div>
                </div>
                <div class="qty-controls">
                  <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="-1">−</button>
                  <strong>${item.qty}</strong>
                  <button type="button" class="qty-btn" data-qty-idx="${idx}" data-delta="1">+</button>
                </div>
              </div>
              <input
                type="text"
                class="obs-input"
                placeholder="Observação do item (ex.: sem cebola, ponto da carne...)"
                value="${escapeHTML(item.obs || "")}"
                data-obs-idx="${idx}"
              />
            </div>
          `
          )
          .join("");

  return `
    <div class="section-title">
      <h1>Finalizar Pedido</h1>
      <a href="#/cardapio" class="btn btn-secondary btn-sm">← Continuar comprando</a>
    </div>

    <div class="checkout-grid">
      <div class="card">
        <h2 style="font-size: 1.05rem; margin-bottom: 12px;">Itens Selecionados</h2>
        <div id="cart-items-list">${itemsHtml}</div>
      </div>

      <form class="card" id="checkout-form" data-modo="${modoInicial}">
        <h2 style="font-size: 1.05rem; margin-bottom: 12px;">Entrega ou Retirada</h2>

        <div class="mode-toggle" id="mode-toggle">
          <button
            type="button"
            class="mode-option ${modoInicial === "entrega" ? "active" : ""}"
            data-mode="entrega"
          >
            🛵 Entregar no endereço
          </button>
          <button
            type="button"
            class="mode-option ${modoInicial === "retirada" ? "active" : ""}"
            data-mode="retirada"
          >
            🏪 Retirar no local
          </button>
        </div>

        <div class="field">
          <label for="cliente">Seu nome *</label>
          <input type="text" id="cliente" name="cliente" required placeholder="Ex.: Lucas Almeida" />
        </div>

        <div class="field">
          <label for="telefone">Seu WhatsApp (opcional)</label>
          <input type="tel" id="telefone" name="telefone" placeholder="Ex.: (21) 99999-9999" />
        </div>

        <div id="address-fields" style="${modoInicial === "entrega" ? "" : "display: none;"}">
          <div class="field">
            <label for="endereco">Endereço completo para entrega *</label>
            <input
              type="text"
              id="endereco"
              name="endereco"
              placeholder="Rua, número, bairro"
              ${modoInicial === "entrega" ? "required" : ""}
            />
          </div>
          <div class="field">
            <label for="complemento">Complemento / Ponto de referência</label>
            <input type="text" id="complemento" name="complemento" placeholder="Apto, bloco, portão..." />
          </div>
        </div>

        <div id="pickup-info-box" class="pix-box" style="${modoInicial === "retirada" ? "" : "display: none;"}">
          <strong>Retirada no balcão:</strong> ${escapeHTML(STORE_CONFIG.enderecoLoja)}<br />
          Após enviar o pedido, você poderá acompanhar o status (<em>Em preparo</em> / <em>Pronto</em>) na aba <strong>Retirada</strong>.
        </div>

        <div class="field">
          <label for="pagamento">Forma de pagamento</label>
          <select id="pagamento" name="pagamento">
            <option value="Pix na entrega (integração futura)">
              Pix na entrega (módulo Pix será implementado futuramente)
            </option>
            <option value="Dinheiro">Dinheiro na entrega / retirada</option>
            <option value="Cartão">Cartão na entrega / retirada</option>
          </select>
        </div>

        <div class="pix-box" id="pix-future-box">
          <strong>Pagamento via Pix na Entrega:</strong><br />
          ${escapeHTML(STORE_CONFIG.pixFuturo.observacao)}<br />
          <small style="color: var(--muted);">
            Status atual: aguardando configuração da chave/QR Pix do estabelecimento.
          </small>
        </div>

        <div class="field" id="troco-field" style="display: none;">
          <label for="troco">Precisa de troco para quanto?</label>
          <input type="text" id="troco" name="troco" placeholder="Ex.: R$ 50,00" />
        </div>

        <div id="summary-box">
          ${renderSummaryHtml(subtotal, modoInicial)}
        </div>

        <button type="submit" class="btn btn-primary btn-block" style="margin-top: 14px;">
          Enviar Pedido no WhatsApp
        </button>
      </form>
    </div>
  `;
}

function renderSummaryHtml(subtotal, modo) {
  const taxa = modo === "entrega" ? STORE_CONFIG.taxaEntregaPadrao : 0;
  const total = subtotal + taxa;
  return `
    <div class="summary-line">
      <span>Subtotal</span>
      <strong>${formatBRL(subtotal)}</strong>
    </div>
    <div class="summary-line">
      <span>${modo === "entrega" ? "Taxa de entrega" : "Taxa de retirada"}</span>
      <strong>${modo === "entrega" ? formatBRL(taxa) : "Grátis"}</strong>
    </div>
    <div class="summary-total">
      <span>Total</span>
      <span>${formatBRL(total)}</span>
    </div>
  `;
}

function renderPickupTrackerPage() {
  const readyOrders = state.pickupOrders.filter((o) => o.status === "Pronto para retirada");

  const alertHtml =
    readyOrders.length > 0
      ? `
        <div class="alert-ready">
          🔔 Você tem ${readyOrders.length} pedido(s) <strong>PRONTO(S) PARA RETIRADA</strong> no balcão (${escapeHTML(STORE_CONFIG.enderecoLoja)})!
        </div>
      `
      : "";

  const ordersHtml =
    state.pickupOrders.length === 0
      ? `
        <div class="card" style="text-align: center; color: var(--muted);">
          <p style="margin-bottom: 12px;">Nenhum pedido de retirada registrado ainda neste navegador.</p>
          <a href="#/carrinho" class="btn btn-primary btn-sm">Fazer um pedido de retirada</a>
        </div>
      `
      : state.pickupOrders
          .map((order) => {
            const isReady = order.status === "Pronto para retirada";
            return `
              <article class="card" style="margin-bottom: 14px;">
                <div class="cart-item-row">
                  <div>
                    <strong>Pedido ${escapeHTML(order.id)}</strong> • <small style="color: var(--muted);">${escapeHTML(order.criadoEm)}</small>
                    <div style="font-size: 0.92rem; margin-top: 4px;">
                      Cliente: <strong>${escapeHTML(order.cliente)}</strong> — ${formatBRL(order.total)}
                    </div>
                    <div style="font-size: 0.84rem; color: var(--muted); margin-top: 2px;">
                      ${escapeHTML(order.resumo)}
                    </div>
                  </div>
                  <span class="status-badge ${isReady ? "status-pronto" : "status-preparo"}">
                    ${isReady ? "✅ Pronto para retirada" : "🍳 Em preparo"}
                  </span>
                </div>

                <div style="display: flex; gap: 8px; flex-wrap: wrap; padding-top: 10px; border-top: 1px solid var(--border);">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-order-id="${escapeHTML(order.id)}"
                    data-next-status="Em preparo"
                  >
                    Marcar Em preparo
                  </button>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    data-order-id="${escapeHTML(order.id)}"
                    data-next-status="Pronto para retirada"
                  >
                    Marcar Pronto & Notificar
                  </button>
                </div>
              </article>
            `;
          })
          .join("");

  return `
    <div class="section-title">
      <h1>Status de Retirada</h1>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-enable-notif">
        🔔 Ativar notificações
      </button>
    </div>

    <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 16px;">
      Aqui aparecem os pedidos escolhidos para <strong>Retirar no local</strong>. Use os botões de status para simular ou atualizar quando o pedido ficar pronto.
    </p>

    ${alertHtml}
    <div>${ordersHtml}</div>
  `;
}

function bindPageEvents() {
  // Categorias no cardápio
  document.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.categoriaAtiva = btn.dataset.category;
      renderApp();
    });
  });

  // Adicionar ao carrinho
  document.querySelectorAll("[data-add-id]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.addId));
  });

  // Controles de quantidade
  document.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.qtyIdx);
      const delta = Number(btn.dataset.delta);
      updateQty(idx, delta);
    });
  });

  // Observação por item
  document.querySelectorAll("[data-obs-idx]").forEach((input) => {
    input.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.obsIdx);
      updateItemObs(idx, e.target.value);
    });
  });

  // Alternar Entrega vs Retirada
  const form = document.getElementById("checkout-form");
  if (form) {
    document.querySelectorAll(".mode-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        form.dataset.modo = mode;

        document.querySelectorAll(".mode-option").forEach((b) => {
          b.classList.toggle("active", b.dataset.mode === mode);
        });

        const addrBox = document.getElementById("address-fields");
        const addrInput = document.getElementById("endereco");
        const pickupBox = document.getElementById("pickup-info-box");

        if (mode === "entrega") {
          addrBox.style.display = "";
          addrInput.required = true;
          pickupBox.style.display = "none";
        } else {
          addrBox.style.display = "none";
          addrInput.required = false;
          pickupBox.style.display = "";
        }

        document.getElementById("summary-box").innerHTML = renderSummaryHtml(getSubtotal(), mode);
      });
    });

    // Exibir campo de troco apenas se escolher Dinheiro
    const pagSelect = document.getElementById("pagamento");
    const trocoField = document.getElementById("troco-field");
    pagSelect.addEventListener("change", () => {
      trocoField.style.display = pagSelect.value === "Dinheiro" ? "" : "none";
    });

    form.addEventListener("submit", handleCheckoutSubmit);
  }

  // Botões de status de retirada
  document.querySelectorAll("[data-order-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setPickupStatus(btn.dataset.orderId, btn.dataset.nextStatus);
    });
  });

  const notifBtn = document.getElementById("btn-enable-notif");
  if (notifBtn) {
    notifBtn.addEventListener("click", requestBrowserNotifications);
  }
}

function renderApp() {
  applyStoreBranding();
  updateHeaderBadges();

  const appEl = document.getElementById("app");
  if (state.route === "/carrinho") {
    appEl.innerHTML = renderCartCheckoutPage("entrega");
  } else if (state.route === "/acompanhar") {
    appEl.innerHTML = renderPickupTrackerPage();
  } else {
    appEl.innerHTML = renderCatalogPage();
  }

  bindPageEvents();
}

// Inicialização
state.route = getCurrentRoute();
if (!window.location.hash) {
  window.location.hash = "#/cardapio";
}
renderApp();
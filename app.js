/* ========== PremiumStore App Logic ========== */

// Konfigurasi toko — ganti sesuai keperluan
const SHOP = {
  whatsapp: '6281234567890',
  name: 'PremiumStore'
};

const formatRp = (n) => 'Rp ' + n.toLocaleString('id-ID');

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// ---------- STATE ----------
const state = {
  filter: 'all',
  search: '',
  cart: loadCart()
};

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('ps_cart') || '[]');
  } catch (e) { return []; }
}
function saveCart() {
  localStorage.setItem('ps_cart', JSON.stringify(state.cart));
}

// ---------- RENDER PRODUCTS ----------
const productsEl = $('#products');
const emptyEl = $('#emptyState');

function productCard(p) {
  const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
  return `
    <article class="product" data-cat="${p.category}" data-id="${p.id}">
      <div class="product-cover" style="background:${p.color}">
        <span class="cat-tag">${p.category}</span>
        ${p.badge ? `<span class="discount">${p.badge}</span>` : ''}
        ${p.initials}
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p class="desc">${p.short}</p>
        <div class="product-meta">
          <span class="stars">${stars}</span>
          <span>${p.rating} • ${p.sold} terjual</span>
        </div>
        <div class="price-row">
          <span class="price-now">${formatRp(p.price)}</span>
          ${p.oldPrice && p.oldPrice > p.price ? `<span class="price-old">${formatRp(p.oldPrice)}</span>` : ''}
        </div>
        <button class="btn btn-primary add-to-cart" data-id="${p.id}">
          + Tambah ke Keranjang
        </button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const list = window.PRODUCTS.filter(p => {
    const matchCat = state.filter === 'all' || p.category === state.filter;
    const q = state.search.trim().toLowerCase();
    const matchSearch = !q
      || p.name.toLowerCase().includes(q)
      || p.short.toLowerCase().includes(q)
      || p.category.includes(q);
    return matchCat && matchSearch;
  });

  productsEl.innerHTML = list.map(productCard).join('');
  emptyEl.hidden = list.length > 0;
}

// ---------- FILTERS ----------
$$('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    state.filter = chip.dataset.filter;
    renderProducts();
  });
});

// ---------- SEARCH ----------
$('#searchInput').addEventListener('input', (e) => {
  state.search = e.target.value;
  renderProducts();
});

// ---------- CART ----------
const cartDrawer = $('#cartDrawer');
const cartBackdrop = $('#cartBackdrop');
const cartBody = $('#cartBody');
const cartCountEl = $('#cartCount');
const cartTotalEl = $('#cartTotal');

function findProduct(id) { return window.PRODUCTS.find(p => p.id === id); }

function cartTotal() {
  return state.cart.reduce((sum, item) => {
    const p = findProduct(item.id);
    return p ? sum + p.price * item.qty : sum;
  }, 0);
}
function cartCount() {
  return state.cart.reduce((sum, i) => sum + i.qty, 0);
}

function renderCart() {
  if (state.cart.length === 0) {
    cartBody.innerHTML = `
      <div style="text-align:center;padding:40px 10px;color:var(--muted)">
        <div style="font-size:48px;margin-bottom:12px">🛒</div>
        <p>Keranjang masih kosong.</p>
        <p style="font-size:13px">Yuk pilih aplikasi premium favoritmu!</p>
      </div>`;
  } else {
    cartBody.innerHTML = state.cart.map(item => {
      const p = findProduct(item.id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <div class="ci-cover" style="background:${p.color}">${p.initials}</div>
          <div class="ci-info">
            <b>${p.name}</b>
            <span>${formatRp(p.price)}</span>
          </div>
          <div class="qty">
            <button data-act="dec" data-id="${p.id}">−</button>
            <span>${item.qty}</span>
            <button data-act="inc" data-id="${p.id}">+</button>
          </div>
          <button class="ci-remove" data-act="rm" data-id="${p.id}" aria-label="Hapus">✕</button>
        </div>`;
    }).join('');
  }

  cartCountEl.textContent = cartCount();
  cartTotalEl.textContent = formatRp(cartTotal());
  cartCountEl.style.display = cartCount() > 0 ? 'grid' : 'none';
}

function addToCart(id) {
  const existing = state.cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  showToast(`✓ ${findProduct(id).name} ditambahkan`);
}

function changeQty(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

// Cart event delegation
productsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-to-cart');
  if (btn) {
    addToCart(btn.dataset.id);
    openCart();
  }
});

cartBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const { act, id } = btn.dataset;
  if (act === 'inc') changeQty(id, 1);
  else if (act === 'dec') changeQty(id, -1);
  else if (act === 'rm') removeFromCart(id);
});

// Drawer open/close
function openCart() {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.add('show');
  cartDrawer.setAttribute('aria-hidden', 'false');
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.remove('show');
  cartDrawer.setAttribute('aria-hidden', 'true');
}
$('#openCart').addEventListener('click', openCart);
$('#closeCart').addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });

// ---------- CHECKOUT VIA WHATSAPP ----------
$('#checkoutBtn').addEventListener('click', () => {
  if (state.cart.length === 0) {
    showToast('Keranjang masih kosong.');
    return;
  }
  const lines = state.cart.map((item, idx) => {
    const p = findProduct(item.id);
    return `${idx + 1}. ${p.name} — ${item.qty} × ${formatRp(p.price)} = ${formatRp(p.price * item.qty)}`;
  }).join('%0A');

  const total = formatRp(cartTotal());
  const msg =
    `Halo ${SHOP.name}, saya mau order:%0A%0A` +
    `${lines}%0A%0A` +
    `*Total: ${total}*%0A%0A` +
    `Mohon info pembayarannya. Terima kasih!`;

  const url = `https://wa.me/${SHOP.whatsapp}?text=${msg}`;
  window.open(url, '_blank');
});

// ---------- TOAST ----------
const toastEl = $('#toast');
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

// ---------- HAMBURGER (MOBILE NAV) ----------
$('#hamburger').addEventListener('click', () => {
  const links = $('.nav-links');
  const isOpen = links.style.display === 'flex';
  if (isOpen) {
    links.style.display = '';
  } else {
    Object.assign(links.style, {
      display: 'flex',
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      flexDirection: 'column',
      background: 'var(--bg-2)',
      padding: '20px',
      borderBottom: '1px solid var(--line)',
      gap: '14px'
    });
  }
});
$$('.nav-links a').forEach(a => a.addEventListener('click', () => {
  const links = $('.nav-links');
  if (window.innerWidth <= 980) links.style.display = '';
}));

// ---------- INIT ----------
$('#year').textContent = new Date().getFullYear();
renderProducts();
renderCart();

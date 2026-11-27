const STORAGE_KEYS = { THEME: 'nexus_theme', CART: 'nexus_cart', FAVS: 'nexus_favs', USER: 'nexus_user', USERS_DB: 'nexus_users_db', REVIEWS: 'nexus_reviews' };
let CATALOGO_PRODUCTOS = [];

async function loadProductos() {
  if (CATALOGO_PRODUCTOS.length > 0) return CATALOGO_PRODUCTOS;
  try {
    const res = await fetch('data/productos.json');
    if (res.ok) CATALOGO_PRODUCTOS = await res.json();
  } catch (err) { console.warn(err); }
  return CATALOGO_PRODUCTOS;
}

function formatMXN(amount) { return '$' + Number(amount).toLocaleString('es-MX') + ' MXN'; }

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

function initTheme() {
  if (localStorage.getItem(STORAGE_KEYS.THEME) === 'dark') document.documentElement.classList.add('dark');
  updateThemeButton();
}
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
  updateThemeButton();
}
function updateThemeButton() {
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.textContent = document.documentElement.classList.contains('dark') ? '☀️ Claro' : '🌙 Oscuro';
}

function getCart() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]'); }
function saveCart(cart) { localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart)); updateBadges(); }
function addToCart(productId, qty = 1) {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === Number(productId));
  if (idx >= 0) cart[idx].qty += qty; else cart.push({ id: Number(productId), qty });
  saveCart(cart);
  const currentQty = cart.find(i => i.id === Number(productId)).qty;
  showToast(`✓ Agregado al carrito (${currentQty} en bolsa)`);
  document.querySelectorAll(`[data-add-btn="${productId}"]`).forEach(btn => {
    btn.classList.remove('btn-primary'); btn.classList.add('btn-success');
    btn.textContent = `✓ En carrito (${currentQty})`;
  });
}

function getFavs() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVS) || '[]'); }
function toggleFav(productId) {
  let favs = getFavs();
  const id = Number(productId);
  if (favs.includes(id)) { favs = favs.filter(f => f !== id); showToast('Eliminado de favoritos'); }
  else { favs.push(id); showToast('❤️ Guardado en favoritos'); }
  localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(favs));
  updateBadges();
  document.querySelectorAll(`[data-fav-btn="${id}"]`).forEach(btn => { btn.textContent = favs.includes(id) ? '❤️' : '🤍'; });
}

function updateBadges() {
  const cartBadge = document.getElementById('cart-badge');
  const favBadge = document.getElementById('fav-badge');
  if (cartBadge) cartBadge.textContent = getCart().reduce((acc, i) => acc + i.qty, 0);
  if (favBadge) favBadge.textContent = getFavs().length;
}

function getCurrentUser() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null'); }
function updateAuthUI() {
  const user = getCurrentUser();
  const authBtn = document.getElementById('auth-btn');
  if (!authBtn) return;
  if (user) {
    authBtn.textContent = `👤 ${user.name.split(' ')[0]} (Salir)`;
    authBtn.onclick = () => { localStorage.removeItem(STORAGE_KEYS.USER); updateAuthUI(); showToast('Sesión cerrada'); if (typeof renderCarritoPage === 'function') renderCarritoPage(); };
  } else {
    authBtn.textContent = 'Iniciar sesión';
    authBtn.onclick = () => openAuthModal();
  }
}

let authMode = 'login';
function openAuthModal(mode = 'login') {
  authMode = mode;
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  document.getElementById('auth-title').textContent = mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta Nueva';
  document.getElementById('auth-name-group').style.display = mode === 'register' ? 'block' : 'none';
  document.getElementById('auth-submit-btn').textContent = mode === 'login' ? 'Entrar a mi cuenta' : 'Registrarme y entrar';
  document.getElementById('auth-switch-text').innerHTML = mode === 'login'
    ? '¿Nuevo usuario? <a href="#" style="color:var(--primary);font-weight:700;" onclick="event.preventDefault();openAuthModal(\'register\')">Crear cuenta</a>'
    : '¿Ya tienes cuenta? <a href="#" style="color:var(--primary);font-weight:700;" onclick="event.preventDefault();openAuthModal(\'login\')">Iniciar sesión</a>';
  modal.classList.add('open');
}
function closeAuthModal() { const m = document.getElementById('auth-modal'); if (m) m.classList.remove('open'); }
function handleAuthSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim().toLowerCase();
  const pass = document.getElementById('auth-pass').value.trim();
  const nameInput = document.getElementById('auth-name').value.trim();
  if (!email || pass.length < 4) { showToast('Ingresa correo y contraseña (mín. 4 caracteres)'); return; }
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS_DB) || '[]');
  if (authMode === 'register') {
    if (!nameInput) { showToast('Ingresa tu nombre completo'); return; }
    const nu = { name: nameInput, email, pass };
    users.push(nu);
    localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: nu.name, email: nu.email }));
  } else {
    const found = users.find(u => u.email === email && u.pass === pass);
    const uObj = found ? { name: found.name, email: found.email } : { name: email.split('@')[0], email };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(uObj));
  }
  closeAuthModal(); updateAuthUI();
  if (typeof renderCarritoPage === 'function') renderCarritoPage();
}

function renderProductCard(prod) {
  const isFav = getFavs().includes(prod.id);
  const cartItem = getCart().find(i => i.id === prod.id);
  return `
    <article class="product-card">
      <div class="product-card-img">
        <button class="fav-toggle" data-fav-btn="${prod.id}" onclick="toggleFav(${prod.id})">${isFav ? '❤️' : '🤍'}</button>
        <a href="producto.html?id=${prod.id}"><img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy"></a>
      </div>
      <div class="product-card-body">
        <span class="category-tag">${prod.categoria} · ⭐ ${prod.rating}</span>
        <a href="producto.html?id=${prod.id}" class="product-title">${prod.nombre}</a>
        <p style="font-size:0.85rem;color:var(--text-muted);">${prod.descripcion}</p>
        <div class="product-footer">
          <span class="price">${formatMXN(prod.precio)}</span>
          <button class="btn ${cartItem ? 'btn-success' : 'btn-primary'}" data-add-btn="${prod.id}" onclick="addToCart(${prod.id})">${cartItem ? `✓ En carrito (${cartItem.qty})` : '+ Agregar'}</button>
        </div>
      </div>
    </article>`;
}

document.addEventListener('DOMContentLoaded', () => { initTheme(); updateBadges(); updateAuthUI(); });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('SW registrado:', reg.scope))
      .catch(err => console.error('Error SW:', err));
  });
}

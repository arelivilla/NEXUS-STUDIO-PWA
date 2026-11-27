let cachedProducts = [];
function updateQty(id, d) { const c = getCart(); const i = c.findIndex(x => x.id === id); if (i < 0) return; c[i].qty += d; if (c[i].qty <= 0) c.splice(i, 1); saveCart(c); renderCarritoPage(); }
function removeFromCart(id) { saveCart(getCart().filter(x => x.id !== id)); renderCarritoPage(); }
function renderCarritoPage() {
  const listEl = document.getElementById('cart-items-list');
  const sumEl = document.getElementById('cart-summary');
  const favEl = document.getElementById('favorites-grid');
  if (!listEl) return;
  const cart = getCart(); let sub = 0;
  listEl.innerHTML = cart.length ? cart.map(it => {
    const p = cachedProducts.find(x => x.id === it.id); if (!p) return '';
    sub += p.precio * it.qty;
    return `<div class="cart-item"><div><strong>${p.nombre}</strong><div>${formatMXN(p.precio)}</div></div><div style="display:flex;align-items:center;gap:0.4rem;"><button class="icon-btn" onclick="updateQty(${p.id},-1)">-</button><strong>${it.qty}</strong><button class="icon-btn" onclick="updateQty(${p.id},1)">+</button><strong>${formatMXN(p.precio*it.qty)}</strong><button class="icon-btn" onclick="removeFromCart(${p.id})">✕</button></div></div>`;
  }).join('') : '<div class="summary-box"><h3>Tu carrito está vacío</h3><a href="catalogo.html" class="btn btn-primary" style="margin-top:0.75rem;">Ir al Catálogo</a></div>';
  const ship = sub === 0 ? 0 : (sub >= 1500 ? 0 : 99);
  const user = getCurrentUser();
  if (sumEl) sumEl.innerHTML = `<h3>Resumen</h3><p>Subtotal: ${formatMXN(sub)}</p><p>Envío: ${ship === 0 ? 'Gratis' : formatMXN(ship)}</p><h3 style="margin:0.75rem 0;">Total: ${formatMXN(sub + ship)}</h3><button class="btn btn-primary" style="width:100%;" ${!cart.length ? 'disabled' : ''} onclick="initiateCheckout()">${user ? 'Pagar con tarjeta' : 'Iniciar sesión y comprar'}</button>`;
  if (favEl) { const favs = cachedProducts.filter(p => getFavs().includes(p.id)); favEl.innerHTML = favs.length ? favs.map(renderProductCard).join('') : '<p style="color:var(--text-muted);">Sin favoritos aún.</p>'; }
}
function initiateCheckout() { if (!getCart().length) return; if (!getCurrentUser()) { openAuthModal('login'); return; } document.getElementById('card-holder').value = getCurrentUser().name; document.getElementById('payment-modal').classList.add('open'); }
function closePaymentModal() { document.getElementById('payment-modal').classList.remove('open'); }
function handlePaymentSubmit(e) { e.preventDefault(); saveCart([]); closePaymentModal(); renderCarritoPage(); showToast('🎉 ¡Pago aprobado!'); }
document.addEventListener('DOMContentLoaded', async () => { cachedProducts = await loadProductos(); renderCarritoPage(); });

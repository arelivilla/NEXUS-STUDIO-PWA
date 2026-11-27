let currentProduct = null, uploadedReviewPhotos = [];
function getReviewsStore() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '{}'); }
function saveReviewsStore(d) { localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(d)); }
function getProductReviews(id) {
  const s = getReviewsStore();
  if (!s[id]) { s[id] = [{ id: 'rev-1', author: 'Carlos Mendoza', rating: 5, text: 'Excelente calidad y envío rápido.', date: 'Hace 3 días', likes: 8, liked: false, photos: ['img/p1.svg'] }]; saveReviewsStore(s); }
  return s[id];
}
function toggleReviewLike(pid, rid) {
  const s = getReviewsStore(); const list = getProductReviews(pid); const r = list.find(x => x.id === rid);
  if (r) { r.liked = !r.liked; r.likes += r.liked ? 1 : -1; s[pid] = list; saveReviewsStore(s); renderReviews(pid); }
}
function handlePhotoUpload(e) {
  uploadedReviewPhotos = [];
  const prev = document.getElementById('photo-preview'); prev.innerHTML = '';
  Array.from(e.target.files || []).slice(0, 3).forEach(f => {
    const rd = new FileReader();
    rd.onload = ev => { uploadedReviewPhotos.push(ev.target.result); const im = document.createElement('img'); im.src = ev.target.result; im.style.width = '64px'; im.style.height = '64px'; prev.appendChild(im); };
    rd.readAsDataURL(f);
  });
}
function submitReview(e, pid) {
  e.preventDefault();
  const text = document.getElementById('rev-text').value.trim();
  if (!text || !uploadedReviewPhotos.length) { showToast('Escribe comentario y sube al menos 1 foto'); return; }
  const s = getReviewsStore(); const list = getProductReviews(pid);
  list.unshift({ id: 'rev-' + Date.now(), author: getCurrentUser()?.name || document.getElementById('rev-author').value.trim() || 'Cliente', rating: Number(document.getElementById('rev-rating').value), text, date: 'Ahora', likes: 0, liked: false, photos: [...uploadedReviewPhotos] });
  s[pid] = list; saveReviewsStore(s); uploadedReviewPhotos = []; document.getElementById('review-form').reset(); document.getElementById('photo-preview').innerHTML = ''; renderReviews(pid);
}
function renderReviews(pid) {
  const c = document.getElementById('reviews-list'); if (!c) return;
  c.innerHTML = getProductReviews(pid).map(r => `<div class="review-card"><strong>${r.author} · ${'⭐'.repeat(r.rating)}</strong><p>${r.text}</p><div class="review-photos">${(r.photos||[]).map(x=>`<img src="${x}">`).join('')}</div><button class="icon-btn" style="margin-top:0.5rem;" onclick="toggleReviewLike(${pid},'${r.id}')">👍 Útil (${r.likes})</button></div>`).join('');
}
document.addEventListener('DOMContentLoaded', async () => {
  const dc = document.getElementById('product-detail-container'); if (!dc) return;
  const prods = await loadProductos();
  const id = Number(new URLSearchParams(window.location.search).get('id')) || 1;
  currentProduct = prods.find(p => p.id === id) || prods[0];
  dc.innerHTML = `<div class="detail-gallery"><img src="${currentProduct.imagen}" style="max-height:260px;"></div><div><span class="category-tag">${currentProduct.categoria} · ⭐ ${currentProduct.rating}</span><h1 style="margin:0.5rem 0;">${currentProduct.nombre}</h1><div class="price" style="font-size:1.6rem;color:var(--primary);margin-bottom:1rem;">${formatMXN(currentProduct.precio)}</div><p style="color:var(--text-muted);margin-bottom:1rem;">${currentProduct.descripcion}</p><ul style="padding-left:1.25rem;margin-bottom:1.5rem;">${currentProduct.especificaciones.map(s=>`<li>${s}</li>`).join('')}</ul><button class="btn btn-primary" data-add-btn="${currentProduct.id}" onclick="addToCart(${currentProduct.id})">+ Agregar al carrito</button></div>`;
  renderReviews(currentProduct.id);
  const rc = document.getElementById('related-products');
  if (rc) rc.innerHTML = prods.filter(p => p.categoria === currentProduct.categoria && p.id !== currentProduct.id).slice(0, 4).map(renderProductCard).join('');
});

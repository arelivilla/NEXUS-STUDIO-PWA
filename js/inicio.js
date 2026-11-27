document.addEventListener('DOMContentLoaded', async () => {
  const c = document.getElementById('featured-products');
  if (!c) return;
  const p = await loadProductos();
  c.innerHTML = p.filter(x => x.destacado).slice(0, 4).map(renderProductCard).join('');
});

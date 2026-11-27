let allProducts = [];
function applyFilters() {
  const search = (document.getElementById('filter-search')?.value || '').toLowerCase().trim();
  const category = document.getElementById('filter-category')?.value || 'Todas';
  const maxPrice = Number(document.getElementById('filter-price')?.value || 4000);
  const sortBy = document.getElementById('filter-sort')?.value || 'featured';
  const pl = document.getElementById('price-val');
  if (pl) pl.textContent = formatMXN(maxPrice);
  let filtered = allProducts.filter(p => (category === 'Todas' || p.categoria === category) && p.precio <= maxPrice && (p.nombre.toLowerCase().includes(search) || p.descripcion.toLowerCase().includes(search)));
  if (sortBy === 'price-asc') filtered.sort((a, b) => a.precio - b.precio);
  if (sortBy === 'price-desc') filtered.sort((a, b) => b.precio - a.precio);
  if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
  const cnt = document.getElementById('results-count');
  if (cnt) cnt.textContent = `${filtered.length} producto(s)`;
  const g = document.getElementById('catalog-grid');
  if (g) g.innerHTML = filtered.length ? filtered.map(renderProductCard).join('') : '<p>Sin resultados.</p>';
}
function resetFilters() {
  document.getElementById('filter-search').value = '';
  document.getElementById('filter-category').value = 'Todas';
  document.getElementById('filter-price').value = 4000;
  document.getElementById('filter-sort').value = 'featured';
  applyFilters();
}
document.addEventListener('DOMContentLoaded', async () => {
  allProducts = await loadProductos();
  const cat = new URLSearchParams(window.location.search).get('categoria');
  if (cat && document.getElementById('filter-category')) document.getElementById('filter-category').value = cat;
  applyFilters();
});

document.addEventListener('DOMContentLoaded', () => {
  const p = product(new URLSearchParams(location.search).get('id'));
  const root = $('#product-detail');
  if (!p) {
    root.innerHTML =
      '<h1>Painting not found</h1><a class="btn" href="categories.html">Browse collections</a>';
    return;
  }

  document.title = p.name + ' — Artistry';
  root.innerHTML = `
    <a class="text-link reveal" href="category.html?cat=${p.category}">← ${p.categoryName}</a>
    <div class="product-detail reveal">
      <img src="${p.image}" alt="${p.name}">
      <div class="product-info">
        <p class="eyebrow">${p.categoryName}</p>
        <h1>${p.name}</h1>
        <div class="price">${money(p.price)}</div>
        <p>${p.description}</p>
        <p><b>Medium:</b> ${p.material}<br><b>Size:</b> ${p.size}</p>
        <label>Quantity <input id="qty" class="qty" type="number" min="1" max="10" value="1"></label>
        <br>
        <button id="add" class="btn">Add to bag ↗</button>
        <button id="wish" class="btn btn-light">
          ${read('art-wishlist').includes(p.id) ? '♥ Saved' : '♡ Add to wishlist'}
        </button>
        <p id="notice" role="status"></p>
      </div>
    </div>`;

  $('#add').onclick = () => {
    const qty = Math.max(1, Math.min(10, Number($('#qty').value) || 1));
    addCart(p.id, qty);
    $('#notice').textContent = 'Added to your bag.';
  };
  $('#wish').onclick = () => {
    const active = toggleWish(p.id);
    $('#wish').textContent = active ? '♥ Saved' : '♡ Add to wishlist';
  };
  setupReveals(root);
});

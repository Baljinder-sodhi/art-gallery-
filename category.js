document.addEventListener('DOMContentLoaded', () => {
  const slug = new URLSearchParams(location.search).get('cat');
  const cat = STORE_DATA.categories.find(c => c.slug === slug);
  $('#category-title').textContent = cat?.name || 'All Paintings';
  $('#category-description').textContent =
    cat?.description || 'Browse the complete collection of original artworks.';
  document.title = (cat?.name || 'All Paintings') + ' — Artistry';

  let shown = 8;

  function render() {
    const query = $('#search').value.toLowerCase();
    const sort = $('#sort').value;
    let list = STORE_DATA.products.filter(p =>
      (!cat || p.category === slug) &&
      (p.name.toLowerCase().includes(query) ||
       p.categoryName.toLowerCase().includes(query))
    );

    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    if (sort === 'high') list.sort((a, b) => b.price - a.price);
    if (sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));

    $('#product-list').innerHTML =
      list.slice(0, shown).map(card).join('') ||
      '<p class="empty">No paintings found. Try another search.</p>';
    $('#load-more').hidden = shown >= list.length;
    wireWishes($('#product-list'));
    setupReveals($('#product-list'));
    setupTilt($('#product-list'));
  }

  $('#search').addEventListener('input', () => {
    shown = 8;
    render();
  });
  $('#sort').addEventListener('change', render);
  $('#load-more').addEventListener('click', () => {
    shown += 8;
    render();
  });
  render();
});

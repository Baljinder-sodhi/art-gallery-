const $ = (s, r = document) => r.querySelector(s);
const money = n => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
}).format(n);
const read = k => {
  try { return JSON.parse(localStorage.getItem(k) || '[]'); }
  catch { return []; }
};
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const product = id => STORE_DATA.products.find(p => p.id === Number(id));

function counts() {
  if ($('#cart-count')) {
    $('#cart-count').textContent = read('art-cart').reduce((sum, item) => sum + item.qty, 0);
  }
  if ($('#wish-count')) $('#wish-count').textContent = read('art-wishlist').length;
}

function toggleWish(id) {
  let wishes = read('art-wishlist');
  wishes = wishes.includes(id) ? wishes.filter(item => item !== id) : [...wishes, id];
  save('art-wishlist', wishes);
  counts();
  return wishes.includes(id);
}

function addCart(id, qty = 1) {
  let cart = read('art-cart');
  let item = cart.find(entry => entry.id === id);
  if (item) item.qty += qty;
  else cart.push({ id, qty });
  save('art-cart', cart);
  counts();
}

function card(p) {
  let wished = read('art-wishlist').includes(p.id);
  return `<article class="product-card reveal">
    <button class="heart-btn" data-wish="${p.id}" aria-label="Toggle wishlist">${wished ? '♥' : '♡'}</button>
    <a class="product-image" href="product.html?id=${p.id}">
      <img loading="lazy" src="${p.image}" alt="${p.name}">
    </a>
    <a href="product.html?id=${p.id}"><h3>${p.name}</h3></a>
    <p>${p.categoryName}</p>
    <div class="price">${money(p.price)}</div>
  </article>`;
}

function wireWishes(root = document) {
  root.querySelectorAll('[data-wish]').forEach(button => {
    button.addEventListener('click', () => {
      let active = toggleWish(Number(button.dataset.wish));
      button.textContent = active ? '♥' : '♡';
    });
  });
}

function setupTheme() {
  const savedTheme = localStorage.getItem('art-theme');
  if (savedTheme === 'midnight') document.documentElement.dataset.theme = 'midnight';

  const headerActions = $('.header-actions');
  if (!headerActions) return;

  const button = document.createElement('button');
  button.className = 'theme-toggle';
  button.type = 'button';
  button.setAttribute('aria-label', 'Switch color theme');
  button.textContent = document.documentElement.dataset.theme === 'midnight' ? '☀' : '◐';
  headerActions.prepend(button);

  button.addEventListener('click', () => {
    const midnight = document.documentElement.dataset.theme !== 'midnight';
    document.documentElement.dataset.theme = midnight ? 'midnight' : '';
    localStorage.setItem('art-theme', midnight ? 'midnight' : 'atelier');
    button.textContent = midnight ? '☀' : '◐';
  });
}

function setupReveals(root = document) {
  const items = root.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(item => item.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(item);
  });
}

function setupTilt(root = document) {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  root.querySelectorAll('.category-card, .product-card').forEach(cardElement => {
    cardElement.addEventListener('mousemove', event => {
      const rect = cardElement.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      cardElement.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${y * -5}deg) translateY(-4px)`;
    });
    cardElement.addEventListener('mouseleave', () => {
      cardElement.style.transform = '';
    });
  });
}

function setupHeroDepth() {
  const hero = $('.hero');
  const art = $('.hero-art');
  if (!hero || !art || !window.matchMedia('(pointer: fine)').matches) return;

  hero.addEventListener('mousemove', event => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    art.querySelector('img').style.transform =
      `rotateY(${x * 7 - 3}deg) rotateX(${y * -5 + 1}deg)`;
  });
  hero.addEventListener('mouseleave', () => {
    art.querySelector('img').style.transform = '';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupTheme();
  counts();

  $('.menu-toggle')?.addEventListener('click', () =>
    $('.site-header nav')?.classList.toggle('open')
  );

  let homeCats = $('#home-categories');
  if (homeCats) {
    homeCats.innerHTML = STORE_DATA.categories.slice(0, 8).map(c =>
      `<a class="category-card reveal" href="category.html?cat=${c.slug}">
        <img loading="lazy" src="${c.image}" alt="${c.name}">
        <span>${c.name}</span>
      </a>`
    ).join('');
  }

  let allCats = $('#category-list');
  if (allCats) {
    allCats.innerHTML = STORE_DATA.categories.map(c =>
      `<a class="category-card reveal" href="category.html?cat=${c.slug}">
        <img loading="lazy" src="${c.image}" alt="${c.name}">
        <span>${c.name}</span>
      </a>`
    ).join('');
  }

  let featured = $('#featured-products');
  if (featured) {
    featured.innerHTML = STORE_DATA.products.slice(0, 8).map(card).join('');
    wireWishes(featured);
  }

  document.querySelectorAll('.section-heading, .intro, .quote-band, .contact')
    .forEach(element => element.classList.add('reveal'));

  setupReveals();
  setupTilt();
  setupHeroDepth();
});

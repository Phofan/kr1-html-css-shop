function buildResponsivePicture(item) {
  const picture = document.createElement('picture');

  const source = document.createElement('source');
  source.type = 'image/webp';
  source.srcset = `images/${item.image}-360.webp 360w, images/${item.image}-480.webp 480w, images/${item.image}-690.webp 690w`;
  source.sizes = '(max-width: 1023px) 50vw, 33vw';

  const img = document.createElement('img');
  img.className = 'product-card__image';
  img.src = `images/${item.image}-690.jpg`;
  img.srcset = `images/${item.image}-360.jpg 360w, images/${item.image}-480.jpg 480w, images/${item.image}-690.jpg 690w`;
  img.sizes = '(max-width: 1023px) 50vw, 33vw';
  img.width = 690;
  img.height = item.imageHeight || 690;
  img.loading = 'lazy';
  img.alt = item.imageAlt;

  picture.append(source, img);
  return picture;
}

function createCatalogCard(item) {
  const card = document.createElement('article');
  card.className = 'product-card';
  if (item.badgeType) {
    card.classList.add(`product-card--${item.badgeType}`);
  }

  if (item.badge) {
    const badge = document.createElement('span');
    badge.className = 'product-card__badge';
    if (item.badgeType === 'discount' || item.badgeType === 'new') {
      badge.classList.add(`product-card__badge--${item.badgeType}`);
    }
    badge.textContent = item.badge;
    card.appendChild(badge);
  }

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.className = 'fav-btn';
  favBtn.setAttribute('data-fav-id', String(item.id));
  const isFav = typeof isFavoriteProduct === 'function' && isFavoriteProduct(item.id);
  favBtn.setAttribute('aria-pressed', String(isFav));
  favBtn.setAttribute('aria-label', isFav ? `Убрать ${item.title} из избранного` : `Добавить ${item.title} в избранное`);
  favBtn.classList.toggle('fav-btn--active', isFav);
  favBtn.textContent = isFav ? '♥' : '♡';
  card.appendChild(favBtn);

  const cmpBtn = document.createElement('button');
  cmpBtn.type = 'button';
  cmpBtn.className = 'compare-btn';
  cmpBtn.setAttribute('data-compare-id', String(item.id));
  const isCmp = typeof isInCompare === 'function' && isInCompare(item.id);
  cmpBtn.setAttribute('aria-pressed', String(isCmp));
  cmpBtn.setAttribute('aria-label', isCmp ? `Убрать ${item.title} из сравнения` : `Добавить ${item.title} к сравнению`);
  cmpBtn.setAttribute('title', isCmp ? 'Убрать из сравнения' : 'Сравнить');
  cmpBtn.classList.toggle('compare-btn--active', isCmp);
  cmpBtn.textContent = isCmp ? '✓' : '⇄';
  card.appendChild(cmpBtn);

  card.appendChild(buildResponsivePicture(item));

  const metaRow = document.createElement('div');
  metaRow.className = 'product-card__meta';
  const catSpan = document.createElement('span');
  catSpan.textContent = item.categoryLabel;
  const rateSpan = document.createElement('span');
  rateSpan.className = 'product-card__rating';
  rateSpan.textContent = `★ ${item.rating.toFixed(1)}`;
  metaRow.append(catSpan, rateSpan);

  const title = document.createElement('h3');
  title.className = 'product-card__title';
  title.textContent = item.title;

  const desc = document.createElement('p');
  desc.className = 'product-card__description';
  desc.textContent = item.description;

  const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
  const priceWrap = document.createElement('div');
  priceWrap.className = 'product-card__price-row';

  const price = document.createElement('p');
  price.className = 'product-card__price';
  price.textContent = formatPrice(finalPrice);
  priceWrap.appendChild(price);

  if (item.discountPercent > 0) {
    const oldPrice = document.createElement('span');
    oldPrice.className = 'product-card__old-price';
    oldPrice.textContent = formatPrice(item.price);
    priceWrap.appendChild(oldPrice);
  }

  const actions = document.createElement('div');
  actions.className = 'product-card__actions';

  if (item.isAvailable) {
    const cartBtn = document.createElement('button');
    cartBtn.type = 'button';
    cartBtn.className = 'button button--primary';
    cartBtn.setAttribute('data-add-cart', String(item.id));
    cartBtn.textContent = 'В корзину';

    const detailsLink = document.createElement('a');
    detailsLink.className = 'button button--secondary';
    detailsLink.href = `product.html?id=${item.id}`;
    detailsLink.textContent = 'Подробнее';

    actions.append(cartBtn, detailsLink);
  } else {
    const outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.className = 'button button--primary button--disabled';
    outBtn.disabled = true;
    outBtn.textContent = 'Нет в наличии';
    actions.appendChild(outBtn);
  }

  card.append(metaRow, title, desc, priceWrap, actions);
  return card;
}

function initCatalog() {
  const grid = document.getElementById('catalog-grid');
  if (!grid || typeof products === 'undefined') return;

  const form = document.getElementById('catalog-filters-form');
  const searchInput = document.getElementById('catalog-search');
  const categoryChecks = Array.from(document.querySelectorAll('input[name="category"]'));
  const priceFromInput = document.getElementById('price-from');
  const priceToInput = document.getElementById('price-to');
  const onlyAvailableCheck = document.getElementById('only-available');
  const onlyFavoritesCheck = document.getElementById('only-favorites');
  const sortSelect = document.getElementById('catalog-sort');
  const resetBtn = document.getElementById('filters-reset');
  const countLabel = document.getElementById('catalog-count');
  const emptyBox = document.getElementById('catalog-empty');

  function applyCatalogState() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const selectedCategories = categoryChecks
      .filter((cb) => cb.checked && cb.value !== 'all')
      .map((cb) => cb.value);

    const minRaw = priceFromInput?.value.trim() || '';
    const maxRaw = priceToInput?.value.trim() || '';
    const minPrice = minRaw !== '' && Number.isFinite(Number(minRaw)) ? Number(minRaw) : 0;
    const maxPrice = maxRaw !== '' && Number.isFinite(Number(maxRaw)) ? Number(maxRaw) : Infinity;

    const onlyAvailable = Boolean(onlyAvailableCheck?.checked);
    const onlyFavorites = Boolean(onlyFavoritesCheck?.checked);
    const sortMode = sortSelect?.value || 'default';

    const filtered = products
      .filter((item) => {
        const effectivePrice = calculateFinalPrice(item.price, item.discountPercent);
        const matchesQuery =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.categoryLabel.toLowerCase().includes(query);

        const matchesCategory =
          selectedCategories.length === 0 || selectedCategories.includes(item.category);

        const matchesPrice = effectivePrice >= minPrice && effectivePrice <= maxPrice;
        const matchesAvail = !onlyAvailable || item.isAvailable;
        const matchesFav =
          !onlyFavorites || (typeof isFavoriteProduct === 'function' && isFavoriteProduct(item.id));

        return matchesQuery && matchesCategory && matchesPrice && matchesAvail && matchesFav;
      })
      .slice()
      .sort((a, b) => {
        const priceA = calculateFinalPrice(a.price, a.discountPercent);
        const priceB = calculateFinalPrice(b.price, b.discountPercent);
        if (sortMode === 'price-asc') return priceA - priceB;
        if (sortMode === 'price-desc') return priceB - priceA;
        if (sortMode === 'rating-desc') return b.rating - a.rating;
        if (sortMode === 'title-asc') return a.title.localeCompare(b.title, 'ru');
        return a.id - b.id;
      });

    grid.replaceChildren(...filtered.map(createCatalogCard));

    if (countLabel) {
      countLabel.textContent = `Найдено: ${filtered.length} из ${products.length}`;
    }
    if (emptyBox) {
      emptyBox.hidden = filtered.length > 0;
    }
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    applyCatalogState();
  });

  searchInput?.addEventListener('input', applyCatalogState);
  categoryChecks.forEach((cb) => cb.addEventListener('change', applyCatalogState));
  priceFromInput?.addEventListener('input', applyCatalogState);
  priceToInput?.addEventListener('input', applyCatalogState);
  onlyAvailableCheck?.addEventListener('change', applyCatalogState);
  onlyFavoritesCheck?.addEventListener('change', applyCatalogState);
  sortSelect?.addEventListener('change', applyCatalogState);

  resetBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    categoryChecks.forEach((cb) => {
      cb.checked = false;
    });
    if (priceFromInput) priceFromInput.value = '';
    if (priceToInput) priceToInput.value = '';
    if (onlyAvailableCheck) onlyAvailableCheck.checked = false;
    if (onlyFavoritesCheck) onlyFavoritesCheck.checked = false;
    if (sortSelect) sortSelect.value = 'default';
    applyCatalogState();
  });

  document.addEventListener('favorites:changed', () => {
    if (onlyFavoritesCheck?.checked) {
      applyCatalogState();
    }
  });

  applyCatalogState();
}

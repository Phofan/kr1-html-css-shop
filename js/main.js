const THEME_STORAGE_KEY = 'shopproject-theme';
const FAV_STORAGE_KEY = 'shopproject-favorites';

function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

function calculateDiscount(price, discountPercent) {
  return (price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

function getProductStatus(item) {
  if (item.isAvailable && item.price > 0) {
    return 'В наличии';
  }
  return 'Нет в наличии';
}

function createProductSummary(item) {
  const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
  const status = getProductStatus(item);
  return `${item.title}: ${formatPrice(finalPrice)} Статус: ${status}.`;
}

function readFavorites() {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(ids));
  } catch (_) {

  }
}

function isFavoriteProduct(productId) {
  return readFavorites().includes(Number(productId));
}

function syncFavoriteButtons() {
  const favs = readFavorites();
  document.querySelectorAll('.fav-btn[data-fav-id]').forEach((btn) => {
    const id = Number(btn.getAttribute('data-fav-id'));
    const active = favs.includes(id);
    btn.classList.toggle('fav-btn--active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.textContent = active ? '♥' : '♡';
  });

  const favCountEl = document.getElementById('favorites-count');
  if (favCountEl) {
    favCountEl.textContent = String(favs.length);
  }

  const headerFavBadge = document.getElementById('header-fav-count');
  if (headerFavBadge) {
    headerFavBadge.textContent = String(favs.length);
    headerFavBadge.classList.toggle('icon-badge--active', favs.length > 0);
  }
}

function toggleFavorite(productId) {
  const id = Number(productId);
  const favs = readFavorites();
  const exists = favs.includes(id);
  const next = exists ? favs.filter((item) => item !== id) : [...favs, id];
  saveFavorites(next);
  syncFavoriteButtons();
  document.dispatchEvent(new CustomEvent('favorites:changed'));

  if (typeof showToast === 'function') {
    showToast(exists ? 'Удалено из избранного' : 'Добавлено в избранное');
  }
}

function initFavorites() {
  syncFavoriteButtons();
  document.addEventListener('click', (event) => {
    const btn = event.target.closest('.fav-btn[data-fav-id]');
    if (!btn) return;
    toggleFavorite(btn.getAttribute('data-fav-id'));
  });
}

function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  let fadeTimer = null;

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncButton(theme) {
    if (!toggleBtn) return;
    const isDark = theme === 'dark';
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute('title', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    syncButton(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {

    }
  }

  syncButton(currentTheme());
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof document.startViewTransition !== 'function' || reduceMotion) {
      root.classList.add('theme-smooth-fade');
      applyTheme(nextTheme);
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(() => root.classList.remove('theme-smooth-fade'), 420);
      return;
    }

    const rect = toggleBtn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.classList.add('is-theme-transitioning');
    const transition = document.startViewTransition(() => applyTheme(nextTheme));

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      root.classList.remove('is-theme-transitioning');
    });
  });
}

function initProductDetailPage() {
  const detailCard = document.querySelector('.product-card--detail');
  if (!detailCard || typeof products === 'undefined') return;

  const params = new URLSearchParams(window.location.search);
  const idParam = Number(params.get('id'));
  if (!idParam) return;

  const item = products.find((p) => p.id === idParam);
  if (!item) return;

  const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
  const breadcrumb = document.querySelector('.breadcrumbs__current');
  const titleEl = detailCard.querySelector('.product-card__title');
  const descEl = detailCard.querySelector('.product-card__description');
  const priceEl = detailCard.querySelector('.product-card__price');
  const imgEl = detailCard.querySelector('.product-card__image');
  const sourceEl = detailCard.querySelector('picture source');
  const addBtn = detailCard.querySelector('[data-add-cart]');
  const compareBtn = detailCard.querySelector('[data-compare-id]');

  if (breadcrumb) breadcrumb.textContent = item.title;
  if (titleEl) titleEl.textContent = item.title;
  if (descEl) descEl.textContent = item.description;
  if (priceEl) priceEl.textContent = formatPrice(finalPrice);
  if (sourceEl) {
    sourceEl.srcset = `images/${item.image}-360.webp 360w, images/${item.image}-480.webp 480w, images/${item.image}-690.webp 690w`;
  }
  if (imgEl) {
    imgEl.src = `images/${item.image}-690.jpg`;
    imgEl.srcset = `images/${item.image}-360.jpg 360w, images/${item.image}-480.jpg 480w, images/${item.image}-690.jpg 690w`;
    imgEl.alt = item.imageAlt;
  }
  if (addBtn) {
    addBtn.setAttribute('data-add-cart', String(item.id));
  }
  if (compareBtn) {
    compareBtn.setAttribute('data-compare-id', String(item.id));
  }
}

function runPr15Demo() {
  if (typeof product === 'undefined') return;

  console.log('Файл main.js подключён');
  console.log(`Магазин: ${shopName} (открыт: ${isShopOpen})`);
  console.log('Объект товара:', product);
  console.table(product);

  const discountValue = calculateDiscount(product.price, product.discountPercent);
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  let totalWithDelivery = finalPrice;

  const isFreeDelivery = finalPrice >= freeDeliveryThreshold;
  if (!isFreeDelivery) {
    totalWithDelivery = finalPrice + deliveryPrice;
  }

  const hasDiscount = product.discountPercent > 0 && finalPrice < product.price;
  const isComputers = product.category === 'computers';
  const canBuy = product.isAvailable && product.price !== 0 && isShopOpen;
  const isRecommended = product.rating >= 4.5 || hasDiscount;

  const productStatus = getProductStatus(product);
  const productSummary = createProductSummary(product);

  console.log('Исходная цена:', formatPrice(product.price));
  console.log('Размер скидки:', formatPrice(discountValue));
  console.log('Итоговая цена со скидкой:', formatPrice(finalPrice));
  console.log('Итого с доставкой:', formatPrice(totalWithDelivery));
  console.log('Статус товара:', productStatus);
  console.log('Проверки условий:', {
    hasDiscount,
    isComputers,
    canBuy,
    isRecommended,
    isFreeDelivery,
  });
  console.log('Краткое описание:', productSummary);

  const messageElement = document.querySelector('.js-message');
  const productOutputElement = document.querySelector('.product-output');

  if (messageElement) {
    messageElement.textContent = 'JavaScript подключён корректно.';
  }

  if (productOutputElement) {
    productOutputElement.textContent = [
      productSummary,
      `Базовая цена: ${formatPrice(product.price)} | Скидка ${product.discountPercent}%: -${formatPrice(discountValue)}`,
      `Итого с доставкой: ${formatPrice(totalWithDelivery)} | Доступен к заказу: ${canBuy ? 'да' : 'нет'}`,
    ].join('\n');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  runPr15Demo();
  initProductDetailPage();
  if (typeof initCatalog === 'function') initCatalog();
  if (typeof initCart === 'function') initCart();
  if (typeof initOrderModal === 'function') initOrderModal();
  if (typeof initFormValidation === 'function') initFormValidation();
  initFavorites();
  if (typeof initHeaderFavoritesDrawer === 'function') initHeaderFavoritesDrawer();
  if (typeof initCompareWidget === 'function') initCompareWidget();
  if (typeof initReviewWizards === 'function') initReviewWizards();
  if (typeof initChatWidget === 'function') initChatWidget();
  if (typeof initAccountPage === 'function') initAccountPage();
});

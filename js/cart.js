/* ==========================================================================
   Фича 2 (КР №4): Корзина с localStorage, счётчиком в шапке и страницей cart.html
   ========================================================================== */

const CART_STORAGE_KEY = 'shopproject-cart';
let toastTimerId = null;

function readCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (_) {
    // Игнорируем ограничения localStorage
  }
}

function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'app-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('app-toast--visible');

  window.clearTimeout(toastTimerId);
  toastTimerId = window.setTimeout(() => {
    toast.classList.remove('app-toast--visible');
  }, 2600);
}

function getCartTotalQuantity(cart = readCart()) {
  return cart.reduce((sum, entry) => sum + entry.qty, 0);
}

function updateHeaderCartBadge() {
  const badge = document.getElementById('header-cart-count');
  if (!badge) return;

  const total = getCartTotalQuantity();
  badge.textContent = String(total);
  badge.classList.toggle('cart-badge--active', total > 0);
}

function addToCart(productId) {
  if (typeof products === 'undefined') return;

  const found = products.find((item) => item.id === Number(productId));
  if (!found || !found.isAvailable) return;

  const cart = readCart();
  const existing = cart.find((entry) => entry.id === found.id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: found.id, qty: 1 });
  }

  saveCart(cart);
  updateHeaderCartBadge();
  showToast(`«${found.title}» добавлен в корзину`);
}

function changeCartQuantity(productId, delta) {
  const cart = readCart();
  const entry = cart.find((item) => item.id === Number(productId));
  if (!entry) return;

  entry.qty += delta;
  const updated = cart.filter((item) => item.qty > 0);
  saveCart(updated);
  updateHeaderCartBadge();
  renderCartPage();
}

function removeFromCart(productId) {
  const updated = readCart().filter((item) => item.id !== Number(productId));
  saveCart(updated);
  updateHeaderCartBadge();
  renderCartPage();
  showToast('Товар удалён из корзины');
}

function clearCart() {
  saveCart([]);
  updateHeaderCartBadge();
  renderCartPage();
  showToast('Корзина очищена');
}

function renderCartPage() {
  const listEl = document.getElementById('cart-list');
  const emptyEl = document.getElementById('cart-empty');
  const summaryEl = document.getElementById('cart-summary');
  if (!listEl || !emptyEl || !summaryEl || typeof products === 'undefined') return;

  const cart = readCart();
  listEl.replaceChildren();

  const detailedItems = cart
    .map((entry) => {
      const item = products.find((p) => p.id === entry.id);
      return item ? { ...item, qty: entry.qty } : null;
    })
    .filter(Boolean);

  if (detailedItems.length === 0) {
    emptyEl.hidden = false;
    summaryEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  summaryEl.hidden = false;

  let baseSubtotal = 0;
  let totalDiscount = 0;
  let totalCount = 0;

  detailedItems.forEach((item) => {
    const unitDiscount = calculateDiscount(item.price, item.discountPercent);
    const unitFinal = calculateFinalPrice(item.price, item.discountPercent);
    const lineTotal = unitFinal * item.qty;

    baseSubtotal += item.price * item.qty;
    totalDiscount += unitDiscount * item.qty;
    totalCount += item.qty;

    const row = document.createElement('article');
    row.className = 'cart-item';

    const img = document.createElement('img');
    img.className = 'cart-item__image';
    img.src = `images/${item.image}-360.webp`;
    img.alt = item.imageAlt;
    img.width = 96;
    img.height = 96;

    const info = document.createElement('div');
    info.className = 'cart-item__info';

    const title = document.createElement('h2');
    title.className = 'cart-item__title';
    title.textContent = item.title;

    const meta = document.createElement('p');
    meta.className = 'cart-item__meta';
    meta.textContent =
      item.discountPercent > 0
        ? `${formatPrice(unitFinal)} за шт. (скидка ${item.discountPercent}%)`
        : `${formatPrice(unitFinal)} за шт.`;

    info.append(title, meta);

    const controls = document.createElement('div');
    controls.className = 'cart-item__controls';

    const qtyBox = document.createElement('div');
    qtyBox.className = 'cart-qty';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'cart-qty__btn';
    decBtn.setAttribute('aria-label', `Уменьшить количество ${item.title}`);
    decBtn.textContent = '−';
    decBtn.addEventListener('click', () => changeCartQuantity(item.id, -1));

    const qtyVal = document.createElement('span');
    qtyVal.className = 'cart-qty__value';
    qtyVal.textContent = String(item.qty);

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'cart-qty__btn';
    incBtn.setAttribute('aria-label', `Увеличить количество ${item.title}`);
    incBtn.textContent = '+';
    incBtn.addEventListener('click', () => changeCartQuantity(item.id, 1));

    qtyBox.append(decBtn, qtyVal, incBtn);

    const sumNode = document.createElement('p');
    sumNode.className = 'cart-item__sum';
    sumNode.textContent = formatPrice(lineTotal);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'button button--secondary cart-item__remove';
    removeBtn.textContent = 'Удалить';
    removeBtn.addEventListener('click', () => removeFromCart(item.id));

    controls.append(qtyBox, sumNode, removeBtn);
    row.append(img, info, controls);
    listEl.appendChild(row);
  });

  const finalSubtotal = baseSubtotal - totalDiscount;
  const deliveryCost = finalSubtotal >= freeDeliveryThreshold ? 0 : deliveryPrice;
  const grandTotal = finalSubtotal + deliveryCost;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('cart-count-val', `${totalCount} шт.`);
  setText('cart-subtotal-val', formatPrice(baseSubtotal));
  setText('cart-discount-val', totalDiscount > 0 ? `−${formatPrice(totalDiscount)}` : '0 руб.');
  setText('cart-delivery-val', deliveryCost === 0 ? 'Бесплатно' : formatPrice(deliveryCost));
  setText('cart-total-val', formatPrice(grandTotal));
}

function initCart() {
  updateHeaderCartBadge();
  renderCartPage();

  document.addEventListener('click', (event) => {
    const addBtn = event.target.closest('[data-add-cart]');
    if (!addBtn || addBtn.disabled) return;
    addToCart(addBtn.getAttribute('data-add-cart'));
  });

  const clearBtn = document.getElementById('cart-clear-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearCart);
  }
}

const USER_STORAGE_KEY = 'techmirea-user';
const ORDERS_STORAGE_KEY = 'techmirea-orders';

const DEFAULT_DEMO_ORDERS = [
  {
    id: 'TM-2026-1042',
    date: '02.12.2026',
    topic: 'Ультрабук AirBook 14',
    total: '58 410 руб.',
    status: 'Доставлен',
  },
  {
    id: 'TM-2026-1089',
    date: '08.12.2026',
    topic: 'Наушники Pulse ANC',
    total: '12 665 руб.',
    status: 'Готов к выдаче',
  },
];

function readUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function saveUser(user) {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch (_) {}
}

function readOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const custom = Array.isArray(parsed) ? parsed : [];
    return [...custom, ...DEFAULT_DEMO_ORDERS];
  } catch (_) {
    return DEFAULT_DEMO_ORDERS;
  }
}

function renderAccountFavorites() {
  const container = document.getElementById('account-favorites-list');
  if (!container || typeof products === 'undefined' || typeof readFavorites !== 'function') return;

  const favIds = readFavorites();
  const favItems = products.filter((item) => favIds.includes(item.id));
  container.replaceChildren();

  if (favItems.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'account-empty';
    empty.textContent = 'Список избранного пока пуст — выберите товары в каталоге.';
    container.appendChild(empty);
    return;
  }

  favItems.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'favorites-row';

    const img = document.createElement('img');
    img.className = 'favorites-row__img';
    img.src = `images/${item.image}-360.webp`;
    img.alt = item.imageAlt;
    img.width = 56;
    img.height = 56;

    const info = document.createElement('div');
    info.className = 'favorites-row__info';

    const title = document.createElement('a');
    title.className = 'favorites-row__title';
    title.href = `product.html?id=${item.id}`;
    title.textContent = item.title;

    const price = document.createElement('p');
    price.className = 'favorites-row__price';
    price.textContent = formatPrice(calculateFinalPrice(item.price, item.discountPercent));

    info.append(title, price);

    const actions = document.createElement('div');
    actions.className = 'favorites-row__actions';

    if (item.isAvailable) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'button button--primary favorites-row__btn';
      addBtn.setAttribute('data-add-cart', String(item.id));
      addBtn.textContent = 'В корзину';
      actions.appendChild(addBtn);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'button button--secondary favorites-row__btn';
    delBtn.textContent = 'Убрать';
    delBtn.addEventListener('click', () => {
      toggleFavorite(item.id);
      renderAccountFavorites();
    });

    actions.appendChild(delBtn);
    card.append(img, info, actions);
    container.appendChild(card);
  });
}

function renderAccountOrders() {
  const listEl = document.getElementById('account-orders-list');
  if (!listEl) return;

  const orders = readOrders();
  listEl.replaceChildren();

  orders.forEach((order) => {
    const row = document.createElement('div');
    row.className = 'account-order-row';

    const left = document.createElement('div');
    const num = document.createElement('p');
    num.className = 'account-order-row__id';
    num.textContent = `${order.id} · ${order.date}`;

    const topic = document.createElement('p');
    topic.className = 'account-order-row__title';
    topic.textContent = order.topic;
    left.append(num, topic);

    const right = document.createElement('div');
    right.className = 'account-order-row__right';

    const sum = document.createElement('strong');
    sum.textContent = order.total;

    const status = document.createElement('span');
    status.className = 'account-status';
    status.textContent = order.status;

    right.append(sum, status);
    row.append(left, right);
    listEl.appendChild(row);
  });
}

function initAccountPage() {
  const loginSection = document.getElementById('account-login-section');
  const dashboardSection = document.getElementById('account-dashboard');
  if (!loginSection || !dashboardSection) return;

  const loginForm = document.getElementById('account-login-form');
  const demoBtn = document.getElementById('account-demo-btn');
  const logoutBtn = document.getElementById('account-logout-btn');
  const profileForm = document.getElementById('account-profile-form');

  function renderAccountState() {
    const user = readUser();
    if (!user) {
      loginSection.hidden = false;
      dashboardSection.hidden = true;
      return;
    }

    loginSection.hidden = true;
    dashboardSection.hidden = false;

    const initials = user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'ТМ';

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('account-avatar', initials);
    setText('account-display-name', user.name);
    setText('account-display-email', user.email);
    setText('account-cart-stat', `${typeof getCartTotalQuantity === 'function' ? getCartTotalQuantity() : 0} шт.`);
    setText('account-fav-stat', `${typeof readFavorites === 'function' ? readFavorites().length : 0} шт.`);
    setText('account-orders-stat', `${readOrders().length}`);

    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email');
    const phoneInput = document.getElementById('profile-phone');
    if (nameInput) nameInput.value = user.name || '';
    if (emailInput) emailInput.value = user.email || '';
    if (phoneInput) phoneInput.value = user.phone || '';

    renderAccountOrders();
    renderAccountFavorites();
  }

  loginForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('login-name')?.value.trim() || '';
    const email = document.getElementById('login-email')?.value.trim() || '';
    if (name.length < 2 || !email.includes('@')) {
      if (typeof showToast === 'function') showToast('Укажите корректное имя и e-mail');
      return;
    }

    saveUser({ name, email, phone: '+7 (916) 550-12-34' });
    renderAccountState();
    if (typeof showToast === 'function') showToast(`Добро пожаловать, ${name}`);
  });

  demoBtn?.addEventListener('click', () => {
    saveUser({
      name: 'Матвей Серебрянников',
      email: 'matvei@techmirea.ru',
      phone: '+7 (916) 550-12-34',
    });
    renderAccountState();
    if (typeof showToast === 'function') showToast('Выполнен демо-вход в личный кабинет');
  });

  profileForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const user = {
      name: document.getElementById('profile-name')?.value.trim() || 'Покупатель',
      email: document.getElementById('profile-email')?.value.trim() || 'client@techmirea.ru',
      phone: document.getElementById('profile-phone')?.value.trim() || '',
    };
    saveUser(user);
    renderAccountState();
    if (typeof showToast === 'function') showToast('Данные профиля сохранены');
  });

  logoutBtn?.addEventListener('click', () => {
    saveUser(null);
    renderAccountState();
    if (typeof showToast === 'function') showToast('Вы вышли из личного кабинета');
  });

  document.addEventListener('favorites:changed', renderAccountState);
  renderAccountState();
}

import React, { useState, useEffect, useMemo } from 'react';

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

function getAllProducts() {
  return typeof products !== 'undefined' && Array.isArray(products) ? products : [];
}

function getFavoriteIds() {
  return typeof window.readFavorites === 'function' ? window.readFavorites() : [];
}

function getCartQty() {
  return typeof window.getCartTotalQuantity === 'function' ? window.getCartTotalQuantity() : 0;
}

function formatRub(item) {
  const finalPrice =
    typeof window.calculateFinalPrice === 'function'
      ? window.calculateFinalPrice(item.price, item.discountPercent)
      : item.price;
  return typeof window.formatPrice === 'function'
    ? window.formatPrice(finalPrice)
    : `${finalPrice.toLocaleString('ru-RU')} руб.`;
}

export default function AccountApp() {
  const [user, setUser] = useState(readUser);
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [profileName, setProfileName] = useState(() => readUser()?.name || '');
  const [profileEmail, setProfileEmail] = useState(() => readUser()?.email || '');
  const [profilePhone, setProfilePhone] = useState(() => readUser()?.phone || '');
  const [favIds, setFavIds] = useState(getFavoriteIds);
  const [cartQty, setCartQty] = useState(getCartQty);
  const [orders] = useState(readOrders);

  useEffect(() => {
    const syncFav = () => setFavIds(getFavoriteIds());
    const syncCart = () => setCartQty(getCartQty());
    document.addEventListener('favorites:changed', syncFav);
    document.addEventListener('cart:changed', syncCart);
    return () => {
      document.removeEventListener('favorites:changed', syncFav);
      document.removeEventListener('cart:changed', syncCart);
    };
  }, []);

  const favItems = useMemo(() => {
    return getAllProducts().filter((item) => favIds.includes(item.id));
  }, [favIds]);

  const initials = useMemo(() => {
    if (!user?.name) return 'ТМ';
    return (
      user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('') || 'ТМ'
    );
  }, [user]);

  function applyUser(nextUser) {
    saveUser(nextUser);
    setUser(nextUser);
    setProfileName(nextUser?.name || '');
    setProfileEmail(nextUser?.email || '');
    setProfilePhone(nextUser?.phone || '');
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    const cleanName = loginName.trim();
    const cleanEmail = loginEmail.trim();
    if (cleanName.length < 2 || !cleanEmail.includes('@')) {
      if (typeof window.showToast === 'function') {
        window.showToast('Укажите корректное имя и e-mail');
      }
      return;
    }

    applyUser({ name: cleanName, email: cleanEmail, phone: '+7 (916) 550-12-34' });
    if (typeof window.showToast === 'function') {
      window.showToast(`Добро пожаловать, ${cleanName}`);
    }
  }

  function handleDemoLogin() {
    applyUser({
      name: 'Матвей Серебрянников',
      email: 'matvei@techmirea.ru',
      phone: '+7 (916) 550-12-34',
    });
    if (typeof window.showToast === 'function') {
      window.showToast('Выполнен демо-вход в личный кабинет');
    }
  }

  function handleProfileSave(event) {
    event.preventDefault();
    applyUser({
      name: profileName.trim() || 'Покупатель',
      email: profileEmail.trim() || 'client@techmirea.ru',
      phone: profilePhone.trim(),
    });
    if (typeof window.showToast === 'function') {
      window.showToast('Данные профиля сохранены');
    }
  }

  function handleLogout() {
    applyUser(null);
    if (typeof window.showToast === 'function') {
      window.showToast('Вы вышли из личного кабинета');
    }
  }

  if (!user) {
    return (
      <section className="section account-login" id="account-login-section">
        <form className="order-form" id="account-login-form" onSubmit={handleLoginSubmit}>
          <h2 className="account-card__title">Вход в профиль</h2>
          <div className="order-form__field">
            <label className="order-form__label" htmlFor="login-name">
              Имя и фамилия
            </label>
            <input
              className="order-form__input"
              id="login-name"
              type="text"
              placeholder="Матвей Серебрянников"
              value={loginName}
              onChange={(event) => setLoginName(event.target.value)}
              required
            />
          </div>
          <div className="order-form__field">
            <label className="order-form__label" htmlFor="login-email">
              E-mail
            </label>
            <input
              className="order-form__input"
              id="login-email"
              type="email"
              placeholder="matvei@techmirea.ru"
              value={loginEmail}
              onChange={(event) => setLoginEmail(event.target.value)}
              required
            />
          </div>
          <div className="order-form__actions">
            <button className="button button--primary" type="submit">
              Войти
            </button>
            <button
              className="button button--secondary"
              type="button"
              id="account-demo-btn"
              onClick={handleDemoLogin}
            >
              Демо-вход
            </button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="section" id="account-dashboard">
      <div className="account-header">
        <div className="account-header__user">
          <span className="account-avatar" id="account-avatar" aria-hidden="true">
            {initials}
          </span>
          <div>
            <h2 className="account-header__name" id="account-display-name">
              {user.name}
            </h2>
            <p className="account-header__email" id="account-display-email">
              {user.email}
            </p>
          </div>
        </div>
        <button
          className="button button--secondary"
          type="button"
          id="account-logout-btn"
          onClick={handleLogout}
        >
          Выйти
        </button>
      </div>

      <div className="stats-grid section">
        <article className="stat-card">
          <p className="stat-card__value" id="account-orders-stat">
            {orders.length}
          </p>
          <p className="stat-card__label">Оформленных заказов</p>
        </article>
        <article className="stat-card">
          <p className="stat-card__value" id="account-fav-stat">
            {favIds.length} шт.
          </p>
          <p className="stat-card__label">Товаров в избранном</p>
        </article>
        <article className="stat-card">
          <p className="stat-card__value" id="account-cart-stat">
            {cartQty} шт.
          </p>
          <p className="stat-card__label">Товаров в корзине</p>
        </article>
        <article className="stat-card">
          <p className="stat-card__value">10%</p>
          <p className="stat-card__label">Персональная скидка клиента</p>
        </article>
      </div>

      <div className="account-grid">
        <article className="account-card">
          <h3 className="account-card__title">История заказов</h3>
          <div className="account-orders-list" id="account-orders-list">
            {orders.map((order) => (
              <div key={order.id} className="account-order-row">
                <div>
                  <p className="account-order-row__id">
                    {order.id} · {order.date}
                  </p>
                  <p className="account-order-row__title">{order.topic}</p>
                </div>
                <div className="account-order-row__right">
                  <strong>{order.total}</strong>
                  <span className="account-status">{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="account-card">
          <h3 className="account-card__title">Мои данные</h3>
          <form id="account-profile-form" onSubmit={handleProfileSave}>
            <div className="order-form__field">
              <label className="order-form__label" htmlFor="profile-name">
                Имя
              </label>
              <input
                className="order-form__input"
                id="profile-name"
                type="text"
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
                required
              />
            </div>
            <div className="order-form__field">
              <label className="order-form__label" htmlFor="profile-email">
                E-mail
              </label>
              <input
                className="order-form__input"
                id="profile-email"
                type="email"
                value={profileEmail}
                onChange={(event) => setProfileEmail(event.target.value)}
                required
              />
            </div>
            <div className="order-form__field">
              <label className="order-form__label" htmlFor="profile-phone">
                Телефон
              </label>
              <input
                className="order-form__input"
                id="profile-phone"
                type="tel"
                placeholder="+7 (900) 000-00-00"
                value={profilePhone}
                onChange={(event) => setProfilePhone(event.target.value)}
              />
            </div>
            <button className="button button--primary" type="submit">
              Сохранить профиль
            </button>
          </form>
        </article>

        <article className="account-card">
          <h3 className="account-card__title">Избранные товары</h3>
          <div className="favorites-dialog__body" id="account-favorites-list">
            {favItems.length === 0 ? (
              <p className="account-empty">
                Список избранного пока пуст — выберите товары в каталоге.
              </p>
            ) : (
              favItems.map((item) => (
                <div key={item.id} className="favorites-row">
                  <img
                    className="favorites-row__img"
                    src={`images/${item.image}-360.webp`}
                    alt={item.imageAlt}
                    width="56"
                    height="56"
                  />
                  <div className="favorites-row__info">
                    <a className="favorites-row__title" href={`product.html?id=${item.id}`}>
                      {item.title}
                    </a>
                    <p className="favorites-row__price">{formatRub(item)}</p>
                  </div>
                  <div className="favorites-row__actions">
                    {item.isAvailable && (
                      <button
                        type="button"
                        className="button button--primary favorites-row__btn"
                        data-add-cart={String(item.id)}
                      >
                        В корзину
                      </button>
                    )}
                    <button
                      type="button"
                      className="button button--secondary favorites-row__btn"
                      onClick={() => {
                        if (typeof window.toggleFavorite === 'function') {
                          window.toggleFavorite(item.id);
                        }
                      }}
                    >
                      Убрать
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="account-card">
          <h3 className="account-card__title">Уведомления</h3>
          <div className="account-orders-list">
            <div className="account-order-row">
              <div>
                <p className="account-order-row__id">Сегодня</p>
                <p className="account-order-row__title">
                  Скидка 10% на Ультрабук AirBook 14 активна в каталоге
                </p>
              </div>
              <span className="account-status">Акция</span>
            </div>
            <div className="account-order-row">
              <div>
                <p className="account-order-row__id">08.12.2026</p>
                <p className="account-order-row__title">
                  Заказ TM-2026-1089 готов к самовывозу на пр-те Вернадского, 78
                </p>
              </div>
              <span className="account-status">Готов</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

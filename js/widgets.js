const CHAT_SESSION_KEY = 'techmirea-chat-history';

function buildHeaderFavoritesModal() {
  if (document.getElementById('favorites-dialog')) return;

  const dialog = document.createElement('dialog');
  dialog.id = 'favorites-dialog';
  dialog.className = 'order-dialog favorites-dialog';
  dialog.setAttribute('aria-labelledby', 'favorites-dialog-title');

  const header = document.createElement('div');
  header.className = 'favorites-dialog__header';

  const title = document.createElement('h2');
  title.id = 'favorites-dialog-title';
  title.className = 'order-dialog__title';
  title.textContent = 'Избранные товары';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'icon-btn';
  closeBtn.id = 'close-favorites-dialog';
  closeBtn.setAttribute('aria-label', 'Закрыть окно избранного');
  closeBtn.textContent = '×';

  header.append(title, closeBtn);

  const body = document.createElement('div');
  body.id = 'favorites-dialog-body';
  body.className = 'favorites-dialog__body';

  dialog.append(header, body);
  document.body.appendChild(dialog);

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function renderFavoritesModal() {
  const body = document.getElementById('favorites-dialog-body');
  if (!body || typeof products === 'undefined' || typeof readFavorites !== 'function') return;

  const favIds = readFavorites();
  const favItems = products.filter((item) => favIds.includes(item.id));
  body.replaceChildren();

  if (favItems.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'favorites-dialog__empty';
    empty.textContent = 'В избранном пока нет товаров. Нажмите на сердечко на любой карточке в каталоге.';
    const link = document.createElement('a');
    link.className = 'button button--primary';
    link.href = 'catalog.html';
    link.textContent = 'Перейти в каталог';
    body.append(empty, link);
    return;
  }

  favItems.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'favorites-row';

    const img = document.createElement('img');
    img.className = 'favorites-row__img';
    img.src = `images/${item.image}-360.webp`;
    img.alt = item.imageAlt;
    img.width = 56;
    img.height = 56;

    const info = document.createElement('div');
    info.className = 'favorites-row__info';

    const name = document.createElement('a');
    name.className = 'favorites-row__title';
    name.href = `product.html?id=${item.id}`;
    name.textContent = item.title;

    const price = document.createElement('p');
    price.className = 'favorites-row__price';
    price.textContent = formatPrice(calculateFinalPrice(item.price, item.discountPercent));

    info.append(name, price);

    const actions = document.createElement('div');
    actions.className = 'favorites-row__actions';

    if (item.isAvailable) {
      const cartBtn = document.createElement('button');
      cartBtn.type = 'button';
      cartBtn.className = 'button button--primary favorites-row__btn';
      cartBtn.setAttribute('data-add-cart', String(item.id));
      cartBtn.textContent = 'В корзину';
      actions.appendChild(cartBtn);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'button button--secondary favorites-row__btn';
    delBtn.textContent = 'Убрать';
    delBtn.addEventListener('click', () => {
      if (typeof toggleFavorite === 'function') {
        toggleFavorite(item.id);
      }
      renderFavoritesModal();
    });

    actions.appendChild(delBtn);
    row.append(img, info, actions);
    body.appendChild(row);
  });
}

function initHeaderFavoritesDrawer() {
  const trigger = document.getElementById('header-fav-btn');
  if (!trigger) return;

  buildHeaderFavoritesModal();
  const dialog = document.getElementById('favorites-dialog');

  trigger.addEventListener('click', () => {
    renderFavoritesModal();
    dialog?.showModal();
  });

  document.addEventListener('favorites:changed', () => {
    if (dialog?.open) {
      renderFavoritesModal();
    }
  });
}

function readChatHistory() {
  try {
    const raw = sessionStorage.getItem(CHAT_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (_) {}
  return [
    {
      sender: 'bot',
      text: 'Здравствуйте! Я консультант techmirea. Подсказать по доставке, гарантии, скидкам или наличию техники?',
    },
  ];
}

function saveChatHistory(messages) {
  try {
    sessionStorage.setItem(CHAT_SESSION_KEY, JSON.stringify(messages.slice(-20)));
  } catch (_) {}
}

function getConsultantReply(question) {
  const q = question.toLowerCase();
  if (q.includes('достав') || q.includes('оплат')) {
    return 'Курьерская доставка по Москве — 500 руб. (бесплатно при заказе от 70 000 руб.). Самовывоз с пр-та Вернадского, 78 — бесплатно в день заказа.';
  }
  if (q.includes('гарант') || q.includes('сервис') || q.includes('возврат')) {
    return 'На всю технику действует официальная гарантия от 12 до 24 месяцев и проверка товара перед оплатой.';
  }
  if (q.includes('скидк') || q.includes('акц') || q.includes('дешев')) {
    return 'Сейчас действуют скидки до 15%: на Ультрабук AirBook 14 (−10%), наушники Pulse ANC (−15%) и 4K мониторы Vision (−12%).';
  }
  if (q.includes('адрес') || q.includes('добрат') || q.includes('где') || q.includes('метро')) {
    return 'Наш шоурум: г. Москва, пр-т Вернадского, д. 78 (5 минут пешком от м. Юго-Западная). Работаем ежедневно 09:00–21:00.';
  }
  if (q.includes('телефон') || q.includes('позвон') || q.includes('связ')) {
    return 'Позвоните нам по номеру +7 (495) 640-78-24 или напишите на support@techmirea.ru — отвечаем за 15 минут.';
  }
  if (q.includes('ноут') || q.includes('airbook') || q.includes('наличи')) {
    return 'Ультрабук AirBook 14 (64 900 руб., со скидкой 58 410 руб.) и ещё 13 позиций каталога в наличии сегодня!';
  }
  return 'Спасибо за вопрос! Передал обращение менеджеру — вы также можете оставить заявку на странице «Оформить заявку» или позвонить: +7 (495) 640-78-24.';
}

function initChatWidget() {
  if (document.getElementById('chat-widget')) return;

  const root = document.createElement('aside');
  root.id = 'chat-widget';
  root.className = 'chat-widget';
  root.setAttribute('aria-label', 'Онлайн-чат с консультантом');

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.id = 'chat-toggle-btn';
  toggleBtn.className = 'chat-toggle';
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.setAttribute('aria-controls', 'chat-panel');
  toggleBtn.setAttribute('aria-label', 'Открыть чат с консультантом');

  const iconSpan = document.createElement('span');
  iconSpan.className = 'chat-toggle__dot';
  iconSpan.setAttribute('aria-hidden', 'true');

  const labelSpan = document.createElement('span');
  labelSpan.textContent = 'Чат';

  toggleBtn.append(iconSpan, labelSpan);

  const panel = document.createElement('section');
  panel.id = 'chat-panel';
  panel.className = 'chat-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Окно чата с консультантом');

  const panelHead = document.createElement('div');
  panelHead.className = 'chat-panel__header';

  const headInfo = document.createElement('div');
  const headTitle = document.createElement('p');
  headTitle.className = 'chat-panel__title';
  headTitle.textContent = 'Консультант techmirea';
  const headSub = document.createElement('p');
  headSub.className = 'chat-panel__status';
  headSub.textContent = 'Онлайн · отвечает сразу';
  headInfo.append(headTitle, headSub);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'chat-panel__close';
  closeBtn.setAttribute('aria-label', 'Свернуть чат');
  closeBtn.textContent = '×';

  panelHead.append(headInfo, closeBtn);

  const messagesEl = document.createElement('div');
  messagesEl.className = 'chat-panel__messages';
  messagesEl.setAttribute('aria-live', 'polite');

  const quickWrap = document.createElement('div');
  quickWrap.className = 'chat-panel__quick';
  ['Доставка и оплата', 'Гарантия', 'Скидки', 'Как добраться'].forEach((topic) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chat-chip';
    chip.textContent = topic;
    chip.addEventListener('click', () => handleSend(topic));
    quickWrap.appendChild(chip);
  });

  const form = document.createElement('form');
  form.className = 'chat-panel__form';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'chat-panel__input';
  input.placeholder = 'Задайте вопрос...';
  input.setAttribute('aria-label', 'Сообщение консультанту');

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.className = 'button button--primary chat-panel__send';
  sendBtn.textContent = 'Отправить';

  form.append(input, sendBtn);
  panel.append(panelHead, messagesEl, quickWrap, form);
  root.append(panel, toggleBtn);
  document.body.appendChild(root);

  let history = readChatHistory();

  function renderMessages() {
    messagesEl.replaceChildren();
    history.forEach((msg) => {
      const bubble = document.createElement('p');
      bubble.className = `chat-msg chat-msg--${msg.sender}`;
      bubble.textContent = msg.text;
      messagesEl.appendChild(bubble);
    });
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function handleSend(rawText) {
    const text = rawText.trim();
    if (!text) return;

    history.push({ sender: 'user', text });
    saveChatHistory(history);
    renderMessages();
    input.value = '';

    window.setTimeout(() => {
      history.push({ sender: 'bot', text: getConsultantReply(text) });
      saveChatHistory(history);
      renderMessages();
    }, 320);
  }

  function setChatOpen(open) {
    panel.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      renderMessages();
      input.focus();
    }
  }

  toggleBtn.addEventListener('click', () => setChatOpen(panel.hidden));
  closeBtn.addEventListener('click', () => setChatOpen(false));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    handleSend(input.value);
  });

  renderMessages();
}

import React, { useState, useEffect, useRef } from 'react';

const CHAT_SESSION_KEY = 'techmirea-chat-history';

const QUICK_TOPICS = [
  'Доставка и оплата',
  'Гарантия',
  'Скидки',
  'Как добраться',
];

const INITIAL_MESSAGES = [
  {
    sender: 'bot',
    text: 'Здравствуйте! Я консультант techmirea. Подсказать по доставке, гарантии, скидкам или наличию техники?',
  },
];

function readChatHistory() {
  try {
    const raw = sessionStorage.getItem(CHAT_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (_) {}
  return INITIAL_MESSAGES;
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

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(readChatHistory);
  const [draft, setDraft] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_SESSION_KEY, JSON.stringify(messages.slice(-20)));
    } catch (_) {}
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  function handleSend(rawText) {
    const text = rawText.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setDraft('');

    window.setTimeout(() => {
      setMessages((prev) => [...prev, { sender: 'bot', text: getConsultantReply(text) }]);
    }, 320);
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSend(draft);
  }

  return (
    <aside id="chat-widget" className="chat-widget" aria-label="Онлайн-чат с консультантом">
      <section
        id="chat-panel"
        className="chat-panel"
        hidden={!isOpen}
        aria-label="Окно чата с консультантом"
      >
        <div className="chat-panel__header">
          <div>
            <p className="chat-panel__title">Консультант techmirea</p>
            <p className="chat-panel__status">Онлайн · отвечает сразу</p>
          </div>
          <button
            type="button"
            className="chat-panel__close"
            aria-label="Свернуть чат"
            onClick={() => setIsOpen(false)}
          >
            ×
          </button>
        </div>

        <div ref={listRef} className="chat-panel__messages" aria-live="polite">
          {messages.map((msg, index) => (
            <p key={index} className={`chat-msg chat-msg--${msg.sender}`}>
              {msg.text}
            </p>
          ))}
        </div>

        <div className="chat-panel__quick">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className="chat-chip"
              onClick={() => handleSend(topic)}
            >
              {topic}
            </button>
          ))}
        </div>

        <form className="chat-panel__form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            className="chat-panel__input"
            placeholder="Задайте вопрос..."
            aria-label="Сообщение консультанту"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" className="button button--primary chat-panel__send">
            Отправить
          </button>
        </form>
      </section>

      <button
        type="button"
        id="chat-toggle-btn"
        className="chat-toggle"
        aria-expanded={isOpen}
        aria-controls="chat-panel"
        aria-label="Открыть чат с консультантом"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="chat-toggle__dot" aria-hidden="true" />
        <span>Чат</span>
      </button>
    </aside>
  );
}

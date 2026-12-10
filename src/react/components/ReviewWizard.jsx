import React, { useState, useMemo, useRef, useEffect } from 'react';

const REVIEWS_STORAGE_KEY = 'techmirea-reviews';

const RATING_LABELS = {
  1: '1 — Ужасно',
  2: '2 — Плохо',
  3: '3 — Нормально',
  4: '4 — Хорошо',
  5: '5 — Отлично',
};

const SEED_REVIEWS = {
  shop: [
    {
      id: 'seed-shop-1',
      author: 'Алексей Смирнов',
      rating: 5,
      text: 'Отличный магазин! Быстро оформил заявку через форму, менеджер перезвонил в течение 15 минут.',
      isoDate: '2026-10-10',
      dateLabel: '10 октября 2026',
    },
    {
      id: 'seed-shop-2',
      author: 'Мария Иванова',
      rating: 5,
      text: 'Заказывала Ультрабук AirBook 14 по акции. Качество полностью соответствует описанию и таблице характеристик.',
      isoDate: '2026-10-12',
      dateLabel: '12 октября 2026',
    },
    {
      id: 'seed-shop-3',
      author: 'Дмитрий Козлов',
      rating: 4,
      text: 'Удобный каталог с фильтрами и понятная навигация по сайту. Доставили точно в выбранную дату.',
      isoDate: '2026-10-14',
      dateLabel: '14 октября 2026',
    },
  ],
  product: [
    {
      id: 'seed-prod-1',
      author: 'Игорь Петров',
      rating: 5,
      text: 'Взял комплектацию «Стандарт» — отличная сборка, все характеристики полностью совпали с таблицей.',
      isoDate: '2026-10-09',
      dateLabel: '9 октября 2026',
    },
    {
      id: 'seed-prod-2',
      author: 'Елена Соколова',
      rating: 5,
      text: 'Очень довольна покупкой! За эту цену лучший вариант в каталоге, рекомендую.',
      isoDate: '2026-10-11',
      dateLabel: '11 октября 2026',
    },
    {
      id: 'seed-prod-3',
      author: 'Артём Волков',
      rating: 4,
      text: 'Хороший товар, быстро оформил заявку со страницы карточки товара.',
      isoDate: '2026-10-15',
      dateLabel: '15 октября 2026',
    },
  ],
};

function getScopeKey(scope) {
  if (scope !== 'product') return scope;
  const params = new URLSearchParams(window.location.search);
  return `product-${params.get('id') || '1'}`;
}

function readStoredReviews(scopeKey) {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return Array.isArray(parsed?.[scopeKey]) ? parsed[scopeKey] : [];
  } catch (_) {
    return [];
  }
}

function saveStoredReviews(scopeKey, items) {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const store = parsed && typeof parsed === 'object' ? parsed : {};
    store[scopeKey] = items.slice(0, 20);
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(store));
  } catch (_) {}
}

export default function ReviewWizard({ scope = 'shop', title = 'Отзывы покупателей' }) {
  const scopeKey = useMemo(() => getScopeKey(scope), [scope]);
  const [userReviews, setUserReviews] = useState(() => readStoredReviews(scopeKey));
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const authorInputRef = useRef(null);

  const allReviews = useMemo(() => {
    const seeds = SEED_REVIEWS[scope] || SEED_REVIEWS.shop;
    return [...userReviews, ...seeds];
  }, [userReviews, scope]);

  const summary = useMemo(() => {
    const count = allReviews.length;
    const sum = allReviews.reduce((acc, item) => acc + (Number(item.rating) || 5), 0);
    const avg = count ? (sum / count).toFixed(1) : '5.0';
    const word = count === 1 ? 'отзыв' : count >= 2 && count <= 4 ? 'отзыва' : 'отзывов';
    return `Средняя оценка: ${avg} ★ · ${count} ${word}`;
  }, [allReviews]);

  useEffect(() => {
    if (isOpen && authorInputRef.current) {
      authorInputRef.current.focus();
    }
  }, [isOpen]);

  function handleSubmit(event) {
    event.preventDefault();
    const cleanAuthor = author.trim();
    const cleanText = text.trim();

    if (cleanAuthor.length < 2 || cleanText.length < 5) {
      setError('Укажите имя (от 2 символов) и комментарий (от 5 символов).');
      return;
    }

    const now = new Date();
    const nextReview = {
      id: `user-${Date.now()}`,
      author: cleanAuthor,
      rating,
      pros: pros.trim(),
      cons: cons.trim(),
      text: cleanText,
      isoDate: now.toISOString().slice(0, 10),
      dateLabel: now.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      isUser: true,
    };

    const nextList = [nextReview, ...userReviews];
    setUserReviews(nextList);
    saveStoredReviews(scopeKey, nextList);

    setAuthor('');
    setPros('');
    setCons('');
    setText('');
    setRating(5);
    setError('');
    setIsOpen(false);

    if (typeof window.showToast === 'function') {
      window.showToast('Спасибо! Ваш отзыв опубликован');
    }
  }

  return (
    <>
      <div className="reviews-head">
        <div>
          <h2 className="section__title">{title}</h2>
          <p className="reviews-summary" data-review-summary={scope}>
            {summary}
          </p>
        </div>
        <button
          className="button button--primary"
          type="button"
          data-open-review-wizard={scope}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          Написать отзыв
        </button>
      </div>

      <div className="review-wizard" data-review-wizard={scope} hidden={!isOpen}>
        <form className="review-wizard__form" noValidate onSubmit={handleSubmit}>
          <h3 className="review-wizard__title">Мастер отзывов — шаг 1: поставьте оценку</h3>

          <div className="review-stars" role="group" aria-label="Выбор оценки от 1 до 5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`review-star-btn${star <= rating ? ' review-star-btn--active' : ''}`}
                aria-label={`Оценка ${star} из 5`}
                aria-pressed={star === rating}
                onClick={() => setRating(star)}
              >
                ★
              </button>
            ))}
            <span className="review-stars__label">{RATING_LABELS[rating]}</span>
          </div>

          <div className="order-form__grid">
            <div className="order-form__field">
              <label className="order-form__label" htmlFor={`rw-${scope}-author`}>
                Ваше имя *
              </label>
              <input
                ref={authorInputRef}
                id={`rw-${scope}-author`}
                className="order-form__input"
                type="text"
                placeholder="Например, Максим"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                required
              />
            </div>

            <div className="order-form__field">
              <label className="order-form__label" htmlFor={`rw-${scope}-pros`}>
                Достоинства
              </label>
              <input
                id={`rw-${scope}-pros`}
                className="order-form__input"
                type="text"
                placeholder="Быстрая доставка, экран, сборка..."
                value={pros}
                onChange={(event) => setPros(event.target.value)}
              />
            </div>

            <div className="order-form__field">
              <label className="order-form__label" htmlFor={`rw-${scope}-cons`}>
                Недостатки
              </label>
              <input
                id={`rw-${scope}-cons`}
                className="order-form__input"
                type="text"
                placeholder="Если есть замечания"
                value={cons}
                onChange={(event) => setCons(event.target.value)}
              />
            </div>

            <div className="order-form__field order-form__field--wide">
              <label className="order-form__label" htmlFor={`rw-${scope}-text`}>
                Комментарий *
              </label>
              <textarea
                id={`rw-${scope}-text`}
                className="order-form__textarea"
                rows={3}
                placeholder="Поделитесь впечатлением о покупке"
                value={text}
                onChange={(event) => setText(event.target.value)}
                required
              />
            </div>
          </div>

          {error && <p className="form-error-text">{error}</p>}

          <div className="order-form__actions">
            <button type="submit" className="button button--primary">
              Опубликовать отзыв
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => setIsOpen(false)}
            >
              Отмена
            </button>
          </div>
        </form>
      </div>

      <div className="reviews" data-reviews-list={scope}>
        {allReviews.map((review, index) => (
          <article
            key={review.id || `${review.author}-${index}`}
            className={`review-card${review.isUser ? ' review-card--user' : ''}`}
          >
            <div className="review-card__header">
              <h3 className="review-card__author">{review.author}</h3>
              <span
                className="review-card__rating"
                aria-label={`Оценка ${review.rating} из 5`}
              >
                {'★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)}
              </span>
            </div>

            {review.pros && (
              <p className="review-card__meta">
                <strong>Достоинства: </strong>
                {review.pros}
              </p>
            )}
            {review.cons && (
              <p className="review-card__meta">
                <strong>Недостатки: </strong>
                {review.cons}
              </p>
            )}

            <p className="review-card__text">{review.text}</p>
            <time className="review-card__date" dateTime={review.isoDate}>
              {review.dateLabel}
            </time>
          </article>
        ))}
      </div>
    </>
  );
}

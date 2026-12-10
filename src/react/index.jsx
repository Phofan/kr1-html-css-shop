import React from 'react';
import { createRoot } from 'react-dom/client';
import ChatWidget from './components/ChatWidget.jsx';
import FavoritesModal from './components/FavoritesModal.jsx';
import CompareModal, { readCompareList, syncCompareButtons } from './components/CompareModal.jsx';
import ReviewWizard from './components/ReviewWizard.jsx';
import AccountApp from './components/AccountApp.jsx';

window.isInCompare = (id) => readCompareList().includes(Number(id));
window.syncCompareButtons = syncCompareButtons;

function GlobalWidgetsApp() {
  return (
    <>
      <FavoritesModal />
      <CompareModal />
      <ChatWidget />
    </>
  );
}

function mountReactFeatures() {
  if (!document.getElementById('react-global-root')) {
    const globalMount = document.createElement('div');
    globalMount.id = 'react-global-root';
    document.body.appendChild(globalMount);
    createRoot(globalMount).render(<GlobalWidgetsApp />);
  }

  document.querySelectorAll('[data-react-reviews]').forEach((container) => {
    const scope = container.getAttribute('data-react-reviews') || 'shop';
    const title = container.getAttribute('data-reviews-title') || 'Отзывы покупателей';
    createRoot(container).render(<ReviewWizard scope={scope} title={title} />);
  });

  const accountRoot = document.getElementById('account-react-root');
  if (accountRoot) {
    createRoot(accountRoot).render(<AccountApp />);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountReactFeatures);
} else {
  mountReactFeatures();
}

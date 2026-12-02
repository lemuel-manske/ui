import { StrictMode } from 'react';

import { createRoot } from 'react-dom/client';

import '@lemuel-manske/components/styles.css';

import { App } from './App';

import './preview.css';

const container = document.getElementById('root');

if (container == null) {
  throw new Error('Preview root element was not found.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

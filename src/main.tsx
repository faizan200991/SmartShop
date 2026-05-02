import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { clearDatabase, seed50Products } from './utils/dbMaintenance';

// Expose maintenance tools to console
(window as any).dbTools = {
  clear: clearDatabase,
  seed: seed50Products
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

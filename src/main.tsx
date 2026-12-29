import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { firstLang, setLang } from './i18n';
import { startSync } from './lib/sync';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import '@fontsource-variable/schibsted-grotesk/index.css';
import '@fontsource-variable/noto-sans-sinhala/index.css';
import '@fontsource-variable/yaldevi/index.css';
import './themes.css';
import './styles.css';

const show = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// Sinhala text loads first, so that nobody sees the page change language.
const first = firstLang();
if (first === 'en') show();
else void setLang(first).then(show);
startSync();

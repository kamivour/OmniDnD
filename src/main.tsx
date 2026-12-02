import '@fontsource-variable/inter';
import '@fontsource-variable/cinzel';
// Theme fonts. Browsers fetch a font file only when the active theme uses it.
import '@fontsource/gaegu/latin-400.css';
import '@fontsource/gaegu/latin-700.css';
import '@fontsource/pirata-one/latin-400.css';
import '@fontsource-variable/crimson-pro/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/nunito/wght.css';
import '@fontsource/uncial-antiqua/latin-400.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/metamorphous/latin-400.css';
import '@fontsource/barlow-semi-condensed/latin-400.css';
import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource-variable/grenze-gotisch/wght.css';
import '@fontsource/spectral/latin-400.css';
import '@fontsource/spectral/latin-500.css';
import '@fontsource/spectral/latin-600.css';
import '@fontsource/spectral/latin-700.css';
import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource-variable/eb-garamond/wght.css';
import '@fontsource/almendra/latin-700.css';
import '@fontsource/overlock/latin-400.css';
import '@fontsource/overlock/latin-700.css';
import '@fontsource/marcellus/latin-400.css';
import '@fontsource-variable/jost/wght.css';
import '@fontsource/federo/latin-400.css';
import '@fontsource/saira-semi-condensed/latin-400.css';
import '@fontsource/saira-semi-condensed/latin-500.css';
import '@fontsource/saira-semi-condensed/latin-600.css';
import '@fontsource/saira-semi-condensed/latin-700.css';
import '@fontsource/forum/latin-400.css';
import '@fontsource-variable/lora/wght.css';
import '@fontsource-variable/sora/wght.css';
import '@fontsource-variable/outfit/wght.css';
import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadMonsterPack } from './state/monster-pack';
import { startThemeSync } from './state/theme';
import { installNumericInputGuard } from './ui/numeric-input-guard';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');
startThemeSync();
installNumericInputGuard();
// The dev server can supply the developer's local pack; a production build never has one.
void loadMonsterPack(
  import.meta.env.DEV
    ? () => import('virtual:dev-monster-pack').then((module) => module.default)
    : undefined,
);

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker immediately so all game assets cache for offline classroom play
registerSW({immediate: true});

createRoot(document.getElementById('root')!).render(<App />);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App.jsx';

registerSW({
  immediate: true,
  onRegisteredSW(swUrl, registration) {
    console.log('✅ Service Worker registrado con éxito en:', swUrl);
  },
  onRegisterError(error) {
    console.error('❌ Error fatal al registrar el Service Worker:', error);
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
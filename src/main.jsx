// Starts the app, replacing the initial HTML placeholder and registering the service worker.
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import './styles.css';

registerSW({ immediate: true });
createRoot(document.getElementById('root')).render(<App />);

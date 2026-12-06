import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import 'material-symbols/rounded.css';
import '@fontsource-variable/inter';
import './index.css';
import registerServiceWorker from './registerServiceWorker.js';
import { GOOGLE_CLIENT_ID } from './utils/auth.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter enables client-side navigation between pages */}
    {/* GoogleOAuthProvider loads Google's sign-in script and shares the client ID */}
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </GoogleOAuthProvider>
  </StrictMode>
);

// PWA: turn on offline support and make the app installable.
registerServiceWorker();

import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import Icon from '../components/Icon.jsx';
import useOnlineStatus from '../hooks/useOnlineStatus.js';
import { GOOGLE_CLIENT_ID, userFromCredential } from '../utils/auth.js';

// The only screen a signed-out user can see.
function Login({ user, onLogin }) {
  const location = useLocation();
  const isOnline = useOnlineStatus();
  const [error, setError] = useState('');

  // Send the user back to the page they asked for (or the home page).
  const from = location.state?.from;
  const destination = from && from.pathname !== '/login' ? `${from.pathname}${from.search}${from.hash}` : '/';

  // Already signed in (or just signed in): go into the app.
  if (user) return <Navigate to={destination} replace />;

  const handleSuccess = (response) => {
    try {
      onLogin(userFromCredential(response.credential));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <span className="brand-logo login-logo">
          <Icon name="play_arrow" />
        </span>
        <h1 id="login-title" className="login-title">
          Sign in to Stream<span className="brand-accent">List</span>
        </h1>
        <p className="login-text">
          Use your Google account to open your watch list, cart, and saved payment cards.
        </p>

        {!GOOGLE_CLIENT_ID ? (
          <p className="form-message" role="alert">
            <Icon name="key_off" />
            Google sign-in is not set up. Add VITE_GOOGLE_CLIENT_ID to the .env file and restart the app.
          </p>
        ) : !isOnline ? (
          <p className="form-message" role="status">
            <Icon name="cloud_off" />
            You are offline. Connect to the internet to sign in with Google.
          </p>
        ) : (
          <div className="login-button">
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => setError('Google sign-in did not finish. Please try again.')}
              theme="filled_black"
              shape="pill"
              size="large"
              text="signin_with"
              width="280"
            />
          </div>
        )}

        {error && (
          <p className="form-message" role="alert">
            <Icon name="error" />
            {error}
          </p>
        )}

        <p className="hint small login-hint">
          <Icon name="lock" />
          StreamList only receives your name, email, and profile picture from Google.
        </p>
      </section>
    </main>
  );
}

export default Login;

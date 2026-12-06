import { Routes, Route, Outlet, useNavigate } from 'react-router-dom';
import { googleLogout } from '@react-oauth/google';
import Navbar from './components/Navbar.jsx';
import StreamList from './pages/StreamList.jsx';
import Movies from './pages/Movies.jsx';
import MovieDetails from './pages/MovieDetails.jsx';
import Subscriptions from './pages/Subscriptions.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Login from './pages/Login.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import useOnlineStatus from './hooks/useOnlineStatus.js';
import Icon from './components/Icon.jsx';
import { cartCount } from './utils/cart.js';
import { SESSION_KEY } from './utils/auth.js';

const YEAR = new Date().getFullYear();

// The page frame for signed-in users: navbar, offline banner, the current page, and footer.
function AppLayout({ user, onSignOut, toWatchCount, cartItems }) {
  // PWA: tell the user when they are offline. The watch list and cart still work
  // because they are saved on the device; only new TMDB searches need the internet.
  const isOnline = useOnlineStatus();

  return (
    <div className="app">
      <Navbar toWatchCount={toWatchCount} cartCount={cartItems} user={user} onSignOut={onSignOut} />
      {!isOnline && (
        <div className="offline-banner" role="status">
          <Icon name="cloud_off" />
          You are offline. Your list and cart still work; movie search will return when you reconnect.
        </div>
      )}
      <main className="content">
        <Outlet />
      </main>
      <footer className="footer">
        &copy; {YEAR} EZTechMovie &middot; StreamList
        <span className="footer-credit">
          Movie data from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
        </span>
      </footer>
    </div>
  );
}

function App() {
  const navigate = useNavigate();

  // The signed-in Google user, or null. Saved so a page refresh keeps the user signed in.
  // Signing out in one tab signs out every open StreamList tab (useLocalStorage syncs them).
  const [user, setUser] = useLocalStorage(SESSION_KEY, null);

  // The watch list lives here so every page (and the Navbar badge) can use it.
  // useLocalStorage saves it in the browser, so it survives a page refresh.
  const [items, setItems] = useLocalStorage('streamlist-items', []);

  const toWatchCount = items.filter((item) => !item.completed).length;

  // The cart lives here too, so the Navbar can show how many items are in it.
  // Each entry is { id, quantity }, matching an id in data.js.
  const [cart, setCart] = useLocalStorage('streamlist-cart', []);

  const signOut = () => {
    googleLogout(); // stops Google from signing the user straight back in
    setUser(null);
    navigate('/login', { replace: true });
  };

  return (
    <Routes>
      {/* The only page a signed-out user can reach */}
      <Route path="/login" element={<Login user={user} onLogin={setUser} />} />

      {/* Everything else needs a signed-in user. Unknown addresses too, so
          signed-out users always end up on the login screen. */}
      <Route element={<RequireAuth user={user} />}>
        <Route
          element={
            <AppLayout user={user} onSignOut={signOut} toWatchCount={toWatchCount} cartItems={cartCount(cart)} />
          }
        >
          <Route path="/" element={<StreamList items={items} setItems={setItems} />} />
          <Route path="/movies" element={<Movies items={items} setItems={setItems} />} />
          <Route path="/movies/:id" element={<MovieDetails items={items} setItems={setItems} />} />
          <Route path="/subscriptions" element={<Subscriptions cart={cart} setCart={setCart} />} />
          <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
          <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} user={user} />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;

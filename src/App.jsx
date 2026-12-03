import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import StreamList from './pages/StreamList.jsx';
import Movies from './pages/Movies.jsx';
import MovieDetails from './pages/MovieDetails.jsx';
import Subscriptions from './pages/Subscriptions.jsx';
import Cart from './pages/Cart.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import useOnlineStatus from './hooks/useOnlineStatus.js';
import Icon from './components/Icon.jsx';
import { cartCount } from './utils/cart.js';

const YEAR = new Date().getFullYear();

function App() {
  // The watch list lives here so every page (and the Navbar badge) can use it.
  // useLocalStorage saves it in the browser, so it survives a page refresh.
  const [items, setItems] = useLocalStorage('streamlist-items', []);

  const toWatchCount = items.filter((item) => !item.completed).length;

  // The cart lives here too, so the Navbar can show how many items are in it.
  // Each entry is { id, quantity }, matching an id in data.js.
  const [cart, setCart] = useLocalStorage('streamlist-cart', []);

  // PWA: tell the user when they are offline. The watch list and cart still work
  // because they are saved on the device; only new TMDB searches need the internet.
  const isOnline = useOnlineStatus();

  return (
    <div className="app">
      <Navbar toWatchCount={toWatchCount} cartCount={cartCount(cart)} />
      {!isOnline && (
        <div className="offline-banner" role="status">
          <Icon name="cloud_off" />
          You are offline. Your list and cart still work; movie search will return when you reconnect.
        </div>
      )}
      <main className="content">
        <Routes>
          <Route path="/" element={<StreamList items={items} setItems={setItems} />} />
          <Route path="/movies" element={<Movies items={items} setItems={setItems} />} />
          <Route path="/movies/:id" element={<MovieDetails items={items} setItems={setItems} />} />
          <Route path="/subscriptions" element={<Subscriptions cart={cart} setCart={setCart} />} />
          <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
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

export default App;

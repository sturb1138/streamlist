import { NavLink, Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import InstallButton from './InstallButton.jsx';

const links = [
  { to: '/', label: 'StreamList', icon: 'playlist_add' },
  { to: '/movies', label: 'Movies', icon: 'movie' },
  { to: '/subscriptions', label: 'Subscriptions', icon: 'subscriptions' },
  { to: '/cart', label: 'Cart', icon: 'shopping_cart' },
  { to: '/about', label: 'About', icon: 'info' },
];

// toWatchCount and cartCount come from App.
// toWatchCount = titles still unwatched, cartCount = items in the cart.
// user = the signed-in Google account, onSignOut = signs the user out.
function Navbar({ toWatchCount, cartCount, user, onSignOut }) {
  const badges = {
    '/': { count: toWatchCount, label: 'to watch' },
    '/cart': { count: cartCount, label: 'in cart' },
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-logo">
          <Icon name="play_arrow" />
        </span>
        <span className="brand-text">
          Stream<span className="brand-accent">List</span>
        </span>
      </Link>

      <nav aria-label="Main navigation">
        <ul className="nav-links">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                aria-label={link.label}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <Icon name={link.icon} />
                <span className="nav-label">{link.label}</span>
                {badges[link.to]?.count > 0 && (
                  <span className="nav-badge" aria-label={`${badges[link.to].count} ${badges[link.to].label}`}>
                    {badges[link.to].count}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Only appears when the browser says the app can be installed */}
      <InstallButton />

      {user && (
        <div className="user-menu">
          {user.picture ? (
            // no-referrer: Google profile pictures can fail to load when a referrer is sent
            <img src={user.picture} alt="" className="user-avatar" referrerPolicy="no-referrer" />
          ) : (
            <Icon name="account_circle" className="user-avatar-icon" />
          )}
          <span className="user-name" title={user.email}>
            {user.name}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={onSignOut}
            aria-label={`Sign out ${user.name}`}
            title="Sign out"
          >
            <Icon name="logout" />
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;

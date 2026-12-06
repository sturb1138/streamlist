import Icon from '../components/Icon.jsx';

const features = [
  { icon: 'login', text: 'Sign in with your Google account. Every page is private until you sign in.' },
  { icon: 'playlist_add', text: 'Add movies and shows to your personal watch list.' },
  { icon: 'edit', text: 'Edit a title after you Google how to spell it.' },
  { icon: 'check_circle', text: 'Mark titles as watched, and filter by To Watch or Watched.' },
  { icon: 'delete', text: 'Delete titles, with an Undo button in case of mistakes.' },
  { icon: 'travel_explore', text: 'Search The Movie Database (TMDB) on the Movies page and add results to your list.' },
  { icon: 'theaters', text: 'Open any movie to see its poster, rating, runtime, genres, overview, and top cast.' },
  { icon: 'subscriptions', text: 'Choose one subscription plan and add EZTech shirts, movie stickers, and phone cases to your cart.' },
  { icon: 'shopping_cart', text: 'Review your cart, change quantities, remove items, and see the total. The cart is saved between visits.' },
  { icon: 'credit_card', text: 'Check out with a saved credit card, or add a new one in the 1234 5678 9012 3456 format.' },
  { icon: 'install_desktop', text: 'Install StreamList on your desktop or phone like a regular app, and keep using your list and cart offline.' },
];

function About() {
  return (
    <section className="page">
      <h1 className="page-title">
        <Icon name="info" className="title-icon" />
        About
      </h1>
      <p className="page-subtitle">
        StreamList is a watch-list app built for EZTechMovie.
      </p>
      <ul className="feature-list">
        {features.map((f) => (
          <li key={f.icon}>
            <Icon name={f.icon} />
            {f.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default About;

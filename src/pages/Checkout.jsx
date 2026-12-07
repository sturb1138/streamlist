import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import CreditCardForm from '../components/CreditCardForm.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import { cartLines, cartCount, cartTotalCents, formatCents } from '../utils/cart.js';
import { cardsKey, toSafeRecord } from '../utils/creditCard.js';

// Checkout: the Cart's Checkout button brings the user here.
// Users add and remove saved cards, pick one, and place the order.
function Checkout({ cart, setCart, user }) {
  // Cards are saved in localStorage under this user's Google ID.
  // Only a simulated token and masked details are stored (see utils/creditCard.js).
  const [storedCards, setCards] = useLocalStorage(cardsKey(user.id), []);
  const cards = storedCards.map(toSafeRecord);

  // If an older version of the app saved full card numbers, rewrite them without the number.
  useEffect(() => {
    if (storedCards.some((card) => card.number || card.cvv || !card.token)) {
      setCards(storedCards.map(toSafeRecord));
    }
  }, [storedCards, setCards]);
  const [selectedId, setSelectedId] = useState(null);
  const [order, setOrder] = useState(null); // the confirmation after "Place order"
  const [notice, setNotice] = useState('');

  const lines = cartLines(cart);
  const totalCents = cartTotalCents(lines);

  // Use the picked card if it still exists; otherwise the newest saved card.
  const selectedCard = cards.find((card) => card.id === selectedId) ?? cards[cards.length - 1] ?? null;

  const saveCard = (card) => {
    setCards([...cards, card]);
    setSelectedId(card.id);
    setNotice(`${card.brand} ${card.masked} was saved.`);
  };

  const removeCard = (card) => {
    setCards(cards.filter((c) => c.id !== card.id));
    setNotice(`${card.brand} ${card.masked} was removed.`);
  };

  const placeOrder = () => {
    if (!selectedCard || lines.length === 0) return;
    setOrder({
      number: `EZ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      items: cartCount(cart),
      totalCents,
      card: `${selectedCard.brand} ${selectedCard.masked}`,
    });
    setCart([]); // the order is placed, so empty the cart
  };

  if (order) {
    return (
      <section className="page">
        <div className="hero order-done" role="status">
          <Icon name="check_circle" className="order-done-icon" />
          <h1 className="page-title center">Thank you, {user.name.split(' ')[0]}!</h1>
          <p className="page-subtitle center">
            Order {order.number}: {order.items} {order.items === 1 ? 'item' : 'items'} for{' '}
            <strong>{formatCents(order.totalCents)}</strong>, paid with {order.card}.
          </p>
          <p className="hint small center-hint">
            <Icon name="info" /> Demo store: no real payment was processed.
          </p>
          <Link to="/" className="btn-primary inline">
            <Icon name="playlist_play" /> Back to my StreamList
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <h1 className="page-title">
        <Icon name="credit_card" className="title-icon" />
        Checkout
      </h1>
      <p className="page-subtitle">Choose a saved card or add a new one, then place your order.</p>

      <div className="checkout-layout">
        <div className="checkout-main">
          <h2 className="section-title no-top">Saved cards</h2>
          {cards.length === 0 ? (
            <p className="hint no-top-hint">
              <Icon name="credit_card_off" /> No saved cards yet. Add one below.
            </p>
          ) : (
            <fieldset className="saved-cards">
              <legend className="visually-hidden">Pay with</legend>
              {cards.map((card) => (
                <div key={card.id} className={`saved-card${card.id === selectedCard?.id ? ' selected' : ''}`}>
                  <label className="saved-card-label">
                    <input
                      type="radio"
                      name="payment-card"
                      value={card.id}
                      checked={card.id === selectedCard?.id}
                      onChange={() => setSelectedId(card.id)}
                    />
                    <Icon name="credit_card" />
                    <span className="saved-card-text">
                      <span className="item-title mono">
                        {card.brand} {card.masked}
                      </span>
                      <span className="item-meta">
                        {card.name} &middot; Expires {card.expiry}
                      </span>
                    </span>
                  </label>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => removeCard(card)}
                    aria-label={`Remove ${card.brand} ending in ${card.last4}`}
                    title="Remove card"
                  >
                    <Icon name="delete" />
                  </button>
                </div>
              ))}
            </fieldset>
          )}

          <h2 className="section-title">Add a card</h2>
          <CreditCardForm savedCards={cards} onSave={saveCard} />
        </div>

        <aside className="cart-summary" aria-label="Order summary">
          <h2 className="section-title no-top">Order summary</h2>
          {lines.length === 0 ? (
            <p className="hint small">
              <Icon name="remove_shopping_cart" /> Your cart is empty.
            </p>
          ) : (
            <ul className="summary-lines">
              {lines.map((line) => (
                <li key={line.id} className="summary-row">
                  <span>
                    {line.service}
                    {line.quantity > 1 && ` × ${line.quantity}`}
                  </span>
                  <span>{formatCents(line.lineCents)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatCents(totalCents)}</span>
          </div>
          <button
            type="button"
            className="btn-primary full"
            onClick={placeOrder}
            disabled={!selectedCard || lines.length === 0}
          >
            <Icon name="lock" /> Place order
          </button>
          <p className="hint small">
            <Icon name="info" />
            {lines.length === 0
              ? 'Add something to your cart to place an order.'
              : selectedCard
                ? `Paying with ${selectedCard.brand} ${selectedCard.masked}.`
                : 'Save a card to place your order.'}
          </p>
          <Link to="/cart" className="btn-text back-link">
            <Icon name="arrow_back" /> Back to cart
          </Link>
        </aside>
      </div>

      {/* Screen readers announce "card saved" / "card removed" from here. */}
      <p className="visually-hidden" role="status" aria-live="polite">
        {notice}
      </p>
    </section>
  );
}

export default Checkout;

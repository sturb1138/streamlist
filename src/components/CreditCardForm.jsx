import { useState } from 'react';
import Icon from './Icon.jsx';
import {
  cardBrand,
  demoCard,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  isSavedAlready,
  passesLuhn,
  toSavedCard,
  validateCard,
} from '../utils/creditCard.js';

const EMPTY = { name: '', number: '', expiry: '', cvv: '' };

// Put the cursor back after the same number of digits it was after before
// the spaces or slash were added, so typing in the middle of the number works.
function caretAfterDigits(formatted, digitCount) {
  if (digitCount === 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen++;
    if (seen === digitCount) return i + 1;
  }
  return formatted.length;
}

// Form for adding a credit card. The full number and CVV live only in this form's state.
// onSave receives a safe record (simulated token + masked details) from toSavedCard().
function CreditCardForm({ savedCards, onSave }) {
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [duplicate, setDuplicate] = useState(false);

  const errors = validateCard(values);
  const showError = (field) => (submitted || touched[field]) && errors[field];

  // Formats the number or expiry while the user types and keeps the cursor in place.
  const handleFormatted = (field, formatter) => (event) => {
    const input = event.target;
    const digitsBeforeCaret = digitsOnly(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
    const formatted = formatter(input.value);
    setValues((current) => ({ ...current, [field]: formatted }));
    setDuplicate(false);
    requestAnimationFrame(() => {
      if (document.activeElement !== input) return;
      const caret = caretAfterDigits(formatted, digitsBeforeCaret);
      input.setSelectionRange(caret, caret);
    });
  };

  const handleChange = (field, clean = (text) => text) => (event) => {
    setValues((current) => ({ ...current, [field]: clean(event.target.value) }));
  };

  const handleBlur = (field) => () => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      // Move focus to the first field that needs fixing (helps keyboard and screen reader users).
      const first = ['name', 'number', 'expiry', 'cvv'].find((field) => errors[field]);
      document.getElementById(`card-${first}`)?.focus();
      return;
    }
    if (isSavedAlready(savedCards, values)) {
      setDuplicate(true);
      return;
    }
    onSave(toSavedCard(values));
    setValues(EMPTY);
    setTouched({});
    setSubmitted(false);
  };

  // DEMO ONLY: fills every field with a fake card so the save can be shown in class.
  const fillDemoCard = () => {
    setValues(demoCard());
    setTouched({});
    setSubmitted(false);
    setDuplicate(false);
  };

  // A friendly warning (not a blocker) when all 16 digits are in but fail the card checksum.
  const luhnWarning = !errors.number && !passesLuhn(values.number);
  const brand = cardBrand(values.number);

  return (
    <form className="card-form" onSubmit={handleSubmit} noValidate aria-label="Add a credit card">
      {/* Live preview of the card */}
      <div className="card-preview" aria-hidden="true">
        <div className="card-preview-top">
          <Icon name="contactless" />
          <span className="card-preview-brand">{values.number ? brand : 'Card'}</span>
        </div>
        <span className="card-preview-number">{values.number || '1234 5678 9012 3456'}</span>
        <div className="card-preview-bottom">
          <span>{values.name.trim() || 'NAME ON CARD'}</span>
          <span>{values.expiry || 'MM/YY'}</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="card-name">Name on card</label>
        <input
          id="card-name"
          type="text"
          autoComplete="cc-name"
          value={values.name}
          onChange={handleChange('name')}
          onBlur={handleBlur('name')}
          aria-invalid={Boolean(showError('name'))}
          aria-describedby={showError('name') ? 'card-name-error' : undefined}
          placeholder="Darth Vader"
          maxLength={60}
        />
        {showError('name') && <p id="card-name-error" className="field-error">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="card-number">Card number</label>
        <input
          id="card-number"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          value={values.number}
          onChange={handleFormatted('number', formatCardNumber)}
          onBlur={handleBlur('number')}
          aria-invalid={Boolean(showError('number') || duplicate)}
          aria-describedby="card-number-help"
          placeholder="1234 5678 9012 3456"
          maxLength={19}
          className="mono"
        />
        <p id="card-number-help" className={showError('number') || duplicate ? 'field-error' : 'field-help'}>
          {duplicate
            ? 'A card with this brand, last 4 digits, and expiration is already saved.'
            : showError('number') || 'Format: 1234 5678 9012 3456. Spaces are added for you.'}
        </p>
        {luhnWarning && (
          <p className="field-warning" role="status">
            <Icon name="warning" /> This number doesn&rsquo;t pass the standard card check. You can still save it
            for testing.
          </p>
        )}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="card-expiry">Expiration</label>
          <input
            id="card-expiry"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            value={values.expiry}
            onChange={handleFormatted('expiry', formatExpiry)}
            onBlur={handleBlur('expiry')}
            aria-invalid={Boolean(showError('expiry'))}
            aria-describedby={showError('expiry') ? 'card-expiry-error' : undefined}
            placeholder="MM/YY"
            maxLength={5}
            className="mono"
          />
          {showError('expiry') && <p id="card-expiry-error" className="field-error">{errors.expiry}</p>}
        </div>

        <div className="field">
          <label htmlFor="card-cvv">Security code</label>
          <input
            id="card-cvv"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            value={values.cvv}
            onChange={handleChange('cvv', (text) => digitsOnly(text).slice(0, 3))}
            onBlur={handleBlur('cvv')}
            aria-invalid={Boolean(showError('cvv'))}
            aria-describedby={showError('cvv') ? 'card-cvv-error' : 'card-cvv-help'}
            placeholder="123"
            maxLength={3}
            className="mono"
          />
          {showError('cvv') ? (
            <p id="card-cvv-error" className="field-error">{errors.cvv}</p>
          ) : (
            <p id="card-cvv-help" className="field-help">Checked now, never saved.</p>
          )}
        </div>
      </div>

      <button type="submit" className="btn-primary full">
        <Icon name="add_card" /> Save card
      </button>

      <p className="hint small">
        <Icon name="shield_lock" />
        Demo only: StreamList saves a simulated token, the card brand, the last 4 digits, the expiration, and
        the name. The full card number and security code are never saved. This is not a real payment processor.
      </p>

      {/* DEMO ONLY: fills the form with a fake card for class demonstrations. */}
      <button type="button" className="btn-text demo-card-button" onClick={fillDemoCard}>
        <Icon name="science" /> Use a test card (4242 4242 4242 4242)
      </button>
    </form>
  );
}

export default CreditCardForm;

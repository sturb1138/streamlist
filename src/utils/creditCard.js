// Credit card helpers: formatting, checking, and saving cards.
// The checkout page and the saved-cards list both use these.

// The format the app requires: 1234 5678 9012 3456 (16 digits in groups of four).
export const CARD_NUMBER_PATTERN = /^\d{4} \d{4} \d{4} \d{4}$/;

// Keep only the digits from whatever the user typed or pasted.
export function digitsOnly(text) {
  return text.replace(/\D/g, '');
}

// "1234567890123456" -> "1234 5678 9012 3456" (extra digits are dropped).
export function formatCardNumber(text) {
  const digits = digitsOnly(text).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

// "0428" -> "04/28". A single digit above 1 becomes a month: "5" -> "05".
export function formatExpiry(text) {
  let digits = digitsOnly(text).slice(0, 4);
  if (digits.length === 1 && digits > '1') digits = `0${digits}`;
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// Luhn check: the checksum every real card number passes. It catches most typos.
export function passesLuhn(number) {
  const digits = digitsOnly(number);
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return digits.length > 0 && sum % 10 === 0;
}

// Guess the card brand from the first digits (for the label and icon only).
export function cardBrand(number) {
  const d = digitsOnly(number);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return 'Mastercard';
  if (/^(6011|65|64[4-9])/.test(d)) return 'Discover';
  return 'Card';
}

// "1234 5678 9012 3456" -> "•••• 3456"
export function maskCardNumber(number) {
  return `•••• ${digitsOnly(number).slice(-4)}`;
}

// Returns an object of error messages, one per field. An empty object means the card is OK.
export function validateCard({ name, number, expiry, cvv }, today = new Date()) {
  const errors = {};

  if (name.trim().length < 2) {
    errors.name = 'Enter the name exactly as it appears on the card.';
  } else if (!/^[\p{L}' .-]+$/u.test(name.trim())) {
    errors.name = 'The name can only use letters, spaces, hyphens, apostrophes, and periods.';
  }

  if (!CARD_NUMBER_PATTERN.test(number)) {
    errors.number = 'Enter all 16 digits in the format 1234 5678 9012 3456.';
  }

  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) {
    errors.expiry = 'Enter the expiration date as MM/YY.';
  } else {
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    // A card is good through the last day of its expiration month.
    const firstDayAfter = new Date(year, month, 1);
    if (month < 1 || month > 12) errors.expiry = 'The month must be between 01 and 12.';
    else if (firstDayAfter <= today) errors.expiry = 'This card has expired.';
  }

  if (!/^\d{3}$/.test(cvv)) {
    errors.cvv = 'Enter the 3-digit security code from the back of the card.';
  }

  return errors;
}

// What gets saved in localStorage. The security code (CVV) is never saved:
// card rules (PCI DSS) don't allow storing it, even after a purchase.
export function toSavedCard({ name, number, expiry }) {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    number, // already in the 1234 5678 9012 3456 format
    expiry,
    brand: cardBrand(number),
    savedAt: new Date().toISOString(),
  };
}

// DEMO ONLY: a made-up card for class demonstrations. 4242 4242 4242 4242 is the
// standard "test" number used by payment sandboxes (it passes the Luhn check but
// is not a real account). The expiration is always one year from today so it never expires.
export function demoCard(today = new Date()) {
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = String((today.getFullYear() + 1) % 100).padStart(2, '0');
  return {
    name: 'Ben Kenobi',
    number: '4242 4242 4242 4242',
    expiry: `${month}/${year}`,
    cvv: '123',
  };
}

// Each Google account gets its own saved cards on a shared computer.
export function cardsKey(userId) {
  return `streamlist-cards-${userId}`;
}

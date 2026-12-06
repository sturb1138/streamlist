// Google sign-in helpers.
// Google Identity Services gives the app an "ID token" (a JWT) after the user signs in.
// This file reads that token and checks it before the app trusts it.
import { jwtDecode } from 'jwt-decode';

// The OAuth client ID from the Google Cloud console (Google Auth platform > Clients).
// It is not a secret: Google says web apps don't use a client secret.
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

// localStorage key for the signed-in user.
export const SESSION_KEY = 'streamlist-user';

const GOOGLE_ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

// Turn the credential from <GoogleLogin> into the small user object the app saves.
// Throws an Error with a friendly message if anything about the token is wrong.
export function userFromCredential(credential) {
  if (!credential) throw new Error('Google did not send a sign-in token. Please try again.');

  let claims;
  try {
    claims = jwtDecode(credential);
  } catch {
    throw new Error('The sign-in token could not be read. Please try again.');
  }

  // 1. The token must come from Google.
  if (!GOOGLE_ISSUERS.includes(claims.iss)) {
    throw new Error('This sign-in did not come from Google.');
  }
  // 2. The token must be made for THIS app (our client ID), not some other site.
  if (claims.aud !== GOOGLE_CLIENT_ID) {
    throw new Error('This sign-in was made for a different app.');
  }
  // 3. The token must not be expired ("exp" is in seconds, Date.now() is in milliseconds).
  if (!claims.exp || claims.exp * 1000 < Date.now()) {
    throw new Error('Your sign-in expired. Please sign in again.');
  }
  // 4. Google must have confirmed the email address.
  if (claims.email_verified === false) {
    throw new Error('Please verify your Google email address first.');
  }

  // Save only what the app shows. The token itself is not kept.
  return {
    id: claims.sub, // Google's permanent ID for this account
    name: claims.name || claims.email,
    email: claims.email,
    picture: claims.picture || '',
    signedInAt: Date.now(),
  };
}

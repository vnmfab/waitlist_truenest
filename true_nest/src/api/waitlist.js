// Backend integration layer. Swap the endpoints here; components never call fetch directly.
//
// Contract (see README for full details):
//   POST {API}/waitlist          body: WaitlistSignup   -> 201 { nestNumber: number, referralCode?: string }
//                                                          -> 409 { nestNumber, ... } if the email already joined (treated as success)
//                                                          -> 400 { message } for validation errors
//   GET  {API}/waitlist/count    -> 200 { count: number }
//   GET  {API}/geo               -> 200 { countryCode: "IN" | "US" | ... }   (optional; falls back to the browser time zone)

import { config, isMockMode } from '../config.js';

/**
 * @typedef {Object} WaitlistSignup
 * @property {string} firstName
 * @property {string} email
 * @property {string|null} phone          Optional, never shown publicly.
 * @property {string} country            "I live in" country
 * @property {string} region             "I live in" state or city
 * @property {string} targetCity         Bengaluru | Hyderabad | Vizag | Multi
 * @property {string} budget             ₹1–2 Cr | ₹2–4 Cr | ₹4 Cr+
 * @property {'india'|'nri'} visitorType
 * @property {string|null} referredBy    ?ref= code from the invite link, if any
 * @property {string} source             utm_source or "direct"
 */

const TIMEOUT_MS = 12000;

async function request(path, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${config.apiBaseUrl}${path}`, {
      ...options,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(options.headers || {}) },
    });
    let body = null;
    try { body = await res.json(); } catch { /* empty body */ }
    return { ok: res.ok, status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

/** @param {WaitlistSignup} signup @returns {Promise<{nestNumber:number, referralCode:string}>} */
export async function submitWaitlist(signup) {
  if (isMockMode()) return mockSubmit(signup);
  let res;
  try {
    res = await request('/waitlist', { method: 'POST', body: JSON.stringify(signup) });
  } catch {
    throw new Error('We could not reach truenest. Please check your connection and try again.');
  }
  if (res.ok || res.status === 409) {
    const nestNumber = res.body?.nestNumber;
    if (nestNumber == null) throw new Error('Something went wrong holding your pass. Please try again.');
    return { nestNumber, referralCode: res.body?.referralCode || String(nestNumber) };
  }
  throw new Error(res.body?.message || 'Something went wrong holding your pass. Please try again.');
}

/** @returns {Promise<number|null>} null when unavailable (the page then hides the line). */
export async function fetchWaitlistCount() {
  if (isMockMode()) return null;
  try {
    const res = await request('/waitlist/count');
    return res.ok && typeof res.body?.count === 'number' ? res.body.count : null;
  } catch {
    return null;
  }
}

/** @returns {Promise<string|null>} ISO country code from the backend, or null. */
export async function fetchCountryCode() {
  if (isMockMode()) return null;
  try {
    const res = await request('/geo');
    return res.ok ? res.body?.countryCode || null : null;
  } catch {
    return null;
  }
}

// ---------- Mock mode (no backend yet) ----------
const MOCK_KEY = 'truenest.mock.waitlist';
function mockSubmit(signup) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let db = { next: 108, byEmail: {} };
      try { db = JSON.parse(localStorage.getItem(MOCK_KEY)) || db; } catch { /* storage blocked */ }
      const key = signup.email.trim().toLowerCase();
      if (!db.byEmail[key]) { db.byEmail[key] = db.next; db.next += 1; }
      try { localStorage.setItem(MOCK_KEY, JSON.stringify(db)); } catch { /* ignore */ }
      const nestNumber = db.byEmail[key];
      resolve({ nestNumber, referralCode: String(nestNumber) });
    }, 700);
  });
}

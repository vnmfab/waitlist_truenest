/** Format an amount given in lakhs as ₹X lakh or ₹X.XX Cr (Indian style). */
export function formatLakhs(lakhs) {
  if (lakhs >= 100) {
    const cr = lakhs / 100;
    const text = Number.isInteger(cr) ? String(cr) : cr.toFixed(2).replace(/0$/, '');
    return `₹${text} Cr`;
  }
  return `₹${Math.round(lakhs)} lakh`;
}

/** A saving given in lakhs, exact: ₹2.5 lakh (not ₹3 lakh); ₹1.25 Cr above 100 lakh. */
export function formatSaving(lakhs) {
  return lakhs >= 100 ? `₹${+(lakhs / 100).toFixed(2)} Cr` : `₹${+lakhs.toFixed(2)} lakh`;
}

/** s***@gmail.com: safe to show on a pass people screenshot and share. */
export function maskEmail(email) {
  const [local, domain] = String(email).trim().split('@');
  if (!local || !domain) return '';
  return `${local[0]}***@${domain}`;
}

export function isValidEmail(email) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email).trim());
}

/** Keep digits, spaces, + and - only; empty is allowed (phone is optional). */
export function isValidPhone(phone) {
  const p = String(phone).trim();
  if (!p) return true;
  const digits = p.replace(/\D/g, '');
  return /^[+\d][\d\s-]*$/.test(p) && digits.length >= 7 && digits.length <= 15;
}

/** Pad the Nest number to at least 4 digits: 108 -> "0108". */
export function formatNestNumber(n) {
  return String(n).padStart(4, '0');
}

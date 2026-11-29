import { useEffect, useState } from 'react';
import { fetchCountryCode } from '../api/waitlist.js';

/** true while the media query matches (e.g. desktop layout). */
export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/**
 * 'india' or 'nri'. Order: ?visitor=india|nri in the URL (for testing),
 * then the backend /geo endpoint, then the browser time zone.
 */
export function useVisitorType() {
  const [type, setType] = useState(() => {
    const forced = new URLSearchParams(window.location.search).get('visitor');
    if (forced === 'india' || forced === 'nri') return forced;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta' ? 'india' : 'nri';
  });
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('visitor')) return;
    let alive = true;
    fetchCountryCode().then((code) => { if (alive && code) setType(code === 'IN' ? 'india' : 'nri'); });
    return () => { alive = false; };
  }, []);
  return type;
}

/** Skip the hero video for visitors on data saver / slow networks or with reduced motion. */
export function useLightMedia() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const conn = typeof navigator !== 'undefined' ? navigator.connection : null;
  const slow = !!conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
  return reduced || slow;
}

/** Read the ?ref= invite code and ?utm_source= once. */
export function useAttribution() {
  const [attr] = useState(() => {
    const q = new URLSearchParams(window.location.search);
    return { referredBy: q.get('ref'), source: q.get('utm_source') || 'direct' };
  });
  return attr;
}

/** useState that survives reloads (falls back to memory if storage is blocked). */
export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial; } catch { return initial; }
  });
  useEffect(() => {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch { /* storage blocked */ }
  }, [key, value]);
  return [value, setValue];
}

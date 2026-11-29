import { useEffect, useMemo, useRef, useState } from 'react';
import { config } from '../config.js';
import { budgets, cities, copy, residence } from '../data/content.js';
import { isValidEmail, isValidPhone, maskEmail, formatNestNumber } from '../utils/format.js';
import { LockIcon, WhatsAppIcon } from './icons.jsx';

/** Request-your-Nest-Pass form. Calls onSubmit(signup) and shows its error, if any. */
export function WaitlistForm({ visitorType, initial, onSubmit, budgetHint }) {
  const defaultCountry = visitorType === 'nri' ? 'United States' : 'India';
  const [form, setForm] = useState(() => ({
    firstName: '', email: '', phone: '', country: defaultCountry, region: residence[defaultCountry][0][0],
    targetCity: 'Hyderabad', budget: '₹2–4 Cr', ...(initial || {}),
  }));
  // If the India/NRI detection finishes after the form appears, update the default
  // country, unless the visitor has already chosen one themselves.
  const [countryTouched, setCountryTouched] = useState(!!initial);
  useEffect(() => {
    if (countryTouched) return;
    setForm((f) => ({ ...f, country: defaultCountry, region: residence[defaultCountry][0][0] }));
  }, [defaultCountry, countryTouched]);
  // Follow the budget the visitor tried in the "What if" section, until they pick one in the form.
  const [budgetTouched, setBudgetTouched] = useState(!!initial);
  useEffect(() => {
    if (budgetHint && !budgetTouched) setForm((f) => ({ ...f, budget: budgetHint }));
  }, [budgetHint, budgetTouched]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    const value = e && e.target ? e.target.value : e;
    setForm((f) => ({ ...f, [key]: value, ...(key === 'country' ? { region: residence[value][0][0] } : {}) }));
    if (key === 'country' || key === 'region') setCountryTouched(true);
    setErrors((er) => ({ ...er, [key]: undefined }));
    setSubmitError('');
  };

  const validate = () => {
    const er = {};
    if (!form.firstName.trim()) er.firstName = 'Please add your first name.';
    if (!isValidEmail(form.email)) er.email = 'Please enter a valid email so we can hold your pass.';
    if (!isValidPhone(form.phone)) er.phone = 'Please check the phone number, or leave it empty.';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      await onSubmit({ ...form, firstName: form.firstName.trim(), email: form.email.trim(), phone: form.phone.trim() || null });
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const phoneHint = form.country === 'India' ? '+91 98490 12345' : '+1 469 555 0192';
  const firstError = errors.firstName || errors.email || errors.phone;

  return (
    <form className="card" onSubmit={handleSubmit} noValidate aria-labelledby="join-title">
      <div className="card__head">
        <p className="eyebrow">Wave 1 early access</p>
        <h2 className="card__title" id="join-title">Request your Nest Pass</h2>
        <p className="note" style={{ fontSize: 13 }}>
          Join the waitlist for platform access. Phase 1 opens in Bengaluru, Hyderabad and Vizag in {config.launchWindow}.
        </p>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="firstName">First name</label>
        <input id="firstName" className="input" autoComplete="given-name" placeholder="e.g. Karthik"
          value={form.firstName} onChange={set('firstName')} aria-invalid={!!errors.firstName} />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="email">Personal email</label>
        <input id="email" className="input" type="email" inputMode="email" autoComplete="email" placeholder="name@gmail.com"
          value={form.email} onChange={set('email')} aria-invalid={!!errors.email} />
      </div>

      <fieldset className="field">
        <legend className="field__label">I live in</legend>
        <div className="grid-2">
          <select className="select" aria-label="Country" value={form.country} onChange={set('country')}>
            {Object.keys(residence).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select" aria-label="State or city" value={form.region} onChange={set('region')}>
            {residence[form.country].map(([name]) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Where do you want to buy?</legend>
        <div className="grid-4">
          {cities.map((c) => (
            <button key={c.label} type="button" className="pill lift" aria-pressed={form.targetCity === c.label}
              onClick={() => set('targetCity')(c.label)}>{c.label}</button>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Estimated budget</legend>
        <div className="grid-3">
          {budgets.map((b) => (
            <button key={b} type="button" className="pill lift" aria-pressed={form.budget === b}
              onClick={() => { setBudgetTouched(true); set('budget')(b); }}>{b}</button>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label className="field__label" htmlFor="phone">Phone <span className="field__hint">(optional, never shared)</span></label>
        <input id="phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder={phoneHint}
          value={form.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
      </div>

      {(firstError || submitError) && <p className="error" role="alert">{firstError || submitError}</p>}

      <button type="submit" className="btn btn--navy" disabled={busy}>{busy ? 'Holding your pass…' : 'Lock my Nest Pass'}</button>
      <p className="reassure"><LockIcon /> ₹0 for buyers. No calls unless you ask.</p>
    </form>
  );
}

function routeFor(pass) {
  const codeFor = (country, region) => (residence[country].find(([n]) => n === region) || [, 'INTL'])[1];
  const fromCode = codeFor(pass.country, pass.region);
  const fromName = pass.country === 'India' ? pass.region : `${pass.region}, ${pass.country}`;
  const city = cities.find((c) => c.label === pass.targetCity) || cities[1];
  const local = pass.country === 'India' && fromCode === city.code;
  const toName = city.label === 'Multi' ? 'Multi-city' : `${city.label}${local ? ' (local)' : ''}`;
  return { fromCode, fromName, toCode: city.code, toName };
}

/** WhatsApp share link for a reserved pass. */
export function shareHref(pass, inviteUrl) {
  return `https://wa.me/?text=${encodeURIComponent(copy.whatsappMessage(formatNestNumber(pass.nestNumber), inviteUrl))}`;
}

/** "What happens next" as a 3-step timeline (review mockups). */
function PassTimeline() {
  return (
    <ol className="timeline" aria-label="What happens next">
      {copy.timeline.map((s) => (
        <li key={s.when} className="timeline__step" data-done={s.done || undefined}>
          <span className="timeline__dot" aria-hidden="true">{s.done ? '✓' : ''}</span>
          <div>
            <span className="timeline__when">{s.when}</span>
            <span className="timeline__text">{s.text}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Confirmation: the Nest Pass ticket, WhatsApp share, copy link, edit. */
export function NestPass({ pass, inviteUrl, onEdit, compact = false, timeline = false, onBack }) {
  const [copied, setCopied] = useState(false);
  const route = useMemo(() => routeFor(pass), [pass]);
  const nestNo = formatNestNumber(pass.nestNumber);
  const waHref = `https://wa.me/?text=${encodeURIComponent(copy.whatsappMessage(nestNo, inviteUrl))}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = inviteUrl; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const Title = compact ? 'h2' : 'h1';
  return (
    <div className={compact ? 'card' : 'pass-screen'}>
      {onBack && (
        <button type="button" className="pass-back" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          Back to truenest
        </button>
      )}
      <div className="card__head">
        {compact && <p className="eyebrow">Wave 1 · Reserved</p>}
        <Title className={compact ? 'card__title' : 'pass-title'}>You're in, {pass.firstName}.</Title>
        <p className="note" style={{ fontSize: 14 }}>
          Nest No. {nestNo} is held for {maskEmail(pass.email)} ahead of our {config.launchWindow} launch.
        </p>
      </div>

      <div className="ticket lift" aria-label={`Nest Pass number ${nestNo}`}>
        <div className="ticket__main">
          <div className="ticket__top"><span className="ticket__brand">truenest</span><span className="ticket__wave">WAVE 1</span></div>
          <div><div className="ticket__label">NEST NO.</div><div className="ticket__num">{nestNo}</div></div>
          <div className="route">
            <div className="route__end"><span className="route__code">{route.fromCode}</span><span className="route__name">{route.fromName}</span></div>
            <span className="route__line" aria-hidden="true" />
            <div className="route__end route__end--right"><span className="route__code">{route.toCode}</span><span className="route__name">{route.toName}</span></div>
          </div>
          <dl className="ticket__meta">
            <div><dt>MEMBER</dt><dd>{pass.firstName}</dd></div>
            <div><dt>BUDGET</dt><dd>{pass.budget}</dd></div>
            <div><dt>OPENS</dt><dd style={{ color: 'var(--gold-on-navy)' }}>{config.launchWindow}</dd></div>
          </dl>
        </div>
        <div className="ticket__stub">
          {/* Plug in a QR library (e.g. qrcode.react) here: <QRCodeSVG value={inviteUrl} size={76} /> */}
          <div className="ticket__qr" aria-hidden="true">QR</div>
          <span className="ticket__stub-label">SCAN TO JOIN</span>
        </div>
      </div>

      {timeline ? <PassTimeline /> : <p className="next-steps"><strong>What happens next:</strong> {copy.nextSteps}</p>}

      <div className="actions-2">
        <a className="btn btn--whatsapp" href={waHref} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Share on WhatsApp</a>
        <button type="button" className="btn btn--outline" onClick={copyLink} aria-live="polite">
          {copied ? 'Invite link copied' : 'Copy invite link'}
        </button>
      </div>
      <button type="button" className="btn btn--link" onClick={onEdit}>Edit my details</button>
      {onBack && (
        <button type="button" className="btn btn--outline pass-explore" onClick={onBack}>Explore truenest</button>
      )}
    </div>
  );
}

/**
 * Mobile bottom sheet that holds the sign-up form (review mockups).
 * Opens from any "Join" / "Reserve" button, so visitors never have to scroll to the end of the page.
 */
export function JoinSheet({ open, onClose, children }) {
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => {
      if (panel.current) panel.current.scrollTop = 0;
      const f = document.getElementById('firstName');
      if (f) f.focus({ preventScroll: true });
    }, 320);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); clearTimeout(t); };
  }, [open, onClose]);
  return (
    <div className="sheet" data-open={open || undefined} inert={!open}>
      <div className="sheet__backdrop" onClick={onClose} />
      <div className="sheet__panel" ref={panel} role="dialog" aria-modal="true" aria-labelledby="join-title">
        <div className="sheet__bar">
          <span className="sheet__grab" aria-hidden="true" />
          <button type="button" className="sheet__close" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

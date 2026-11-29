import { useState } from 'react';
import { config } from '../config.js';
import { pillars, verificationChecks, exampleListing, exampleByPrice, savingRate } from '../data/content.js';
import { formatLakhs, formatSaving } from '../utils/format.js';
import { CheckIcon } from './icons.jsx';

export function Pillars({ dark = false }) {
  return (
    <ul className={`pillars${dark ? ' pillars--dark' : ''}`}>
      {pillars.map((p) => (
        <li key={p.n} className={`pillar lift${dark ? ' lift--dark' : ''}`}>
          <span className="pillar__num" aria-hidden="true">{p.n}</span>
          <div>
            <h3 className="pillar__title">{p.title}</h3>
            <p className="pillar__desc">{p.desc}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Small line icons for the promise tiles (mobile, review mockups). */
const PROMISE_ICONS = [
  // ₹0: rupee in a circle
  <svg key="0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 8h6M9 11h6M13.5 8c1.5 0 2 1.2 2 1.5S15 13 12 13h-1.5l4 4" /></svg>,
  // clear title: shield with tick
  <svg key="1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>,
  // phone stays yours: phone with lock
  <svg key="2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><rect x="9.5" y="11" width="5" height="4" rx="1" /><path d="M10.5 11V9.8a1.5 1.5 0 0 1 3 0V11" /></svg>,
  // whole journey: house with path
  <svg key="3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /><path d="M10 20v-5h4v5" /></svg>,
];

/**
 * Mobile: the four promises. Collapsed by default to a slim row of icons;
 * the arrow (or any icon) opens tappable 2×2 tiles with the picked promise's detail below.
 */
export function PillarTiles({ title }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(0);
  const active = pillars[picked];
  const openAt = (i) => { setPicked(i); setOpen(true); };
  return (
    <div className="ptiles" data-open={open || undefined}>
      <button type="button" className="ptiles__toggle" aria-expanded={open} aria-controls="ptiles-body" onClick={() => setOpen((o) => !o)}>
        <span className="eyebrow">{title}</span>
        <svg className="ptiles__chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        <span className="visually-hidden">{open ? 'Hide details' : 'Show details'}</span>
      </button>

      {!open && (
        <ul className="ptiles__strip">
          {pillars.map((p, i) => (
            <li key={p.n}>
              <button type="button" className="pstrip" onClick={() => openAt(i)}>
                <span className="ptile__icon">{PROMISE_ICONS[i]}</span>
                <span className="pstrip__label">{p.short}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div id="ptiles-body" hidden={!open}>
        <div className="ptiles__grid" role="group" aria-label="Our promises">
          {pillars.map((p, i) => (
            <button key={p.n} type="button" className="ptile" aria-pressed={picked === i} onClick={() => setPicked(i)}>
              <span className="ptile__icon">{PROMISE_ICONS[i]}</span>
              <span className="ptile__title">{p.title}</span>
            </button>
          ))}
        </div>
        <p className="ptiles__detail" aria-live="polite">{active.desc}</p>
      </div>
    </div>
  );
}

const MIN_LAKHS = 50;
const MAX_LAKHS = 1000;

/** "See what you keep": typical brokerage vs ₹0 on truenest. */
export function SavingsCalculator() {
  const [priceLakhs, setPriceLakhs] = useState(200);
  const [rate, setRate] = useState(2);
  const fee = (priceLakhs * rate) / 100;
  return (
    <section className="section" id="savings" aria-labelledby="savings-title">
      <p className="eyebrow">01 · What brokerage costs</p>
      <h2 className="h2" id="savings-title">See what you keep.</h2>
      <label htmlFor="price" className="note" style={{ fontSize: 13 }}>Home price</label>
      <div className="calc__row">
        <output className="calc__price" htmlFor="price" aria-live="polite">{formatLakhs(priceLakhs)}</output>
        <div className="calc__rates" role="group" aria-label="Typical brokerage rate">
          {[1, 2].map((r) => (
            <button key={r} type="button" className="pill pill--round lift" aria-pressed={rate === r} onClick={() => setRate(r)}>
              {r}%
            </button>
          ))}
        </div>
      </div>
      <input
        id="price"
        className="calc__slider"
        type="range"
        min={MIN_LAKHS}
        max={MAX_LAKHS}
        step={10}
        value={priceLakhs}
        onChange={(e) => setPriceLakhs(Number(e.target.value))}
        aria-valuetext={formatLakhs(priceLakhs)}
      />
      <div className="calc__result lift">
        <div className="calc__cell">
          <span className="calc__label">Typical broker</span>
          <span className="calc__fee"><span className="visually-hidden">would charge </span>{formatLakhs(fee)}</span>
        </div>
        <div className="calc__cell calc__cell--truenest">
          <span className="calc__label">On truenest</span>
          <span className="calc__zero">₹0</span>
        </div>
      </div>
      <p className="note">Illustrative only. Buyer-side brokerage on resale homes is commonly 1–2% in India and varies by city and deal.</p>
    </section>
  );
}

/** "Every home arrives already verified": an example listing with tappable check chips. */
export function VerifiedListing({ num = '02', priceLakhs = null }) {
  // On the review mockups the card follows the visitor's price; otherwise the fixed example.
  const listing = priceLakhs == null ? exampleListing : {
    name: exampleByPrice.find((e) => priceLakhs <= e.upTo).name,
    price: formatLakhs(priceLakhs),
    meta: `Pre-owned · Direct from owner · ₹0 brokerage · you keep ${formatSaving(priceLakhs * savingRate)}`,
  };
  const [picked, setPicked] = useState(0);
  const active = verificationChecks[picked];
  return (
    <section className="section" id="verified" aria-labelledby="verified-title">
      <p className="eyebrow">{num} · What you'll see</p>
      <h2 className="h2" id="verified-title">Every home arrives already verified.</h2>
      <p className="lede">
        You'll never browse an unchecked listing. Every home on truenest, new or pre-owned, carries a Verified badge
        backed by five checks. Tap a check to see what it covers.
      </p>
      <article className="listing">
        <div className="listing__photo">
          <img src={config.media.listingPhoto} alt="Example of a verified home" loading="lazy" />
          <span className="badge badge--verified"><CheckIcon /> VERIFIED · 5/5</span>
          <span className="badge badge--example">EXAMPLE LISTING</span>
        </div>
        <div className="listing__body">
          <div className="listing__top">
            <h3 className="listing__name" key={`n${listing.name}`}>{listing.name}</h3>
            <span className="listing__price listing__flash" key={`p${listing.price}`}>{listing.price}</span>
          </div>
          <p className="listing__meta">{listing.meta}</p>
          <div className="chips" role="group" aria-label="Verification checks">
            {verificationChecks.map((c, i) => (
              <button key={c.short} type="button" className="chip lift" aria-pressed={picked === i} onClick={() => setPicked(i)}>
                <CheckIcon /> {c.short}
              </button>
            ))}
          </div>
          <div className="listing__detail" aria-live="polite">
            <p className="listing__detail-title">{active.title}</p>
            <p className="listing__detail-desc">{active.desc}</p>
          </div>
        </div>
      </article>
    </section>
  );
}

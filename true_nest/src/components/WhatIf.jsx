import { useEffect, useRef, useState } from 'react';
import { config } from '../config.js';
import { whatIf } from '../data/content.js';
import { MOCKUP_IDS } from '../routes.js';
import { useLightMedia, useMediaQuery } from '../hooks/hooks.js';
import { formatLakhs, formatSaving } from '../utils/format.js';
import { ArrowIcon, WhatsAppIcon } from './icons.jsx';

const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const savingText = formatSaving;

/** true once the element has scrolled into view (stays true). */
function useInView(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}

/** Counts from `from` to `to` once `start` is true; runs again whenever from/to change. */
function useCountTo(from, to, start, ms = 1800, delayMs = 400) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (!start) return;
    if (reduced) { setValue(to); return; }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      const eased = 1 - Math.pow(1 - k, 3);
      setValue(from + (to - from) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    setValue(from);
    const delay = setTimeout(() => { raf = requestAnimationFrame(tick); }, delayMs);
    return () => { clearTimeout(delay); cancelAnimationFrame(raf); };
  }, [start, from, to, ms, delayMs, reduced]);
  return value;
}

/**
 * The fal.ai video for this mockup, with captions over it.
 * Fallbacks while files are being made: no .mp4 yet -> its .jpg still; no .jpg either -> the hero video.
 */
function WhatIfFilm({ id }) {
  const light = useLightMedia();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const media = config.media.whatIf[id];
  const { captions, name, beats, float } = whatIf.variants[id];
  // 'video' = whatif-N.mp4, 'still' = whatif-N.jpg only, 'hero' = placeholder hero video
  const [stage, setStage] = useState(light ? 'still' : 'video');
  const [line, setLine] = useState(0);
  const ref = useRef(null);

  useEffect(() => { if (light && stage === 'video') setStage('still'); }, [light, stage]);

  const video = stage === 'hero' ? config.media.heroVideo : media.video;
  const poster = stage === 'hero' ? config.media.heroPoster : media.poster;
  const showVideo = !light && stage !== 'still';

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  }, [showVideo, video]);

  const synced = showVideo && stage === 'video' && !!beats; // follow the video's own timing
  const floatRef = useRef(null);

  // Captions on a timer when there is no synced video.
  useEffect(() => {
    if (synced || reduced || captions.length < 2) return;
    const t = setInterval(() => setLine((i) => (i + 1) % captions.length), 3000);
    return () => clearInterval(t);
  }, [synced, reduced, captions.length]);

  // Synced mode: read the video clock each frame; switch captions on the beats and move the "−2.5%" label.
  useEffect(() => {
    if (!synced) return;
    let raf;
    let last = -1;
    const tick = () => {
      const v = ref.current;
      if (v) {
        const t = v.currentTime || 0;
        let i = 0;
        beats.forEach((b, k) => { if (t >= b) i = k; });
        if (i !== last) { last = i; setLine(i); }
        const el = floatRef.current;
        if (el && float) {
          const k = Math.min(1, Math.max(0, (t - float.start) / (float.end - float.start)));
          const x = float.from[0] + (float.to[0] - float.from[0]) * k;
          const y = float.from[1] + (float.to[1] - float.from[1]) * k;
          const fade = t < float.start ? 0 : k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1;
          el.style.left = `${x}%`;
          el.style.top = `${y}%`;
          el.style.opacity = String(fade);
          el.style.transform = `translate(-50%, -50%) scale(${0.85 + 0.35 * k})`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [synced, beats, float]);

  const todo = stage === 'still' && !light ? `add ${media.video.split('/').pop()}`
    : stage === 'hero' ? `add ${media.poster.split('/').pop()} + .mp4` : null;

  return (
    <figure className="whatif-film lift">
      {showVideo ? (
        <video ref={ref} key={video} src={video} poster={poster} autoPlay muted loop playsInline preload="metadata"
          aria-hidden="true" onError={() => setStage(stage === 'video' ? 'still' : 'hero')} />
      ) : (
        <img key={poster} src={stage === 'hero' ? config.media.heroPoster : media.poster} alt=""
          onError={() => { if (stage !== 'hero') setStage('hero'); }} />
      )}
      {float && stage !== 'hero' && (
        <span ref={floatRef} className="whatif-film__float" aria-hidden="true"
          style={synced ? { opacity: 0 } : { left: `${float.from[0]}%`, top: `${(float.from[1] + float.to[1]) / 2}%` }}>
          {float.text}
        </span>
      )}
      <figcaption className="whatif-film__caption">
        <span className="visually-hidden">{captions.join(' ')}</span>
        {captions.map((c, i) => (
          <span key={c} className="whatif-film__line" data-on={i === line || undefined} aria-hidden="true">{c}</span>
        ))}
      </figcaption>
      {todo && import.meta.env.DEV && <span className="whatif-film__todo">Placeholder · {todo}</span>}
      <span className="whatif-film__tag">{name}</span>
    </figure>
  );
}

/** Real-life feel for a saving given in lakhs. Rough and labelled illustrative on the page. */
function feelsLike(lakhs) {
  const hit = whatIf.equivalents.find((e) => lakhs <= e.upTo);
  return (hit || whatIf.equivalents[whatIf.equivalents.length - 1]).text;
}

/**
 * "What if every home in India cost 2.5% less?" — video + the visitor's own number + a nudge to the form.
 * Replaces the separate brokerage calculator on the review mockups.
 */
export function WhatIf({ id, reserved, onPickPrice, onJoin, shareHref }) {
  const ref = useRef(null);
  const seen = useInView(ref);
  const [lakhs, setLakhs] = useState(whatIf.defaultLakhs); // home price, in lakhs
  const [tapped, setTapped] = useState(false);
  const from = lakhs * 100000;
  const to = from * (1 - whatIf.saving);
  const savedLakhs = lakhs * whatIf.saving;
  // First reveal is slow and dramatic; every later tap is a quick, snappy drop.
  const price = useCountTo(from, to, seen, tapped ? 700 : 1800, tapped ? 60 : 400);
  const done = Math.abs(price - to) < 1;

  const pick = (value) => {
    setTapped(true);
    setLakhs(value);
    if (onPickPrice) onPickPrice(value);
  };

  const goToForm = (e) => {
    e.preventDefault();
    if (onJoin) { onJoin(); return; }
    const join = document.getElementById('join');
    if (join) join.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => { const f = document.getElementById('firstName'); if (f) f.focus({ preventScroll: true }); }, 700);
  };

  return (
    <section className="whatif" id="what-if" aria-labelledby="whatif-title" ref={ref}>
      <div className="container whatif__grid">
        <WhatIfFilm id={id} />
        <div className="whatif__copy">
          <p className="eyebrow eyebrow--on-navy">The big what if</p>
          <h2 className="whatif__title" id="whatif-title">{whatIf.question}</h2>

          <div className="whatif__try">
            <div className="whatif__try-head">
              <span className="whatif__price-label" id="whatif-try">Try your home's price</span>
              <div className="whatif__chips" role="group" aria-labelledby="whatif-try">
                {whatIf.quickPrices.map((v) => (
                  <button key={v} type="button" className="whatif__chip" aria-pressed={lakhs === v} onClick={() => pick(v)}>
                    {formatLakhs(v)}
                  </button>
                ))}
              </div>
            </div>
            <input className="whatif__slider" type="range" min={whatIf.minLakhs} max={whatIf.maxLakhs} step={5} value={lakhs}
              aria-label="Home price" aria-valuetext={formatLakhs(lakhs)} onChange={(e) => pick(Number(e.target.value))} />

            <div className="whatif__price" aria-live="off">
              <div>
                <span className="whatif__price-label">Today</span>
                <span className="whatif__was">{rupees(from)}</span>
              </div>
              <div>
                <span className="whatif__price-label">What if</span>
                <span className="whatif__now" data-done={done || undefined}>{rupees(price)}</span>
              </div>
            </div>
            <p className="whatif__kept" aria-live="polite">
              <strong>{savingText(savedLakhs)}</strong> stays with your family
              <span className="whatif__feels"> ≈ {feelsLike(savedLakhs)}</span>
            </p>
          </div>

          <div className="whatif__sides">
            {whatIf.sides.map((s, i) => (
              <div key={s.who} className="whatif__side lift lift--dark" style={{ order: i * 2 }}>
                <span className="whatif__side-who">{s.who}</span>
                <span className="whatif__side-value">{s.value}</span>
                <span className="whatif__side-desc">{s.desc}</span>
              </div>
            ))}
            <div className="whatif__between" aria-hidden="true" style={{ order: 1 }}>
              <span>Nothing<br />in between</span>
            </div>
          </div>

          {reserved && shareHref && (
            <a className="btn btn--whatsapp whatif__cta" href={shareHref} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Share with a friend · they save too
            </a>
          )}
          {!reserved && (
            <a className="btn btn--gold whatif__cta" href="#join" onClick={goToForm}>
              Keep my {savingText(savedLakhs)}<span className="whatif__cta-long"> · Reserve my Nest Pass</span><span className="whatif__cta-short"> · Join waitlist</span> <ArrowIcon />
            </a>
          )}
          <p className="whatif__note">{whatIf.note}</p>
        </div>
      </div>
    </section>
  );
}

/** Floating switcher so the reviewer can flip between the current page and the three options. */
export function MockupSwitcher({ current }) {
  const items = [{ href: '/', label: 'Current', id: null }, ...MOCKUP_IDS.map((id) => ({ href: `/mockup${id}`, label: whatIf.variants[id].label, id }))];
  return (
    <nav className="switcher" aria-label="Review mockups">
      <span className="switcher__label">Review</span>
      {items.map((it) => (
        <a key={it.href} href={it.href} className="switcher__item" aria-current={it.id === current ? 'page' : undefined}>
          {it.id ? <><span className="switcher__long">Option&nbsp;</span>{it.label.replace('Option ', '')}</> : it.label}
        </a>
      ))}
    </nav>
  );
}

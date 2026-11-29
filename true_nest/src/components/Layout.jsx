import { useEffect, useRef } from 'react';
import { config } from '../config.js';
import { copy } from '../data/content.js';
import { useLightMedia } from '../hooks/hooks.js';

export function Header({ desktop, reserved, onJoin, onHome, onPass }) {
  const click = (fn) => (fn ? (e) => { e.preventDefault(); fn(); } : undefined);
  return (
    <header className={`header${desktop ? ' header--in-band' : ''}`}>
      <div className="container header__inner">
        <a className="wordmark" href="#top" aria-label="truenest home" onClick={click(onHome)}>truenest</a>
        {reserved && !desktop && !onPass ? (
          <span className="header__status">WAVE 1 · RESERVED</span>
        ) : (
          <nav className="header__nav" aria-label="Main">
            {desktop && <a className="header__link" href="#savings">Savings</a>}
            {desktop && <a className="header__link" href="#verified">Verified homes</a>}
            <a className="header__cta" href="#join" onClick={click(reserved && onPass ? onPass : onJoin)}>{reserved ? 'My Nest Pass' : 'Join the waitlist'}</a>
          </nav>
        )}
      </div>
    </header>
  );
}

/** Silent looping hero video in a frame. Shows the still image on data saver, slow networks or reduced motion. */
export function HeroFilm() {
  const light = useLightMedia();
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // React does not reliably set the muted attribute; autoplay needs it.
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  }, [light]);
  return (
    <div className="hero-film lift">
      {light ? (
        <img src={config.media.heroPoster} alt="Calm apartment living room at sunset" />
      ) : (
        <video
          ref={ref}
          src={config.media.heroVideo}
          poster={config.media.heroPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Calm apartment living room at sunset"
        />
      )}
    </div>
  );
}

export function Cities() {
  return (
    <ul className="cities" aria-label={`Phase 1 cities, ${config.launchWindow}`}>
      <li className="cities__label">Phase 1 · {config.launchWindow}</li>
      {config.phase1Cities.map((c) => <li key={c} className="cities__chip">{c}</li>)}
    </ul>
  );
}

export function CountLine({ count }) {
  if (count == null) return null;
  return <p className="count-line">{count.toLocaleString('en-IN')} people have already reserved a Nest Pass</p>;
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__line">{copy.footerLine}</p>
        <p className="footer__meta">{copy.footerMeta}</p>
      </div>
    </footer>
  );
}

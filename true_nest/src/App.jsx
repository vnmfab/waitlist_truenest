import { useCallback, useEffect, useState } from 'react';
import { config } from './config.js';
import { copy } from './data/content.js';
import { submitWaitlist, fetchWaitlistCount } from './api/waitlist.js';
import { useAttribution, useMediaQuery, useStoredState, useVisitorType } from './hooks/hooks.js';
import { Header, HeroFilm, Cities, CountLine, Footer } from './components/Layout.jsx';
import { Pillars, PillarTiles, SavingsCalculator, VerifiedListing } from './components/Sections.jsx';
import { WaitlistForm, NestPass, JoinSheet, shareHref } from './components/Waitlist.jsx';
import { ArrowIcon } from './components/icons.jsx';
import { WhatIf, MockupSwitcher } from './components/WhatIf.jsx';
import { getMockupId } from './routes.js';

export default function App() {
  const [mockup] = useState(() => getMockupId()); // 1, 2, 3 on /mockupN, null on the home page
  const desktop = useMediaQuery('(min-width: 1024px)');
  const visitorType = useVisitorType();
  const { referredBy, source } = useAttribution();
  const [pass, setPass] = useStoredState('truenest.pass', null); // remembered on this device
  const [editing, setEditing] = useState(false);
  const [count, setCount] = useState(null);
  // Budget picked in the "What if" section, pre-selected in the form (mockups only).
  const [budgetHint, setBudgetHint] = useState(null);
  const [pickedLakhs, setPickedLakhs] = useState(200); // ₹2 Cr, same default as the "What if" section
  const onPickPrice = (lakhs) => {
    setPickedLakhs(lakhs);
    setBudgetHint(lakhs < 200 ? '₹1–2 Cr' : lakhs < 400 ? '₹2–4 Cr' : '₹4 Cr+');
  };

  // Phones (all pages): the form lives in a bottom sheet, opened from every Join / Reserve button.
  const [sheetOpen, setSheetOpen] = useState(false);
  // Phones, after joining: true = the pass screen, false = the home page (with "My Nest Pass" access).
  const [viewPass, setViewPass] = useState(false);
  const goHome = useCallback(() => { setViewPass(false); window.scrollTo({ top: 0 }); }, []);
  const goPass = useCallback(() => { setViewPass(true); window.scrollTo({ top: 0 }); }, []);
  const openSheet = useCallback(() => setSheetOpen(true), []);
  const closeSheet = useCallback(() => { setSheetOpen(false); setEditing(false); }, []);
  // Sticky "Reserve" bar appears once the hero's own button has scrolled away.
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (desktop) return;
    const onScroll = () => setPastHero(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [desktop]);

  useEffect(() => {
    if (mockup) document.title = `truenest · Mockup ${mockup} (review)`;
  }, [mockup]);

  useEffect(() => {
    if (config.showLiveCount) fetchWaitlistCount().then(setCount);
  }, []);

  const showPass = !!pass && !editing;
  const inviteUrl = (() => {
    const base = config.publicUrl || `${window.location.origin}${window.location.pathname}`;
    return pass ? `${base}?ref=${encodeURIComponent(pass.referralCode)}` : base;
  })();

  const handleSubmit = async (form) => {
    const result = await submitWaitlist({ ...form, visitorType, referredBy, source });
    setPass({ ...form, ...result });
    setEditing(false);
    setSheetOpen(false);
    setViewPass(true);
    if (!desktop) window.scrollTo({ top: 0 });
  };

  const form = (
    <WaitlistForm
      visitorType={visitorType}
      budgetHint={budgetHint}
      initial={editing && pass ? { firstName: pass.firstName, email: pass.email, phone: pass.phone || '', country: pass.country, region: pass.region, targetCity: pass.targetCity, budget: pass.budget } : null}
      onSubmit={handleSubmit}
    />
  );
  const share = pass ? shareHref(pass, inviteUrl) : null;
  const eyebrow = visitorType === 'nri' ? copy.eyebrowNri : copy.eyebrowIndia;

  if (desktop) {
    return (
      <div className="page" id="top">
        <div className="hero">
          <Header desktop reserved={showPass} />
          <section className="container hero__grid" aria-label="truenest">
            <div className="hero__left">
              <HeroFilm />
              <p className="eyebrow eyebrow--on-navy">{eyebrow}</p>
              <h1 className="hero__title">{copy.heroTitle}</h1>
              <p className="hero__sub">{copy.heroSub}</p>
              <Cities />
              <Pillars dark />
              <CountLine count={count} />
            </div>
            <div className="hero__right" id="join">
              {showPass ? <NestPass compact timeline pass={pass} inviteUrl={inviteUrl} onEdit={() => setEditing(true)} /> : form}
            </div>
          </section>
        </div>
        {mockup && <WhatIf id={mockup} reserved={showPass} onPickPrice={onPickPrice} shareHref={share} />}
        <main className={`container band${mockup ? ' band--solo' : ''}`}>
          {!mockup && <SavingsCalculator />}
          <VerifiedListing num={mockup ? '01' : '02'} priceLakhs={mockup ? pickedLakhs : null} />
        </main>
        <Footer />
        {mockup && <MockupSwitcher current={mockup} />}
      </div>
    );
  }

  if (showPass && viewPass) {
    return (
      <div className="page" id="top">
        <Header reserved onHome={goHome} />
        <main>
          <NestPass pass={pass} inviteUrl={inviteUrl} timeline onBack={goHome}
            onEdit={() => { setEditing(true); setSheetOpen(true); }} />
        </main>
        <Footer />
        {mockup && <MockupSwitcher current={mockup} />}
      </div>
    );
  }

  return (
    <div className="page page--sheet" id="top">
      <Header onJoin={openSheet} reserved={showPass} onPass={showPass ? goPass : undefined} />
      <main>
        <section className="hero hero__mobile" aria-label="truenest">
          <HeroFilm />
          <p className="eyebrow eyebrow--on-navy">{eyebrow}</p>
          <h1 className="hero__title">{copy.heroTitle}</h1>
          <p className="hero__sub">{copy.heroSub}</p>
          <Cities />
          <a className="btn btn--gold" href="#join" onClick={(e) => { e.preventDefault(); if (showPass) goPass(); else openSheet(); }}>
            {showPass ? 'View my Nest Pass' : 'Reserve my Nest Pass'} <ArrowIcon />
          </a>
          <CountLine count={count} />
        </section>
        {mockup && <WhatIf id={mockup} reserved={showPass} onPickPrice={onPickPrice} onJoin={openSheet} shareHref={share} />}
        {!mockup && <SavingsCalculator />}
        <VerifiedListing num={mockup ? '01' : '02'} priceLakhs={mockup ? pickedLakhs : null} />
        <section className="section" aria-labelledby="promises-title">
          <PillarTiles title={<span id="promises-title">{mockup ? '02' : '03'} · What you can count on</span>} />
        </section>
      </main>
      <Footer />
      <div className="joinbar" data-show={(pastHero && !sheetOpen) || undefined}>
        <button type="button" className="btn btn--gold" onClick={showPass ? goPass : openSheet} tabIndex={pastHero ? 0 : -1}>
          {showPass ? 'View my Nest Pass' : 'Reserve my Nest Pass · free'} <ArrowIcon />
        </button>
      </div>
      <JoinSheet open={sheetOpen} onClose={closeSheet}>{form}</JoinSheet>
      {mockup && <MockupSwitcher current={mockup} />}
    </div>
  );
}

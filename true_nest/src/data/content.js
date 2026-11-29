// All page copy and option lists live here so they can be edited without touching components.

export const pillars = [
  { n: '01', title: 'Zero brokerage, either side', short: '₹0 brokerage', desc: 'New construction or pre-owned, buyers pay ₹0. Builders and listers pay a flat subscription, never a cut.' },
  { n: '02', title: 'Clear-title homes only', short: 'Clear title', desc: 'Every listing passes all five checks before it goes live.' },
  { n: '03', title: 'Your phone stays yours', short: 'Phone optional', desc: 'Phone number is optional. Nobody calls unless you ask.' },
  { n: '04', title: 'The whole ownership journey', short: 'Full journey', desc: 'Home loans, portfolio tracking and free, unbiased education in one place.' },
];

export const verificationChecks = [
  { short: 'Title', title: 'Ownership title', desc: 'The title deed is traced against official records, so you know exactly who owns the home.' },
  { short: 'RERA', title: 'RERA status', desc: 'For regulated projects, the RERA registration is confirmed and shown on the listing.' },
  { short: 'Court', title: 'Court history', desc: 'Courts are searched for pending cases or disputes involving the property.' },
  { short: 'Encumbrance', title: 'Encumbrances', desc: 'Any loans or financial charges on the property are surfaced before you see it.' },
  { short: 'Inspected', title: 'Physical inspection', desc: 'An on-site visit confirms the home matches its photos and details.' },
];

/** Example listing shown in the "Every home arrives already verified" section. Illustration only. */
export const exampleListing = {
  name: '3 BHK apartment · Hyderabad',
  price: '₹2.4 Cr',
  meta: 'Pre-owned · Direct from owner · ₹0 brokerage',
};

/**
 * Review mockups: the example card follows the price tried in the "What if" section.
 * upTo = highest price (in lakhs) for that home type. Illustration only.
 */
export const exampleByPrice = [
  { upTo: 149, name: '2 BHK apartment · Hyderabad' },
  { upTo: 399, name: '3 BHK apartment · Hyderabad' },
  { upTo: Infinity, name: '4 BHK villa · Hyderabad' },
];
export const savingRate = 0.025;

export const cities = [
  { label: 'Bengaluru', code: 'BLR' },
  { label: 'Hyderabad', code: 'HYD' },
  { label: 'Vizag', code: 'VTZ' },
  { label: 'Multi', code: 'MULTI' },
];

export const budgets = ['₹1–2 Cr', '₹2–4 Cr', '₹4 Cr+'];

/** "I live in" options. code = short code shown on the Nest Pass route. */
export const residence = {
  India: [['Hyderabad', 'HYD'], ['Bengaluru', 'BLR'], ['Visakhapatnam', 'VTZ'], ['Chennai', 'MAA'], ['Mumbai', 'BOM'], ['Pune', 'PNQ'], ['Delhi NCR', 'DEL'], ['Other city', 'IND']],
  'United States': [['Texas', 'TX'], ['California', 'CA'], ['New Jersey', 'NJ'], ['Washington', 'WA'], ['Illinois', 'IL'], ['Other state', 'USA']],
  'United Kingdom': [['London', 'LON'], ['Other city', 'UK']],
  UAE: [['Dubai', 'DXB'], ['Abu Dhabi', 'AUH'], ['Other city', 'UAE']],
  Singapore: [['Singapore', 'SIN']],
  Canada: [['Ontario', 'ON'], ['British Columbia', 'BC'], ['Other province', 'CAN']],
  Australia: [['New South Wales', 'NSW'], ['Victoria', 'VIC'], ['Other state', 'AUS']],
  'Other country': [['—', 'INTL']],
};

export const copy = {
  eyebrowIndia: 'Verification-first home discovery · Q1 2027',
  eyebrowNri: 'Built by NRIs, for NRIs · Q1 2027',
  heroTitle: 'truenest is an elite, curated proptech platform for buying, selling & renting.',
  heroSub: 'Zero brokerage from buyers or builders, ever. Buyers use truenest 100% free; builders and listers pay a simple flat subscription to list verified homes. AI-enabled smart matching shows you only the homes that fit.',
  footerLine: 'Only clear-title homes. Every document checked before we list.',
  footerMeta: 'New construction & pre-owned · Phase 1: Bengaluru, Hyderabad & Vizag (Q1 2027) · ₹0 buyer fee, always',
  nextSteps: "you'll get one update as soon as we launch in Q1 2027. No calls, no spam.",
  /** Review mockups: "What happens next" as steps on the Nest Pass. */
  timeline: [
    { when: 'Today', text: 'Nest Pass reserved', done: true },
    { when: 'Before launch', text: 'One update from us. No calls, no spam.' },
    { when: 'Q1 2027', text: 'Wave 1 opens in Bengaluru, Hyderabad & Vizag' },
  ],
  whatsappMessage: (nestNo, url) =>
    `I just reserved Nest #${nestNo} on truenest: verified homes, zero brokerage either side, and no spam calls. Join the waitlist before Q1 2027: ${url}`,
};

/**
 * "What if" section, one entry per review mockup (/mockup1, /mockup2, /mockup3).
 * captions = lines shown one after another over that mockup's video.
 */
export const whatIf = {
  question: 'What if every home in India cost 2.5% less?',
  // Interactive price (in lakhs). Chips match the form's budget bands.
  defaultLakhs: 200,
  quickPrices: [100, 200, 400],
  minLakhs: 50,
  maxLakhs: 1000,
  // "≈ …" line under the saving (saving in lakhs). Rough, illustrative comparisons.
  equivalents: [
    { upTo: 2, text: 'a full modular kitchen' },
    { upTo: 4, text: 'furnishing your living room' },
    { upTo: 7, text: 'interiors for a 2 BHK' },
    { upTo: 12, text: 'interiors for a 3 BHK' },
    { upTo: 20, text: 'a new car for your new parking spot' },
    { upTo: Infinity, text: 'years of school fees' },
  ],
  saving: savingRate, // 2.5%, shared with the example card
  sides: [
    { who: 'Buyer pays truenest', value: '0%', desc: 'No brokerage when you buy, new or pre-owned.' },
    { who: 'Builder pays truenest', value: '0%', desc: 'A flat subscription to list. Never a cut of the sale.' },
  ],
  note: 'Illustrative only. Brokerage, channel-partner commissions and costs vary by city, project and deal.',
  variants: {
    1: {
      label: 'Option A', name: 'The shrinking price tag',
      captions: ['What if the middleman’s cut just… disappeared?', '₹2 Cr → ₹1.95 Cr. 0% brokerage, either side.'],
      // Seconds into the video when each caption starts (synced to the gold peel in whatif-1.mp4).
      beats: [0, 2.6],
      // Label that rises with the peeling gold strip. Positions are % of the video frame.
      float: { text: '−2.5%', from: [80, 46], to: [88, 8], start: 0.2, end: 2.7 },
    },
    2: {
      label: 'Option B', name: 'The empty middle seat',
      captions: ['Nothing in between.', '0% from the buyer. 0% from the builder.', 'What if every home worked like this?'],
      beats: [0, 1.9, 3.9], // keys start moving / pass the empty chair / reach the family (whatif-2.mp4)
      float: { text: 'No broker · ₹0', from: [51, 30], to: [55, 27], start: 1.6, end: 4.0 },
    },
    3: {
      label: 'Option C', name: 'India lighting up',
      captions: ['What if every home were verified?', 'And no one paid brokerage?', 'Q1 2027 · Bengaluru · Hyderabad · Vizag'],
      beats: [0, 1.7, 3.4], // follows the gold light spreading across the map (whatif-3.mp4)
    },
  },
};

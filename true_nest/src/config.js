// Central settings. Values come from .env (see .env.example).
const env = import.meta.env || {};

export const config = {
  /** Backend base URL. Empty = mock mode (no network calls). */
  apiBaseUrl: (env.VITE_API_BASE_URL || '').replace(/\/$/, ''),
  /** Public page URL used for invite links. Empty = current page. */
  publicUrl: env.VITE_PUBLIC_URL || '',
  /** Show "N people have reserved" only when the backend returns a real count. */
  showLiveCount: String(env.VITE_SHOW_LIVE_COUNT) === 'true',

  launchWindow: 'Q1 2027',
  phase1Cities: ['Bengaluru', 'Hyderabad', 'Vizag'],

  media: {
    heroVideo: '/media/hero-loop.mp4',
    heroPoster: '/media/hero-poster.jpg',
    listingPhoto: '/media/listing-photo.jpg',
    /** "What if" videos for /mockup1, /mockup2, /mockup3 (made in fal.ai). Until a file exists, the hero video is shown. */
    whatIf: {
      1: { video: '/media/whatif-1.mp4', poster: '/media/whatif-1.jpg' },
      2: { video: '/media/whatif-2.mp4', poster: '/media/whatif-2.jpg' },
      3: { video: '/media/whatif-3.mp4', poster: '/media/whatif-3.jpg' },
    },
  },
};

export const isMockMode = () => !config.apiBaseUrl;

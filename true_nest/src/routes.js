// Tiny path router (no extra package needed).
//   /          -> the current approved page
//   /mockup1   -> current page + "What if" section with video 1 (Option A)
//   /mockup2   -> ... video 2 (Option B)
//   /mockup3   -> ... video 3 (Option C)
// Vite's dev server and `vite preview` already serve index.html for these paths.
// On the live host, add a rewrite of all paths to /index.html (see README).

export const MOCKUP_IDS = [1, 2, 3];

/** 1, 2 or 3 on a mockup route, otherwise null (the home page). */
export function getMockupId(pathname = window.location.pathname) {
  const m = pathname.replace(/\/+$/, '').toLowerCase().match(/^\/mockup-?([123])$/);
  return m ? Number(m[1]) : null;
}

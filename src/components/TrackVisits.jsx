import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { API_BASE_URL, getUserType } from '../screen/services/api';

// Counts page views for the "Website Traffic" screen in the admin dashboard.
// Sends the page, where the visit came from and the time zone. Never a name, email or anything typed.
// Admin pages and signed-in admins and staff are not counted.
const BREAK = 30 * 60 * 1000; // a visit ends after 30 quiet minutes
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
const isTeam = () => ['admin', 'staff'].includes(getUserType());

const send = (path, data) => {
  try { fetch(`${API_BASE_URL}/visits/${path}`, { method: 'POST', body: JSON.stringify(data), keepalive: true, credentials: 'omit' }).catch(() => {}); } catch { /* never disturb the page */ }
};

const memory = {}; // used when the browser blocks storage
const read = (k) => { try { return localStorage.getItem(k); } catch { return memory[k]; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { memory[k] = v; } };
const visitorId = () => { let v = read('wp:visitor'); if (!/^[a-z0-9]{16,40}$/.test(v || '')) { v = newId(); write('wp:visitor', v); } return v; };
const touchVisit = () => {
  let v; try { v = JSON.parse(read('wp:visit')); } catch { /* start a new one */ }
  if (!v || !/^[a-z0-9]{16,40}$/.test(v.id || '') || !(Date.now() - v.at < BREAK)) v = { id: newId() };
  write('wp:visit', JSON.stringify({ id: v.id, at: Date.now() }));
  return v.id;
};

let firstPage = true; // the link that brought the visitor counts once, not on every page
let last = null; // { path, at }: React can run an effect twice in development

export default function TrackVisits() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (/^\/(admin|staff|tango)(\/|$)/i.test(pathname) || isTeam()) { firstPage = false; return undefined; }
    const again = last?.path === pathname && Date.now() - last.at < 500;
    const view = again ? last : { path: pathname, at: Date.now(), id: newId(), s: touchVisit() };
    last = view;
    if (!again) {
      const q = new URLSearchParams(firstPage ? window.location.search : '');
      send('hit', {
        id: view.id, s: view.s, v: visitorId(), p: pathname, r: firstPage ? document.referrer : '',
        u: { source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '' },
        ad: q.has('gclid') ? 'google' : q.has('fbclid') ? 'facebook' : '',
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      firstPage = false;
    }

    // Time on screen: only while the page can be seen
    let shown = document.visibilityState === 'visible' ? Date.now() : 0;
    let total = view.total || 0; let told = view.told || 0;
    const report = () => {
      if (shown) { total += Date.now() - shown; shown = Date.now(); }
      view.total = total;
      const sec = Math.round(total / 1000);
      if (sec > told && sec <= 1860) { told = sec; view.told = sec; touchVisit(); send('time', { id: view.id, s: view.s, sec }); }
    };
    const change = () => { if (document.visibilityState === 'visible') shown = Date.now(); else { report(); shown = 0; } };
    const beat = setInterval(() => { if (shown) report(); }, 60000);
    document.addEventListener('visibilitychange', change);
    window.addEventListener('pagehide', report);
    return () => { report(); clearInterval(beat); document.removeEventListener('visibilitychange', change); window.removeEventListener('pagehide', report); };
  }, [pathname]);
  return null;
}

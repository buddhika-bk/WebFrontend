import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { IoCheckmark, IoClose, IoCopyOutline } from 'react-icons/io5';
import api, { API_BASE_URL } from '../services/api';

// ── Server ──
// Tango people have their own login, kept apart from any WebPoint login in the same browser. Admin calls use the WebPoint admin login.
const KEY = { investor: 'tango:investor', employee: 'tango:employee' };
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage blocked */ } } };
export const saved = store;
export const loginPage = { investor: '/tango/investor/login', employee: '/tango/employee/login' };
export const homePage = { investor: '/tango/investor', employee: '/tango/work' };
export const hasLogin = (role) => !!store.get(KEY[role]);
export const setLogin = (role, token) => store.set(KEY[role], token);
export const signOut = (role) => { setLogin(role, null); window.location.href = loginPage[role]; };
export const callAs = (role) => async (method, path, data) => {
  try { return (await axios({ method, url: `${API_BASE_URL}/tango${path}`, data, headers: { Authorization: `Bearer ${store.get(KEY[role])}` } })).data; }
  catch (e) { if (e.response?.status === 401) signOut(role); throw e; }
};
// Cashvero with the investor's Tango login
export const investorMoney = axios.create({ baseURL: `${API_BASE_URL}/tango/investor` });
investorMoney.interceptors.request.use((c) => { c.headers.Authorization = `Bearer ${store.get(KEY.investor)}`; return c; });
investorMoney.interceptors.response.use((r) => r, (e) => { if (e.response?.status === 401) signOut('investor'); return Promise.reject(e); });
export const callAdmin = async (method, path, data) => (await api({ method, url: `/tango/admin${path}`, data })).data;
export const logIn = async (role, username, password) => { const r = await axios.post(`${API_BASE_URL}/tango/login`, { role, username, password }); setLogin(role, r.data.token); };
export const errText = (e) => e?.response?.data?.message || 'Could not reach the server. Check your connection and try again.';
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

/** Loads data, and again after each change. An older answer never replaces a newer one. */
export function useLoad(get, deps) {
  const [data, setData] = useState(null); const [error, setError] = useState(null); const turn = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => { const mine = ++turn.current; try { const d = await get(); if (mine === turn.current) { setData(d); setError(null); } } catch (e) { if (mine === turn.current) setError(e); } }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, error, load };
}

// ── Words and numbers ──
export const rs = (n) => `${n < 0 ? '−' : ''}Rs ${Math.abs(n || 0).toLocaleString('en-LK', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const num = (n) => Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 3 });
export const niceDay = (d, locale = 'en-GB', o = { day: 'numeric', month: 'short', year: 'numeric' }) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString(locale, { ...o, timeZone: 'UTC' }) : '');
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date());
export const shift = (day, n) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const goodsQty = (l) => (l.kind === 'loose' ? `${num(l.qty)} kg` : `${num(l.qty)} ${l.qty === 1 ? 'packet' : 'packets'}`);

// ── Pieces ──
const SPIRAL = Array.from({ length: 393 }, (_, i) => { const a = i / 18.6; const r = 3 + i * 0.105; return `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; }).join('');
/** A murukku: the Tango mark */
export const Mark = ({ size = 34, className = '' }) => <svg className={`tg-mark ${className}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><path d={SPIRAL} className="dough" /><path d={SPIRAL} className="ridge" /></svg>;
export const Brand = ({ sub }) => <span className="tg-brand"><i className="tg-app-icon"><Mark size={28} /></i><span><b>Tango</b><small>{sub}</small></span></span>;
export const Field = ({ label, hint, wide, children }) => <label className={`tg-field${wide ? ' is-wide' : ''}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
export const Pills = ({ value, options, onChange, label }) => <div className="tg-pills" role="group" aria-label={label}>{options.map(([k, t]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onChange(k)}>{t}</button>)}</div>;
export const Stat = ({ label, value, note, icon: Icon }) => <div className="tg-stat"><dt>{Icon && <i><Icon /></i>}{label}</dt><dd>{value}</dd>{note && <small>{note}</small>}</div>;
export const Waiting = ({ error, load, text = 'Loading…', again = 'Try again', say = errText }) => (error ? <div className="tg-card"><p className="tg-err" role="alert">{say(error)}</p><button type="button" className="tg-btn" onClick={load}>{again}</button></div> : <p className="tg-dim tg-wait">{text}</p>);

/** Floating tab bar, as in a phone app. tabs: [key, label, icon, icon when open, badge] */
export const TabBar = ({ tabs, value, onChange, label }) => <nav className="tg-tabs" aria-label={label}>{tabs.map(([k, t, Icon, On, badge]) => <button type="button" key={k} aria-current={value === k ? 'page' : undefined} onClick={() => onChange(k)}>{value === k ? <On /> : <Icon />}<span>{t}</span>{badge > 0 && <i>{badge}</i>}</button>)}</nav>;

/** Turns green with a tick when the text is copied */
export function CopyButton({ text, label, done }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 2000); } catch { /* the text can be selected by hand */ } };
  return <button type="button" className={`tg-btn tg-copy${ok ? ' is-done' : ''}`} onClick={copy}>{ok ? <IoCheckmark /> : <IoCopyOutline />}<span role="status">{ok ? done : label}</span></button>;
}

/** Hold for a moment to confirm, so a stray tap never cancels anything. With a keyboard, Enter is enough. */
function HoldButton({ children, busy, hint, onDone }) {
  const [on, setOn] = useState(false); const timer = useRef(0);
  const stop = () => { clearTimeout(timer.current); setOn(false); }; useEffect(() => () => clearTimeout(timer.current), []);
  return <button type="button" className={`tg-btn is-danger tg-hold${on ? ' is-on' : ''}`} disabled={busy} title={hint} onContextMenu={(e) => e.preventDefault()}
    onPointerDown={(e) => { if (e.button) return; setOn(true); timer.current = setTimeout(() => { setOn(false); onDone(); }, 700); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={(e) => { if (e.detail === 0) onDone(); }}><span>{children}</span></button>;
}

/** Table on a computer, one block per row on a phone */
export function Table({ head, rows, empty }) {
  if (!rows.length) return <p className="tg-empty">{empty}</p>;
  return <div className="tg-scroll"><table className="tg-table"><thead><tr>{head.map((h) => <th key={h} className={h.startsWith('#') ? 'n' : ''}>{h.replace('#', '')}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r.key} className={r.off ? 'is-off' : ''}>{r.cells.map((c, i) => <td key={head[i]} className={head[i].startsWith('#') ? 'n' : ''} data-l={head[i].replace('#', '')}>{c}</td>)}</tr>)}</tbody></table></div>;
}

/** Form in a window. onSave gets one id for the whole form, so a double tap or a retry is saved only once. */
export function Sheet({ title, sub, onClose, onSave, save = 'Save', cancel = 'Cancel', busyText = 'Saving…', holdText = 'Press and hold the red button to confirm.', danger, say = errText, foot, children }) {
  const box = useRef(null); const id = useRef(newId()); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useEffect(() => { const d = box.current; d.showModal(); (d.querySelector('[data-first]') || d).focus(); return () => d.close(); }, []);
  const submit = async (e) => {
    e?.preventDefault(); if (busy) return; setBusy(true); setError('');
    try { await onSave(id.current); onClose(true); } catch (x) { setError(say(x)); setBusy(false); }
  };
  return (
    <dialog ref={box} className="tg-sheet" tabIndex={-1} aria-label={title} onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}>
      <form onSubmit={danger ? (e) => e.preventDefault() : submit} noValidate>
        <header><div><h2>{title}</h2>{sub && <p className="tg-dim">{sub}</p>}</div><button type="button" className="tg-x" onClick={() => onClose()} aria-label={cancel}><IoClose /></button></header>
        <div className="tg-sheet-body">{children}{danger && <p className="tg-dim">{holdText}</p>}</div>
        <footer>{foot}{error && <p className="tg-err" role="alert">{error}</p>}<button type="button" className="tg-btn" onClick={() => onClose()} disabled={busy}>{cancel}</button>{danger ? <HoldButton busy={busy} hint={holdText} onDone={submit}>{busy ? busyText : save}</HoldButton> : <button type="submit" className="tg-btn is-main" disabled={busy}>{busy ? busyText : save}</button>}</footer>
      </form>
    </dialog>
  );
}

/** Small state helper for forms: f('name') gives value + onChange */
export function useForm(start) {
  const [v, setV] = useState(start);
  const f = (k) => ({ value: v[k] ?? '', onChange: (e) => setV((o) => ({ ...o, [k]: e.target.value })) });
  return [v, f, (k, x) => setV((o) => ({ ...o, [k]: x }))];
}

export function PasswordSheet({ call, role, onClose, t = (x) => x, say }) {
  const [v, f] = useForm({ current: '', password: '' });
  return <Sheet title={t('Change password')} save={t('Save')} cancel={t('Cancel')} busyText={t('Saving…')} say={say} onClose={onClose} onSave={async () => setLogin(role, (await call('post', '/password', v)).token)}>
    <Field label={t('Password now')}><input type="password" autoComplete="current-password" {...f('current')} /></Field>
    <Field label={t('New password (8 or more characters)')}><input type="password" autoComplete="new-password" {...f('password')} /></Field>
  </Sheet>;
}

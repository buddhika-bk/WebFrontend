import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IoClose } from 'react-icons/io5';
import './Money.css';

export const lkr = (n) => `LKR ${Number(n || 0).toLocaleString('en-LK', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const signed = (n) => (n < 0 ? `−${lkr(-n)}` : lkr(n));
export const niceDay = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
export const niceMonth = (m, o = { month: 'long', year: 'numeric' }) => niceDay(`${m}-01`, o);
export const errText = (e) => e?.response?.data?.message || 'Could not reach the server. Please try again.';
export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
export const METHODS = { bank_transfer: 'Bank transfer', cash: 'Cash', cheque: 'Cheque', card: 'Card', other: 'Other' };

/** One label + control */
export function Field({ label, hint, wide, children }) {
  return <label className={`mo-field${wide ? ' is-wide' : ''}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

/** Side panel, itself a form when onSubmit is given. Closes with Escape or a click outside. */
export function Drawer({ title, sub, onClose, onSubmit, children, foot }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const Box = onSubmit ? 'form' : 'div';
  return createPortal(
    <div className="mo mo-shade" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Box className="mo-drawer" role="dialog" aria-modal="true" aria-label={title} {...(onSubmit ? { onSubmit, noValidate: true } : {})}>
        <header><div><h3>{title}</h3>{sub && <p>{sub}</p>}</div><button type="button" className="mo-icon" onClick={onClose} aria-label="Close"><IoClose /></button></header>
        <div className="mo-drawer-body">{children}</div>
        <footer>{foot}</footer>
      </Box>
    </div>, document.body,
  );
}

/** Money in and out, month by month. Point at or tap a month to read its amounts. */
export function MonthBars({ months, inLabel = 'Money in', outLabel = 'Money out', inKey = 'income', outKey = 'expenses' }) {
  const [on, setOn] = useState(months.length - 1);
  const max = Math.max(1, ...months.flatMap((m) => [m[inKey], m[outKey]]));
  const cur = months[Math.min(on, months.length - 1)];
  return (
    <div className="mo-bars">
      <div className="mo-bars-head">
        <b>{niceMonth(cur.month)}</b>
        <span className="is-in"><i />{inLabel} {lkr(cur[inKey])}</span>
        <span className="is-out"><i />{outLabel} {lkr(cur[outKey])}</span>
      </div>
      <div className="mo-bars-plot">
        {months.map((m, i) => (
          <button type="button" key={m.month} className={i === on ? 'is-on' : ''} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}
            aria-label={`${niceMonth(m.month)}: ${inLabel} ${lkr(m[inKey])}, ${outLabel} ${lkr(m[outKey])}`}>
            <span><i className="is-in" style={{ height: `${(m[inKey] / max) * 100}%` }} /><i className="is-out" style={{ height: `${(m[outKey] / max) * 100}%` }} /></span>
            <small>{niceMonth(m.month, { month: 'short' })}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Horizontal share list, e.g. spending by category */
export function Shares({ rows, empty }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  if (!rows.length) return <p className="mo-empty">{empty}</p>;
  return <ul className="mo-shares">{rows.map((r) => <li key={r._id || r.name}><span>{r.name}{r.sub && <small>{r.sub}</small>}</span><b>{lkr(r.total)}</b><i><em style={{ width: `${(r.total / max) * 100}%` }} /></i></li>)}</ul>;
}

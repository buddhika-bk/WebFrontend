import React, { useCallback, useEffect, useState } from 'react';
import { IoCheckmark } from 'react-icons/io5';
import { accountsAPI } from '../../services/api';
import { METHODS, errText, lkr, niceDay } from './moneyParts';

const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Colombo' });

/** "Did you receive this money?" for one payment. "Received" is final; "not yet" can be changed later. */
function Answer({ p, onDone }) {
  const [no, setNo] = useState(false); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const send = async (received) => { setBusy(true); setErr(''); try { await accountsAPI.answer(p._id, received, note); await onDone(); setNo(false); } catch (e) { setErr(errText(e)); } setBusy(false); };
  return (
    <div className="mo-ask">
      <p className={`mo-state is-${p.state}`}>{p.state === 'missing' ? `You said it did not arrive${p.stateNote ? `: ${p.stateNote}` : ''}` : 'Sent. Did you receive it?'}</p>
      {no ? <>
        <input value={note} maxLength={200} autoFocus aria-label="Message to the accounts team" placeholder="Message (optional), e.g. Not in my bank yet" onChange={(e) => setNote(e.target.value)} />
        <div className="mo-actions"><button type="button" className="mo-btn is-small is-main" disabled={busy} onClick={() => send(false)}>Tell the accounts team</button><button type="button" className="mo-btn is-small" onClick={() => setNo(false)}>Back</button></div>
      </> : <div className="mo-actions"><button type="button" className="mo-btn is-small is-ok" disabled={busy} onClick={() => send(true)}><IoCheckmark /> Yes, I received it</button>{p.state !== 'missing' && <button type="button" className="mo-btn is-small" disabled={busy} onClick={() => setNo(true)}>Not received</button>}</div>}
      {err && <p className="mo-err" role="alert">{err}</p>}
    </div>
  );
}

/** Payments the company made to the signed-in staff member: sent, then received */
export default function MyPayments() {
  const [data, setData] = useState(null); const [err, setErr] = useState(''); const [all, setAll] = useState(false);
  const load = useCallback(() => accountsAPI.myPayments().then((r) => setData(r.data)).catch((e) => setErr(errText(e))), []);
  useEffect(() => { load(); }, [load]);
  const open = (p) => !p.cancelled && p.state !== 'received';
  // payments that need an answer come first and are always shown
  const rows = data ? [...data.payments.filter(open), ...data.payments.filter((p) => !open(p))] : [];
  const n = Math.max(5, rows.filter(open).length);
  return (
    <section className="mo mo-card mo-mypay">
      <div className="mo-head"><div><h3>My payments</h3><p>For your work on projects. Confirm each one when the money arrives. Only you and the people who run the accounts can see this.</p></div></div>
      {err ? <p className="mo-err">{err}</p> : !data ? <p className="mo-empty">Loading…</p> : !rows.length ? <p className="mo-empty">No payments yet. When a project payment to you is recorded, it appears here.</p> : <>
        <dl className="mo-eq is-plain"><div className="is-good"><dt>Received</dt><dd>{lkr(data.totals.received)}</dd></div><div><dt>Waiting for you to confirm</dt><dd>{lkr(data.totals.waiting)}</dd></div><div><dt>Paid to you this year</dt><dd>{lkr(data.totals.year)}</dd></div></dl>
        {data.projects.length > 1 && <p className="mo-dim">{data.projects.map((p) => `${p.title}: ${lkr(p.total)}`).join(', ')}</p>}
        <ul className="mo-rows">{(all ? rows : rows.slice(0, n)).map((p) => (
          <li key={p._id} className={p.cancelled ? 'is-void' : ''}>
            <time>{niceDay(p.date, { day: 'numeric', month: 'short' })}<small>{p.date.slice(0, 4)}</small></time>
            <div><b>{p.project}</b><small>{[METHODS[p.method], p.reference && `Ref ${p.reference}`, p.no].filter(Boolean).join(', ')}</small>{p.note && <p>{p.note}</p>}
              {p.cancelled ? <p className="is-bad">Cancelled: {p.cancelled}</p> : p.state === 'received' ? <p className="mo-state is-received">Received{p.stateAt ? `, you confirmed on ${day(p.stateAt)}` : ''}</p> : <Answer p={p} onDone={load} />}</div>
            <span className={`mo-amt ${p.state === 'received' ? 'is-good' : ''}`}>{lkr(p.amount)}</span><span />
          </li>))}</ul>
        {rows.length > n && <button type="button" className="mo-btn" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button>}
      </>}
    </section>
  );
}

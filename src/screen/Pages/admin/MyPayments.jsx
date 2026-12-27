import React, { useEffect, useState } from 'react';
import { accountsAPI } from '../../services/api';
import { METHODS, errText, lkr, niceDay } from './moneyParts';

/** Payments the company made to the signed-in staff member */
export default function MyPayments() {
  const [data, setData] = useState(null); const [err, setErr] = useState(''); const [all, setAll] = useState(false);
  useEffect(() => { accountsAPI.myPayments().then((r) => setData(r.data)).catch((e) => setErr(errText(e))); }, []);
  const list = data ? (all ? data.payments : data.payments.slice(0, 5)) : [];
  return (
    <section className="mo mo-card mo-mypay">
      <div className="mo-head"><div><h3>Payments I received</h3><p>For your work on projects. Only you and the people who run the accounts can see this.</p></div></div>
      {err ? <p className="mo-err">{err}</p> : !data ? <p className="mo-empty">Loading…</p> : !data.payments.length ? <p className="mo-empty">No payments yet. When a project payment to you is recorded, it appears here.</p> : <>
        <dl className="mo-eq is-plain"><div><dt>In total</dt><dd>{lkr(data.totals.all)}</dd></div><div><dt>This year</dt><dd>{lkr(data.totals.year)}</dd></div><div><dt>This month</dt><dd>{lkr(data.totals.month)}</dd></div></dl>
        {data.projects.length > 1 && <p className="mo-dim">{data.projects.map((p) => `${p.title}: ${lkr(p.total)}`).join(', ')}</p>}
        <ul className="mo-rows">{list.map((p) => (
          <li key={p._id} className={p.cancelled ? 'is-void' : ''}>
            <time>{niceDay(p.date, { day: 'numeric', month: 'short' })}<small>{p.date.slice(0, 4)}</small></time>
            <div><b>{p.project}</b><small>{[METHODS[p.method], p.reference && `Ref ${p.reference}`, p.no].filter(Boolean).join(', ')}</small>{p.note && <p>{p.note}</p>}{p.cancelled && <p className="is-bad">Cancelled: {p.cancelled}</p>}</div>
            <span className="mo-amt is-good">+{lkr(p.amount)}</span><span />
          </li>))}</ul>
        {data.payments.length > 5 && <button type="button" className="mo-btn" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${data.payments.length}`}</button>}
      </>}
    </section>
  );
}

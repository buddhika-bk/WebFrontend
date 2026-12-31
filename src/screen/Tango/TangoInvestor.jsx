import React, { useLayoutEffect, useState } from 'react';
import { IoAdd, IoCalendarOutline, IoCashOutline, IoHome, IoHomeOutline, IoKeyOutline, IoLogOutOutline, IoPersonCircle, IoPersonCircleOutline, IoTime, IoTimeOutline, IoTrendingUpOutline, IoWallet, IoWalletOutline } from 'react-icons/io5';
import { myMoneyAPI } from '../services/api';
import Cashvero from '../Pages/cashvero/Cashvero';
import { CASHVERO } from '../Pages/cashvero/brand';
import { Brand, callAs, Field, investorMoney, niceDay, num, PasswordSheet, rs, Sheet, shift, signOut, Stat, TabBar, useForm, useLoad, Waiting } from './parts';

const call = callAs('investor');
const STATUS = { waiting: 'Waiting for Tango', accepted: 'Accepted', declined: 'Declined', withdrawn: 'Cancelled by you' };

export function InvestmentList({ list, day, actions }) {
  if (!list.length) return <p className="tg-empty">No investment recorded yet.</p>;
  return <ul className="tg-invest">{list.map((i) => { const start = shift(i.startDay, 30 * i.periods); const gone = i.nextDay ? Math.max(0, Math.min(30, (Date.parse(day) - Date.parse(start)) / 864e5)) : 30; return (
    <li key={i.id} className={i.status !== 'active' ? 'is-off' : ''}>
      <div className="tg-head"><div><b className="tg-sum">{rs(i.amount)}</b><small>Invested {niceDay(i.startDay)}</small></div><div className="n"><b>{rs(i.perPeriod)}</b><small>{num(i.rate)}% every 30 days</small></div></div>
      {i.status === 'active' ? <><div className="tg-prog" role="img" aria-label={`${gone} of 30 days done`}><i style={{ width: `${(gone / 30) * 100}%` }} /></div>
        <p className="tg-dim">Day {gone} of 30. Next profit on {niceDay(i.nextDay)}. {i.canReturn ? 'The 3-month hold is over, so this money can be taken out.' : `Held until ${niceDay(i.heldUntil)}.`}</p></> : <p className="tg-dim">Money returned on {niceDay(i.endDay)}.</p>}
      <p>Profit so far: <b>{rs(i.earned)}</b> from {num(i.periods)} {i.periods === 1 ? 'month' : 'months'}</p>{actions?.(i)}
    </li>); })}</ul>;
}

function MoreSheet({ rules, onSent, onClose }) {
  const [v, f] = useForm({ amount: '', note: '' }); const a = Number(v.amount) || 0;
  return <Sheet title="Invest more" sub="Tango checks your request and contacts you about the payment. Nothing is taken from you here." save="Send request" busyText="Sending…" onClose={onClose} onSave={async () => { await call('post', '/investor/requests', v); onSent(); }}>
    <Field label="Amount"><input type="number" inputMode="decimal" min="0" data-first {...f('amount')} /></Field>
    <p className="tg-note">{a > 0 ? <>Current rule: {rules.rate}% every {rules.everyDays} days, which is <b>{rs(Math.round(a * rules.rate) / 100)}</b>. </> : ''}Your money is held for {rules.holdMonths} months from the day Tango receives it.</p>
    <Field label="Message (optional)"><input maxLength={200} {...f('note')} /></Field>
  </Sheet>;
}

export default function TangoInvestor() {
  const { data: d, error, load } = useLoad(() => call('get', '/investor'), []); const [open, setOpen] = useState(null); const [tab, setTab] = useState('home'); const close = (done) => { setOpen(null); if (done) load(); };
  useLayoutEffect(() => { myMoneyAPI.use(investorMoney); return () => myMoneyAPI.use(); }, []); // layout: before Cashvero's first load
  const top = <header className="tg-bar"><Brand sub={d?.name || 'Investor'} /></header>;
  if (!d) return <div className="tg tg-app">{top}<main><Waiting error={error} load={load} /></main></div>;
  return (
    <div className="tg tg-app">{top}
      <main>
        {error && <p className="tg-err" role="alert">Showing older figures. Check your connection.</p>}
        {tab === 'home' && <>
        <section className="tg-hero"><p>{niceDay(d.day, 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <div className="tg-big"><span>Profit to be paid to you</span><b>{rs(d.balance)}</b></div>
          <dl><Stat icon={IoWalletOutline} label="Invested now" value={rs(d.invested)} /><Stat icon={IoTrendingUpOutline} label="Profit every 30 days" value={rs(d.monthly)} /><Stat icon={IoCalendarOutline} label="Total profit so far" value={rs(d.earned)} /><Stat icon={IoCashOutline} label="Paid to you" value={rs(d.paid)} /></dl></section>
        <section className="tg-card"><div className="tg-head"><h2>My investments</h2><button type="button" className="tg-btn is-main" onClick={() => setOpen('more')}><IoAdd />Invest more</button></div><InvestmentList list={d.investments} day={d.day} /></section>
        </>}
        {tab === 'activity' && <>
        {d.asks.length > 0 && <section className="tg-card"><h2>My requests</h2><ul className="tg-list">{d.asks.map((a) => <li key={a.id}><div><b>{rs(a.amount)}</b><p>{[a.note, a.answer && `Tango: ${a.answer}`].filter(Boolean).join('. ')}</p><small>{new Date(a.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</small></div><div className="n"><span className={`tg-tag is-${a.status}`}>{STATUS[a.status]}</span>{a.status === 'waiting' && <button type="button" className="tg-link" onClick={() => setOpen(a)}>Cancel</button>}</div></li>)}</ul></section>}
        <section className="tg-card"><h2>Paid to me</h2>{d.payouts.length ? <ul className="tg-list">{d.payouts.map((p) => <li key={p.id}><div><b>{niceDay(p.day)}</b><p>{p.note}</p></div><div className="n"><b>{rs(p.amount)}</b></div></li>)}</ul> : <p className="tg-empty">No profit has been paid yet.</p>}</section>
        </>}
        {tab === 'money' && <Cashvero as="personal" />}
        {tab === 'me' && <section className="tg-card tg-menu"><h2>{d.name}</h2><button type="button" className="tg-row" onClick={() => setOpen('password')}><i><IoKeyOutline /></i>Change password</button><button type="button" className="tg-row is-out" onClick={() => signOut('investor')}><i><IoLogOutOutline /></i>Log out</button></section>}
      </main>
      <TabBar label="Tango" value={tab} onChange={(k) => { setTab(k); window.scrollTo(0, 0); }} tabs={[['home', 'Home', IoHomeOutline, IoHome], ['activity', 'Activity', IoTimeOutline, IoTime, d.asks.filter((a) => a.status === 'waiting').length], ['money', CASHVERO, IoWalletOutline, IoWallet], ['me', 'Account', IoPersonCircleOutline, IoPersonCircle]]} />
      {open === 'more' && <MoreSheet rules={d.rules} onSent={() => setTab('activity')} onClose={close} />}{open === 'password' && <PasswordSheet call={(m, p, x) => call(m, `/investor${p}`, x)} role="investor" onClose={close} />}
      {open?.id && <Sheet danger title="Cancel this request?" sub={rs(open.amount)} save="Yes, cancel it" cancel="Keep it" onClose={close} onSave={() => call('post', `/investor/requests/${open.id}/cancel`)} />}
    </div>
  );
}

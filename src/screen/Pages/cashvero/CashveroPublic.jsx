import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiShare2, FiX } from 'react-icons/fi';
import { GlassBackdrop } from '../../../components/glass/Glass';
import { useReveal } from '../../../components/glass/motion';
import { CASHVERO, CASHVERO_MARK, TRY_MAX, readTry, useOpenCashvero, writeTry } from './brand';
import './CashveroPublic.css';

const img = (n) => `/images/cashvero/${n}.webp`;
const num = (n) => n.toLocaleString('en-US');
const ROWS = [['01', 'Salary', 90000], ['02', 'House rent', -30000], ['05', 'Groceries', -18500], ['09', 'Bus and fuel', -6200], ['14', 'Electricity', -5400]];

/** A page from an exercise book, ruled lines and red margin included */
function RuledPage() {
  return (
    <figure className="slb-page">
      <table>
        <caption>Example page</caption>
        <tbody>{ROWS.map(([d, t, a], i) => <tr key={d} style={{ '--i': i }}><td>{d}</td><th scope="row">{t}</th><td className={a > 0 ? 'is-in' : ''}>{a > 0 ? '+' : '−'}{num(Math.abs(a))}</td></tr>)}</tbody>
        <tfoot><tr style={{ '--i': ROWS.length }}><td /><th scope="row">Left this month</th><td><b>{num(ROWS.reduce((s, r) => s + r[2], 0))}</b></td></tr></tfoot>
      </table>
    </figure>
  );
}
const Phone = ({ name, alt, eager }) => <img className="slb-phone" src={img(name)} alt={alt} width="780" height="1560" loading={eager ? 'eager' : 'lazy'} />;

const goTo = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

/** Home and Services, section 1: what the finance tracker is */
export function CashveroTeaser() {
  const { open, login, signedIn } = useOpenCashvero();
  return (
    <section className="slb wp-section" id="cashvero" aria-labelledby="cashvero-title">
      <div className="wp-container slb-split">
        <div className="slb-copy" data-reveal>
          <p className="slb-name"><img src={CASHVERO_MARK} alt="" width="52" height="52" />{CASHVERO}</p>
          <h2 id="cashvero-title" className="wp-h2">Know where your money went.</h2>
          <p className="wp-lead">{CASHVERO} is our free finance tracker, for you or your business. Write what comes in and what goes out, get bill reminders, and see what is left this month.</p>
          <ol className="slb-mini"><li>Make a free account</li><li>Open {CASHVERO} in your dashboard</li><li>Press “I spent” or “I received”</li></ol>
          <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{signedIn ? `Open ${CASHVERO}` : 'Register free'} <FiArrowRight /></button>{!signedIn && <button type="button" className="wp-btn" onClick={login}>Log in</button>}</div>
          <p className="slb-links"><a href="#try-cashvero" onClick={goTo('try-cashvero')}>Try it without an account</a><Link to="/cashvero">See the picture guide</Link></p>
        </div>
        <div className="slb-stage" data-reveal="right"><RuledPage /><Phone name="month" alt={`${CASHVERO} on a phone, showing what is left this month`} /></div>
      </div>
    </section>
  );
}

const TRY_CATS = { out: ['Food', 'Transport', 'Bills', 'Shopping', 'Family', 'Other'], in: ['Salary', 'Business', 'Gift', 'Other'] };

/** Home and Services, section 2: a working page of the notebook. What is written here can be saved in the new account. */
export function CashveroTry() {
  const { open, login, signedIn } = useOpenCashvero();
  const [rows, setRows] = useState(readTry);
  const [type, setType] = useState('out'); const [category, setCategory] = useState('Food'); const [amount, setAmount] = useState(''); const [err, setErr] = useState('');
  const box = useRef(null);
  const put = (next) => { setRows(next); writeTry(next); };
  const pick = (t) => { setType(t); setCategory(TRY_CATS[t][0]); setErr(''); };
  const add = (e) => {
    e.preventDefault();
    const n = Math.round(Number(amount) * 100) / 100;
    if (!(n > 0) || n > 1e9) { setErr('Type an amount first, for example 1500.'); box.current?.focus(); return; }
    put([...rows, { type, category, amount: n }]); setAmount(''); setErr(''); box.current?.focus();
  };
  const left = rows.reduce((t, r) => t + (r.type === 'in' ? r.amount : -r.amount), 0);
  const full = rows.length >= TRY_MAX;
  return (
    <section className="slb wp-section" id="try-cashvero" aria-labelledby="cashvero-try-title">
      <div className="wp-container slb-split is-try">
        <div className="slb-live" data-reveal>
          <form onSubmit={add} noValidate>
            <div className="slb-type" role="radiogroup" aria-label="Type">{[['out', 'I spent'], ['in', 'I received']].map(([k, v]) => <button type="button" role="radio" key={k} aria-checked={type === k} onClick={() => pick(k)}>{v}</button>)}</div>
            <label><span>Amount (LKR)</span><input ref={box} type="number" inputMode="decimal" min="0" step="0.01" value={amount} placeholder="1500" onChange={(e) => { setAmount(e.target.value); setErr(''); }} /></label>
            <label><span>For</span><select value={category} onChange={(e) => setCategory(e.target.value)}>{TRY_CATS[type].map((c) => <option key={c}>{c}</option>)}</select></label>
            <button type="submit" className="slb-put" disabled={full}>Write it</button>
          </form>
          {(err || full) && <p className="slb-err" role="alert">{err || 'This page is full. Save it in a free account to keep writing.'}</p>}
          <ul>
            {rows.map((r, i) => <li key={i}><span>{r.category}</span><b className={r.type === 'in' ? 'is-in' : ''}>{r.type === 'in' ? '+' : '−'}{num(r.amount)}</b><button type="button" aria-label={`Remove ${r.category} ${num(r.amount)}`} onClick={() => { setErr(''); put(rows.filter((_, k) => k !== i)); }}><FiX /></button></li>)}
            {!rows.length && <li className="is-hint"><span>Your notes appear here</span></li>}
            {Array.from({ length: Math.max(0, 3 - rows.length) }, (_, i) => <li key={`e${i}`} aria-hidden="true" />)}
          </ul>
          <p className="slb-left" aria-live="polite"><span>{left < 0 ? 'Spent more than received' : 'Left'}</span><b>{left < 0 ? '−' : ''}{num(Math.abs(Math.round(left * 100) / 100))}</b></p>
        </div>
        <div className="slb-copy" data-reveal="right">
          <h2 id="cashvero-try-title" className="wp-h2">Try it here. What did you spend today?</h2>
          <p className="wp-lead">{signedIn ? `Write a few amounts, then open ${CASHVERO} to save them.` : 'Write a few amounts and see the total. Then make a free account to save them, and add bills, limits and savings goals.'}</p>
          <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{signedIn ? (rows.length ? `Save in ${CASHVERO}` : `Open ${CASHVERO}`) : rows.length ? 'Register and save these' : 'Register free'} <FiArrowRight /></button>{!signedIn && <button type="button" className="wp-btn" onClick={login}>Log in</button>}</div>
          <p className="slb-small">Until you save them, these notes stay only in this browser tab. We do not see them.</p>
        </div>
      </div>
    </section>
  );
}

/** Tell a friend: the phone's own share menu, or copies the link */
export function ShareCashvero({ className = 'wp-btn' }) {
  const [text, setText] = useState('');
  const share = async () => {
    const url = `${window.location.origin}/cashvero`;
    try {
      if (navigator.share) await navigator.share({ title: CASHVERO, text: `I use ${CASHVERO}, a free finance tracker. You can use it too:`, url });
      else { await navigator.clipboard.writeText(url); setText('Link copied'); }
    } catch (e) { if (e?.name !== 'AbortError') setText(url.replace(/^https?:\/\//, '')); }
  };
  return <button type="button" className={className} onClick={share}><FiShare2 /> <span aria-live="polite">{text || 'Share with a friend'}</span></button>;
}

const USES = [
  { id: 'month', title: 'Money in and out', text: 'Two buttons: “I spent” and “I received”. See what is left this month, where it went, and how much that is for each day.' },
  { id: 'bills', title: 'Bills', text: 'Write rent, loans and bills once. The bell reminds you on the day, and “Paid” sets the next date.' },
  { id: 'goals', title: 'Savings goals', text: 'Saving for a phone or a trip? Note what you put aside and watch it fill up.' },
  { id: 'lending', title: 'Lending', text: 'Who has your money, and whose money you have. Note each part that is paid back.' },
];
const STEPS = [
  { img: 'register', title: 'Make a free account', text: 'Choose Personal or Business, then write your name, email and a password. No card and no bank details.' },
  { img: 'open', title: `Open ${CASHVERO}`, text: `It opens by itself after you register from this page. Later, sign in and choose ${CASHVERO} in your dashboard.` },
  { img: 'add', title: 'Write your first note', text: 'Press “I received” for your salary or sales, or “I spent” for a cost. Type the amount, choose a category and save.' },
  { img: 'bills', title: 'Add your bills', text: 'Open Bills, press “Add bill”, and write the name, amount and next date. Press “Paid” when it is done.' },
  { img: 'limits', title: 'Set limits', text: 'Under “Where it went”, press “Set limits”. The bar turns red when you go over, so you see it early.' },
  { img: 'pin', title: 'Lock it with a PIN', text: 'Press “Set a PIN” if other people use your phone. Keep the PIN safe, because nobody can reset it.' },
];
const FAQ = [
  ['Is it really free?', 'Yes. It comes with every WebPoint.lk account, personal or business.'],
  ['Can WebPoint see my notes?', 'Our team has no page that shows them, and they are stored encrypted. Only your sign-in opens them. With a PIN, your sign-in alone is not enough either.'],
  ['What if I forget my PIN?', 'Nobody can reset it. You can erase your notes and start again, but the old ones cannot be brought back.'],
  ['Does it connect to my bank or send money?', 'No. It is a notebook. You write the amounts yourself, and it never moves money.'],
  ['Can I use it for my shop?', 'Yes. Business accounts get categories such as Sales, Stock and Salaries. For stock, billing and invoices, use one of our business systems.'],
  ['Can I take my notes out?', 'Yes. Press “Excel (CSV)” to download everything.'],
];

export default function CashveroPublic() {
  const { open, signedIn } = useOpenCashvero();
  const [use, setUse] = useState('month');
  useReveal();
  useEffect(() => { const old = document.title; document.title = `${CASHVERO}: free finance tracker | WebPoint.lk`; return () => { document.title = old; }; }, []);
  const cta = signedIn ? `Open ${CASHVERO}` : 'Make my free account';
  const current = USES.find((u) => u.id === use);
  return (
    <div className="wp slb">
      <GlassBackdrop />
      <section className="slb-hero"><div className="wp-container slb-split">
        <div className="slb-copy">
          <p className="slb-name"><img src={CASHVERO_MARK} alt="" width="60" height="60" />{CASHVERO}</p>
          <h1>The money notebook you will keep using.</h1>
          <p className="wp-lead">Write what comes in and what goes out. {CASHVERO} is a free finance tracker that adds it up, reminds you of bills and shows what is left. Private, and made for your phone.</p>
          <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{cta} <FiArrowRight /></button><a className="wp-btn" href="#guide" onClick={goTo('guide')}>How to start</a></div>
        </div>
        <div className="slb-stage"><RuledPage /><Phone name="month" eager alt={`${CASHVERO} on a phone, showing what is left this month`} /></div>
      </div></section>

      <section className="slb-sec"><div className="wp-container slb-uses">
        <div><h2 className="wp-h2">Four pages. That is all.</h2>
          <div className="slb-tabs" role="tablist" aria-label={`What ${CASHVERO} does`}>{USES.map((u) => <button type="button" role="tab" key={u.id} aria-selected={use === u.id} aria-controls="cashvero-use" onClick={() => setUse(u.id)}><b>{u.title}</b><span>{u.text}</span></button>)}</div>
        </div>
        <div id="cashvero-use" role="tabpanel" className="slb-use"><Phone key={use} name={current.id} alt={`The ${current.title} page of ${CASHVERO}`} /></div>
      </div></section>

      <CashveroTry />

      <section className="slb-sec" id="guide"><div className="wp-container">
        <h2 className="wp-h2">How to start</h2><p className="wp-lead slb-sub">Six short steps. The first three are enough for today.</p>
        <ol className="slb-guide">{STEPS.map((s, i) => <li key={s.img}><div className="slb-shot"><img src={img(s.img)} alt="" width="780" height="1000" loading="lazy" /></div><h3><i>{i + 1}</i>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{cta} <FiArrowRight /></button>{!signedIn && <Link className="wp-btn" to="/login?next=cashvero">Log in</Link>}<ShareCashvero /></div>
        <p className="slb-small">The pictures show example amounts.</p>
      </div></section>

      <section className="slb-sec"><div className="wp-container slb-faq"><h2 className="wp-h2">Questions</h2><div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
    </div>
  );
}

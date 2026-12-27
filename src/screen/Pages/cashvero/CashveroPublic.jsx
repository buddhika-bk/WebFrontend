import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { GlassBackdrop } from '../../../components/glass/Glass';
import { useReveal } from '../../../components/glass/motion';
import { CASHVERO, CASHVERO_MARK, useOpenCashvero } from './brand';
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

/** Section for the Home and Services pages: what it is, how to start, one button */
export function CashveroTeaser() {
  const { open, signedIn } = useOpenCashvero();
  return (
    <section className="slb wp-section" id="cashvero" aria-labelledby="cashvero-title">
      <div className="wp-container slb-split">
        <div className="slb-copy" data-reveal>
          <p className="slb-name"><img src={CASHVERO_MARK} alt="" width="52" height="52" />{CASHVERO}</p>
          <h2 id="cashvero-title" className="wp-h2">Know where your money went.</h2>
          <p className="wp-lead">A free money notebook for everyone with a WebPoint.lk account. Write what comes in and what goes out, and see what is left this month.</p>
          <ol className="slb-mini"><li>Make a free account</li><li>Open {CASHVERO} in your dashboard</li><li>Press “I spent” or “I received”</li></ol>
          <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{signedIn ? `Open ${CASHVERO}` : 'Start free'} <FiArrowRight /></button><Link className="wp-btn" to="/cashvero">See the guide</Link></div>
        </div>
        <div className="slb-stage" data-reveal="right"><RuledPage /><Phone name="month" alt={`${CASHVERO} on a phone, showing what is left this month`} /></div>
      </div>
    </section>
  );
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
  const cta = signedIn ? `Open ${CASHVERO}` : 'Make my free account';
  const current = USES.find((u) => u.id === use);
  return (
    <div className="wp slb">
      <GlassBackdrop />
      <section className="slb-hero"><div className="wp-container slb-split">
        <div className="slb-copy">
          <p className="slb-name"><img src={CASHVERO_MARK} alt="" width="60" height="60" />{CASHVERO}</p>
          <h1>The money notebook you will keep using.</h1>
          <p className="wp-lead">Write what comes in and what goes out. {CASHVERO} adds it up, reminds you of bills and shows what is left. Free, private, and made for your phone.</p>
          <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{cta} <FiArrowRight /></button><a className="wp-btn" href="#guide" onClick={(e) => { e.preventDefault(); document.getElementById('guide')?.scrollIntoView({ behavior: 'smooth' }); }}>How to start</a></div>
        </div>
        <div className="slb-stage"><RuledPage /><Phone name="month" eager alt={`${CASHVERO} on a phone, showing what is left this month`} /></div>
      </div></section>

      <section className="slb-sec"><div className="wp-container slb-uses">
        <div><h2 className="wp-h2">Four pages. That is all.</h2>
          <div className="slb-tabs" role="tablist" aria-label={`What ${CASHVERO} does`}>{USES.map((u) => <button type="button" role="tab" key={u.id} aria-selected={use === u.id} aria-controls="cashvero-use" onClick={() => setUse(u.id)}><b>{u.title}</b><span>{u.text}</span></button>)}</div>
        </div>
        <div id="cashvero-use" role="tabpanel" className="slb-use"><Phone key={use} name={current.id} alt={`The ${current.title} page of ${CASHVERO}`} /></div>
      </div></section>

      <section className="slb-sec" id="guide"><div className="wp-container">
        <h2 className="wp-h2">How to start</h2><p className="wp-lead slb-sub">Six short steps. The first three are enough for today.</p>
        <ol className="slb-guide">{STEPS.map((s, i) => <li key={s.img}><div className="slb-shot"><img src={img(s.img)} alt="" width="780" height="1000" loading="lazy" /></div><h3><i>{i + 1}</i>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        <div className="slb-actions"><button type="button" className="wp-btn wp-btn--primary" onClick={open}>{cta} <FiArrowRight /></button>{!signedIn && <Link className="wp-btn" to="/login?next=cashvero">I have an account</Link>}</div>
        <p className="slb-small">The pictures show example amounts.</p>
      </div></section>

      <section className="slb-sec"><div className="wp-container slb-faq"><h2 className="wp-h2">Questions</h2><div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
    </div>
  );
}

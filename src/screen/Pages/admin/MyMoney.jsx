import React, { useCallback, useEffect, useState } from 'react';
import { IoAdd, IoCheckmark, IoChevronBack, IoChevronForward, IoCreateOutline, IoLockClosed, IoTrashOutline } from 'react-icons/io5';
import { myMoneyAPI } from '../../services/api';
import { Drawer, Field, MonthBars, Shares, errText, lkr, niceDay, niceMonth, signed } from './moneyParts';

const CATS = { out: ['Food', 'Transport', 'Home', 'Bills', 'Family', 'Health', 'Shopping', 'Loan', 'Savings', 'Other'], in: ['Salary', 'Project payment', 'Business', 'Gift', 'Loan', 'Other'] };
const REPEAT = { none: 'Once', weekly: 'Every week', monthly: 'Every month', yearly: 'Every year' };
const shift = (m, n) => { const [y, x] = m.split('-').map(Number); return new Date(Date.UTC(y, x - 1 + n, 1)).toISOString().slice(0, 7); };
const daysTo = (due, today) => Math.round((new Date(due) - new Date(today)) / 864e5);
const dueText = (due, today) => { const n = daysTo(due, today); return n < -1 ? `${-n} days late` : n === -1 ? '1 day late' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n <= 14 ? `In ${n} days` : niceDay(due, { day: 'numeric', month: 'short' }); };

function InOut({ value, onChange, labels = ['Spent', 'Received'] }) {
  return <div className="mo-seg is-io" role="radiogroup" aria-label="Type">{[['out', labels[0]], ['in', labels[1]]].map(([k, v]) => <button type="button" role="radio" aria-checked={value === k} key={k} className={`${value === k ? 'is-on' : ''} is-${k}`} onClick={() => onChange(k)}>{v}</button>)}</div>;
}
function Chips({ type, value, onChange }) {
  return <div className="mo-chips" role="radiogroup" aria-label="Category">{[...new Set([...CATS[type], ...(value ? [value] : [])])].map((c) => <button type="button" role="radio" aria-checked={value === c} key={c} className={value === c ? 'is-on' : ''} onClick={() => onChange(c)}>{c}</button>)}</div>;
}

/** Add or change one note of money spent or received */
function EntryForm({ entry, today, onSaved, onCancel }) {
  const blank = { type: 'out', amount: '', category: 'Food', date: today, note: '' };
  const [f, setF] = useState(entry ? { ...entry } : blank);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k, v) => { setErr(''); setF((x) => ({ ...x, [k]: v, ...(k === 'type' ? { category: CATS[v][0] } : {}) })); };
  const submit = async (e) => {
    e.preventDefault();
    if (!(Number(f.amount) > 0)) { setErr('Enter an amount.'); return; }
    setBusy(true);
    try {
      await (entry ? myMoneyAPI.editEntry(entry._id, f) : myMoneyAPI.addEntry(f));
      if (!entry) setF({ ...blank, type: f.type, category: f.category, date: f.date });
      onSaved(entry ? 'Changed' : 'Saved');
    } catch (x) { setErr(errText(x)); }
    setBusy(false);
  };
  return (
    <form className="mo-quick" onSubmit={submit} noValidate>
      <InOut value={f.type} onChange={(v) => set('type', v)} />
      <Field label="Amount (LKR)"><input className="mo-amount" type="number" inputMode="decimal" min="0" step="0.01" value={f.amount} onChange={(e) => set('amount', e.target.value)} placeholder="0" /></Field>
      <Chips type={f.type} value={f.category} onChange={(v) => set('category', v)} />
      <div className="mo-form"><Field label="Date"><input type="date" value={f.date} onChange={(e) => set('date', e.target.value)} /></Field><Field label="Note (optional)"><input value={f.note} maxLength={300} onChange={(e) => set('note', e.target.value)} placeholder="What was it for?" /></Field></div>
      {err && <p className="mo-err" role="alert">{err}</p>}
      <div className="mo-actions">{onCancel && <button type="button" className="mo-btn" onClick={onCancel}>Close</button>}<button type="submit" className="mo-btn is-main is-wide" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
    </form>
  );
}

function ScheduleForm({ item, today, onClose, onSaved }) {
  const [f, setF] = useState(item ? { ...item } : { type: 'out', title: '', amount: '', category: 'Bills', due: today, repeat: 'monthly', note: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k, v) => { setErr(''); setF((x) => ({ ...x, [k]: v, ...(k === 'type' ? { category: CATS[v][0] } : {}) })); };
  const run = async (fn, text) => { setBusy(true); try { await fn(); onSaved(text); } catch (x) { setErr(errText(x)); setBusy(false); } };
  const submit = (e) => { e.preventDefault(); run(() => (item ? myMoneyAPI.editSchedule(item._id, f) : myMoneyAPI.addSchedule(f)), 'Saved'); };
  return (
    <Drawer title={item ? 'Change scheduled payment' : 'New scheduled payment'} sub="Rent, bills, loans, or money you expect. You get a reminder on the day." onClose={onClose} onSubmit={submit} foot={<>
      {err && <p className="mo-err" role="alert">{err}</p>}
      {item && <button type="button" className="mo-btn is-danger" disabled={busy} onClick={() => window.confirm(`Delete “${item.title}” from your schedule?`) && run(() => myMoneyAPI.removeSchedule(item._id), 'Deleted')}>Delete</button>}
      <button type="button" className="mo-btn" onClick={onClose}>Close</button><button type="submit" className="mo-btn is-main" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></>}>
      <InOut value={f.type} onChange={(v) => set('type', v)} labels={['I pay', 'I receive']} />
      <div className="mo-form">
        <Field label="Name" wide><input autoFocus value={f.title} maxLength={80} onChange={(e) => set('title', e.target.value)} placeholder="e.g. House rent" /></Field>
        <Field label="Amount (LKR)"><input type="number" inputMode="decimal" min="0" step="0.01" value={f.amount} onChange={(e) => set('amount', e.target.value)} placeholder="0" /></Field>
        <Field label="Next date"><input type="date" value={f.due} onChange={(e) => set('due', e.target.value)} /></Field>
        <Field label="Repeats" wide><select value={f.repeat} onChange={(e) => set('repeat', e.target.value)}>{Object.entries(REPEAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
      </div>
      <Chips type={f.type} value={f.category} onChange={(v) => set('category', v)} />
    </Drawer>
  );
}

function PinForm({ hasPin, onClose, onSaved }) {
  const [f, setF] = useState({ current: '', pin: '', again: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const pinInput = (k, props = {}) => <input type="password" inputMode="numeric" autoComplete="off" maxLength={12} value={f[k]} onChange={(e) => { setErr(''); setF({ ...f, [k]: e.target.value.replace(/\D/g, '') }); }} {...props} />;
  const run = async (data, text) => { setBusy(true); try { await myMoneyAPI.setPin(data); onSaved(text); } catch (x) { setErr(errText(x)); setBusy(false); } };
  const submit = (e) => {
    e.preventDefault();
    if (f.pin.length < 4) return setErr('Use 4 to 12 numbers.');
    if (f.pin !== f.again) return setErr('The two PINs are not the same.');
    return run({ current: f.current, pin: f.pin }, hasPin ? 'PIN changed' : 'PIN is on');
  };
  return (
    <Drawer title={hasPin ? 'Change PIN' : 'Set a PIN'} sub="My money asks for it each time you open the page." onClose={onClose} onSubmit={submit} foot={<>
      {err && <p className="mo-err" role="alert">{err}</p>}
      {hasPin && <button type="button" className="mo-btn is-danger" disabled={busy || !f.current} onClick={() => run({ current: f.current, pin: '' }, 'PIN is off')}>Turn PIN off</button>}
      <button type="button" className="mo-btn" onClick={onClose}>Close</button><button type="submit" className="mo-btn is-main" disabled={busy}>{busy ? 'Saving…' : 'Save PIN'}</button></>}>
      <div className="mo-form">
        {hasPin && <Field label="Current PIN" wide>{pinInput('current', { autoFocus: true })}</Field>}
        <Field label="New PIN" hint="4 to 12 numbers">{pinInput('pin', { autoFocus: !hasPin })}</Field><Field label="New PIN again">{pinInput('again')}</Field>
      </div>
      <p className="mo-note"><b>Nobody can reset this PIN, not even an admin.</b> If you forget it, the only way back in is to erase your notes and start again. Reminders in the bell stop while a PIN is on, because they cannot be read without it.</p>
    </Drawer>
  );
}

function Locked({ onOpen }) {
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [forgot, setForgot] = useState(false); const [word, setWord] = useState('');
  const open = async (e) => { e.preventDefault(); setBusy(true); try { await myMoneyAPI.unlock(pin); onOpen(); } catch (x) { setErr(errText(x)); setPin(''); setBusy(false); } };
  const erase = async () => { setBusy(true); try { await myMoneyAPI.erase(); onOpen(); } catch (x) { setErr(errText(x)); setBusy(false); } };
  return (
    <section className="mo-card mo-locked"><IoLockClosed /><h3>My money is locked</h3>
      <form onSubmit={open}><input type="password" inputMode="numeric" autoComplete="off" autoFocus maxLength={12} value={pin} aria-label="Your PIN" placeholder="PIN" onChange={(e) => { setErr(''); setPin(e.target.value.replace(/\D/g, '')); }} /><button type="submit" className="mo-btn is-main" disabled={busy || pin.length < 4}>Open</button></form>
      {err && <p className="mo-err" role="alert">{err}</p>}
      {!forgot ? <button type="button" className="mo-link" onClick={() => setForgot(true)}>I forgot my PIN</button> : <div className="mo-forgot"><p>Nobody can open your notes without the PIN. You can erase all of them and start again. This cannot be undone. Type DELETE to do it.</p><div><input value={word} aria-label="Type DELETE" onChange={(e) => setWord(e.target.value)} /><button type="button" className="mo-btn is-danger" disabled={busy || word !== 'DELETE'} onClick={erase}>Erase my notes</button></div></div>}
    </section>
  );
}

/** Private income, spending and payment schedule. Only the signed-in person can open it. */
export default function MyMoney() {
  const [month, setMonth] = useState('');
  const [d, setD] = useState(null);
  const [state, setState] = useState('loading'); // loading | open | locked | error
  const [err, setErr] = useState('');
  const [edit, setEdit] = useState(null); const [plan, setPlan] = useState(null); const [pin, setPin] = useState(false);
  const [toast, setToast] = useState(null); const [busy, setBusy] = useState('');
  const load = useCallback((m) => myMoneyAPI.get(m || undefined).then((r) => { setD(r.data); setState('open'); }).catch((e) => {
    if (e.response?.status === 423) { myMoneyAPI.lock(); setD(null); setState('locked'); } else { setErr(errText(e)); setState('error'); }
  }), []);
  useEffect(() => { load(month); }, [month, load]);
  const say = (text, bad) => { setToast({ text, bad }); setTimeout(() => setToast(null), 3000); };
  const saved = (text) => { setEdit(null); setPlan(null); setPin(false); say(text); load(month); };
  const act = async (id, fn, text) => { setBusy(id); try { await fn(); say(text); } catch (e) { say(errText(e), true); } await load(month); setBusy(''); };

  if (state === 'locked') return <div className="mo mo-my"><Locked onOpen={() => { setState('loading'); load(month); }} /></div>;
  if (state === 'error') return <div className="mo mo-my"><p className="mo-err">{err}</p><button type="button" className="mo-btn" onClick={() => load(month)}>Try again</button></div>;
  if (!d) return <div className="mo"><p className="mo-empty">Loading…</p></div>;
  const thisMonth = d.today.slice(0, 7);
  return (
    <div className="mo mo-my">
      <div className="mo-private"><IoLockClosed /><p><b>Only you can see this page.</b> Admins and managers have no access to it, and your notes are stored encrypted.{!d.pin && ' Add a PIN so it stays closed even if someone else gets into your account.'}</p>
        {d.pin && <button type="button" className="mo-btn is-small" onClick={() => { myMoneyAPI.lock(); setD(null); setState('locked'); }}>Lock now</button>}
        <button type="button" className="mo-btn is-small" onClick={() => setPin(true)}>{d.pin ? 'Change PIN' : 'Set a PIN'}</button></div>

      <div className="mo-my-grid">
        <section className="mo-card"><div className="mo-head"><h3>Add money</h3></div><EntryForm key={d.today} today={d.today} onSaved={saved} /></section>
        <section className="mo-card mo-month">
          <div className="mo-head"><button type="button" className="mo-icon" onClick={() => setMonth(shift(d.month, -1))} aria-label="Month before"><IoChevronBack /></button><h3>{niceMonth(d.month)}</h3><button type="button" className="mo-icon" disabled={d.month >= thisMonth} onClick={() => setMonth(shift(d.month, 1))} aria-label="Next month"><IoChevronForward /></button></div>
          <p className={`mo-left ${d.totals.left < 0 ? 'is-bad' : ''}`}><span>{d.totals.left < 0 ? 'Spent more than received' : 'Left this month'}</span><b>{signed(d.totals.left)}</b></p>
          <dl className="mo-pair"><div className="is-good"><dt>Received</dt><dd>{lkr(d.totals.in)}</dd></div><div><dt>Spent</dt><dd>{lkr(d.totals.out)}</dd></div></dl>
          {d.month === thisMonth && (d.due.out > 0 || d.due.in > 0) && <p className="mo-dim">Still to come this month: {[d.due.out > 0 && `${lkr(d.due.out)} to pay`, d.due.in > 0 && `${lkr(d.due.in)} to receive`].filter(Boolean).join(', ')}. After that you have {signed(d.totals.left - d.due.out + d.due.in)} left.</p>}
          <MonthBars months={d.months} inKey="in" outKey="out" inLabel="Received" outLabel="Spent" key={d.month} />
          <p className="mo-dim">All your notes together: {signed(d.balance)}</p>
        </section>
      </div>

      <section className="mo-card">
        <div className="mo-head"><div><h3>Payment schedule</h3><p>Press Paid when it is done. It is added to your spending and the next date is set.</p></div><button type="button" className="mo-btn" onClick={() => setPlan('new')}><IoAdd /> Add payment</button></div>
        {!d.schedules.length ? <p className="mo-empty">Add your rent, bills or loan once, and never forget the date.</p> : <ul className="mo-rows">{d.schedules.map((s) => { const n = daysTo(s.due, d.today); return (
          <li key={s._id} className={n < 0 ? 'is-late' : n === 0 ? 'is-today' : ''}>
            <time>{niceDay(s.due, { day: 'numeric', month: 'short' })}<small>{dueText(s.due, d.today)}</small></time>
            <div><b>{s.title}</b><small>{REPEAT[s.repeat]}, {s.category}</small></div>
            <span className={`mo-amt ${s.type === 'in' ? 'is-good' : ''}`}>{s.type === 'in' ? '+' : ''}{lkr(s.amount)}</span>
            <span className="mo-actions"><button type="button" className="mo-icon" onClick={() => setPlan(s)} aria-label={`Change ${s.title}`}><IoCreateOutline /></button><button type="button" className="mo-btn is-small is-ok" disabled={busy === s._id} onClick={() => act(s._id, () => myMoneyAPI.done(s._id, s.due), s.type === 'in' ? 'Added to money received' : 'Added to money spent')}><IoCheckmark /> {s.type === 'in' ? 'Received' : 'Paid'}</button></span>
          </li>); })}</ul>}
      </section>

      <div className="mo-two">
        <section className="mo-card"><div className="mo-head"><h3>Notes in {niceMonth(d.month, { month: 'long' })}</h3></div>
          {!d.entries.length ? <p className="mo-empty">Nothing written for this month.</p> : <ul className="mo-rows is-notes">{d.entries.map((e) => (
            <li key={e._id}><time>{niceDay(e.date, { day: 'numeric', month: 'short' })}</time><div><b>{e.category}</b>{e.note && <small>{e.note}</small>}</div><span className={`mo-amt ${e.type === 'in' ? 'is-good' : ''}`}>{e.type === 'in' ? '+' : '−'}{lkr(e.amount)}</span>
              <span className="mo-actions"><button type="button" className="mo-icon" onClick={() => setEdit(e)} aria-label="Change this note"><IoCreateOutline /></button><button type="button" className="mo-icon" disabled={busy === e._id} onClick={() => window.confirm(`Delete ${e.category}, ${lkr(e.amount)}?`) && act(e._id, () => myMoneyAPI.removeEntry(e._id), 'Deleted')} aria-label="Delete this note"><IoTrashOutline /></button></span></li>))}</ul>}
        </section>
        <section className="mo-card"><div className="mo-head"><h3>Where it went</h3></div><Shares rows={d.categories} empty="No spending this month." /></section>
      </div>

      {edit && <Drawer title="Change note" onClose={() => setEdit(null)}><EntryForm entry={edit} today={d.today} onSaved={saved} onCancel={() => setEdit(null)} /></Drawer>}
      {plan && <ScheduleForm item={plan === 'new' ? null : plan} today={d.today} onClose={() => setPlan(null)} onSaved={saved} />}
      {pin && <PinForm hasPin={d.pin} onClose={() => setPin(false)} onSaved={saved} />}
      {toast && <div className={`mo-toast${toast.bad ? ' is-bad' : ''}`} role="status">{toast.text}</div>}
    </div>
  );
}

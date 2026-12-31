import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { IoAdd, IoCheckmark, IoChevronBack, IoChevronForward, IoCreateOutline, IoDownloadOutline, IoLockClosed, IoRemove, IoSearchOutline, IoTrashOutline } from 'react-icons/io5';
import { myMoneyAPI } from '../../services/api';
import { useAuth } from '../../../context/AuthContext';
import { Drawer, Field, MonthBars, errText, lkr, niceDay, niceMonth, signed } from '../admin/moneyParts';
import { CASHVERO, CASHVERO_MARK, readTry, writeTry } from './brand';
import { ShareCashvero } from './CashveroPublic';
import './Cashvero.css';

const HOME = { out: ['Food', 'Transport', 'Home', 'Bills', 'Family', 'Health', 'Shopping', 'Education', 'Loan', 'Savings', 'Other'], in: ['Salary', 'Business', 'Gift', 'Loan', 'Other'] };
const SHOP = { out: ['Stock', 'Salaries', 'Rent', 'Bills', 'Transport', 'Marketing', 'Repairs', 'Tax', 'Loan', 'Savings', 'Other'], in: ['Sales', 'Service income', 'Loan', 'Other'] };
const REPEAT = { none: 'Once', weekly: 'Every week', monthly: 'Every month', yearly: 'Every year' };
const TABS = { month: 'Month', bills: 'Bills', goals: 'Goals', lending: 'Lending' };

const shift = (m, n) => { const [y, x] = m.split('-').map(Number); return new Date(Date.UTC(y, x - 1 + n, 1)).toISOString().slice(0, 7); };
const daysTo = (due, today) => Math.round((new Date(due) - new Date(today)) / 864e5);
const dueText = (due, today) => { const n = daysTo(due, today); return n < -1 ? `${-n} days late` : n === -1 ? '1 day late' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n <= 14 ? `In ${n} days` : niceDay(due, { day: 'numeric', month: 'short', year: 'numeric' }); };
const short = (d) => niceDay(d, { day: 'numeric', month: 'short' });
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Shared save logic for every form: checks, sends, then reports back or shows what is wrong */
function useSave(onSaved) {
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const run = async (fn, done) => { setBusy(true); setErr(''); try { await fn(); onSaved(done); return true; } catch (e) { setErr(errText(e)); setBusy(false); return false; } };
  return { err, setErr, busy, run };
}
const Money = ({ value, onChange, label = 'Amount (LKR)', big, focus, hint }) => (
  <Field label={label} hint={hint || (Number(value) >= 1000 ? lkr(Number(value)) : undefined)} wide={big}>
    <input className={big ? 'mo-amount' : ''} type="number" inputMode="decimal" min="0" step="0.01" autoFocus={focus} value={value} onChange={(e) => onChange(e.target.value)} placeholder="0" />
  </Field>
);
function InOut({ value, onChange, labels = ['I spent', 'I received'] }) {
  return <div className="mo-seg is-io" role="radiogroup" aria-label="Type">{[['out', labels[0]], ['in', labels[1]]].map(([k, v]) => <button type="button" role="radio" aria-checked={value === k} key={k} className={`${value === k ? 'is-on' : ''} is-${k}`} onClick={() => onChange(k)}>{v}</button>)}</div>;
}
function Chips({ list, value, onChange }) {
  const [own, setOwn] = useState(false);
  const all = [...new Set([...list, ...(value && !own ? [value] : [])])];
  return (
    <div className="sb-cats"><span>Category</span>
      <div className="mo-chips" role="radiogroup" aria-label="Category">
        {all.map((c) => <button type="button" role="radio" aria-checked={!own && value === c} key={c} className={!own && value === c ? 'is-on' : ''} onClick={() => { setOwn(false); onChange(c); }}>{c}</button>)}
        <button type="button" className={own ? 'is-on' : ''} aria-pressed={own} onClick={() => { setOwn(true); onChange(''); }}>New name</button>
      </div>
      {own && <input autoFocus maxLength={40} value={value} aria-label="Name of your category" placeholder="e.g. Tuition" onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}
const Foot = ({ s, onClose, label = 'Save', extra }) => <>
  {s.err && <p className="mo-err" role="alert">{s.err}</p>}{extra}
  <button type="button" className="mo-btn" onClick={onClose}>Close</button><button type="submit" className="mo-btn is-main" disabled={s.busy}>{s.busy ? 'Saving…' : label}</button></>;

// ── Forms ─────────────────────────────────────────────
function EntryForm({ entry, type, today, cats, onClose, onSaved }) {
  const [f, setF] = useState(entry || { type, amount: '', category: cats[type][0], date: today, note: '' });
  const s = useSave(onSaved);
  const set = (k, v) => { s.setErr(''); setF((x) => ({ ...x, [k]: v, ...(k === 'type' ? { category: cats[v][0] } : {}) })); };
  const submit = (e) => {
    e.preventDefault();
    if (!(Number(f.amount) > 0)) return s.setErr('Enter the amount.');
    if (!f.category.trim()) return s.setErr('Choose a category, or write a name for it.');
    return s.run(() => (entry ? myMoneyAPI.editEntry(entry._id, f) : myMoneyAPI.addEntry(f)), 'Saved');
  };
  return (
    <Drawer title={entry ? 'Change this note' : f.type === 'in' ? 'Money I received' : 'Money I spent'} onClose={onClose} onSubmit={submit} foot={<Foot s={s} onClose={onClose} />}>
      <InOut value={f.type} onChange={(v) => set('type', v)} />
      <div className="mo-form"><Money big focus value={f.amount} onChange={(v) => set('amount', v)} /></div>
      <Chips key={f.type} list={cats[f.type]} value={f.category} onChange={(v) => set('category', v)} />
      <div className="mo-form"><Field label="Date"><input type="date" value={f.date} onChange={(e) => set('date', e.target.value)} /></Field><Field label="Note (optional)"><input value={f.note} maxLength={300} onChange={(e) => set('note', e.target.value)} placeholder="What was it for?" /></Field></div>
    </Drawer>
  );
}

function BillForm({ bell, item, today, cats, onClose, onSaved }) {
  const [f, setF] = useState(item || { type: 'out', title: '', amount: '', category: 'Bills', due: today, repeat: 'monthly', note: '' });
  const s = useSave(onSaved);
  const set = (k, v) => { s.setErr(''); setF((x) => ({ ...x, [k]: v, ...(k === 'type' ? { category: v === 'out' ? 'Bills' : cats.in[0] } : {}) })); };
  const submit = (e) => { e.preventDefault(); s.run(() => (item ? myMoneyAPI.editSchedule(item._id, f) : myMoneyAPI.addSchedule(f)), 'Saved'); };
  return (
    <Drawer title={item ? 'Change this bill' : 'New bill'} sub={`Rent, bills, loans, or money you expect.${bell ? ' The bell reminds you on the day.' : ''}`} onClose={onClose} onSubmit={submit}
      foot={<Foot s={s} onClose={onClose} extra={item && <button type="button" className="mo-btn is-danger" disabled={s.busy} onClick={() => window.confirm(`Delete “${item.title}”?`) && s.run(() => myMoneyAPI.removeSchedule(item._id), 'Deleted')}>Delete</button>} />}>
      <InOut value={f.type} onChange={(v) => set('type', v)} labels={['I pay', 'I receive']} />
      <div className="mo-form">
        <Field label="Name" wide><input autoFocus value={f.title} maxLength={80} onChange={(e) => set('title', e.target.value)} placeholder="e.g. House rent" /></Field>
        <Money value={f.amount} onChange={(v) => set('amount', v)} />
        <Field label="Next date"><input type="date" value={f.due} onChange={(e) => set('due', e.target.value)} /></Field>
        <Field label="Repeats" wide><select value={f.repeat} onChange={(e) => set('repeat', e.target.value)}>{Object.entries(REPEAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
      </div>
      <Chips key={f.type} list={cats[f.type]} value={f.category} onChange={(v) => set('category', v)} />
    </Drawer>
  );
}

function LimitsForm({ d, cats, onClose, onSaved }) {
  const old = Object.fromEntries(d.budgets.map((b) => [b.category, b.limit]));
  const names = [...new Set([...d.budgets.map((b) => b.category), ...d.categories.map((c) => c.name), ...cats.out])];
  const [v, setV] = useState(() => Object.fromEntries(names.map((n) => [n, old[n] || ''])));
  const s = useSave(onSaved);
  const submit = (e) => {
    e.preventDefault();
    s.run(async () => { for (const n of names) if (Number(v[n] || 0) !== (old[n] || 0)) await myMoneyAPI.setBudget(n, Number(v[n] || 0)); }, 'Limits saved');
  };
  return (
    <Drawer title="Monthly limits" sub="The most you want to spend in a month. Fill in only the ones you care about." onClose={onClose} onSubmit={submit} foot={<Foot s={s} onClose={onClose} label="Save limits" />}>
      <ul className="sb-limits">{names.map((n) => { const spent = d.categories.find((c) => c.name === n)?.total; return (
        <li key={n}><label><span>{n}{spent > 0 && <small>{lkr(spent)} spent in {niceMonth(d.month, { month: 'long' })}</small>}</span><input type="number" inputMode="decimal" min="0" value={v[n]} placeholder="No limit" onChange={(e) => setV({ ...v, [n]: e.target.value })} /></label></li>); })}</ul>
    </Drawer>
  );
}

function GoalForm({ item, onClose, onSaved }) {
  const [f, setF] = useState(item || { title: '', amount: '', by: '' });
  const s = useSave(onSaved); const set = (k, v) => { s.setErr(''); setF((x) => ({ ...x, [k]: v })); };
  const submit = (e) => { e.preventDefault(); s.run(() => (item ? myMoneyAPI.editGoal(item._id, f) : myMoneyAPI.addGoal(f)), 'Saved'); };
  return (
    <Drawer title={item ? 'Change goal' : 'New savings goal'} onClose={onClose} onSubmit={submit}
      foot={<Foot s={s} onClose={onClose} extra={item && <button type="button" className="mo-btn is-danger" disabled={s.busy} onClick={() => window.confirm(`Delete the goal “${item.title}”? Your spending notes stay.`) && s.run(() => myMoneyAPI.removeGoal(item._id), 'Deleted')}>Delete</button>} />}>
      <div className="mo-form">
        <Field label="What are you saving for?" wide><input autoFocus maxLength={80} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. New phone" /></Field>
        <Money label="How much you need (LKR)" value={f.amount} onChange={(v) => set('amount', v)} />
        <Field label="Until (optional)"><input type="date" value={f.by} onChange={(e) => set('by', e.target.value)} /></Field>
      </div>
    </Drawer>
  );
}

/** Add to or take from a goal, or note that a loan was paid back */
function MoveForm({ title, sub, labels, noteText, max, call, onClose, onSaved }) {
  const [amount, setAmount] = useState(labels ? '' : String(max)); const [out, setOut] = useState(false); const [note, setNote] = useState(true);
  const s = useSave(onSaved);
  const submit = (e) => { e.preventDefault(); if (!(Number(amount) > 0)) s.setErr('Enter the amount.'); else s.run(() => call({ amount: Number(amount), out, note }), 'Saved'); };
  return (
    <Drawer title={title} sub={sub} onClose={onClose} onSubmit={submit} foot={<Foot s={s} onClose={onClose} />}>
      {labels && <div className="mo-seg" role="radiogroup" aria-label="Type">{labels.map((l, i) => <button key={l} type="button" role="radio" aria-checked={out === !!i} className={out === !!i ? 'is-on' : ''} onClick={() => setOut(!!i)}>{l}</button>)}</div>}
      <div className="mo-form"><Money big focus value={amount} onChange={(v) => { s.setErr(''); setAmount(v); }} /></div>
      <label className="mo-check"><input type="checkbox" checked={note} onChange={(e) => setNote(e.target.checked)} /> {noteText(out)}</label>
    </Drawer>
  );
}

function DebtForm({ item, today, onClose, onSaved }) {
  const [f, setF] = useState(item || { type: 'lent', person: '', amount: '', date: today, due: '', note: '', alsoNote: true });
  const s = useSave(onSaved); const set = (k, v) => { s.setErr(''); setF((x) => ({ ...x, [k]: v })); };
  const submit = (e) => { e.preventDefault(); s.run(() => (item ? myMoneyAPI.editDebt(item._id, f) : myMoneyAPI.addDebt(f)), 'Saved'); };
  return (
    <Drawer title={item ? 'Change' : 'Lend or borrow'} onClose={onClose} onSubmit={submit}
      foot={<Foot s={s} onClose={onClose} extra={item && <button type="button" className="mo-btn is-danger" disabled={s.busy} onClick={() => window.confirm(`Delete this note about ${item.person}?`) && s.run(() => myMoneyAPI.removeDebt(item._id), 'Deleted')}>Delete</button>} />}>
      {!item && <div className="mo-seg" role="radiogroup" aria-label="Type">{[['lent', 'I gave money'], ['borrowed', 'I took money']].map(([k, v]) => <button type="button" role="radio" aria-checked={f.type === k} key={k} className={f.type === k ? 'is-on' : ''} onClick={() => set('type', k)}>{v}</button>)}</div>}
      <div className="mo-form">
        <Field label={f.type === 'lent' ? 'Who did you give it to?' : 'Who did you take it from?'} wide><input autoFocus maxLength={60} value={f.person} onChange={(e) => set('person', e.target.value)} placeholder="Name" /></Field>
        <Money value={f.amount} onChange={(v) => set('amount', v)} />
        <Field label="Date"><input type="date" value={f.date} onChange={(e) => set('date', e.target.value)} /></Field>
        <Field label="Pay back by (optional)"><input type="date" value={f.due} onChange={(e) => set('due', e.target.value)} /></Field>
        <Field label="Note (optional)"><input maxLength={200} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
      </div>
      {!item && <label className="mo-check"><input type="checkbox" checked={f.alsoNote} onChange={(e) => set('alsoNote', e.target.checked)} /> Also write it in this month’s money</label>}
    </Drawer>
  );
}

function PinForm({ bell, hasPin, onClose, onSaved }) {
  const [f, setF] = useState({ current: '', pin: '', again: '' }); const s = useSave(onSaved);
  const input = (k, p = {}) => <input type="password" inputMode="numeric" autoComplete="off" maxLength={12} value={f[k]} onChange={(e) => { s.setErr(''); setF({ ...f, [k]: e.target.value.replace(/\D/g, '') }); }} {...p} />;
  const submit = (e) => {
    e.preventDefault();
    if (f.pin.length < 4) return s.setErr('Use 4 to 12 numbers.');
    if (f.pin !== f.again) return s.setErr('The two PINs are not the same.');
    return s.run(() => myMoneyAPI.setPin({ current: f.current, pin: f.pin }), hasPin ? 'PIN changed' : 'PIN is on');
  };
  return (
    <Drawer title={hasPin ? 'Change PIN' : 'Set a PIN'} sub={`${CASHVERO} asks for it each time you open the page.`} onClose={onClose} onSubmit={submit}
      foot={<Foot s={s} onClose={onClose} label="Save PIN" extra={hasPin && <button type="button" className="mo-btn is-danger" disabled={s.busy || !f.current} onClick={() => s.run(() => myMoneyAPI.setPin({ current: f.current, pin: '' }), 'PIN is off')}>Turn PIN off</button>} />}>
      <div className="mo-form">
        {hasPin && <Field label="Current PIN" wide>{input('current', { autoFocus: true })}</Field>}
        <Field label="New PIN" hint="4 to 12 numbers">{input('pin', { autoFocus: !hasPin })}</Field><Field label="New PIN again">{input('again')}</Field>
      </div>
      <p className="mo-note"><b>Nobody can reset this PIN, not even WebPoint.</b> If you forget it, the only way back in is to erase your notes and start again.{bell && ' Bill reminders in the bell stop while a PIN is on, because they cannot be read without it.'}</p>
    </Drawer>
  );
}

function Locked({ onOpen }) {
  const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [forgot, setForgot] = useState(false); const [word, setWord] = useState('');
  const open = async (e) => { e.preventDefault(); setBusy(true); try { await myMoneyAPI.unlock(pin); onOpen(); } catch (x) { setErr(errText(x)); setPin(''); setBusy(false); } };
  const erase = async () => { setBusy(true); try { await myMoneyAPI.erase(); onOpen(); } catch (x) { setErr(errText(x)); setBusy(false); } };
  return (
    <section className="mo-card mo-locked"><img src={CASHVERO_MARK} alt="" width="56" height="56" /><h3>{CASHVERO} is locked</h3>
      <form onSubmit={open}><input type="password" inputMode="numeric" autoComplete="off" autoFocus maxLength={12} value={pin} aria-label="Your PIN" placeholder="PIN" onChange={(e) => { setErr(''); setPin(e.target.value.replace(/\D/g, '')); }} /><button type="submit" className="mo-btn is-main" disabled={busy || pin.length < 4}>Open</button></form>
      {err && <p className="mo-err" role="alert">{err}</p>}
      {!forgot ? <button type="button" className="mo-link" onClick={() => setForgot(true)}>I forgot my PIN</button> : <div className="mo-forgot"><p>Nobody can open your notes without the PIN. You can erase all of them and start again. This cannot be undone. Type DELETE to do it.</p><div><input value={word} aria-label="Type DELETE" onChange={(e) => setWord(e.target.value)} /><button type="button" className="mo-btn is-danger" disabled={busy || word !== 'DELETE'} onClick={erase}>Erase my notes</button></div></div>}
    </section>
  );
}

// ── Notes list, with search over every month and the Excel download ──
const csvCell = (v) => { const t = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
function Notes({ d, say, onEdit, onDelete }) {
  const [q, setQ] = useState(''); const [all, setAll] = useState(null);
  useEffect(() => { setAll(null); }, [d]);
  const searching = q.trim().length > 0;
  useEffect(() => {
    if (!searching || all) return undefined;
    let live = true; myMoneyAPI.all().then((r) => live && setAll(r.data.entries)).catch((e) => { if (live) { setAll([]); say(errText(e), true); } });
    return () => { live = false; };
  }, [searching, all, say]);
  const found = useMemo(() => { const w = q.trim().toLowerCase(); return (all || []).filter((e) => `${e.category} ${e.note} ${e.amount}`.toLowerCase().includes(w)); }, [all, q]);
  const list = searching ? found : d.entries;
  const [more, setMore] = useState(false);
  const download = async () => {
    try {
      const rows = (await myMoneyAPI.all()).data.entries;
      const text = [['Date', 'Type', 'Category', 'Amount (LKR)', 'Note'].map(csvCell).join(','), ...rows.map((e) => [csvCell(e.date), csvCell(e.type === 'in' ? 'Received' : 'Spent'), csvCell(e.category), e.amount, csvCell(e.note)].join(','))].join('\r\n');
      const url = URL.createObjectURL(new Blob([`\uFEFF${text}`], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = `cashvero-${d.today}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { say(errText(e), true); }
  };
  return (
    <section className="mo-card">
      <div className="mo-head"><h3>{searching ? 'Search results' : `Notes in ${niceMonth(d.month, { month: 'long' })}`}</h3><button type="button" className="mo-btn is-small" onClick={download}><IoDownloadOutline /> Excel (CSV)</button></div>
      <label className="mo-search"><IoSearchOutline /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all months" aria-label="Search all your notes" /></label>
      {searching && !all ? <p className="mo-empty">Searching…</p> : !list.length ? <p className="mo-empty">{searching ? 'Nothing found.' : 'Nothing written for this month.'}</p> : <>
        {searching && <p className="mo-dim">{list.length} note{list.length === 1 ? '' : 's'}, received {lkr(round(list.reduce((s, e) => s + (e.type === 'in' ? e.amount : 0), 0)))}, spent {lkr(round(list.reduce((s, e) => s + (e.type === 'out' ? e.amount : 0), 0)))}</p>}
        <ul className="mo-rows is-notes">{list.slice(0, more ? 500 : 8).map((e) => (
          <li key={e._id}><time>{short(e.date)}{searching && <small>{e.date.slice(0, 4)}</small>}</time><div><b>{e.category}</b>{e.note && <small>{e.note}</small>}</div><span className={`mo-amt ${e.type === 'in' ? 'is-good' : ''}`}>{e.type === 'in' ? '+' : '−'}{lkr(e.amount)}</span>
            <span className="mo-actions"><button type="button" className="mo-icon" onClick={() => onEdit(e)} aria-label="Change this note"><IoCreateOutline /></button><button type="button" className="mo-icon" onClick={() => onDelete(e)} aria-label="Delete this note"><IoTrashOutline /></button></span></li>))}</ul>
        {list.length > 8 && <button type="button" className="mo-btn" onClick={() => setMore(!more)}>{more ? 'Show fewer' : `Show all ${list.length}`}</button>}</>}
    </section>
  );
}

const Bar = ({ part, bad }) => <i className="sb-bar"><em className={bad ? 'is-bad' : ''} style={{ width: `${Math.min(100, Math.max(0, part * 100))}%` }} /></i>;

/** Spending by category, with the limit beside it when there is one */
function Spending({ d, onLimits }) {
  const rows = [...d.budgets.map((b) => ({ name: b.category, total: b.spent, limit: b.limit })), ...d.categories.filter((c) => !d.budgets.some((b) => b.category === c.name))];
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <section className="mo-card">
      <div className="mo-head"><h3>Where it went</h3><button type="button" className="mo-btn is-small" onClick={onLimits}>{d.budgets.length ? 'Change limits' : 'Set limits'}</button></div>
      {!rows.length ? <p className="mo-empty">No spending this month.</p> : <ul className="sb-spend">{rows.map((r) => { const over = r.limit && r.total > r.limit; return (
        <li key={r.name}><span>{r.name}</span><b>{lkr(r.total)}</b><Bar part={r.limit ? r.total / r.limit : r.total / max} bad={over} />
          {r.limit > 0 && <small className={over ? 'is-bad' : ''}>{over ? `${lkr(round(r.total - r.limit))} over your limit of ${lkr(r.limit)}` : `${lkr(round(r.limit - r.total))} left of ${lkr(r.limit)}`}</small>}</li>); })}</ul>}
    </section>
  );
}

function FirstSteps({ d, go }) {
  const steps = [['Write money you received', d.entries.some((e) => e.type === 'in'), () => go('in')], ['Write something you spent', d.entries.some((e) => e.type === 'out'), () => go('out')], ['Add a bill, so you do not forget it', d.schedules.length > 0, () => go('bill')]];
  if (d.months.slice(0, -1).some((m) => m.in || m.out) || steps.every((s) => s[1])) return null;
  return <section className="mo-card sb-first"><h3>Start here</h3><ol>{steps.map(([t, done, on]) => <li key={t} className={done ? 'is-done' : ''}><button type="button" onClick={on} disabled={done}><i>{done && <IoCheckmark />}</i>{t}</button></li>)}</ol></section>;
}

/** Notes written on the website before signing in: save them here, or throw them away */
function TriedNotes({ today, onSaved, say }) {
  const [rows, setRows] = useState(readTry); const [busy, setBusy] = useState(false);
  if (!rows.length) return null;
  const drop = () => { writeTry([]); setRows([]); };
  const save = async () => {
    setBusy(true); let rest = rows;
    try {
      // each note leaves the waiting list as soon as it is saved, so a retry never saves it twice
      while (rest.length) { await myMoneyAPI.addEntry({ ...rest[0], date: today, note: '' }); rest = rest.slice(1); writeTry(rest); }
      onSaved(`${rows.length} note${rows.length === 1 ? '' : 's'} saved`);
    } catch (e) { say(errText(e), true); }
    setRows(rest); setBusy(false);
  };
  return (
    <section className="mo-card sb-tried"><div><h3>Save the notes you wrote on our website?</h3><p>{rows.map((r) => `${r.category} ${r.type === 'in' ? '+' : '−'}${lkr(r.amount)}`).join(', ')}</p></div>
      <span className="mo-actions"><button type="button" className="mo-btn" disabled={busy} onClick={drop}>No, remove them</button><button type="button" className="mo-btn is-main" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save them'}</button></span></section>
  );
}

/** Cashvero: private income, spending, bills, limits, goals and lending. Only the signed-in person can open it. */
export default function Cashvero({ as }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('month');
  const [month, setMonth] = useState('');
  const [d, setD] = useState(null);
  const [state, setState] = useState('loading'); // loading | open | locked | error
  const [err, setErr] = useState('');
  const [form, setForm] = useState(null); // { kind, item }
  const [toast, setToast] = useState(null); const [busy, setBusy] = useState('');
  const load = useCallback((m) => myMoneyAPI.get(m || undefined).then((r) => { setD(r.data); setState('open'); }).catch((e) => {
    if (e.response?.status === 423) { myMoneyAPI.lock(); setD(null); setForm(null); setState('locked'); } else { setErr(errText(e)); setState('error'); }
  }), []);
  useEffect(() => { load(month); }, [month, load]);
  const say = useCallback((text, bad) => { setToast({ text, bad }); setTimeout(() => setToast(null), 3000); }, []);
  const close = useCallback(() => setForm(null), []);
  const saved = (text) => { setForm(null); say(text); load(month); };
  const act = async (id, fn, text) => { setBusy(id); try { await fn(); say(text); } catch (e) { say(errText(e), true); } await load(month); setBusy(''); };

  if (state === 'locked') return <div className="mo sb"><Locked onOpen={() => { setState('loading'); load(month); }} /></div>;
  if (state === 'error') return <div className="mo sb"><p className="mo-err">{err}</p><button type="button" className="mo-btn" onClick={() => load(month)}>Try again</button></div>;
  if (!d) return <div className="mo sb"><p className="mo-empty">Loading…</p></div>;

  // own category names used before are offered again
  const type = as || user?.userType;
  const base = type === 'business' ? SHOP : type === 'personal' ? HOME : { ...HOME, in: ['Salary', 'Project payment', ...HOME.in.slice(1)] };
  const used = (t) => [...d.entries, ...d.schedules].filter((e) => e.type === t).map((e) => e.category);
  const cats = { out: [...new Set([...base.out, ...d.budgets.map((b) => b.category), ...used('out')])], in: [...new Set([...base.in, ...used('in')])] };
  const thisMonth = d.today.slice(0, 7); const now = d.month === thisMonth;
  const after = round(d.totals.left - d.due.out + d.due.in);
  const [y, m] = thisMonth.split('-').map(Number); const daysLeft = new Date(Date.UTC(y, m, 0)).getUTCDate() - Number(d.today.slice(8)) + 1;
  const late = d.schedules.filter((s) => daysTo(s.due, d.today) <= 0);
  const p = { bell: !as, today: d.today, cats, onClose: close, onSaved: saved };
  const f = form?.kind; const it = form?.item;
  const openDebts = d.debts.filter((x) => x.paid < x.amount); const doneDebts = d.debts.filter((x) => x.paid >= x.amount);

  const debtRow = (x) => { const left = round(x.amount - x.paid); const n = x.due && left > 0 ? daysTo(x.due, d.today) : 1; return (
    <li key={x._id} className={n < 0 ? 'is-late' : n === 0 ? 'is-today' : ''}>
      <time>{short(x.date)}<small>{x.date.slice(0, 4)}</small></time>
      <div><b>{x.person}</b><small>{[x.type === 'lent' ? 'You gave' : 'You took', lkr(x.amount), x.paid > 0 && left > 0 && `(${lkr(x.paid)} paid back)`].filter(Boolean).join(' ')}</small>{x.due && left > 0 && <small className={n < 0 ? 'is-bad' : ''}>Pay back: {dueText(x.due, d.today)}</small>}{x.note && <p>{x.note}</p>}</div>
      <span className={`mo-amt ${x.type === 'lent' ? 'is-good' : ''}`}>{left > 0 ? lkr(left) : 'Paid back'}</span>
      <span className="mo-actions"><button type="button" className="mo-icon" onClick={() => setForm({ kind: 'debt', item: x })} aria-label={`Change ${x.person}`}><IoCreateOutline /></button>{left > 0 && <button type="button" className="mo-btn is-small is-ok" onClick={() => setForm({ kind: 'pay', item: x })}><IoCheckmark /> Paid back</button>}</span>
    </li>); };

  return (
    <div className="mo sb">
      <header className="sb-top">
        <img src={CASHVERO_MARK} alt="" width="46" height="46" /><div><h2>{CASHVERO}</h2><p>Your private money notebook</p></div>
        <span className="mo-actions">{d.pin && <button type="button" className="mo-btn is-small" onClick={() => { myMoneyAPI.lock(); setD(null); setState('locked'); }}>Lock now</button>}<button type="button" className="mo-btn is-small" onClick={() => setForm({ kind: 'pin' })}><IoLockClosed /> {d.pin ? 'Change PIN' : 'Set a PIN'}</button></span>
      </header>

      <TriedNotes today={d.today} onSaved={saved} say={say} />

      <div className="sb-add"><button type="button" className="is-out" onClick={() => setForm({ kind: 'entry', type: 'out' })}><IoRemove /> I spent</button><button type="button" className="is-in" onClick={() => setForm({ kind: 'entry', type: 'in' })}><IoAdd /> I received</button></div>

      <div className="mo-seg sb-tabs" role="tablist" aria-label={CASHVERO}>{Object.entries(TABS).map(([k, v]) => <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{v}{k === 'bills' && late.length > 0 && <em aria-label={`${late.length} due`}>{late.length}</em>}</button>)}</div>

      {tab === 'month' && <>
        <FirstSteps d={d} go={(k) => setForm(k === 'bill' ? { kind: 'bill' } : { kind: 'entry', type: k })} />
        <div className="mo-two">
          <section className="mo-card mo-month">
            <div className="mo-head"><button type="button" className="mo-icon" onClick={() => setMonth(shift(d.month, -1))} aria-label="Month before"><IoChevronBack /></button><h3>{niceMonth(d.month)}</h3><button type="button" className="mo-icon" disabled={d.month >= thisMonth} onClick={() => setMonth(shift(d.month, 1))} aria-label="Next month"><IoChevronForward /></button></div>
            <p className={`mo-left ${d.totals.left < 0 ? 'is-bad' : ''}`}><span>{d.totals.left < 0 ? 'Spent more than received' : 'Left this month'}</span><b>{signed(d.totals.left)}</b></p>
            <dl className="mo-pair"><div className="is-good"><dt>Received</dt><dd>{lkr(d.totals.in)}</dd></div><div><dt>Spent</dt><dd>{lkr(d.totals.out)}</dd></div></dl>
            {now && <ul className="sb-plan">
              {d.due.out > 0 && <li><span>Bills still to pay</span><b>{lkr(d.due.out)}</b></li>}
              {d.due.in > 0 && <li><span>Money still to come</span><b>{lkr(d.due.in)}</b></li>}
              {(d.due.out > 0 || d.due.in > 0) && <li><span>Left after that</span><b className={after < 0 ? 'is-bad' : ''}>{signed(after)}</b></li>}
              {after > 0 && <li><span>For each day, {daysLeft} day{daysLeft === 1 ? '' : 's'} left</span><b>{lkr(Math.floor(after / daysLeft))}</b></li>}
            </ul>}
            <MonthBars months={d.months} inKey="in" outKey="out" inLabel="Received" outLabel="Spent" key={d.month} />
            <p className="mo-dim">All months together: {signed(d.balance)}</p>
          </section>
          <div className="sb-col"><Spending d={d} onLimits={() => setForm({ kind: 'limits' })} /><Notes d={d} say={say} onEdit={(e) => setForm({ kind: 'entry', item: e })} onDelete={(e) => busy !== e._id && window.confirm(`Delete ${e.category}, ${lkr(e.amount)}?`) && act(e._id, () => myMoneyAPI.removeEntry(e._id), 'Deleted')} /></div>
        </div>
      </>}

      {tab === 'bills' && <section className="mo-card">
        <div className="mo-head"><div><h3>Bills and planned money</h3><p>Press Paid when it is done. It goes into your spending, and the next date is set.</p></div><button type="button" className="mo-btn" onClick={() => setForm({ kind: 'bill' })}><IoAdd /> Add bill</button></div>
        {!d.schedules.length ? <p className="mo-empty">Add your rent, bills or loan once, and never forget the date.</p> : <ul className="mo-rows">{d.schedules.map((s) => { const n = daysTo(s.due, d.today); return (
          <li key={s._id} className={n < 0 ? 'is-late' : n === 0 ? 'is-today' : ''}>
            <time>{short(s.due)}<small>{dueText(s.due, d.today)}</small></time><div><b>{s.title}</b><small>{REPEAT[s.repeat]}, {s.category}</small></div>
            <span className={`mo-amt ${s.type === 'in' ? 'is-good' : ''}`}>{s.type === 'in' ? '+' : ''}{lkr(s.amount)}</span>
            <span className="mo-actions"><button type="button" className="mo-icon" onClick={() => setForm({ kind: 'bill', item: s })} aria-label={`Change ${s.title}`}><IoCreateOutline /></button><button type="button" className="mo-btn is-small is-ok" disabled={busy === s._id} onClick={() => act(s._id, () => myMoneyAPI.done(s._id, s.due), s.type === 'in' ? 'Added to money received' : 'Added to money spent')}><IoCheckmark /> {s.type === 'in' ? 'Received' : 'Paid'}</button></span>
          </li>); })}</ul>}
      </section>}

      {tab === 'goals' && <section className="mo-card">
        <div className="mo-head"><div><h3>Savings goals</h3><p>Note what you put aside, and see how close you are.</p></div><button type="button" className="mo-btn" onClick={() => setForm({ kind: 'goal' })}><IoAdd /> New goal</button></div>
        {!d.goals.length ? <p className="mo-empty">Saving for a phone, a bike or a trip? Write the goal and the amount.</p> : <ul className="sb-goals">{d.goals.map((g) => { const left = round(g.amount - g.saved); return (
          <li key={g._id}><div className="mo-head"><h4>{g.title}</h4><button type="button" className="mo-icon" onClick={() => setForm({ kind: 'goal', item: g })} aria-label={`Change ${g.title}`}><IoCreateOutline /></button></div>
            <p><b>{lkr(g.saved)}</b> of {lkr(g.amount)}</p><Bar part={g.saved / g.amount} />
            <p className="mo-dim">{left <= 0 ? 'You reached this goal.' : `${lkr(left)} to go${g.by ? `, until ${niceDay(g.by)}` : ''}`}</p>
            <button type="button" className="mo-btn" onClick={() => setForm({ kind: 'move', item: g })}>Add or take out</button></li>); })}</ul>}
      </section>}

      {tab === 'lending' && <section className="mo-card">
        <div className="mo-head"><div><h3>Lending</h3><p>Who has your money, and whose money you have.</p></div><button type="button" className="mo-btn" onClick={() => setForm({ kind: 'debt' })}><IoAdd /> Add</button></div>
        <dl className="mo-pair"><div className="is-good"><dt>To come back to me</dt><dd>{lkr(d.owed.toMe)}</dd></div><div><dt>I must pay back</dt><dd>{lkr(d.owed.byMe)}</dd></div></dl>
        {!d.debts.length ? <p className="mo-empty">Nothing here. Add a name and amount when you lend or borrow.</p> : <ul className="mo-rows">{openDebts.map(debtRow)}</ul>}
        {doneDebts.length > 0 && <details className="sb-done"><summary>Paid back ({doneDebts.length})</summary><ul className="mo-rows">{doneDebts.map(debtRow)}</ul></details>}
      </section>}

      <p className="sb-private"><IoLockClosed /> Only you can open this page. WebPoint staff have no page that shows it, and your notes are stored encrypted.{!d.pin && ' Set a PIN so it stays closed even if someone else gets into your account.'}</p>

      <div className="sb-share"><p>Know someone who should use {CASHVERO}? It is free for them too. Your notes are never shared.</p><ShareCashvero className="mo-btn" /></div>

      {f === 'entry' && <EntryForm entry={it} type={form.type} {...p} />}
      {f === 'bill' && <BillForm item={it} {...p} />}
      {f === 'limits' && <LimitsForm d={d} {...p} />}
      {f === 'goal' && <GoalForm item={it} {...p} />}
      {f === 'move' && <MoveForm title={it.title} sub={`${lkr(it.saved)} saved so far`} labels={['Add money', 'Take out']} noteText={(out) => (out ? 'Also write it as money received this month' : 'Also take it off this month’s money')} call={(b) => myMoneyAPI.moveGoal(it._id, { ...b, was: it.saved })} {...p} />}
      {f === 'debt' && <DebtForm item={it} {...p} />}
      {f === 'pay' && <MoveForm title={`${it.person}: paid back`} sub="Change the amount if only part of it was paid." max={round(it.amount - it.paid)} noteText={() => 'Also write it in this month’s money'} call={(b) => myMoneyAPI.payDebt(it._id, { ...b, was: it.paid })} {...p} />}
      {f === 'pin' && <PinForm hasPin={d.pin} {...p} />}
      {toast && <div className={`mo-toast${toast.bad ? ' is-bad' : ''}`} role="status">{toast.text}</div>}
    </div>
  );
}

/** Short card on the customer's Overview that opens the notebook */
export function CashveroCard({ onOpen }) {
  return <div className="mo sb-card"><img src={CASHVERO_MARK} alt="" width="46" height="46" /><div><h3>{CASHVERO}</h3><p>Your free, private money notebook: spending, bills, savings and lending.</p></div><button type="button" className="mo-btn" onClick={onOpen}>Open</button></div>;
}

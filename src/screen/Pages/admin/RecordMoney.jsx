import React, { useEffect, useState } from 'react';
import { accountsAPI } from '../../services/api';
import { Drawer, Field, METHODS, errText, lkr, newId } from './moneyParts';

const KINDS = { 'staff-payment': 'Pay staff', expense: 'Expense', income: 'Income', transfer: 'Move money' };
const SUB = {
  'staff-payment': 'The payment is counted as an expense of the project, and the person sees it in their profile.',
  expense: 'Something the company paid for.',
  income: 'Money received. Client invoices are added by themselves when you confirm the payment.',
  transfer: 'For example cash put in the bank, or money the owner added. It is not income or an expense.',
};
const SAVE = { 'staff-payment': 'Save payment', expense: 'Save expense', income: 'Save income', transfer: 'Save' };
const ROLE = { pm: 'Project Manager', developer: 'Developer', supervisor: 'Supervisor', designer: 'Designer' };

/** Record a staff payment, an expense, income or a move between accounts. It notes money already paid; it does not send any. */
export default function RecordMoney({ kind: first = 'staff-payment', projectId = '', staffId = '', onClose, onSaved }) {
  const [opt, setOpt] = useState(null);
  const [kind, setKind] = useState(first);
  const [f, setF] = useState({ project: projectId, staff: staffId, amount: '', date: '', account: '', money: '', method: 'bank_transfer', reference: '', note: '' });
  const [requestId] = useState(newId); // the same form is never saved twice
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k, v) => { setErr(''); setF((x) => ({ ...x, [k]: v })); };

  useEffect(() => {
    accountsAPI.options().then((r) => {
      setOpt(r.data);
      setF((x) => ({ ...x, date: x.date || r.data.today, money: x.money || r.data.accounts.find((a) => a.key === 'bank')?._id || '' }));
    }).catch((e) => setErr(errText(e)));
  }, []);

  const accounts = opt?.accounts || [];
  const assets = accounts.filter((a) => a.type === 'asset');
  const choices = kind === 'transfer' ? accounts.filter((a) => ['asset', 'liability', 'equity'].includes(a.type)) : accounts.filter((a) => a.type === kind && a.key !== 'staff-payments');
  const members = opt?.projects.find((p) => p._id === f.project)?.members || [];
  const switchKind = (k) => { setErr(''); setKind(k); setF((x) => ({ ...x, account: '' })); };

  const submit = async (e) => {
    e.preventDefault();
    if (kind === 'staff-payment' && !f.project) return setErr('Choose the project this payment is for.');
    if (kind === 'staff-payment' && !f.staff) return setErr('Choose who was paid.');
    if (!(Number(f.amount) > 0)) return setErr('Enter an amount greater than zero.');
    if (kind !== 'staff-payment' && !f.account) return setErr(kind === 'transfer' ? 'Choose where the money goes.' : 'Choose an account for this.');
    setBusy(true); setErr('');
    try {
      const r = await accountsAPI.record({ ...f, kind, amount: Number(f.amount), requestId });
      onSaved(r.data.entry);
    } catch (x) { setErr(errText(x)); setBusy(false); }
    return undefined;
  };

  const moneyLabel = kind === 'income' ? 'Received into' : kind === 'transfer' ? 'From' : 'Paid from';
  return (
    <Drawer title={KINDS[kind]} sub={SUB[kind]} onClose={onClose} onSubmit={submit} foot={<>
      {err && <p className="mo-err" role="alert">{err}</p>}
      <button type="button" className="mo-btn" onClick={onClose}>Close</button>
      <button type="submit" className="mo-btn is-main" disabled={busy || !opt}>{busy ? 'Saving…' : SAVE[kind]}</button>
    </>}>
      {!staffId && <div className="mo-seg" role="tablist" aria-label="What to record">{Object.entries(KINDS).map(([k, v]) => <button key={k} type="button" role="tab" aria-selected={k === kind} className={k === kind ? 'is-on' : ''} onClick={() => switchKind(k)}>{v}</button>)}</div>}
      {!opt ? !err && <p className="mo-empty">Loading…</p> : <div className="mo-form">
        <Field label="Amount (LKR)" wide hint={Number(f.amount) >= 1000 ? lkr(Number(f.amount)) : undefined}><input className="mo-amount" type="number" inputMode="decimal" min="0" step="0.01" autoFocus value={f.amount} onChange={(e) => set('amount', e.target.value)} placeholder="0" /></Field>
        {kind !== 'transfer' && <Field label={kind === 'staff-payment' ? 'Project' : 'Project (optional)'} wide>
          <select value={f.project} onChange={(e) => { set('project', e.target.value); set('staff', ''); }}>
            <option value="">{kind === 'staff-payment' ? 'Choose a project' : 'Not for one project'}</option>
            {opt.projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
          </select>
        </Field>}
        {kind === 'staff-payment' && f.project && (members.length ? <Field label="Who was paid" wide>
          <select value={f.staff} onChange={(e) => set('staff', e.target.value)}>
            <option value="">Choose a team member</option>
            {members.map((s) => <option key={s._id} value={s._id}>{s.name}, {ROLE[s.role]}{s.active ? '' : ' (left the project)'}</option>)}
          </select>
        </Field> : <p className="mo-note is-wide">Nobody is assigned to this project yet. Add the person to the project team first.</p>)}
        {kind !== 'staff-payment' && <Field label={kind === 'transfer' ? 'To' : 'Account'} wide>
          <select value={f.account} onChange={(e) => set('account', e.target.value)}><option value="">Choose an account</option>{choices.map((a) => <option key={a._id} value={a._id}>{a.code} {a.name}</option>)}</select>
        </Field>}
        <Field label="Date"><input type="date" max={opt.today} value={f.date} onChange={(e) => set('date', e.target.value)} /></Field>
        <Field label={moneyLabel}><select value={f.money} onChange={(e) => set('money', e.target.value)}>{(kind === 'transfer' ? choices : assets).map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}</select></Field>
        <Field label="Method"><select value={f.method} onChange={(e) => set('method', e.target.value)}>{Object.entries(METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Reference (optional)"><input value={f.reference} maxLength={80} onChange={(e) => set('reference', e.target.value)} placeholder="Transfer or receipt number" /></Field>
        <Field label="Note (optional)" wide><input value={f.note} maxLength={300} onChange={(e) => set('note', e.target.value)} placeholder={kind === 'staff-payment' ? 'e.g. First part, homepage design' : 'What was it for?'} /></Field>
        {kind === 'staff-payment' && <p className="mo-note is-wide">The team member gets a message and confirms when the money arrives. They can read the reference and note. This records a payment you have already made; it does not send money.</p>}
      </div>}
    </Drawer>
  );
}

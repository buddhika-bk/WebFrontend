import React, { useCallback, useEffect, useState } from 'react';
import { IoAdd, IoCreateOutline, IoSearchOutline, IoRefresh } from 'react-icons/io5';
import { accountsAPI } from '../../services/api';
import { Drawer, Field, METHODS, MonthBars, Shares, errText, lkr, niceDay, signed } from './moneyParts';
import RecordMoney from './RecordMoney';

const KIND = { income: 'Income', expense: 'Expense', 'staff-payment': 'Staff payment', transfer: 'Move' };
const STATE = { waiting: 'Waiting for staff to confirm', received: 'Received', missing: 'Not received' };
const TYPES = { asset: 'Money we have', income: 'Income', expense: 'Expenses', liability: 'Money we owe', equity: "Owner's money" };
const toneOf = (n) => (n < 0 ? 'is-bad' : 'is-good');
const pad = (n) => String(n).padStart(2, '0');
const RANGES = { month: 'This month', last: 'Last month', year: 'This year', all: 'All time' };
const rangeOf = (k, today) => {
  const [y, m] = today.split('-').map(Number);
  if (k === 'month') return { from: `${y}-${pad(m)}-01`, to: today };
  if (k === 'last') { const [ly, lm] = m === 1 ? [y - 1, 12] : [y, m - 1]; return { from: `${ly}-${pad(lm)}-01`, to: `${ly}-${pad(lm)}-${new Date(Date.UTC(ly, lm, 0)).getUTCDate()}` }; }
  if (k === 'year') return { from: `${y}-01-01`, to: today };
  return {};
};
const localToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date());

/** The sum everyone looks for first: client money − staff payments − other expenses = profit */
function Equation({ t }) {
  return (
    <dl className="mo-eq">
      <div><dt>Money received</dt><dd>{lkr(t.income)}</dd></div>
      <div data-op="−"><dt>Staff payments</dt><dd>{lkr(t.staff)}</dd></div>
      <div data-op="−"><dt>Other expenses</dt><dd>{lkr(t.other)}</dd></div>
      <div data-op="=" className={toneOf(t.profit)}><dt>{t.profit < 0 ? 'Loss' : 'Profit'}</dt><dd>{signed(t.profit)}</dd></div>
    </dl>
  );
}

function ProjectRows({ projects, onOpen }) {
  if (!projects.length) return <p className="mo-empty">No project has any money recorded in this period.</p>;
  return (
    <div className="mo-table-wrap"><table className="mo-table">
      <thead><tr><th>Project</th><th className="n">Received</th><th className="n">Staff</th><th className="n">Other</th><th className="n">Profit</th></tr></thead>
      <tbody>{projects.map((p) => (
        <tr key={p._id}>
          <td>{onOpen && p.status !== 'deleted' ? <button type="button" className="mo-link" onClick={() => onOpen(p._id)}>{p.title}</button> : p.title}{p.status === 'deleted' && <small>Deleted project</small>}</td>
          <td className="n" data-l="Received">{lkr(p.income)}</td><td className="n" data-l="Staff">{lkr(p.staff)}</td><td className="n" data-l="Other">{lkr(p.other)}</td>
          <td className={`n ${toneOf(p.profit)}`} data-l="Profit"><b>{signed(p.profit)}</b></td>
        </tr>))}</tbody>
    </table></div>
  );
}

/** Dated list of entries; used here and in a project */
export function EntryRows({ entries, onChanged, hideProject }) {
  const [cancel, setCancel] = useState(null);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return setErr('Write why you are cancelling it.');
    setBusy(true);
    try { await accountsAPI.cancel(cancel._id, reason); setCancel(null); onChanged(); } catch (x) { setErr(errText(x)); }
    return setBusy(false);
  };
  const title = (e) => (e.kind === 'staff-payment' ? e.staff?.name : e.kind === 'transfer' ? `${e.money?.name} to ${e.account?.name}` : e.account?.name);
  return (
    <>
      <ul className="mo-rows">{entries.map((e) => (
        <li key={e._id} className={e.voided ? 'is-void' : ''}>
          <time>{niceDay(e.date, { day: 'numeric', month: 'short' })}<small>{e.date.slice(0, 4)}</small></time>
          <div><b>{title(e)}</b>
            <small>{[KIND[e.kind], !hideProject && e.project?.title, e.kind !== 'transfer' && e.money?.name, METHODS[e.method], e.reference && `Ref ${e.reference}`].filter(Boolean).join(', ')}</small>
            {e.note && <p>{e.note}</p>}
            {e.state && !e.voided && <p className={`mo-state is-${e.state}`}>{e.state === 'received' ? `Received, confirmed by ${e.staff?.name}` : e.state === 'missing' ? `${e.staff?.name} says it did not arrive${e.stateNote ? `: ${e.stateNote}` : ''}` : STATE.waiting}</p>}
            {e.voided ? <p className="is-bad">Cancelled by {e.voided.by}: {e.voided.reason}</p> : <small className="mo-dim">{e.no}, recorded by {e.by || 'the system'}</small>}
          </div>
          <span className={`mo-amt ${e.kind === 'income' ? 'is-good' : ''}`}>{e.kind === 'income' ? '+' : e.kind === 'transfer' ? '' : '−'}{lkr(e.amount)}</span>
          {!e.voided && !e.automatic ? <button type="button" className="mo-btn is-small" onClick={() => { setReason(''); setErr(''); setCancel(e); }}>Cancel entry</button> : <span />}
        </li>))}</ul>
      {cancel && <Drawer title="Cancel this entry" sub={`${title(cancel)}, ${lkr(cancel.amount)}, ${niceDay(cancel.date)}`} onClose={() => setCancel(null)} onSubmit={submit} foot={<>
        {err && <p className="mo-err" role="alert">{err}</p>}
        <button type="button" className="mo-btn" onClick={() => setCancel(null)}>Keep it</button><button type="submit" className="mo-btn is-danger" disabled={busy}>{busy ? 'Cancelling…' : 'Cancel entry'}</button></>}>
        <p className="mo-note">The entry stays in the list with your reason, but no longer counts. Record it again if the details were wrong.{cancel.kind === 'staff-payment' ? ' The team member sees that it was cancelled and why.' : ''}</p>
        <Field label="Reason" wide><input autoFocus maxLength={200} value={reason} onChange={(e) => { setErr(''); setReason(e.target.value); }} placeholder="e.g. Wrong amount" /></Field>
      </Drawer>}
    </>
  );
}

function Transactions({ version, project = '', onChanged }) {
  const [f, setF] = useState({ kind: '', state: '', project, q: '', page: 1 });
  const [typed, setTyped] = useState('');
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => { accountsAPI.options().then((r) => setProjects(r.data.projects)).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(() => setF((x) => (x.q === typed ? x : { ...x, q: typed, page: 1 })), 350); return () => clearTimeout(t); }, [typed]);
  useEffect(() => {
    let live = true;
    accountsAPI.entries(Object.fromEntries(Object.entries(f).filter(([, v]) => v))).then((r) => { if (live) { setData(r.data); setErr(''); } }).catch((e) => live && setErr(errText(e)));
    return () => { live = false; };
  }, [f, version]);
  return (
    <section className="mo-card">
      <div className="mo-filters">
        <label className="mo-search"><IoSearchOutline /><input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search name, project, reference" aria-label="Search entries" /></label>
        <select aria-label="Type" value={f.state ? `s:${f.state}` : f.kind} onChange={(e) => { const v = e.target.value; setF({ ...f, kind: v.startsWith('s:') ? '' : v, state: v.startsWith('s:') ? v.slice(2) : '', page: 1 }); }}><option value="">All types</option>{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}<optgroup label="Staff payments"><option value="s:waiting">Not confirmed yet</option><option value="s:missing">Not received</option><option value="s:received">Received</option></optgroup></select>
        <select aria-label="Project" value={f.project} onChange={(e) => setF({ ...f, project: e.target.value, page: 1 })}><option value="">All projects</option>{projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}</select>
      </div>
      {err ? <p className="mo-err">{err}</p> : !data ? <p className="mo-empty">Loading…</p> : !data.entries.length ? <p className="mo-empty">No entries match. Use “Record money” to add one.</p> : <EntryRows entries={data.entries} onChanged={onChanged} />}
      {data?.pages > 1 && <div className="mo-pages"><button type="button" className="mo-btn" disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Newer</button><span>Page {data.page} of {data.pages}</span><button type="button" className="mo-btn" disabled={f.page >= data.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Older</button></div>}
    </section>
  );
}

function AccountForm({ account, onClose, onSaved }) {
  const [f, setF] = useState({ code: account?.code || '', name: account?.name || '', type: account?.type || 'expense', description: account?.description || '', active: account?.active ?? true });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k, v) => { setErr(''); setF((x) => ({ ...x, [k]: v })); };
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await (account ? accountsAPI.editAccount(account._id, f) : accountsAPI.addAccount(f)); onSaved(); } catch (x) { setErr(errText(x)); setBusy(false); }
  };
  return (
    <Drawer title={account ? 'Edit account' : 'New account'} onClose={onClose} onSubmit={submit} foot={<>{err && <p className="mo-err" role="alert">{err}</p>}<button type="button" className="mo-btn" onClick={onClose}>Close</button><button type="submit" className="mo-btn is-main" disabled={busy}>{busy ? 'Saving…' : 'Save account'}</button></>}>
      <div className="mo-form">
        <Field label="Number" hint="3 to 6 digits"><input inputMode="numeric" value={f.code} maxLength={6} onChange={(e) => set('code', e.target.value)} placeholder="5500" /></Field>
        <Field label="Type"><select value={f.type} disabled={!!account} onChange={(e) => set('type', e.target.value)}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Name" wide><input value={f.name} maxLength={60} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Training" /></Field>
        <Field label="Description (optional)" wide><input value={f.description} maxLength={200} onChange={(e) => set('description', e.target.value)} /></Field>
        {account && !account.system && <label className="mo-check is-wide"><input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} /> In use (untick to hide it from new entries)</label>}
      </div>
    </Drawer>
  );
}

function Chart({ version }) {
  const [list, setList] = useState(null); const [form, setForm] = useState(null); const [err, setErr] = useState('');
  const load = useCallback(() => accountsAPI.chart().then((r) => setList(r.data.accounts)).catch((e) => setErr(errText(e))), []);
  useEffect(() => { load(); }, [load, version]);
  if (err) return <p className="mo-err">{err}</p>;
  if (!list) return <p className="mo-empty">Loading…</p>;
  return (
    <section className="mo-card">
      <div className="mo-head"><div><h3>Chart of accounts</h3><p>The list of places money comes from and goes to.</p></div><button type="button" className="mo-btn" onClick={() => setForm('new')}><IoAdd /> New account</button></div>
      <div className="mo-chart">{Object.entries(TYPES).map(([type, label]) => {
        const rows = list.filter((a) => a.type === type);
        return rows.length > 0 && <div key={type}><h4>{label}<b>{signed(rows.reduce((s, a) => s + a.balance, 0))}</b></h4>
          {rows.map((a) => <button type="button" key={a._id} className={a.active ? '' : 'is-off'} onClick={() => setForm(a)} aria-label={`Edit ${a.name}`}><code>{a.code}</code><span>{a.name}{!a.active && <small>Not in use</small>}</span><b>{signed(a.balance)}</b><IoCreateOutline /></button>)}</div>;
      })}</div>
      {form && <AccountForm account={form === 'new' ? null : form} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
    </section>
  );
}

/** Company accounts: admin, General Manager and Project Manager */
export default function Accounts() {
  const [tab, setTab] = useState('summary');
  const [project, setProject] = useState(''); // opened from the project table
  const [range, setRange] = useState('all');
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [record, setRecord] = useState(null);
  const [toast, setToast] = useState('');
  const [version, setVersion] = useState(0);
  const changed = () => setVersion((v) => v + 1);
  useEffect(() => {
    let live = true;
    accountsAPI.summary(rangeOf(range, localToday())).then((r) => { if (live) { setData(r.data); setErr(''); } }).catch((e) => live && setErr(errText(e)));
    return () => { live = false; };
  }, [range, version]);
  const saved = () => { setRecord(null); setToast('Saved'); setTimeout(() => setToast(''), 3000); changed(); };

  return (
    <div className="mo">
      <div className="mo-top">
        <div className="mo-seg" role="tablist">{[['summary', 'Summary'], ['entries', 'Transactions'], ['chart', 'Chart of accounts']].map(([k, v]) => <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'is-on' : ''} onClick={() => { setProject(''); setTab(k); }}>{v}</button>)}</div>
        <div className="mo-actions">
          <button type="button" className="mo-icon" onClick={changed} aria-label="Refresh"><IoRefresh /></button>
          <button type="button" className="mo-btn" onClick={() => setRecord('expense')}><IoAdd /> Record money</button>
          <button type="button" className="mo-btn is-main" onClick={() => setRecord('staff-payment')}>Pay staff</button>
        </div>
      </div>
      {tab === 'entries' && <Transactions key={project} project={project} version={version} onChanged={changed} />}
      {tab === 'chart' && <Chart version={version} />}
      {tab === 'summary' && (err ? <p className="mo-err">{err}</p> : !data ? <p className="mo-empty">Loading…</p> : <>
        <section className="mo-card">
          <div className="mo-head"><h3>Profit</h3><select aria-label="Period" value={range} onChange={(e) => setRange(e.target.value)}>{Object.entries(RANGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <Equation t={data.totals} />
          <p className="mo-dim">Money you have now: {data.money.map((a) => `${a.name} ${signed(a.balance)}`).join(', ')}</p>
        </section>
        <div className="mo-two">
          <section className="mo-card"><div className="mo-head"><h3>Last 6 months</h3></div><MonthBars months={data.months} /></section>
          <section className="mo-card"><div className="mo-head"><h3>Paid to staff</h3></div><Shares rows={data.staff.map((s) => ({ ...s, sub: `${s.payments} payment${s.payments === 1 ? '' : 's'}, last ${niceDay(s.last)}${s.missing ? `, ${s.missing} not received` : ''}${s.waiting ? `, ${s.waiting} not confirmed` : ''}` }))} empty="No staff payments in this period." /></section>
        </div>
        <section className="mo-card"><div className="mo-head"><h3>Projects</h3></div><ProjectRows projects={data.projects} onOpen={(id) => { setProject(id); setTab('entries'); }} /></section>
        <section className="mo-card"><div className="mo-head"><h3>Expenses by account</h3></div><Shares rows={data.expenses} empty="No expenses in this period." /></section>
      </>)}
      {record && <RecordMoney kind={record} onClose={() => setRecord(null)} onSaved={saved} />}
      {toast && <div className="mo-toast" role="status">{toast}</div>}
    </div>
  );
}

/** Money block on the dashboard Overview */
export function MoneyOverview({ onOpen }) {
  const [data, setData] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { accountsAPI.summary().then((r) => setData(r.data)).catch((e) => setErr(errText(e))); }, []);
  if (err) return <div className="mo"><p className="mo-err">{err}</p></div>;
  if (!data) return null;
  return (
    <div className="mo mo-overview">
      <section className="mo-card">
        <div className="mo-head"><div><h3>Company money</h3><p>All time, from the accounts</p></div><button type="button" className="mo-btn" onClick={onOpen}>Open accounts</button></div>
        <Equation t={data.totals} />
      </section>
      <div className="mo-two">
        <section className="mo-card"><div className="mo-head"><h3>Project profit</h3></div><ProjectRows projects={data.projects.slice(0, 5)} /></section>
        <section className="mo-card"><div className="mo-head"><h3>Paid to staff</h3></div><Shares rows={data.staff.slice(0, 5)} empty="No staff payments yet." /></section>
      </div>
    </div>
  );
}

/** Money card inside a project */
export function ProjectMoney({ pkg, toast }) {
  const [data, setData] = useState(null); const [err, setErr] = useState(''); const [record, setRecord] = useState(null);
  const load = useCallback(() => accountsAPI.project(pkg._id).then((r) => { setData(r.data); setErr(''); }).catch((e) => setErr(errText(e))), [pkg._id]);
  const paid = (pkg.invoices || []).filter((i) => i.status === 'paid').length;
  useEffect(() => { load(); }, [load, paid]);
  return (
    <div className="adm-detail-card mo mo-project">
      <div className="mo-head"><h3>Project money</h3><div className="mo-actions"><button type="button" className="mo-btn is-small" onClick={() => setRecord('expense')}>Add expense</button><button type="button" className="mo-btn is-main is-small" onClick={() => setRecord('staff-payment')}>Pay staff</button></div></div>
      {err ? <p className="mo-err">{err}</p> : !data ? <p className="mo-empty">Loading…</p> : <>
        <Equation t={data.totals} />
        {data.entries.length ? <EntryRows entries={data.entries} onChanged={load} hideProject /> : <p className="mo-empty">Nothing recorded yet. Client payments appear here when you confirm an invoice.</p>}
      </>}
      {record && <RecordMoney kind={record} projectId={pkg._id} onClose={() => setRecord(null)} onSaved={() => { setRecord(null); toast('Saved'); load(); }} />}
    </div>
  );
}

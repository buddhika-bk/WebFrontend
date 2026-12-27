import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IoArrowDown, IoArrowUp, IoClose, IoCopyOutline, IoDownloadOutline, IoRefresh } from 'react-icons/io5';
import { trafficAPI } from '../../services/api';
import { errText, Field, niceDay } from './moneyParts';
import './WebsiteTraffic.css';

const num = (n) => Number(n || 0).toLocaleString('en-LK');
const count = (n, one, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;
const time = (s) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`);
const hour = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const shift = (day, n) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const slToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date());
const regions = new Intl.DisplayNames(['en'], { type: 'region' });
const country = (c) => { if (!c || c === 'unknown') return 'Unknown'; try { return regions.of(c); } catch { return c; } };

const NAMES = {
  '/': 'Home', '/service': 'Services', '/webservice': 'Web services', '/pos-system': 'POS system', '/mint-pos': 'Mint POS', '/webpoint-lms': 'WebPoint LMS', '/webpoint-one': 'WebPoint One',
  '/cashvero': 'Cashvero guide', '/order': 'Order', '/service-checkout': 'Service checkout', '/login': 'Log in', '/customer-dashboard': 'Customer dashboard', '/invoice': 'Invoice', '/profile': 'QR profile',
};
const pageName = (p) => NAMES[p] || (p || '').replace(/^\//, '').replace(/^demo(?=\w)/, 'demo ').replace(/[-/]/g, ' ').replace(/^./, (c) => c.toUpperCase());

const RANGES = [['today', 'Today', 1], ['7', '7 days', 7], ['30', '30 days', 30], ['90', '90 days', 90], ['365', '12 months', 365]];
const LABEL = { page: (v) => pageName(v), source: (v) => `From ${v}`, country, device: (v) => v };

/** Better or worse than the days before it */
function Change({ now, before, less }) {
  if (!before) return <small className="wt-same">No earlier days to compare</small>;
  const p = Math.round(((now - before) / before) * 100);
  if (!p) return <small className="wt-same">Same as before</small>;
  return <small className={(p > 0) !== !!less ? 'is-good' : 'is-bad'}>{p > 0 ? <IoArrowUp aria-hidden="true" /> : <IoArrowDown aria-hidden="true" />}{num(Math.abs(p))}% {p > 0 ? 'more' : 'less'} than before</small>;
}

/** One line over time. Point, tap or use the arrow keys to read a day. */
function Trend({ series, single, what }) {
  const box = useRef(null); const [w, setW] = useState(700); const [on, setOn] = useState(null);
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width))); o.observe(box.current); return () => o.disconnect(); }, []);
  const H = 220; const L = 38; const R = 14; const T = 12; const B = 26; const n = series.length;
  const top = Math.max(1, ...series.map((s) => s[what]));
  const raw = Math.max(1, top / 4); const pow = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 5, 10].map((k) => k * pow).find((k) => k >= raw)); const max = Math.ceil(top / step) * step;
  const x = (i) => L + (n < 2 ? 0 : (i / (n - 1)) * (w - L - R)); const y = (v) => T + (1 - v / max) * (H - T - B);
  const label = (s) => (single ? hour(s.key) : niceDay(s.key, { day: 'numeric', month: 'short' }));
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((w - L) / 78))));
  const line = series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s[what]).toFixed(1)}`).join('');
  const cur = on === null ? null : series[Math.min(on, n - 1)]; const at = on === null ? 0 : Math.min(on, n - 1);
  const point = (e) => { const r = box.current.getBoundingClientRect(); setOn(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1))))); };
  const keys = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); setOn((o) => Math.max(0, Math.min(n - 1, (o ?? n - 1) + d))); } };
  return (
    <div className="wt-trend" ref={box} tabIndex={0} role="group" aria-label={`${what === 'views' ? 'Page views' : 'Visitors'} over time. Use the left and right arrow keys to read each ${single ? 'hour' : 'day'}.`}
      onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOn(null); }} onKeyDown={keys} onBlur={() => setOn(null)}>
      <svg width={w} height={H} aria-hidden="true">
        {Array.from({ length: max / step + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1={L} x2={w - R} y1={y(v)} y2={y(v)} className={v ? 'grid' : 'base'} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{num(v)}</text></g>)}
        {series.map((s, i) => (i % every === 0 && x(i) < w - R - 12 ? <text key={s.key} x={x(i)} y={H - 6} textAnchor={i ? 'middle' : 'start'}>{label(s)}</text> : null))}
        <path d={`${line}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} className="area" /><path d={line} className="line" />
        {cur && <><line x1={x(at)} x2={x(at)} y1={T} y2={y(0)} className="cross" /><circle cx={x(at)} cy={y(cur[what])} r="5" /></>}
      </svg>
      {cur && <div className="wt-tip" role="status" style={{ left: Math.max(0, Math.min(w - 150, x(at) + (x(at) > w / 2 ? -162 : 12))) }}><b>{single ? hour(cur.key) : niceDay(cur.key)}</b><span>{count(cur.visitors, 'visitor')}</span><span>{count(cur.views, 'page view')}</span></div>}
    </div>
  );
}

/** Ranked list with a bar behind the size. Press a row to see only that part of the traffic. */
function Ranked({ rows, onPick, picked, empty = 'Nothing here for these days.', by = 'visitors' }) {
  const [all, setAll] = useState(false);
  if (!rows.length) return <p className="mo-empty">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r[by])); const sum = rows.reduce((s, r) => s + r[by], 0);
  return (
    <>
      <ul className="wt-rank">
        {(all ? rows : rows.slice(0, 7)).map((r) => {
          const inside = <><span className="wt-name">{r.label}{r.sub && <small>{r.sub}</small>}</span><span className="wt-val"><b>{num(r[by])}</b><small>{Math.round((r[by] / sum) * 100)}%</small></span><i><em style={{ width: `${(r[by] / max) * 100}%` }} /></i></>;
          return <li key={r.key ?? r.label}>{onPick ? <button type="button" aria-pressed={picked === r.key} title={`Show only ${r.label}`} onClick={() => onPick(r.key)}>{inside}</button> : <div>{inside}</div>}</li>;
        })}
      </ul>
      {rows.length > 7 && <button type="button" className="mo-link" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${rows.length}`}</button>}
    </>
  );
}

const Card = ({ title, note, side, wide, children }) => <section className={`mo-card${wide ? ' is-wide' : ''}`}><div className="mo-head"><div><h3>{title}</h3>{note && <p className="mo-dim">{note}</p>}</div>{side}</div>{children}</section>;
const Seg = ({ value, options, onChange, label }) => <div className="mo-seg" role="group" aria-label={label}>{options.map(([k, t]) => <button type="button" key={k} className={value === k ? 'is-on' : ''} aria-pressed={value === k} onClick={() => onChange(k)}>{t}</button>)}</div>;

/** Links shared in WhatsApp or printed on a card arrive without a source. A marked link fixes that. */
function LinkMaker({ pages }) {
  const [f, setF] = useState({ page: '/', source: 'WhatsApp', campaign: '' }); const [done, setDone] = useState('');
  const box = useRef(null);
  const set = (k) => (e) => { setDone(''); setF({ ...f, [k]: e.target.value }); };
  const q = new URLSearchParams({ utm_source: f.source.toLowerCase().replace(/ /g, '-') }); if (f.campaign.trim()) q.set('utm_campaign', f.campaign.trim());
  const link = `https://webpoint.lk${f.page}?${q}`;
  const copy = async () => { try { await navigator.clipboard.writeText(link); setDone('Link copied'); } catch { box.current.select(); setDone('Press Ctrl C to copy'); } };
  const options = [...new Set(['/', '/service', '/cashvero', '/webpoint-one', '/mint-pos', '/webpoint-lms', '/contact', '/register', ...pages])].filter((p) => !/:id|^\/(customer-dashboard|invoice|profile|edit-profile|update-shop|reset-password|restaurant)/.test(p));
  return (
    <Card wide title="Make a link you can track" note="Share this link in a post, message, ad or QR code. Its visits show under that name instead of Direct.">
      <div className="wt-maker">
        <Field label="Page to open"><select value={f.page} onChange={set('page')}>{options.map((p) => <option key={p} value={p}>{pageName(p)}</option>)}</select></Field>
        <Field label="Where you will share it"><select value={f.source} onChange={set('source')}>{['WhatsApp', 'Facebook', 'Instagram', 'TikTok', 'LinkedIn', 'YouTube', 'Email', 'SMS', 'QR code', 'Business card'].map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Name for it (optional)"><input value={f.campaign} onChange={set('campaign')} maxLength={60} placeholder="New year offer" /></Field>
      </div>
      <div className="wt-link"><input ref={box} readOnly value={link} aria-label="Your link" onFocus={(e) => e.target.select()} /><button type="button" className="mo-btn is-main" onClick={copy}><IoCopyOutline aria-hidden="true" />Copy link</button><span role="status">{done}</span></div>
    </Card>
  );
}

const SORTS = [['views', 'Views'], ['visitors', 'Visitors'], ['seconds', 'Avg time'], ['starts', 'Started here'], ['exits', 'Left from here']];

export default function WebsiteTraffic() {
  const [range, setRange] = useState('30');
  const [own, setOwn] = useState(() => ({ from: shift(slToday(), -6), to: slToday() }));
  const [only, setOnly] = useState({});
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(null);
  const [what, setWhat] = useState('visitors'); const [tech, setTech] = useState('devices');
  const [sort, setSort] = useState('views'); const [find, setFind] = useState(''); const [all, setAll] = useState(false);

  const params = useMemo(() => {
    const to = slToday(); const days = RANGES.find((r) => r[0] === range)?.[2];
    return { ...(days ? { from: shift(to, 1 - days), to } : own), ...only };
  }, [range, own, only]);
  const turn = useRef(0);
  const load = useCallback(async () => {
    const mine = ++turn.current; setBusy(true);
    try { const r = await trafficAPI.report(params); if (mine === turn.current) { setData(r.data); setError(''); } }
    catch (e) { if (mine === turn.current) setError(errText(e)); }
    finally { if (mine === turn.current) setBusy(false); }
  }, [params]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const go = () => { if (document.visibilityState === 'visible') trafficAPI.live().then((r) => setLive(r.data)).catch(() => {}); };
    go(); const t = setInterval(go, 20000); return () => clearInterval(t);
  }, []);

  const pick = (k) => (v) => { setAll(false); setOnly((o) => { const n = { ...o }; if (!v || n[k] === v) delete n[k]; else n[k] = v; return n; }); };
  const clear = (k) => pick(k)(null);

  if (!data) return <div className="mo wt">{error ? <div className="mo-card"><p className="mo-err">{error}</p><button type="button" className="mo-btn" onClick={load}>Try again</button></div> : <div className="mo-card"><p className="mo-dim">Counting visits…</p></div>}</div>;

  const t = data.totals; const b = data.before; const page = only.page;
  const pages = data.pages.filter((p) => `${pageName(p.path)} ${p.path}`.toLowerCase().includes(find.trim().toLowerCase())).sort((x, y) => y[sort] - x[sort]);
  const max = Math.max(1, ...pages.map((p) => p[sort]));
  const busiest = data.hours.indexOf(Math.max(...data.hours)); const hmax = Math.max(1, ...data.hours);
  const direct = data.sources.find((s) => s.name === 'Direct')?.visits || 0;
  const names = (list, key) => list.map((r) => ({ ...r, key: r.name || 'unknown', label: key === 'country' ? country(r.name) : r.name || 'Unknown' }));
  const steps = (list) => list.map((r) => ({ key: r.path || 'start', label: r.path ? pageName(r.path) : 'Opened first in the visit', views: r.views }));

  const download = () => {
    const safe = (v) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
    const table = (title, head, rows) => [[title], head, ...rows, []];
    const rows = [
      ...table(`Website traffic ${data.from} to ${data.to}`, ['Visitors', 'Visits', 'Page views', 'Average seconds per visit', 'One-page visits %'], [[t.visitors, t.visits, t.views, t.seconds, t.onePage]]),
      ...(Object.keys(only).length ? table('Showing only', ['Filter', 'Value'], Object.entries(only)) : []),
      ...table('By time', [data.single ? 'Hour' : 'Day', 'Visitors', 'Page views'], data.series.map((s) => [s.key, s.visitors, s.views])),
      ...table('Pages', ['Page', 'Address', 'Views', 'Visitors', 'Average seconds', 'Started here', 'Left from here'], data.pages.map((p) => [pageName(p.path), p.path, p.views, p.visitors, p.seconds, p.starts, p.exits])),
      ...table('Sources', ['Source', 'Type', 'Visitors', 'Visits'], data.sources.map((s) => [s.name, s.channel, s.visitors, s.visits])),
      ...table('Countries', ['Country', 'Visitors', 'Visits'], data.countries.map((c) => [country(c.name), c.visitors, c.visits])),
    ];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`\ufeff${rows.map((r) => r.map(safe).join(',')).join('\r\n')}`], { type: 'text/csv' }));
    a.download = `webpoint-traffic-${data.from}-to-${data.to}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="mo wt" aria-busy={busy}>
      <div className="mo-top">
        <Seg label="Days to show" value={range} options={[...RANGES, ['own', 'Choose days']]} onChange={setRange} />
        <div className="mo-actions">
          <button type="button" className="mo-icon" onClick={load} aria-label="Refresh" title="Refresh"><IoRefresh /></button>
          <button type="button" className="mo-btn" onClick={download}><IoDownloadOutline aria-hidden="true" />Download</button>
        </div>
      </div>
      {range === 'own' && <div className="wt-days">
        <Field label="From"><input type="date" value={own.from} max={own.to} onChange={(e) => e.target.value && setOwn({ ...own, from: e.target.value })} /></Field>
        <Field label="To"><input type="date" value={own.to} min={own.from} max={slToday()} onChange={(e) => e.target.value && setOwn({ ...own, to: e.target.value })} /></Field>
      </div>}
      {Object.keys(only).length > 0 && <div className="wt-only"><span>Showing only</span>{Object.entries(only).map(([k, v]) => <button type="button" key={k} onClick={() => clear(k)} aria-label={`Stop showing only ${LABEL[k](v)}`}>{LABEL[k](v)}<IoClose aria-hidden="true" /></button>)}<button type="button" className="mo-link" onClick={() => setOnly({})}>Show everything</button></div>}
      {error && <p className="mo-err" role="alert">{error}</p>}

      <section className="mo-card">
        {live && <p className="wt-live"><i className={live.visitors ? 'is-on' : ''} /><b>{live.visitors ? `${count(live.visitors, 'person', 'people')} on the website now` : 'Nobody on the website right now'}</b>{live.pages.length > 0 && <span>{live.pages.map((p) => `${pageName(p.path)} (${p.visitors})`).join(', ')}</span>}</p>}
        <dl className="wt-totals">
          <div><dt>Visitors</dt><dd>{num(t.visitors)}</dd><Change now={t.visitors} before={b.visitors} /></div>
          <div><dt>Visits</dt><dd>{num(t.visits)}</dd><Change now={t.visits} before={b.visits} /></div>
          <div><dt>Page views</dt><dd>{num(t.views)}</dd><Change now={t.views} before={b.views} /></div>
          <div><dt>{page ? 'Time on this page, per visit' : 'Time per visit'}</dt><dd>{time(t.seconds)}</dd><Change now={t.seconds} before={b.seconds} /></div>
          <div><dt>Left after one page</dt><dd>{t.onePage}%</dd><Change now={t.onePage} before={b.onePage} less /></div>
        </dl>
        <div className="mo-head"><h3>{data.single ? 'Hour by hour' : 'Day by day'}{page ? `: ${pageName(page)}` : ''}</h3><Seg label="What to count" value={what} options={[['visitors', 'Visitors'], ['views', 'Page views']]} onChange={setWhat} /></div>
        {t.views ? <Trend series={data.series} single={data.single} what={what} /> : <p className="mo-empty">{Object.keys(only).length ? 'No visits match these choices. Remove one above.' : 'No visits recorded for these days yet. Counting starts when this update goes live.'}</p>}
        {t.visits > 0 && <p className="mo-dim">{count(t.newVisitors, 'visit')} by first-time visitors, {num(t.visits - t.newVisitors)} by people coming back. Your team is not counted while signed in.</p>}
      </section>

      <Card title="Page by page" note="Press a page to see its own traffic, sources and countries." side={<input className="wt-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a page" aria-label="Find a page" />}>
        {pages.length ? <>
          <label className="wt-sort"><span>Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <div className="mo-table-wrap"><table className="mo-table wt-pages">
            <thead><tr><th>Page</th>{SORTS.map(([k, l]) => <th key={k} className="n" aria-sort={sort === k ? 'descending' : undefined}><button type="button" onClick={() => setSort(k)}>{l}{sort === k && <IoArrowDown aria-hidden="true" />}</button></th>)}</tr></thead>
            <tbody>{(all ? pages : pages.slice(0, 10)).map((p) => (
              <tr key={p.path}>
                <td><button type="button" aria-pressed={page === p.path} onClick={() => pick('page')(p.path)}><b>{pageName(p.path)}</b><small>{p.path}</small></button><i><em style={{ width: `${(p[sort] / max) * 100}%` }} /></i></td>
                <td className="n" data-l="Views">{num(p.views)}</td><td className="n" data-l="Visitors">{num(p.visitors)}</td><td className="n" data-l="Avg time">{time(p.seconds)}</td><td className="n" data-l="Started here">{num(p.starts)}</td><td className="n" data-l="Left from here">{num(p.exits)}</td>
              </tr>))}</tbody>
          </table></div>
          {pages.length > 10 && <button type="button" className="mo-link" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${pages.length} pages`}</button>}
        </> : <p className="mo-empty">{find ? 'No page has that name.' : 'No pages opened in these days.'}</p>}
      </Card>

      <div className="wt-grid">
        {page && <>
          <Card title="Page opened before this" note={`Where people were just before ${pageName(page)}`}><Ranked by="views" rows={steps(data.prev)} /></Card>
          <Card title="Page opened next" note={`Where people went after ${pageName(page)}`}><Ranked by="views" rows={steps(data.next)} empty="Nobody opened another page after this one." /></Card>
        </>}
        <Card title="Where visitors came from" note={t.visits > 0 ? `${Math.round((direct / t.visits) * 100)}% of visits were direct: typed the address, used a bookmark, or tapped a link that hides its source.` : ''}>
          <Ranked rows={data.sources.map((s) => ({ ...s, key: s.name, label: s.name, sub: s.channel === s.name ? 'Typed, bookmark or hidden link' : s.channel }))} onPick={pick('source')} picked={only.source} />
        </Card>
        <Card title="Countries" note="Worked out from the time zone of the visitor's device."><Ranked rows={names(data.countries, 'country')} onPick={pick('country')} picked={only.country} /></Card>
        <Card title="What they use" side={<Seg label="What to show" value={tech} options={[['devices', 'Device'], ['browsers', 'Browser'], ['systems', 'System']]} onChange={setTech} />}>
          <Ranked rows={names(data[tech])} onPick={tech === 'devices' ? pick('device') : undefined} picked={only.device} />
        </Card>
        <Card title="Busiest hours" note={t.views > 0 ? `Most pages are opened around ${hour(busiest)}, Sri Lanka time.` : 'Sri Lanka time'}>
          <div className="wt-hours">{data.hours.map((v, i) => <div key={i} tabIndex={0} role="img" aria-label={`${hour(i)}: ${count(v, 'page view')}`}><span><i style={{ height: v ? `max(3px, ${(v / hmax) * 100}%)` : 0 }} /></span><small>{i % 6 === 0 ? hour(i) : ''}</small><em>{hour(i)}: {count(v, 'view')}</em></div>)}</div>
        </Card>
        {data.campaigns.length > 0 && <Card title="Your tracked links" note="Visits from links made with the tool below, and from ads."><Ranked rows={data.campaigns.map((c) => ({ ...c, key: `${c.name}|${c.source}`, label: c.name, sub: c.source }))} /></Card>}
        {data.goals && <Card title="What visits led to" note="Counted for the same days. Accounts and orders include ones made by phone or by your team.">
          <dl className="wt-goals">{[['Visitors', t.visitors], ['Opened the register page', data.goals.register], ['New customer accounts', data.goals.accounts], ['Orders and trials', data.goals.orders]].map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{num(v)}</dd></div>)}</dl>
        </Card>}
      </div>

      <Card title="Latest visits" note="No names or IP addresses are kept.">
        {data.recent.length ? <ul className="wt-visits">{data.recent.map((r) => (
          <li key={r.id}>
            <time dateTime={r.at}>{new Date(r.at).toLocaleString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}</time>
            <div><b>{r.source === 'Direct' ? 'Direct' : `From ${r.source}`}</b><span>{country(r.country)}, {r.device} with {r.browser}{r.firstTime ? ', first visit' : ''}</span><p>{r.paths.map(pageName).join(', ')}{r.more ? ` and ${r.more} more` : ''}</p></div>
            <span className="wt-long">{count(r.views, 'page')}<small>{time(r.seconds)}</small></span>
          </li>))}</ul> : <p className="mo-empty">No visits in these days.</p>}
      </Card>
      <LinkMaker pages={data.pages.map((p) => p.path)} />
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { IoAdd, IoAlertCircle, IoApps, IoAppsOutline, IoArrowDown, IoArrowUp, IoCart, IoCartOutline, IoCashOutline, IoClose, IoCube, IoCubeOutline, IoExitOutline, IoNavigate, IoNavigateOutline, IoPeople, IoPeopleOutline, IoReceipt, IoReceiptOutline, IoScaleOutline, IoStatsChart, IoStatsChartOutline, IoStorefront, IoStorefrontOutline, IoTrendingUp, IoTrendingUpOutline } from 'react-icons/io5';
import { Brand, callAdmin as call, CopyButton, Field, goodsQty, Mark, niceDay, num, Pills, rs, Sheet, shift, Stat, TabBar, Table, today, useForm, useLoad, Waiting } from './parts';
import { InvestmentList } from './TangoInvestor';

const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
const EVERY = { 1: 'Every week', 2: 'Every 2 weeks', 3: 'Every 3 weeks', 4: 'Every 4 weeks' };
const REASONS = [['made', 'Made: add to stock'], ['damaged', 'Damaged: take out'], ['expired', 'Expired: take out'], ['sample', 'Free sample: take out'], ['own use', 'Own use: take out'], ['counted', 'Counted: set the correct number']];
const unit = (i) => (i?.kind === 'loose' ? 'kg' : 'packets');
const full = (i) => `${i.name}, ${i.size}`;
const Num = (p) => <input type="number" inputMode="decimal" min="0" {...p} />;
const Active = ({ v, set, off }) => <label className="tg-check"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} /><span>{off}</span></label>;
const Head = ({ title, note, children }) => <div className="tg-head"><div><h2>{title}</h2>{note && <p className="tg-dim">{note}</p>}</div>{children && <div className="tg-acts">{children}</div>}</div>;
const Btn = ({ main, children, ...p }) => <button type="button" className={`tg-btn${main ? ' is-main' : ''}`} {...p}>{/^Add/.test(children) && <IoAdd />}{children}</button>;
const Lnk = (p) => <button type="button" className="tg-link" {...p} />;
const Sure = ({ title, sub, text, save, path, onClose }) => <Sheet danger title={title} sub={sub} save={save} cancel="Keep it" onClose={onClose} onSave={() => call('post', path)}><p>{text}</p></Sheet>;

// ── Days to show ──
function useRange() {
  const t = today(); const month = `${t.slice(0, 7)}-01`; const last = `${shift(month, -1).slice(0, 7)}-01`; const [k, setK] = useState('month'); const [own, setOwn] = useState({ from: month, to: t });
  const r = { today: { from: t, to: t }, month: { from: month, to: t }, last: { from: last, to: shift(month, -1) }, d90: { from: shift(t, -89), to: t }, own }[k];
  return [`?from=${r.from}&to=${r.to}`, <div key="r" className="tg-range"><Pills label="Days to show" value={k} options={[['today', 'Today'], ['month', 'This month'], ['last', 'Last month'], ['d90', '90 days'], ['own', 'Choose days']]} onChange={setK} />
    {k === 'own' && <><input type="date" aria-label="From" value={own.from} max={own.to} onChange={(e) => e.target.value && setOwn({ ...own, from: e.target.value })} /><input type="date" aria-label="To" value={own.to} min={own.from} max={t} onChange={(e) => e.target.value && setOwn({ ...own, to: e.target.value })} /></>}</div>];
}

// ── Report ──
function Bars({ days }) {
  const [on, setOn] = useState(null); const byMonth = days.length > 62;
  const list = useMemo(() => (byMonth ? Object.values(days.reduce((o, d) => { const k = d.day.slice(0, 7); (o[k] = o[k] || { day: `${k}-01`, total: 0 }).total += d.total; return o; }, {})) : days), [days, byMonth]);
  const max = Math.max(1, ...list.map((d) => d.total)); const name = (d) => niceDay(d.day, 'en-GB', byMonth ? { month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' }); const cur = list[on];
  return <div className="tg-bars"><p>{cur ? <>{name(cur)}: <b>{rs(cur.total)}</b></> : <span className="tg-dim">Point at or tap a bar to read it</span>}</p>
    <div onMouseLeave={() => setOn(null)}>{list.map((d, i) => <button type="button" key={d.day} aria-label={`${name(d)}: ${rs(d.total)}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}><i style={{ height: d.total ? `max(3px, ${(d.total / max) * 100}%)` : 0 }} /></button>)}</div>
    <p className="tg-dim"><span>{name(list[0])}</span><span>{list.length > 1 && name(list.at(-1))}</span></p></div>;
}
function Report({ base, go }) {
  const [q, picker] = useRange(); const { data: d, error, load } = useLoad(() => call('get', `/report${q}`), [q]); const [by, setBy] = useState('shops');
  if (!d) return <>{picker}<Waiting error={error} load={load} /></>;
  const t = d.totals; const low = base.items.filter((i) => i.isLow && i.active); const due = base.routes.filter((r) => r.today);
  return <>
    {picker}
    <section className={`tg-hero${t.profit < 0 ? ' is-loss' : ''}`}><div className="tg-big"><span>{t.profit < 0 ? 'Business loss' : 'Business profit'}</span><b>{rs(t.profit)}</b></div>
      <dl><Stat icon={IoCartOutline} label="Sales" value={rs(t.total)} /><Stat icon={IoCubeOutline} label="Packets sold" value={num(t.packets)} /><Stat icon={IoScaleOutline} label="Total weight" value={`${num(t.kilos)} kg`} /><Stat icon={IoCashOutline} label="Money received" value={rs(t.received)} /></dl></section>
    {base.waiting > 0 && <button type="button" className="tg-note is-btn" onClick={() => go('investors')}><IoAlertCircle /><span>{base.waiting} {base.waiting === 1 ? 'investor wants' : 'investors’ requests are waiting'}{base.waiting === 1 ? ' to invest more' : ''}. Open Investors.</span></button>}
    {low.length > 0 && <button type="button" className="tg-note is-btn" onClick={() => go('stock')}><IoAlertCircle /><span>Low stock: {low.map((i) => `${full(i)} (${num(i.stock)} ${unit(i)})`).join('; ')}</span></button>}
    <div className="tg-two">
      <section className="tg-card"><Head title="How the profit is counted" /><dl className="tg-calc">
        <div><dt>Sales, cash and credit</dt><dd>{rs(t.total)}</dd></div><div><dt>Cost of the goods sold</dt><dd>{rs(-t.goods)}</dd></div><div><dt>Damaged, expired and other stock lost</dt><dd>{rs(-t.lost)}</dd></div>{d.expenses.map((e) => <div key={e.name}><dt>{e.name}</dt><dd>{rs(-e.total)}</dd></div>)}
        <div className="is-sum"><dt>{t.profit < 0 ? 'Business loss' : 'Business profit'}</dt><dd>{rs(t.profit)}</dd></div>
        <div><dt>Profit promised to investors in these days</dt><dd>{rs(-t.investors)}</dd></div><div className={`is-sum${t.after < 0 ? ' is-bad' : ''}`}><dt>Left after investors</dt><dd>{rs(t.after)}</dd></div></dl>
        {t.after < 0 && t.investors > 0 && <p className="tg-warn">The business did not earn enough in these days to cover the investors’ profit. It is short by {rs(-t.after)}.</p>}</section>
      <section className="tg-card"><Head title="Money to collect and pay" note="As of today" /><dl className="tg-calc"><div><dt>Shops owe us</dt><dd>{rs(d.owed)}</dd></div><div><dt>Investors’ profit not paid yet</dt><dd>{rs(d.investorsWaiting)}</dd></div><div><dt>Investors’ money with us</dt><dd>{rs(d.invested)}</dd></div></dl>
        <Head title="Today’s delivery" />{due.length ? <ul className="tg-list">{due.map((r) => <li key={r.id}><div><b>{r.name}</b><p>{r.shops.length} shops{r.employees.length ? `, ${r.employees.map((e) => base.employees.find((x) => x.id === e)?.name).join(', ')}` : ', no employee chosen'}</p></div></li>)}</ul> : <p className="tg-empty">No route today.</p>}</section>
    </div>
    <section className="tg-card"><Head title="Sales over time" />{t.total ? <Bars days={d.days} /> : <p className="tg-empty">No sales in these days.</p>}</section>
    <section className="tg-card"><Head title="Sold by product and size" /><Table head={['Product', 'Size', '#Sold', '#Weight', '#Sales', '#Profit']} empty="No sales in these days." rows={d.items.map((i) => ({ key: i.name + i.size, cells: [<b>{i.name}</b>, i.size, goodsQty(i), `${num(i.kilos)} kg`, rs(i.total), rs(i.profit)] }))} /></section>
    <section className="tg-card"><Head title="Compare"><Pills label="Compare" value={by} options={[['shops', 'Shops'], ['routes', 'Routes'], ['employees', 'Employees']]} onChange={setBy} /></Head><Table head={['Name', '#Packets', '#Weight', '#Sales', '#Cash', '#Credit', '#Profit']} empty="No sales in these days." rows={d[by].map((x, i) => ({ key: x.name + i, cells: [<b>{x.name}</b>, num(x.packets), `${num(x.kilos)} kg`, rs(x.total), rs(x.cash), rs(x.credit), rs(x.profit)] }))} /><p className="tg-dim">Profit here is sales less the cost of the goods, before expenses.</p></section>
  </>;
}

// ── Stock ──
function ProductForm({ p, onClose }) { const [v, f, set] = useForm({ name: '', nameSi: '', active: true, ...p }); return <Sheet title={p ? 'Edit product' : 'Add a product type'} onClose={onClose} onSave={() => call(p ? 'put' : 'post', `/products${p ? `/${p.id}` : ''}`, v)}><Field label="Product name"><input data-first maxLength={80} placeholder="Murukku bites, spicy" {...f('name')} /></Field><Field label="Name in Sinhala (optional)" hint="Shown to employees who use Sinhala."><input lang="si" maxLength={80} {...f('nameSi')} /></Field>{p && <Active v={v.active} set={(x) => set('active', x)} off="We sell this product" />}</Sheet>; }
function ItemForm({ i, product, onClose }) {
  const [v, f, set] = useForm({ kind: 'packet', grams: '', price: '', cost: '', low: '', active: true, ...i }); const loose = v.kind === 'loose'; const each = loose ? 'one kilo' : 'one packet';
  return <Sheet title={i ? `Edit ${i.size}` : 'Add a size'} sub={product.name} onClose={onClose} onSave={() => call(i ? 'put' : 'post', `/items${i ? `/${i.id}` : ''}`, { ...v, product: product.id })}>
    {!i && <Pills label="How it is sold" value={v.kind} options={[['packet', 'Packets'], ['loose', 'Loose, by kilo']]} onChange={(x) => set('kind', x)} />}{!i && !loose && <Field label="Grams in one packet"><Num {...f('grams')} /></Field>}
    <div className="tg-form2"><Field label={`Price to shops for ${each}`}><Num {...f('price')} /></Field><Field label={`Our cost to make ${each}`} hint="Ingredients and packing. Used to count profit."><Num {...f('cost')} /></Field></div>
    <Field label={`Warn me when stock falls to (${loose ? 'kg' : 'packets'})`}><Num {...f('low')} /></Field>{i && <Active v={v.active} set={(x) => set('active', x)} off="We sell this size" />}</Sheet>;
}
function StockForm({ items, start, onClose }) {
  const [v, f] = useForm({ item: '', reason: 'made', qty: '', day: today(), note: '', ...start }); const i = items.find((x) => x.id === v.item);
  return <Sheet title="Change stock" sub="Goods given to shops come out of the stock by themselves." onClose={onClose} onSave={(requestId) => call('post', '/stock', { ...v, requestId })}>
    <Field label="Product and size"><select {...f('item')}><option value="">Choose</option>{items.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{full(x)}: {num(x.stock)} {unit(x)}</option>)}</select></Field><Field label="What happened"><select {...f('reason')}>{REASONS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></Field>
    <div className="tg-form2"><Field label={`${v.reason === 'counted' ? 'Correct number' : 'How many'} (${unit(i)})`}><Num {...f('qty')} /></Field><Field label="Day"><input type="date" max={today()} {...f('day')} /></Field></div><Field label="Note (optional)"><input maxLength={200} {...f('note')} /></Field></Sheet>;
}
function Stock({ base, reload }) {
  const [open, setOpen] = useState(null); const { data: m, load } = useLoad(() => call('get', '/moves'), []); const close = (ok) => { setOpen(null); if (ok) { reload(); load(); } };
  const at = new Map(base.items.map((i) => [i.id, i]));
  return <>
    <section className="tg-card"><Head title="Products and stock" note="Each product can have many packet sizes, and a loose size sold by the kilo."><Btn onClick={() => setOpen({ product: {} })}>Add a product type</Btn><Btn main disabled={!base.items.length} onClick={() => setOpen({ stock: {} })}>Change stock</Btn></Head>
      {!base.products.length && <p className="tg-empty">Add your first product type, then add its packet sizes.</p>}
      {base.products.map((p) => <div key={p.id} className={`tg-product${p.active ? '' : ' is-off'}`}><div className="tg-head"><h3>{p.name}{!p.active && ' (not sold now)'}</h3><div className="tg-acts"><Lnk onClick={() => setOpen({ product: { p } })}>Edit</Lnk><Lnk onClick={() => setOpen({ size: { product: p } })}>Add a size</Lnk></div></div>
        <Table head={['Size', '#In stock', '#Weight', '#Price', '#Cost', '#Profit each', 'Action']} empty="No sizes yet. Add one to start selling." rows={base.items.filter((i) => i.product === p.id).map((i) => ({ key: i.id, off: !i.active, cells: [<b>{i.size}</b>, <span className={i.isLow && i.active ? 'tg-tag is-declined' : ''}>{num(i.stock)} {unit(i)}{i.isLow && i.active ? ', low' : ''}</span>, `${num(i.kind === 'loose' ? i.stock : (i.stock * i.grams) / 1000)} kg`, rs(i.price), rs(i.cost), rs(i.price - i.cost), <span className="tg-acts"><Lnk onClick={() => setOpen({ size: { product: p, i } })}>Edit</Lnk>{i.active && <Lnk onClick={() => setOpen({ stock: { item: i.id } })}>Change stock</Lnk>}</span>] }))} /></div>)}</section>
    <section className="tg-card"><Head title="Stock history" note="The latest 200 changes" />{m ? <Table head={['Day', 'Goods', 'What happened', '#Change', 'By']} empty="No stock changes yet." rows={m.moves.map((x) => ({ key: x.id, cells: [niceDay(x.day), at.get(x.item) ? full(at.get(x.item)) : '', `${x.reason[0].toUpperCase()}${x.reason.slice(1)}${x.note ? `: ${x.note}` : ''}`, `${x.qty > 0 ? '+' : ''}${num(x.qty)}`, x.by] }))} /> : <p className="tg-dim">Loading…</p>}</section>
    {open?.product && <ProductForm {...open.product} onClose={close} />}{open?.size && <ItemForm {...open.size} onClose={close} />}{open?.stock && <StockForm items={base.items} start={open.stock} onClose={close} />}
  </>;
}

// ── Sales ──
function SaleForm({ base, onClose }) {
  const [v, f] = useForm({ shop: '', day: today(), cash: '' }); const [qty, setQty] = useState({}); const items = base.items.filter((i) => i.active); const total = Math.round(items.reduce((s, i) => s + Math.round((Number(qty[i.id]) || 0) * i.price * 100), 0)) / 100;
  return <Sheet title="Add a sale" onClose={onClose} save="Save sale" foot={<div className="tg-total"><span>Total</span><b>{rs(total)}</b></div>} onSave={(requestId) => call('post', '/sales', { ...v, requestId, cash: v.cash === '' ? 0 : v.cash, lines: items.filter((i) => Number(qty[i.id])).map((i) => ({ item: i.id, qty: qty[i.id] })) })}>
    <div className="tg-form2"><Field label="Shop"><select {...f('shop')}><option value="">Choose</option>{base.shops.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field><Field label="Day"><input type="date" max={today()} {...f('day')} /></Field></div>
    {items.map((i) => <div key={i.id} className="tg-pick"><div><b>{full(i)}</b><small>{rs(i.price)} {i.kind === 'loose' ? 'per kilo' : 'each'}, {num(i.stock)} {unit(i)} left</small></div><Num aria-label={full(i)} placeholder="0" value={qty[i.id] ?? ''} onChange={(e) => setQty({ ...qty, [i.id]: e.target.value })} /></div>)}
    <Field label="Cash received" hint={`The rest goes on credit: ${rs(Math.max(0, total - (Number(v.cash) || 0)))}`}><Num {...f('cash')} /></Field></Sheet>;
}
function PayForm({ base, start, onClose }) {
  const [v, f] = useForm({ shop: '', amount: '', day: today(), ...start }); const s = base.shops.find((x) => x.id === v.shop);
  return <Sheet title="Collect credit" save="Save payment" onClose={onClose} onSave={(requestId) => call('post', '/payments', { ...v, requestId })}><Field label="Shop" hint={s && `Owes ${rs(s.owes)}`}><select {...f('shop')}><option value="">Choose</option>{base.shops.filter((x) => x.owes > 0).map((x) => <option key={x.id} value={x.id}>{x.name}: {rs(x.owes)}</option>)}</select></Field><div className="tg-form2"><Field label="Amount received"><Num {...f('amount')} /></Field><Field label="Day"><input type="date" max={today()} {...f('day')} /></Field></div></Sheet>;
}
function Sales({ base, reload }) {
  const [q, picker] = useRange(); const [shop, setShop] = useState(''); const { data: d, error, load } = useLoad(() => call('get', `/sales${q}${shop && `&shop=${shop}`}`), [q, shop]); const [open, setOpen] = useState(null); const close = (ok) => { setOpen(null); if (ok) { load(); reload(); } };
  const name = (id) => base.shops.find((s) => s.id === id)?.name || ''; const off = (x) => x.state !== 'ok';
  return <>{picker}<section className="tg-card"><Head title="Goods given to shops"><Btn onClick={() => setOpen('pay')}>Collect credit</Btn><Btn main onClick={() => setOpen('sale')}>Add a sale</Btn></Head>
    <select aria-label="Shop" value={shop} onChange={(e) => setShop(e.target.value)}><option value="">All shops</option>{base.shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
    {!d ? <Waiting error={error} load={load} /> : <><dl className="tg-stats"><Stat label="Sales" value={rs(d.totals.total)} /><Stat label="Packets" value={num(d.totals.packets)} /><Stat label="Weight" value={`${num(d.totals.kilos)} kg`} /><Stat label="Cash" value={rs(d.totals.cash)} /><Stat label="Credit" value={rs(d.totals.credit)} /></dl>
      <Table head={['Day', 'Shop', 'Goods', '#Total', '#Cash', '#Credit', 'By', 'Action']} empty="No sales in these days." rows={d.sales.map((s) => ({ key: s.id, off: off(s), cells: [niceDay(s.day), <b>{name(s.shop)}</b>, s.lines.map((l) => `${l.name} ${l.kind === 'loose' ? '' : `${l.size.split(' ')[0]}g `}× ${goodsQty(l)}`).join('; '), rs(s.total), rs(s.cash), rs(s.credit), s.by, off(s) ? 'Cancelled' : <Lnk onClick={() => setOpen({ s })}>Cancel</Lnk>] }))} /></>}</section>
    {d && <section className="tg-card"><Head title="Credit collected" /><Table head={['Day', 'Shop', '#Amount', 'By', 'Action']} empty="No credit collected in these days." rows={d.payments.map((p) => ({ key: p.id, off: off(p), cells: [niceDay(p.day), <b>{name(p.shop)}</b>, rs(p.amount), p.by, off(p) ? 'Cancelled' : <Lnk onClick={() => setOpen({ p })}>Cancel</Lnk>] }))} /></section>}
    {open === 'sale' && <SaleForm base={base} onClose={close} />}{open === 'pay' && <PayForm base={base} onClose={close} />}
    {open?.s && <Sure title="Cancel this sale?" sub={`${name(open.s.shop)}, ${rs(open.s.total)}`} text="The goods go back to the stock and the credit is removed." save="Yes, cancel it" path={`/sales/${open.s.id}/cancel`} onClose={close} />}{open?.p && <Sure title="Cancel this payment?" sub={`${name(open.p.shop)}, ${rs(open.p.amount)}`} text="The shop will owe this amount again." save="Yes, cancel it" path={`/payments/${open.p.id}/cancel`} onClose={close} />}</>;
}

// ── Shops and delivery ──
function ShopForm({ s, onClose }) { const [v, f, set] = useForm({ name: '', owner: '', phone: '', area: '', address: '', active: true, ...s }); return <Sheet title={s ? 'Edit shop' : 'Add a shop'} onClose={onClose} onSave={() => call(s ? 'put' : 'post', `/shops${s ? `/${s.id}` : ''}`, v)}><Field label="Shop name"><input data-first maxLength={100} {...f('name')} /></Field><div className="tg-form2"><Field label="Owner name"><input maxLength={80} {...f('owner')} /></Field><Field label="Phone"><input type="tel" maxLength={30} {...f('phone')} /></Field></div><Field label="Area or town"><input maxLength={80} {...f('area')} /></Field><Field label="Address"><input maxLength={200} {...f('address')} /></Field>{s && <Active v={v.active} set={(x) => set('active', x)} off="We deliver to this shop" />}</Sheet>; }
function Shops({ base, reload }) {
  const [open, setOpen] = useState(null); const [q, setQ] = useState(''); const close = (ok) => { setOpen(null); if (ok) reload(); }; const list = base.shops.filter((s) => `${s.name} ${s.area} ${s.owner}`.toLowerCase().includes(q.trim().toLowerCase()));
  return <section className="tg-card"><Head title="Shops" note={`${base.shops.length} shops. Together they owe ${rs(base.shops.reduce((a, s) => a + s.owes, 0))}.`}><Btn main onClick={() => setOpen({})}>Add a shop</Btn></Head><input type="search" placeholder="Find a shop, owner or area" aria-label="Find a shop" value={q} onChange={(e) => setQ(e.target.value)} />
    <Table head={['Shop', 'Area', 'Phone', 'Route', '#Owes', 'Action']} empty={q ? 'No shop matches.' : 'No shops yet. Add the first one.'} rows={list.map((s) => ({ key: s.id, off: !s.active, cells: [<span><b>{s.name}</b><small>{s.owner}</small></span>, s.area, s.phone && <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a>, base.routes.filter((r) => r.shops.includes(s.id)).map((r) => r.name).join(', ') || 'No route', rs(s.owes), <span className="tg-acts"><Lnk onClick={() => setOpen({ s })}>Edit</Lnk>{s.owes > 0 && <Lnk onClick={() => setOpen({ pay: s.id })}>Collect credit</Lnk>}</span>] }))} />
    {open && (open.pay ? <PayForm base={base} start={{ shop: open.pay }} onClose={close} /> : <ShopForm s={open.s} onClose={close} />)}</section>;
}
function RouteForm({ base, r, onClose }) {
  const [v, f, set] = useForm({ name: '', area: '', days: [], everyWeeks: 1, startDay: today(), shops: [], employees: [], vehicle: '', active: true, ...r }); const flip = (k, x) => set(k, v[k].includes(x) ? v[k].filter((y) => y !== x) : [...v[k], x]);
  const move = (i, by) => { const l = [...v.shops]; const [x] = l.splice(i, 1); l.splice(i + by, 0, x); set('shops', l); }; const name = (id) => base.shops.find((s) => s.id === id); const free = base.shops.filter((s) => s.active && !v.shops.includes(s.id));
  return <Sheet title={r ? 'Edit route' : 'Add a delivery route'} onClose={onClose} onSave={() => call(r ? 'put' : 'post', `/routes${r ? `/${r.id}` : ''}`, { ...v, everyWeeks: Number(v.everyWeeks) })}>
    <div className="tg-form2"><Field label="Route name"><input data-first maxLength={80} placeholder="Kandy town" {...f('name')} /></Field><Field label="Location"><input maxLength={120} placeholder="Kandy, Peradeniya" {...f('area')} /></Field></div>
    <div className="tg-field"><span>Delivery days</span><div className="tg-pills" role="group" aria-label="Delivery days">{DAYS.map(([k, t]) => <button type="button" key={k} aria-pressed={v.days.includes(k)} onClick={() => flip('days', k)}>{t}</button>)}</div></div>
    <div className="tg-form2"><Field label="Rotation"><select {...f('everyWeeks')}>{Object.entries(EVERY).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></Field><Field label="Starts from" hint={Number(v.everyWeeks) > 1 ? 'The first delivery week is counted from this day.' : ''}><input type="date" {...f('startDay')} /></Field></div>
    <Field label="Vehicle"><select {...f('vehicle')}><option value="">No vehicle</option>{base.vehicles.filter((x) => x.active || x.id === v.vehicle).map((x) => <option key={x.id} value={x.id}>{x.number} {x.about}</option>)}</select></Field>
    <div className="tg-field"><span>Employees on this route</span>{base.employees.length ? <div className="tg-pills" role="group" aria-label="Employees">{base.employees.filter((e) => e.active || v.employees.includes(e.id)).map((e) => <button type="button" key={e.id} aria-pressed={v.employees.includes(e.id)} onClick={() => flip('employees', e.id)}>{e.name}</button>)}</div> : <small>Add them first, under Employees.</small>}</div>
    <div className="tg-field"><span>Shops, in the order you visit them</span>{v.shops.length > 0 && <ol className="tg-order">{v.shops.map((id, i) => <li key={id}><span>{name(id)?.name}<small>{name(id)?.area}</small></span><button type="button" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move ${name(id)?.name} up`}><IoArrowUp /></button><button type="button" disabled={i === v.shops.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${name(id)?.name} down`}><IoArrowDown /></button><button type="button" onClick={() => flip('shops', id)} aria-label={`Remove ${name(id)?.name}`}><IoClose /></button></li>)}</ol>}
      <select aria-label="Add a shop to this route" value="" onChange={(e) => e.target.value && flip('shops', e.target.value)}><option value="">{free.length ? 'Add a shop' : 'No more shops to add'}</option>{free.map((s) => <option key={s.id} value={s.id}>{s.name}{s.area && `, ${s.area}`}</option>)}</select></div>
    {r && <Active v={v.active} set={(x) => set('active', x)} off="This route is running" />}</Sheet>;
}
function VehicleForm({ v: old, onClose }) { const [v, f, set] = useForm({ number: '', about: '', active: true, ...old }); return <Sheet title={old ? 'Edit vehicle' : 'Add a vehicle'} onClose={onClose} onSave={() => call(old ? 'put' : 'post', `/vehicles${old ? `/${old.id}` : ''}`, v)}><Field label="Vehicle number"><input data-first maxLength={30} placeholder="CAB-1234" {...f('number')} /></Field><Field label="Type"><input maxLength={80} placeholder="Three-wheeler" {...f('about')} /></Field>{old && <Active v={v.active} set={(x) => set('active', x)} off="We use this vehicle" />}</Sheet>; }
function Delivery({ base, reload }) {
  const [open, setOpen] = useState(null); const close = (ok) => { setOpen(null); if (ok) reload(); }; const shop = (id) => base.shops.find((s) => s.id === id); const list = [...base.routes].sort((a, b) => (a.next || '9').localeCompare(b.next || '9'));
  return <><section className="tg-card"><Head title="Delivery routes" note="The next delivery comes first."><Btn main onClick={() => setOpen({ route: {} })}>Add a route</Btn></Head>{!list.length && <p className="tg-empty">No routes yet. A route has a location, days, shops, employees and a vehicle.</p>}
    <ul className="tg-routes">{list.map((r) => <li key={r.id} className={r.active ? '' : 'is-off'}><div className="tg-head"><div><h3>{r.name}</h3><p className="tg-dim">{r.area}</p></div><Lnk onClick={() => setOpen({ route: { r } })}>Edit</Lnk></div>
      <p><span className={`tg-tag${r.today ? ' is-accepted' : ''}`}>{!r.active ? 'Stopped' : r.today ? 'Delivery today' : `Next: ${niceDay(r.next, 'en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}`}</span></p><p>{DAYS.filter(([k]) => r.days.includes(k)).map(([, t]) => t).join(', ')}. {EVERY[r.everyWeeks]}.</p><p>{r.employees.map((e) => base.employees.find((x) => x.id === e)?.name).join(', ') || 'No employee chosen'}{r.vehicle && `, ${base.vehicles.find((x) => x.id === r.vehicle)?.number}`}</p>
      {r.shops.length ? <ol>{r.shops.map((id) => <li key={id}>{shop(id)?.name}{shop(id)?.owes > 0 && <small> owes {rs(shop(id).owes)}</small>}</li>)}</ol> : <p className="tg-dim">No shops on this route yet.</p>}</li>)}</ul></section>
    <section className="tg-card"><Head title="Vehicles"><Btn onClick={() => setOpen({ vehicle: {} })}>Add a vehicle</Btn></Head><Table head={['Number', 'Type', 'Routes', 'Action']} empty="No vehicles yet." rows={base.vehicles.map((v) => ({ key: v.id, off: !v.active, cells: [<b>{v.number}</b>, v.about, base.routes.filter((r) => r.vehicle === v.id).map((r) => r.name).join(', '), <Lnk onClick={() => setOpen({ vehicle: { v } })}>Edit</Lnk>] }))} /></section>
    {open?.route && <RouteForm base={base} {...open.route} onClose={close} />}{open?.vehicle && <VehicleForm {...open.vehicle} onClose={close} />}</>;
}

// ── People ──
function PersonForm({ p, role, onClose }) {
  const [v, f, set] = useForm({ name: '', username: '', phone: '', note: '', active: true, role, ...p, password: '' });
  return <Sheet title={p ? `Edit ${p.name}` : `Add an ${role}`} onClose={onClose} onSave={() => call(p ? 'put' : 'post', `/people${p ? `/${p.id}` : ''}`, v)}><div className="tg-form2"><Field label="Name"><input data-first maxLength={80} {...f('name')} /></Field><Field label="Phone"><input type="tel" maxLength={30} {...f('phone')} /></Field></div>
    <div className="tg-form2"><Field label="Username" hint="For the login page. Letters and numbers, no spaces."><input autoCapitalize="none" autoComplete="off" spellCheck="false" maxLength={40} {...f('username')} /></Field><Field label={p ? 'New password (empty: no change)' : 'Password'} hint="8 or more characters. Give it to them yourself."><input type="text" autoComplete="off" maxLength={72} {...f('password')} /></Field></div><Field label="Note (only you see this)"><input maxLength={300} {...f('note')} /></Field>{p && <Active v={v.active} set={(x) => set('active', x)} off="Can log in" />}</Sheet>;
}
const Page = ({ to }) => { const url = `${window.location.origin}${to}`; return <p className="tg-page"><span>{url}</span><CopyButton text={url} label="Copy login page" done="Copied" /></p>; };
function People({ base, reload }) {
  const { data: d, error, load } = useLoad(() => call('get', '/people'), []); const [open, setOpen] = useState(null); const close = (ok) => { setOpen(null); if (ok) { load(); reload(); } };
  return <section className="tg-card"><Head title="Employees" note="They can add shops, give goods, collect credit and see their own sales of the day. They cannot see costs, profit or investors."><Btn main onClick={() => setOpen({})}>Add an employee</Btn></Head><Page to="/tango/employee/login" />
    {!d ? <Waiting error={error} load={load} /> : <Table head={['Name', 'Username', 'Phone', 'Routes', 'Action']} empty="No employees yet." rows={d.people.filter((p) => p.role === 'employee').map((p) => ({ key: p.id, off: !p.active, cells: [<span><b>{p.name}</b><small>{p.active ? p.note : 'Cannot log in'}</small></span>, p.username, p.phone, base.routes.filter((r) => r.employees.includes(p.id)).map((r) => r.name).join(', ') || 'No route', <Lnk onClick={() => setOpen({ p })}>Edit</Lnk>] }))} />}{open && <PersonForm p={open.p} role="employee" onClose={close} />}</section>;
}

// ── Investors ──
function InvestForm({ who, ask, rules, onClose }) {
  const [v, f] = useForm({ amount: ask?.amount || '', rate: rules.rate, day: today(), note: ask?.note || '', answer: '' }); const a = Number(v.amount) || 0;
  return <Sheet title={ask ? 'Accept this request' : 'Add an investment'} sub={who.name} save="Money received, save" onClose={onClose} onSave={(requestId) => (ask ? call('post', `/requests/${ask.id}/answer`, { ...v, accept: true }) : call('post', '/investments', { ...v, investor: who.id, requestId }))}>
    <div className="tg-form2"><Field label="Amount"><Num data-first {...f('amount')} /></Field><Field label="Day the money was received"><input type="date" max={today()} {...f('day')} /></Field></div><Field label={`Profit for every ${rules.everyDays} days (%)`} hint="Kept for this investment, even if you use another rate later."><Num {...f('rate')} /></Field>
    <p className="tg-note">{rs(Math.round(a * (Number(v.rate) || 0)) / 100)} profit every {rules.everyDays} days. Held for {rules.holdMonths} months.</p>{ask && <Field label="Message to the investor (optional)"><input maxLength={200} {...f('answer')} /></Field>}</Sheet>;
}
function DeclineForm({ ask, who, onClose }) { const [v, f] = useForm({ answer: '' }); return <Sheet danger title="Decline this request?" sub={`${who.name}, ${rs(ask.amount)}`} save="Decline" cancel="Keep it" onClose={onClose} onSave={() => call('post', `/requests/${ask.id}/answer`, v)}><Field label="Message to the investor (optional)"><input maxLength={200} {...f('answer')} /></Field></Sheet>; }
function PayoutForm({ who, onClose }) { const [v, f] = useForm({ amount: who.balance || '', day: today(), note: '' }); return <Sheet title="Record a profit payment" sub={`${who.name}. Waiting to be paid: ${rs(who.balance)}`} save="Save payment" onClose={onClose} onSave={(requestId) => call('post', '/payouts', { ...v, investor: who.id, requestId })}><p className="tg-dim">Pay the investor first. This only keeps the record.</p><div className="tg-form2"><Field label="Amount paid"><Num {...f('amount')} /></Field><Field label="Day"><input type="date" max={today()} {...f('day')} /></Field></div><Field label="Note (optional)"><input maxLength={200} placeholder="Bank transfer" {...f('note')} /></Field></Sheet>; }
function ReturnForm({ i, who, onClose }) { const [v, f] = useForm({ day: today() }); return <Sheet danger title="Return this money?" sub={`${who.name}, ${rs(i.amount)}`} save="Money returned, save" cancel="Not now" onClose={onClose} onSave={() => call('post', `/investments/${i.id}/return`, v)}><p>Its profit stops on this day. Profit already earned stays until you pay it.</p><Field label="Day the money was returned"><input type="date" max={today()} {...f('day')} /></Field></Sheet>; }
function Investors({ reload }) {
  const { data: d, error, load } = useLoad(() => call('get', '/investors'), []); const [open, setOpen] = useState(null); const [show, setShow] = useState(null); const close = (ok) => { setOpen(null); if (ok) { load(); reload(); } };
  if (!d) return <Waiting error={error} load={load} />; const all = (k) => d.investors.reduce((s, x) => s + x[k], 0); const waiting = d.investors.flatMap((who) => who.asks.filter((a) => a.status === 'waiting').map((ask) => ({ who, ask })));
  return <>
    <section className="tg-card"><Head title="Investors" note={`Rule: ${d.rules.rate}% profit every ${d.rules.everyDays} days, and the money is held for ${d.rules.holdMonths} months.`}><Btn main onClick={() => setOpen({ person: {} })}>Add an investor</Btn></Head><Page to="/tango/investor/login" />
      <dl className="tg-stats"><Stat label="Invested now" value={rs(all('invested'))} /><Stat label="Profit every 30 days" value={rs(all('monthly'))} /><Stat label="Paid out" value={rs(all('paid'))} /><Stat label="Waiting to be paid" value={rs(all('balance'))} /></dl></section>
    {waiting.length > 0 && <section className="tg-card"><Head title="Requests to invest more" /><ul className="tg-list">{waiting.map(({ who, ask }) => <li key={ask.id}><div><b>{who.name}, {rs(ask.amount)}</b><p>{ask.note}</p></div><div className="tg-acts"><Btn onClick={() => setOpen({ decline: { who, ask } })}>Decline</Btn><Btn main onClick={() => setOpen({ invest: { who, ask } })}>Accept</Btn></div></li>)}</ul></section>}
    {!d.investors.length && <section className="tg-card"><p className="tg-empty">No investors yet. Each investor gets their own login and sees only their own money.</p></section>}
    {d.investors.map((w) => <section key={w.id} className={`tg-card${w.active ? '' : ' is-off'}`}><Head title={w.name} note={[w.phone, `username ${w.username}`, !w.active && 'cannot log in'].filter(Boolean).join(', ')}><Btn onClick={() => setOpen({ person: { p: w } })}>Edit</Btn><Btn onClick={() => setOpen({ invest: { who: w } })}>Add an investment</Btn><Btn main disabled={!(w.balance > 0)} onClick={() => setOpen({ payout: w })}>Pay profit</Btn></Head>
      <dl className="tg-stats"><Stat label="Invested now" value={rs(w.invested)} /><Stat label="Profit every 30 days" value={rs(w.monthly)} /><Stat label="Total profit" value={rs(w.earned)} /><Stat label="Waiting to be paid" value={rs(w.balance)} /></dl><p><Lnk aria-expanded={show === w.id} onClick={() => setShow(show === w.id ? null : w.id)}>{show === w.id ? 'Hide details' : `Show ${w.investments.length} ${w.investments.length === 1 ? 'investment' : 'investments'} and payments`}</Lnk></p>
      {show === w.id && <><InvestmentList list={w.investments} day={d.day} actions={(i) => i.status === 'active' && <p className="tg-acts"><Lnk disabled={!i.canReturn} title={i.canReturn ? '' : `Held until ${niceDay(i.heldUntil)}`} onClick={() => setOpen({ back: { i, who: w } })}>Return the money</Lnk><Lnk onClick={() => setOpen({ wrong: { i, who: w } })}>Added by mistake</Lnk></p>} />
        <Table head={['Paid on', 'Note', '#Amount', 'Action']} empty="No profit paid yet." rows={w.payouts.map((p) => ({ key: p.id, off: p.state !== 'ok', cells: [niceDay(p.day), p.note, rs(p.amount), p.state !== 'ok' ? 'Cancelled' : <Lnk onClick={() => setOpen({ unpay: { p, who: w } })}>Cancel</Lnk>] }))} /></>}</section>)}
    {open?.person && <PersonForm {...open.person} role="investor" onClose={close} />}{open?.invest && <InvestForm {...open.invest} rules={d.rules} onClose={close} />}{open?.decline && <DeclineForm {...open.decline} onClose={close} />}{open?.payout && <PayoutForm who={open.payout} onClose={close} />}{open?.back && <ReturnForm {...open.back} onClose={close} />}
    {open?.wrong && <Sure title="Remove this investment?" sub={`${open.wrong.who.name}, ${rs(open.wrong.i.amount)}`} text="Use this only when it was typed by mistake. Its profit is removed too." save="Remove it" path={`/investments/${open.wrong.i.id}/cancel`} onClose={close} />}{open?.unpay && <Sure title="Cancel this payment?" sub={`${open.unpay.who.name}, ${rs(open.unpay.p.amount)}`} text="The amount goes back to the profit waiting to be paid." save="Yes, cancel it" path={`/payouts/${open.unpay.p.id}/cancel`} onClose={close} />}</>;
}

// ── Expenses ──
function ExpenseForm({ types, onClose }) { const [v, f] = useForm({ type: types[0], amount: '', day: today(), note: '' }); return <Sheet title="Add an expense" sub="Leave out ingredients if they are already in the product cost, so they are not counted twice." onClose={onClose} onSave={(requestId) => call('post', '/expenses', { ...v, requestId })}><Field label="Type"><select {...f('type')}>{types.map((t) => <option key={t}>{t}</option>)}</select></Field><div className="tg-form2"><Field label="Amount"><Num {...f('amount')} /></Field><Field label="Day"><input type="date" max={today()} {...f('day')} /></Field></div><Field label="Note (optional)"><input maxLength={200} {...f('note')} /></Field></Sheet>; }
function Expenses() {
  const [q, picker] = useRange(); const { data: d, error, load } = useLoad(() => call('get', `/expenses${q}`), [q]); const [open, setOpen] = useState(null); const close = (ok) => { setOpen(null); if (ok) load(); };
  return <>{picker}{!d ? <Waiting error={error} load={load} /> : <section className="tg-card"><Head title="Expenses" note={`${rs(d.total)} in these days`}><Btn main onClick={() => setOpen('add')}>Add an expense</Btn></Head><Table head={['Day', 'Type', 'Note', '#Amount', 'Action']} empty="No expenses in these days." rows={d.expenses.map((e) => ({ key: e.id, off: e.state !== 'ok', cells: [niceDay(e.day), <b>{e.type}</b>, e.note, rs(e.amount), e.state !== 'ok' ? 'Cancelled' : <Lnk onClick={() => setOpen(e)}>Cancel</Lnk>] }))} />
    {open === 'add' && <ExpenseForm types={d.types} onClose={close} />}{open?.id && <Sure title="Cancel this expense?" sub={`${open.type}, ${rs(open.amount)}`} text="It stays in the list as cancelled and is not counted." save="Yes, cancel it" path={`/expenses/${open.id}/cancel`} onClose={close} />}</section>}</>;
}

const TABS = [['report', 'Report', Report, IoStatsChartOutline, IoStatsChart], ['sales', 'Sales', Sales, IoCartOutline, IoCart], ['stock', 'Stock', Stock, IoCubeOutline, IoCube], ['delivery', 'Delivery', Delivery, IoNavigateOutline, IoNavigate], ['shops', 'Shops', Shops, IoStorefrontOutline, IoStorefront], ['investors', 'Investors', Investors, IoTrendingUpOutline, IoTrendingUp], ['people', 'Employees', People, IoPeopleOutline, IoPeople], ['expenses', 'Expenses', Expenses, IoReceiptOutline, IoReceipt]];
/** Phone only: every screen as an app icon */
function Apps({ tab, go, waiting }) {
  return <section className="tg-apps" aria-label="All screens">{TABS.map(([k, t, , , On]) => <button type="button" key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}><i className={`is-${k}`}><On /></i><span>{t}</span>{k === 'investors' && waiting > 0 && <b>{waiting}</b>}</button>)}<Link to="/admin/dashboard"><i><IoExitOutline /></i><span>WebPoint</span></Link></section>;
}
export default function TangoAdmin() {
  const [tab, setTab] = useState('report'); const [apps, setApps] = useState(false); const { data: base, error, load } = useLoad(() => call('get', '/basics'), []); const [, title, Screen] = TABS.find((x) => x[0] === tab);
  const go = (k) => { if (k === 'more') setApps(true); else { setTab(k); setApps(false); load(); } window.scrollTo(0, 0); }; const badge = base?.waiting || 0; const first = TABS.slice(0, 4);
  return <div className="tg tg-admin">
    <aside><Brand sub="Admin" /><nav aria-label="Tango">{TABS.map(([k, t, , Icon, On]) => <button type="button" key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{tab === k ? <On /> : <Icon />}<span>{t}</span>{k === 'investors' && badge > 0 && <i>{badge}</i>}</button>)}</nav><Link to="/admin/dashboard" className="tg-back"><IoExitOutline />Back to WebPoint</Link></aside>
    <main><header className="tg-title"><i className="tg-app-icon"><Mark size={28} /></i><h1>{apps ? 'All screens' : title}</h1></header>{apps && <Apps {...{ tab, go }} waiting={badge} />}<div className={`tg-screen${apps ? ' is-behind' : ''}`}>{base ? <Screen base={base} reload={load} go={go} /> : <Waiting error={error} load={load} />}</div></main>
    <TabBar label="Tango on a phone" value={apps || !first.some((x) => x[0] === tab) ? 'more' : tab} onChange={go} tabs={[...first.map(([k, t, , Icon, On]) => [k, t, Icon, On]), ['more', 'More', IoAppsOutline, IoApps, badge]]} />
  </div>;
}

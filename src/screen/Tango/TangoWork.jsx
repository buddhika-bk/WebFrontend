import React, { useState } from 'react';
import { IoAdd, IoCardOutline, IoCart, IoCartOutline, IoCashOutline, IoCheckmark, IoHome, IoHomeOutline, IoKeyOutline, IoLogOutOutline, IoPersonCircle, IoPersonCircleOutline, IoRemove, IoScaleOutline, IoStorefront, IoStorefrontOutline } from 'react-icons/io5';
import { callAs, Brand, errText, Field, num, niceDay, PasswordSheet, Pills, rs, saved, Sheet, signOut, Stat, TabBar, useForm, useLoad, Waiting } from './parts';
import { errWords, words } from './lang';
import { LANGS } from './TangoLogin';

const call = callAs('employee');
const cents = (n) => Math.round(n * 100) / 100;

function SaleSheet({ shop, items, t, say, lang, onClose }) {
  const [qty, setQty] = useState({}); const [pay, setPay] = useState('cash'); const [part, setPart] = useState('');
  const n = (id) => Number(qty[id]) || 0; const total = cents(items.reduce((s, i) => s + cents(n(i.id) * i.price), 0));
  const cash = pay === 'cash' ? total : pay === 'credit' ? 0 : Number(part) || 0; const put = (id, v) => setQty((q) => ({ ...q, [id]: v }));
  const groups = [...new Set(items.map((i) => i.product))].map((p) => items.filter((i) => i.product === p));
  return (
    <Sheet title={shop.name} sub={[shop.area, shop.phone].filter(Boolean).join(', ')} save={t('Save sale')} cancel={t('Cancel')} busyText={t('Saving…')} say={say} onClose={onClose}
      onSave={(requestId) => call('post', '/work/sales', { requestId, shop: shop.id, cash: pay === 'part' ? part : cash, lines: items.filter((i) => n(i.id)).map((i) => ({ item: i.id, qty: n(i.id) })) })}
      foot={<div className="tg-total"><span>{t('Total')}</span><b>{rs(total)}</b></div>}>
      {!items.length && <p className="tg-empty">{t('No goods to sell yet.')}</p>}
      {groups.map((g) => <section key={g[0].product} className="tg-goods"><h3>{(lang === 'si' && g[0].nameSi) || g[0].name}</h3>
        {g.map((i) => { const loose = i.kind === 'loose'; const none = i.stock <= 0; return (
          <div key={i.id} className={`tg-pick${n(i.id) ? ' is-on' : ''}`}>
            <div><b>{loose ? t('Loose, by kilo') : `${i.grams} ${t('g packet')}`}</b><small>{rs(i.price)} {loose ? t('per kilo') : t('each')}, {none ? t('Out of stock') : lang === 'si' ? `${num(i.stock)}${loose ? ` ${t('kg')}` : ''} ${t('left')}` : `${num(i.stock)}${loose ? ' kg' : ''} left`}</small></div>
            <div className="tg-step">
              <button type="button" onClick={() => put(i.id, Math.max(0, n(i.id) - 1))} disabled={!n(i.id)} aria-label={`${t('Fewer')} ${i.name} ${i.grams || ''}`}><IoRemove /></button>
              <input type="number" inputMode={loose ? 'decimal' : 'numeric'} min="0" step={loose ? '0.1' : '1'} placeholder="0" value={qty[i.id] ?? ''} disabled={none} onChange={(e) => put(i.id, e.target.value)} aria-label={`${i.name} ${i.size}`} />
              <button type="button" onClick={() => put(i.id, n(i.id) + 1)} disabled={none || n(i.id) + 1 > i.stock} aria-label={`${t('More')} ${i.name} ${i.grams || ''}`}><IoAdd /></button>
            </div>
          </div>); })}
      </section>)}
      <section className="tg-goods"><h3>{t('How did the shop pay?')}</h3>
        <Pills label={t('How did the shop pay?')} value={pay} options={[['cash', t('All cash')], ['credit', t('All credit')], ['part', t('Part cash')]]} onChange={setPay} />
        {pay === 'part' && <Field label={t('Cash received')}><input type="number" inputMode="decimal" min="0" value={part} onChange={(e) => setPart(e.target.value)} /></Field>}
        {total > 0 && cash < total && <p className="tg-note">{t('On credit')}: <b>{rs(cents(total - cash))}</b></p>}
      </section>
    </Sheet>
  );
}

function CollectSheet({ shop, t, say, onClose }) {
  const [v, f] = useForm({ amount: '' });
  return <Sheet title={t('Collect credit')} sub={shop.name} save={t('Save payment')} cancel={t('Cancel')} busyText={t('Saving…')} say={say} onClose={onClose} onSave={(requestId) => call('post', '/work/payments', { requestId, shop: shop.id, amount: v.amount })}>
    <p className="tg-note">{t('This shop owes')}: <b>{rs(shop.owes)}</b></p><Field label={t('Amount received')}><input type="number" inputMode="decimal" min="0" data-first {...f('amount')} /></Field>
  </Sheet>;
}

function ShopSheet({ routes, t, say, onClose }) {
  const [v, f] = useForm({ name: '', owner: '', phone: '', area: '', address: '', route: (routes.find((r) => r.today) || routes[0])?.id || '' });
  return <Sheet title={t('Add a shop')} save={t('Save')} cancel={t('Cancel')} busyText={t('Saving…')} say={say} onClose={onClose} onSave={() => call('post', '/work/shops', v)}>
    <Field label={t('Shop name')}><input data-first maxLength={100} {...f('name')} /></Field><Field label={t('Owner name')}><input maxLength={80} {...f('owner')} /></Field><Field label={t('Phone')}><input type="tel" maxLength={30} {...f('phone')} /></Field>
    <Field label={t('Area or town')}><input maxLength={80} {...f('area')} /></Field><Field label={t('Address')}><input maxLength={200} {...f('address')} /></Field>
    {routes.length > 0 && <Field label={t('Route')}><select {...f('route')}>{routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}<option value="">{t('No route')}</option></select></Field>}
  </Sheet>;
}

export default function TangoWork() {
  const [lang, setLang] = useState(() => saved.get('tango:lang') || 'en'); const t = words(lang); const say = errWords(lang, errText); const locale = lang === 'si' ? 'si-LK' : 'en-GB';
  const { data, error, load } = useLoad(() => call('get', '/work'), []); const [open, setOpen] = useState(null); const [tab, setTab] = useState('home'); const [find, setFind] = useState('');
  const close = (done) => { setOpen(null); if (done) load(); };
  const pickLang = (l) => { setLang(l); saved.set('tango:lang', l); };
  const top = <header className="tg-bar"><Brand sub={data?.name || t('Employee')} /><Pills label="Language" value={lang} options={LANGS} onChange={pickLang} /></header>;
  if (!data) return <div className="tg tg-app" lang={lang}>{top}<main><Waiting error={error} load={load} text={t('Loading…')} again={t('Try again')} say={say} /></main></div>;
  const { totals, shops, routes } = data; const names = new Map(shops.map((s) => [s.id, s.name])); const now = routes.filter((r) => r.today);
  const done = new Set([...data.sales, ...data.payments].map((x) => x.shop)); const q = find.trim().toLowerCase();
  const itemName = (l) => { const i = data.items.find((x) => x.id === l.item); return (lang === 'si' && i?.nameSi) || l.name; };
  const row = (s, i) => <li key={s.id} className={done.has(s.id) ? 'is-done' : ''}><button type="button" className="tg-shop" onClick={() => setOpen({ sale: s })}>{i === undefined ? <i><IoStorefrontOutline /></i> : <i>{done.has(s.id) ? <IoCheckmark /> : i + 1}</i>}<span><b>{s.name}</b><small>{[s.area, done.has(s.id) && t('Done today')].filter(Boolean).join(', ')}</small></span><em>{t('Give goods')}</em></button>
    {s.owes > 0 && <button type="button" className="tg-owes" onClick={() => setOpen({ collect: s })}><span>{t('Owes')} <b>{rs(s.owes)}</b></span><u>{t('Collect credit')}</u></button>}</li>;
  return (
    <div className="tg tg-app" lang={lang}>{top}
      <main>
        {error && <p className="tg-err" role="alert">{say(error)}</p>}
        {tab === 'home' && <>
        <section className="tg-hero"><p>{niceDay(data.day, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <div className="tg-big"><span>{t('Sold today')}</span><b>{num(totals.packets)} <small>{t('packets')}</small></b></div>
          <dl><Stat icon={IoScaleOutline} label={t('Total weight')} value={`${num(totals.kilos)} ${t('kg')}`} /><Stat icon={IoCashOutline} label={t('Cash in hand')} value={rs(totals.cash + totals.collected)} /><Stat icon={IoCardOutline} label={t('Given on credit')} value={rs(totals.credit)} /><Stat icon={IoStorefrontOutline} label={t('Shops visited')} value={num(done.size)} /></dl></section>
        {now.map((r) => <section key={r.id} className="tg-card"><div className="tg-head"><div><h2>{r.name}</h2><p className="tg-dim">{t("Today's route")}{r.area && `, ${r.area}`}{r.vehicle && `, ${t('Vehicle')} ${r.vehicle}`}</p></div></div><ol className="tg-shops">{r.shops.map((id) => shops.find((s) => s.id === id)).filter(Boolean).map(row)}</ol></section>)}
        {!now.length && <p className="tg-note">{t('No route for today. You can still pick any of your shops.')}{routes.filter((r) => r.next).map((r) => <span key={r.id}><br />{t('Next')}: <b>{r.name}</b>, {niceDay(r.next, locale, { weekday: 'long', day: 'numeric', month: 'short' })}</span>)}</p>}
        </>}
        {tab === 'shops' && <>
        <section className="tg-card"><div className="tg-head"><h2>{t('All my shops')}</h2><button type="button" className="tg-btn is-main" onClick={() => setOpen({ shop: true })}><IoAdd />{t('Add a shop')}</button></div>
          {shops.length > 6 && <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t('Find a shop')} aria-label={t('Find a shop')} />}
          {shops.length ? <ul className="tg-shops">{shops.filter((s) => `${s.name} ${s.area}`.toLowerCase().includes(q)).map((s) => row(s))}</ul> : <p className="tg-empty">{t('No shops yet. Add the first one.')}</p>}
          {q && !shops.some((s) => `${s.name} ${s.area}`.toLowerCase().includes(q)) && <p className="tg-empty">{t('No shop has that name.')}</p>}</section>
        </>}
        {tab === 'sales' && <>
        <section className="tg-card"><h2>{t("Today's sales")}</h2>
          {!data.sales.length && !data.payments.length && <p className="tg-empty">{t('Nothing sold yet today.')}</p>}
          <ul className="tg-list">{data.sales.map((s) => <li key={s.id}><div><b>{names.get(s.shop)}</b><p>{s.lines.map((l) => `${itemName(l)} ${l.kind === 'loose' ? `${num(l.qty)} ${t('kg')}` : `${l.size.split(' ')[0]}g × ${num(l.qty)}`}`).join(', ')}</p><small>{t('Cash')} {rs(s.cash)}{s.credit > 0 && `, ${t('Credit')} ${rs(s.credit)}`}</small></div><div className="n"><b>{rs(s.total)}</b><button type="button" className="tg-link" onClick={() => setOpen({ cancel: s })}>{t('Cancel')}</button></div></li>)}
            {data.payments.map((p) => <li key={p.id}><div><b>{names.get(p.shop)}</b><small>{t('Credit collected')}</small></div><div className="n"><b>{rs(p.amount)}</b></div></li>)}</ul></section>
        </>}
        {tab === 'me' && <>
        <section className="tg-card tg-menu"><h2>{data.name}</h2><div className="tg-row"><span>{t('Language')}</span><Pills label={t('Language')} value={lang} options={LANGS} onChange={pickLang} /></div>
          <button type="button" className="tg-row" onClick={() => setOpen({ password: true })}><i><IoKeyOutline /></i>{t('Change password')}</button><button type="button" className="tg-row is-out" onClick={() => signOut('employee')}><i><IoLogOutOutline /></i>{t('Log out')}</button></section>
        </>}
      </main>
      <TabBar label="Tango" value={tab} onChange={(k) => { setTab(k); window.scrollTo(0, 0); }} tabs={[['home', t('Today'), IoHomeOutline, IoHome], ['shops', t('My shops'), IoStorefrontOutline, IoStorefront], ['sales', t('Sales'), IoCartOutline, IoCart], ['me', t('Account'), IoPersonCircleOutline, IoPersonCircle]]} />
      {open?.sale && <SaleSheet shop={open.sale} items={data.items} {...{ t, say, lang }} onClose={close} />}{open?.collect && <CollectSheet shop={open.collect} {...{ t, say }} onClose={close} />}{open?.shop && <ShopSheet routes={routes} {...{ t, say }} onClose={close} />}
      {open?.cancel && <Sheet danger holdText={t('Press and hold the red button to confirm.')} title={t('Cancel this sale?')} sub={`${names.get(open.cancel.shop)}, ${rs(open.cancel.total)}`} save={t('Yes, cancel it')} cancel={t('Keep it')} busyText={t('Saving…')} say={say} onClose={close} onSave={() => call('post', `/work/sales/${open.cancel.id}/cancel`)}><p>{t('The goods go back to the stock.')}</p></Sheet>}
      {open?.password && <PasswordSheet call={(m, p, d) => call(m, `/work${p}`, d)} role="employee" t={t} say={say} onClose={close} />}
    </div>
  );
}

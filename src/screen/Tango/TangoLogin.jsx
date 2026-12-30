import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Brand, errText, Field, hasLogin, homePage, logIn, Mark, Pills, saved, useForm } from './parts';
import { errWords, words } from './lang';

export const LANGS = [['en', 'English'], ['si', 'සිංහල']];

export default function TangoLogin({ role }) {
  const go = useNavigate(); const staff = role === 'employee'; const [lang, setLang] = useState(() => (staff && saved.get('tango:lang')) || 'en');
  const t = words(lang); const [v, f] = useForm({ username: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  if (hasLogin(role)) return <Navigate to={homePage[role]} replace />;
  const submit = async (e) => { e.preventDefault(); if (busy) return; setBusy(true); setError(''); try { await logIn(role, v.username, v.password); go(homePage[role], { replace: true }); } catch (x) { setError(errWords(lang, errText)(x)); setBusy(false); } };
  return (
    <div className="tg tg-login" lang={lang}>
      <div className="tg-login-art"><Mark size={520} /></div>
      <main>
        <div className="tg-login-top"><Brand sub={staff ? t('Employee') : 'Investor'} />{staff && <Pills label="Language" value={lang} options={LANGS} onChange={(l) => { setLang(l); saved.set('tango:lang', l); setError(''); }} />}</div>
        <form className="tg-card" onSubmit={submit} noValidate>
          <div><h1>{staff ? t('Employee login') : 'Investor login'}</h1><p className="tg-dim">{staff ? t('Enter the goods you give to shops today.') : 'See your investment, your profit and what has been paid to you.'}</p></div>
          <Field label={t('Username')}><input autoComplete="username" autoCapitalize="none" spellCheck="false" autoFocus {...f('username')} /></Field>
          <Field label={t('Password')}><input type="password" autoComplete="current-password" {...f('password')} /></Field>
          {error && <p className="tg-err" role="alert">{error}</p>}
          <button type="submit" className="tg-btn is-main is-big" disabled={busy}>{busy ? t('Checking…') : t('Log in')}</button>
          <p className="tg-dim">{t('Forgot your password? Ask the Tango admin for a new one.')}</p>
        </form>
      </main>
    </div>
  );
}

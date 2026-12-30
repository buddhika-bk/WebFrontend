import React, { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { hasLogin, loginPage } from './parts';
import TangoLogin from './TangoLogin';
import TangoWork from './TangoWork';
import TangoInvestor from './TangoInvestor';
import './tango.css';

const Only = ({ role, children }) => (hasLogin(role) ? children : <Navigate to={loginPage[role]} replace />);

// Tango Product pages. Nothing on the public website links here, and search engines are asked to stay out.
export default function TangoApp({ admin }) {
  useEffect(() => {
    const title = document.title; document.title = 'Tango Product'; const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex, nofollow'; document.head.append(m);
    const bar = document.querySelector('meta[name=theme-color]'); const old = bar?.content; if (bar) bar.content = '#070d06';
    return () => { document.title = title; m.remove(); if (bar) bar.content = old; };
  }, []);
  return (
    <Routes>
      <Route path="investor/login" element={<TangoLogin key="i" role="investor" />} />
      <Route path="employee/login" element={<TangoLogin key="e" role="employee" />} />
      <Route path="investor" element={<Only role="investor"><TangoInvestor /></Only>} />
      <Route path="work" element={<Only role="employee"><TangoWork /></Only>} />
      <Route path="admin" element={admin} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

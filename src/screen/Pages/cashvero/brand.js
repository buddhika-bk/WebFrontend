import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { getUser } from '../../services/api';

/** The public name of the free money notebook. Change it here and it changes everywhere in the app and website. */
export const CASHVERO = 'Cashvero';
export const CASHVERO_MARK = '/images/cashvero/mark.svg';

// ?next=… on the sign-in and register pages → the dashboard tab that opens afterwards
const NEXT_TAB = { services: 'service-packages', cashvero: 'my-money' };
export const nextFromUrl = () => { const n = new URLSearchParams(window.location.search).get('next'); return NEXT_TAB[n] ? n : ''; };
export const withNext = (path, next) => (next ? `${path}?next=${next}` : path);
export const dashboardFor = (type, next) => {
  if (type === 'personal' || type === 'business') return `/${type}/dashboard${next ? `?tab=${NEXT_TAB[next]}` : ''}`;
  if (type === 'admin' || type === 'staff') return `/admin/dashboard${next === 'cashvero' ? '?tab=my-money' : ''}`;
  return '/home';
};

/** Opens the notebook: signed-in people go straight to it, everyone else makes a free account first. */
export function useOpenCashvero() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const type = (user || (loading ? getUser() : null))?.userType;
  const open = useCallback(() => navigate(type ? dashboardFor(type, 'cashvero') : '/register?next=cashvero'), [navigate, type]);
  const login = useCallback(() => navigate('/login?next=cashvero'), [navigate]);
  return { open, login, signedIn: !!type };
}

// Notes a visitor writes in the "try it" section. They stay in this browser tab until the person saves them in an account.
const TRY = 'cashvero:try';
export const TRY_MAX = 8;
export const readTry = () => {
  try {
    const rows = JSON.parse(sessionStorage.getItem(TRY)) || [];
    return rows.filter((r) => (r.type === 'in' || r.type === 'out') && r.amount > 0 && r.amount <= 1e9 && r.category).slice(0, TRY_MAX);
  } catch { return []; }
};
export const writeTry = (rows) => { try { if (rows.length) sessionStorage.setItem(TRY, JSON.stringify(rows)); else sessionStorage.removeItem(TRY); } catch { /* storage is off: the notes just stay on the page */ } };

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
  return { open, signedIn: !!type };
}

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IoMailOutline } from 'react-icons/io5';
import { useAuth } from '../../../context/AuthContext';
import { CASHVERO, dashboardFor, nextFromUrl, withNext } from '../cashvero/brand';
import AuthShell, { Field, PasswordField, SubmitButton, AuthAlert, AuthSwitch } from './AuthShell';

const Login = () => {
  const navigate = useNavigate();
  const { login, error } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const next = nextFromUrl();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(formData.email, formData.password);
    setLoading(false);
    if (!result.success) return;
    // Came from "Start your project" or the Cashvero page: the dashboard opens on that tab
    navigate(dashboardFor(result.user.userType, next));
  };

  return (
    <AuthShell
      brand={{
        eyebrow: 'Customer portal',
        title: <>Welcome back to <em>WebPoint</em></>,
        text: 'Sign in to manage your systems, free trials, renewals and projects — all from one dashboard.',
        points: ['Track trials, renewals and plan upgrades', 'Message our team and follow project progress', 'Secure access for personal & business accounts'],
      }}
      badge="Welcome back"
      title="Sign in to your account"
      subtitle={next === 'cashvero' ? `${CASHVERO} opens right after you sign in.` : 'Enter your email and password to continue.'}
    >
      <form onSubmit={handleSubmit} className="wpa-form">
        <Field label="Email address" icon={<IoMailOutline />}>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" autoComplete="email" />
        </Field>

        <PasswordField
          label="Password" name="password" value={formData.password} onChange={handleChange}
          placeholder="Enter your password" autoComplete="current-password"
          aside={<Link to="/forgot-password">Forgot password?</Link>}
        />

        <AuthAlert>{error}</AuthAlert>

        <SubmitButton loading={loading}>Sign in</SubmitButton>

        <div className="wpa-divider">New to WebPoint?</div>
        <AuthSwitch text="Don't have an account?" to={withNext('/register', next)} link="Create one free" />
      </form>
    </AuthShell>
  );
};

export default Login;

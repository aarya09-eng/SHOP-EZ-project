import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LockKeyhole, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { isDemoMode, demoStore } from '../services/api.js';

function AuthFrame({ children, mode }) {
  return <section className="auth-page"><div className="auth-art"><Link to="/" className="brand brand--light"><span className="brand__mark"><span></span><span></span></span><span className="brand__name">Shop<span>EZ</span></span></Link><div className="auth-art__copy"><div className="auth-spark">✳</div><p className="eyebrow">GOOD FINDS, RIGHT THIS WAY</p><h2>{mode === 'login' ? 'Your good things are waiting.' : 'A little good shopping starts here.'}</h2><p>Pick up right where you left off, and find something lovely for today.</p></div><div className="auth-art__note">Thoughtful finds, everyday.</div></div><div className="auth-panel"><Link className="back-link" to="/"><ArrowLeft size={16} /> Back to ShopEZ</Link>{children}</div></section>;
}

export function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  const submit = async event => { event.preventDefault(); setBusy(true); setError(''); try { const next = await login(form); toast(`Good to see you, ${next.name.split(' ')[0]}.`); navigate(location.state?.from || (next.role === 'admin' ? '/admin' : '/'), { replace: true }); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <AuthFrame mode="login"><div className="auth-form-wrap"><div className="auth-icon"><LockKeyhole size={20} /></div><p className="eyebrow">GOOD TO HAVE YOU BACK</p><h1>Let’s sign you in.</h1><p className="auth-helper">Your bag, your orders, your favorites — all right here.</p>{isDemoMode && <div className="form-error" role="note"><strong>Demo admin sign-in</strong><br />Email: {demoStore.demoAdmin.email}<br />Password: {demoStore.demoAdmin.password}<br /><button type="button" className="text-link" onClick={() => setForm(demoStore.demoAdmin)}>Fill demo admin details</button><br />Demo accounts are browser-only and not secure.</div>}{error && <div className="form-error" role="alert">{error}</div>}<form onSubmit={submit}><label className="form-field">Email address<input type="email" autoComplete="email" value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} required maxLength="254" placeholder="you@example.com" /></label><label className="form-field">Password<input type="password" autoComplete="current-password" value={form.password} onChange={event => setForm(current => ({ ...current, password: event.target.value }))} required minLength="8" maxLength="128" placeholder="Your password" /></label><button className="button button--primary button--full button--large" type="submit" disabled={busy}>{busy ? 'Signing you in…' : 'Sign in'} {!busy && <ArrowRight size={17} />}</button></form><p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p></div></AuthFrame>;
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  const submit = async event => { event.preventDefault(); setBusy(true); setError(''); try { const next = await register(form); toast(`You're all set, ${next.name.split(' ')[0]}.`); navigate('/', { replace: true }); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <AuthFrame mode="register"><div className="auth-form-wrap"><div className="auth-icon"><Sparkles size={20} /></div><p className="eyebrow">A LITTLE MORE SHOP-EZ</p><h1>Make it yours.</h1><p className="auth-helper">Save your bag and keep all your orders in one place.</p>{error && <div className="form-error" role="alert">{error}</div>}<form onSubmit={submit}><label className="form-field">Your name<input autoComplete="name" value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} required minLength="2" maxLength="80" placeholder="How should we call you?" /></label><label className="form-field">Email address<input type="email" autoComplete="email" value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} required maxLength="254" placeholder="you@example.com" /></label><label className="form-field">Phone number <span className="field-optional">Optional</span><input type="tel" autoComplete="tel" value={form.phone} onChange={event => setForm(current => ({ ...current, phone: event.target.value }))} maxLength="32" placeholder="For delivery updates" /></label><label className="form-field">Create a password<input type="password" autoComplete="new-password" value={form.password} onChange={event => setForm(current => ({ ...current, password: event.target.value }))} required minLength="8" maxLength="128" placeholder="At least 8 characters" /></label><button className="button button--primary button--full button--large" type="submit" disabled={busy}>{busy ? 'Creating your account…' : 'Create account'} {!busy && <ArrowRight size={17} />}</button></form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></div></AuthFrame>;
}

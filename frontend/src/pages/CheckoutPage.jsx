import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { orderApi } from '../services/api.js';
import { EmptyState } from '../components/States.jsx';

const price = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: '', city: '', state: '', postalCode: '' });
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async event => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const order = await orderApi.create({ items: items.map(line => ({ productId: line.product._id || line.product.id, quantity: line.quantity })), shippingAddress: form, paymentMethod: 'Cash on Delivery' });
      clear(); toast('Order placed. We’ll keep you posted.'); navigate(`/orders/${order._id}`, { replace: true });
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  if (!items.length) return <section className="page-wrap"><EmptyState title="Your bag is empty" description="Add something lovely before heading to checkout." action={<Link to="/products" className="button button--primary">Browse the shop</Link>} /></section>;
  return <section className="page-wrap checkout-page"><div className="page-heading"><div><p className="eyebrow">ALMOST YOURS</p><h1>Let’s get it <em>to your door.</em></h1><p className="subheading">A few details, then your next favorite is on its way.</p></div><Link to="/cart" className="text-link"><ArrowLeft size={16} /> Back to bag</Link></div>
    <div className="checkout-layout"><form className="checkout-form" onSubmit={submit} noValidate><div className="checkout-step"><span className="step-number">01</span><div><h2>Where should we send it?</h2><p>Delivery details</p></div></div>{error && <div className="form-error" role="alert">{error}</div>}<div className="form-grid"><label className="form-field form-field--wide">Full name<input name="name" autoComplete="name" value={form.name} onChange={update} minLength="2" maxLength="80" required placeholder="Your name" /></label><label className="form-field">Phone number<input name="phone" autoComplete="tel" type="tel" value={form.phone} onChange={update} maxLength="32" required placeholder="+91 98765 43210" /></label><label className="form-field form-field--wide">Street address<input name="address" autoComplete="street-address" value={form.address} onChange={update} minLength="5" maxLength="300" required placeholder="House / flat, street, area" /></label><label className="form-field">City<input name="city" autoComplete="address-level2" value={form.city} onChange={update} maxLength="100" required placeholder="City" /></label><label className="form-field">State<input name="state" autoComplete="address-level1" value={form.state} onChange={update} maxLength="100" required placeholder="State" /></label><label className="form-field">Postal code<input name="postalCode" autoComplete="postal-code" inputMode="numeric" value={form.postalCode} onChange={update} maxLength="20" required placeholder="Postal code" /></label></div><div className="checkout-step checkout-step--payment"><span className="step-number">02</span><div><h2>How would you like to pay?</h2><p>Simple and secure</p></div></div><div className="payment-option"><span className="payment-radio"></span><span className="payment-illustration">₹</span><div><strong>Cash on Delivery</strong><small>Pay when your good find arrives.</small></div><ShieldCheck size={19} /></div><button type="submit" className="button button--primary button--full button--large" disabled={busy}>{busy ? 'Placing your order…' : 'Place my order'} {!busy && <ArrowRight size={18} />}</button><p className="checkout-terms"><MapPin size={14} /> Your delivery details are shared only to fulfil this order.</p></form>
      <aside className="order-summary checkout-summary"><h2>Your good finds</h2>{items.map(line => <div className="checkout-product" key={line.product._id || line.product.id}><img src={line.product.images?.[0]} alt="" /><div><strong>{line.product.name}</strong><span>Qty {line.quantity}</span></div><b>{price((line.product.discountPrice || line.product.price) * line.quantity)}</b></div>)}<div className="summary-divider"></div><div className="summary-line"><span>Subtotal</span><strong>{price(subtotal)}</strong></div><div className="summary-line"><span>Delivery</span><strong className="summary-free">Free</strong></div><div className="summary-divider"></div><div className="summary-line summary-line--total"><span>Order total</span><strong>{price(subtotal)}</strong></div><p className="summary-note">Your final total is calculated securely using current store prices.</p></aside></div>
  </section>;
}

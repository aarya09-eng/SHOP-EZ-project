import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, PackageCheck, Truck } from 'lucide-react';
import { orderApi } from '../services/api.js';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';

const price = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
const date = value => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value));
const slug = value => String(value || 'pending').toLowerCase().replaceAll(' ', '-');

export function OrdersPage() {
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setOrders(await orderApi.mine()); } catch (e) { setError(e.message); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  return <section className="page-wrap orders-page"><div className="page-heading"><div><p className="eyebrow">YOUR SHOP-EZ</p><h1>Orders, <em>all together.</em></h1><p className="subheading">A little view into everything on its way to you.</p></div><Link className="text-link" to="/products">Find something new <ArrowRight size={16} /></Link></div>{loading ? <LoadingState label="Looking up your orders..." /> : error ? <ErrorState message={error} onRetry={load} /> : orders.length ? <div className="order-history">{orders.map(order => <article className="order-card" key={order._id}><div className="order-card__head"><div><span className="order-number">ORDER #{order._id.slice(-8).toUpperCase()}</span><span className="order-date">Placed {date(order.createdAt)}</span></div><span className={`status-pill status-pill--${slug(order.orderStatus)}`}>{order.orderStatus}</span></div><div className="order-card__products">{order.products.slice(0, 3).map((line, index) => <img key={`${line.product}-${index}`} src={line.image} alt="" />)}{order.products.length > 3 && <span className="order-extra">+{order.products.length - 3}</span>}<div className="order-card__item-count">{order.products.reduce((sum, item) => sum + item.quantity, 0)} items</div></div><div className="order-card__foot"><div><span>Total</span><strong>{price(order.totalAmount)}</strong></div><Link to={`/orders/${order._id}`} className="button button--outline">View details <ArrowRight size={15} /></Link></div></article>)}</div> : <EmptyState title="Your first order is just around the corner" description="Once you find something you love, you’ll be able to follow it right here." action={<Link to="/products" className="button button--primary">Explore the shop</Link>} />}</section>;
}

export function OrderDetailPage() {
  const { orderId } = useParams(); const [order, setOrder] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setOrder(await orderApi.get(orderId)); } catch (e) { setError(e.message); } finally { setLoading(false); } }, [orderId]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <div className="page-wrap"><LoadingState label="Opening your order..." /></div>;
  if (error) return <div className="page-wrap"><ErrorState message={error} onRetry={load} /></div>;
  if (!order) return null;
  return <section className="page-wrap order-detail-page"><Link to="/orders" className="back-link"><ArrowLeft size={16} /> All orders</Link><div className="order-detail-heading"><span className="order-confirm-icon"><PackageCheck size={23} /></span><div><p className="eyebrow">ORDER #{order._id.slice(-8).toUpperCase()}</p><h1>Thanks for your order.</h1><p>Placed {date(order.createdAt)} · <span className={`status-pill status-pill--${slug(order.orderStatus)}`}>{order.orderStatus}</span></p></div></div><div className="order-detail-grid"><div className="order-detail-items"><h2>Your good finds</h2>{order.products.map((line, index) => <div className="order-detail-line" key={`${line.product}-${index}`}><img src={line.image} alt="" /><div><strong>{line.name}</strong><span>Qty {line.quantity} × {price(line.unitPrice)}</span></div><b>{price(line.quantity * line.unitPrice)}</b></div>)}</div><aside className="order-summary"><h2>Delivery details</h2><div className="address-card"><Truck size={18} /><div><strong>{order.shippingAddress.name}</strong><span>{order.shippingAddress.address}</span><span>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</span><span>{order.shippingAddress.phone}</span></div></div><div className="summary-divider"></div><div className="summary-line"><span>Payment</span><strong>{order.paymentMethod}</strong></div><div className="summary-line"><span>Status</span><strong>{order.paymentStatus}</strong></div><div className="summary-divider"></div><div className="summary-line summary-line--total"><span>Total</span><strong>{price(order.totalAmount)}</strong></div></aside></div></section>;
}

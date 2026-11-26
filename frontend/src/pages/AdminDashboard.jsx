import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Boxes, ClipboardList, LayoutDashboard, LogOut, PackagePlus, Search, Users, X, ImagePlus, ArrowUpRight, CircleDollarSign, ShoppingCart, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { adminApi, orderApi, productApi } from '../services/api.js';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';

const formatPrice = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
const formatDate = value => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value));
const statusOptions = {
  Pending: ['Pending', 'Confirmed', 'Cancelled'],
  Confirmed: ['Confirmed', 'Shipped', 'Cancelled'],
  Shipped: ['Shipped', 'Delivered'],
  Delivered: ['Delivered'],
  Cancelled: ['Cancelled'],
};

function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const notify = useToast();
  const location = useLocation();
  const activeTitle = location.pathname.split('/').at(-1) || 'Overview';
  const title = activeTitle === 'admin' ? 'Overview' : activeTitle.charAt(0).toUpperCase() + activeTitle.slice(1);
  const handleLogout = async () => { await logout(); notify('Signed out of the admin workspace.'); };
  return <div className="admin-shell">
    <aside className="admin-sidebar"><Link to="/" className="brand"><span className="brand__mark"><span></span><span></span></span><span className="brand__name">Shop<span>EZ</span></span></Link><span className="admin-label">STORE MANAGEMENT</span><nav className="admin-nav" aria-label="Admin navigation"><NavLink end to="/admin"><LayoutDashboard size={18} />Overview</NavLink><NavLink to="/admin/products"><Boxes size={18} />Products</NavLink><NavLink to="/admin/orders"><ClipboardList size={18} />Orders</NavLink><NavLink to="/admin/users"><Users size={18} />Customers</NavLink></nav><div className="admin-sidebar__bottom"><div className="admin-profile"><span className="admin-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span><div><strong>{user?.name}</strong><small>Administrator</small></div><button type="button" aria-label="Sign out" className="icon-button" onClick={handleLogout}><LogOut size={17} /></button></div><Link to="/" className="admin-back">Back to storefront <ArrowUpRight size={15} /></Link></div></aside>
    <div className="admin-content"><header className="admin-topbar"><div><span className="admin-breadcrumb">ShopEZ / <strong>{title}</strong></span><h1>{title === 'Overview' ? 'Good day, ' + (user?.name?.split(' ')[0] || 'there') + '.' : title}</h1></div><Link to="/" className="button button--outline admin-view-store">View storefront <ArrowUpRight size={15} /></Link></header>{children}</div>
  </div>;
}

function Overview() {
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setData(await adminApi.dashboard()); } catch (e) { setError(e.message); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  const metrics = data ? [
    { label: 'Total products', value: data.totalProducts, icon: Boxes, tone: 'blue' },
    { label: 'Customers', value: data.totalCustomers, icon: UserRound, tone: 'peach' },
    { label: 'Orders placed', value: data.totalOrders, icon: ShoppingCart, tone: 'lavender' },
    { label: 'Sales to date', value: formatPrice(data.totalSales), icon: CircleDollarSign, tone: 'sage' },
  ] : [];
  return <section className="admin-page">{loading ? <LoadingState label="Gathering your store numbers..." /> : error ? <ErrorState message={error} onRetry={load} /> : <>
    <div className="admin-welcome"><div><span className="eyebrow">YOUR STORE, AT A GLANCE</span><h2>Here’s what’s happening.</h2><p>Real-time numbers from your ShopEZ store.</p></div><div className="admin-welcome__spark">✳</div></div>
    <div className="metric-grid">{metrics.map(({ label, value, icon: Icon, tone }) => <div className="metric-card" key={label}><div className={`metric-card__icon metric-card__icon--${tone}`}><Icon size={19} /></div><span>{label}</span><strong>{value}</strong></div>)}</div>
    <div className="admin-section-card"><div className="admin-section-heading"><div><h2>Recent orders</h2><p>Latest activity across your store.</p></div><Link to="/admin/orders" className="text-link">See all orders <ArrowUpRight size={15} /></Link></div>{data.recentOrders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th>Total</th></tr></thead><tbody>{data.recentOrders.map(order => <tr key={order._id}><td><Link to="/admin/orders" className="admin-order-id">#{order._id.slice(-8).toUpperCase()}</Link></td><td>{order.user?.name || 'Customer'}</td><td>{formatDate(order.createdAt)}</td><td><span className={`status-pill status-pill--${order.orderStatus.toLowerCase()}`}>{order.orderStatus}</span></td><td><strong>{formatPrice(order.totalAmount)}</strong></td></tr>)}</tbody></table></div> : <EmptyState title="No orders just yet" description="New customer orders will show up here." />}</div>
  </>}</section>;
}

const emptyProduct = { name: '', description: '', price: '', discountPrice: '', category: 'Electronics', images: [], stock: '', rating: '4.5' };
function ProductsManager() {
  const notify = useToast();
  const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); const [form, setForm] = useState(emptyProduct); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false); const [search, setSearch] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const result = await productApi.list({ limit: 48, search, sort: 'newest' }); setProducts(result.data); } catch (e) { setError(e.message); } finally { setLoading(false); } }, [search]);
  useEffect(() => { load(); }, [load]);
  const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const edit = product => { setEditing(product._id); setForm({ ...product, price: product.price, discountPrice: product.discountPrice || '', stock: product.stock, rating: product.rating, images: product.images || [] }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const reset = () => { setEditing(null); setForm(emptyProduct); };
  const uploadImage = async event => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 2 * 1024 * 1024) { notify('Image must be 2 MB or smaller.', 'error'); return; } setUploading(true); try { const url = await productApi.upload(file); setForm(current => ({ ...current, images: [...current.images, url] })); notify('Image uploaded. Save the product to keep it.'); } catch (e) { notify(e.message, 'error'); } finally { setUploading(false); event.target.value = ''; } };
  const submit = async event => { event.preventDefault(); setBusy(true); try { const payload = { ...form, price: Number(form.price), discountPrice: form.discountPrice ? Number(form.discountPrice) : null, stock: Number(form.stock), rating: Number(form.rating), images: form.images }; if (editing) await productApi.update(editing, payload); else await productApi.create(payload); notify(editing ? 'Product updated.' : 'Product added to the shop.'); reset(); await load(); } catch (e) { notify(e.message, 'error'); } finally { setBusy(false); } };
  const remove = async product => { if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return; try { await productApi.remove(product._id); notify('Product removed.'); await load(); } catch (e) { notify(e.message, 'error'); } };
  return <section className="admin-page"><div className="admin-toolbar"><div><h2>Product catalog</h2><p>Add, update and remove products from your live store.</p></div><label className="admin-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a product" aria-label="Find a product" /></label></div>
    <form className="admin-section-card admin-product-form" onSubmit={submit}><div className="admin-section-heading"><div><h2>{editing ? 'Edit this find' : 'Add something lovely'}</h2><p>Product changes publish to the store catalog immediately.</p></div>{editing && <button type="button" className="icon-button" aria-label="Cancel editing" onClick={reset}><X size={18} /></button>}</div><div className="admin-form-grid"><label className="form-field">Product name<input name="name" value={form.name} onChange={change} required minLength="2" maxLength="140" placeholder="A name customers will remember" /></label><label className="form-field">Category<select name="category" value={form.category} onChange={change}>{['Electronics', 'Fashion', 'Home and Kitchen', 'Beauty', 'Accessories'].map(value => <option key={value}>{value}</option>)}</select></label><label className="form-field form-field--wide">Description<textarea name="description" value={form.description} onChange={change} required minLength="10" maxLength="4000" rows="3" placeholder="What makes this a good find?" /></label><label className="form-field">Price (₹)<input name="price" type="number" step="0.01" min="0.01" value={form.price} onChange={change} required /></label><label className="form-field">Offer price (optional)<input name="discountPrice" type="number" step="0.01" min="0" value={form.discountPrice} onChange={change} placeholder="No offer" /></label><label className="form-field">Stock quantity<input name="stock" type="number" step="1" min="0" value={form.stock} onChange={change} required /></label><label className="form-field">Rating (0–5)<input name="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={change} /></label><label className="form-field form-field--wide">Image URLs <span className="field-optional">Separate with commas</span><textarea value={form.images.filter(image => !image.startsWith('data:')).join('\n')} rows="2" onChange={event => setForm(current => ({ ...current, images: [...current.images.filter(image => image.startsWith('data:')), ...event.target.value.split(/[\n,]/).map(item => item.trim()).filter(Boolean)] }))} placeholder="https://..." /></label></div><div className="admin-image-upload"><label className="button button--outline image-upload-button"><ImagePlus size={16} />{uploading ? 'Uploading…' : 'Upload image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadImage} disabled={uploading} /></label><span>JPG, PNG, WebP or GIF · up to 2 MB · saved to the product record</span>{form.images.map((image, index) => <div className="admin-thumb" key={`${image.slice(0, 30)}-${index}`}><img src={image} alt="Product preview" /><button type="button" aria-label="Remove image" onClick={() => setForm(current => ({ ...current, images: current.images.filter((_, i) => i !== index) }))}><X size={13} /></button></div>)}</div><div className="admin-form-actions"><button className="button button--primary" type="submit" disabled={busy || uploading}><PackagePlus size={16} />{busy ? 'Saving…' : editing ? 'Save product' : 'Add product'}</button>{editing && <button type="button" className="button button--outline" onClick={reset}>Cancel</button>}</div></form>
    <div className="admin-section-card"><div className="admin-section-heading"><div><h2>All products <span className="count-bubble">{products.length}</span></h2><p>Your current live catalog.</p></div></div>{loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : products.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead><tbody>{products.map(product => <tr key={product._id}><td><div className="admin-product-cell"><img src={product.images?.[0]} alt="" /><strong>{product.name}</strong></div></td><td>{product.category}</td><td><strong>{formatPrice(product.discountPrice || product.price)}</strong>{product.discountPrice && <del className="admin-old-price">{formatPrice(product.price)}</del>}</td><td>{product.stock}</td><td>{Number(product.rating).toFixed(1)}</td><td><div className="admin-row-actions"><button type="button" className="button button--tiny button--outline" onClick={() => edit(product)}>Edit</button><button type="button" className="button button--tiny button--danger" onClick={() => remove(product)}>Delete</button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No products match" description="Try a different search or add a new product." />}</div>
  </section>;
}

function OrdersManager() {
  const notify = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState('');
  const [expanded, setExpanded] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setOrders(await orderApi.all()); } catch (e) { setError(e.message); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  const setStatus = async (order, next) => { setSaving(order._id); try { const updated = await orderApi.setStatus(order._id, next); setOrders(current => current.map(item => item._id === order._id ? updated : item)); notify(`Order status updated to ${next}.`); } catch (e) { notify(e.message, 'error'); } finally { setSaving(''); } };
  return <section className="admin-page"><div className="admin-toolbar"><div><h2>Order desk</h2><p>Review customer details and ordered products, then keep customers in the loop.</p></div><span className="admin-total-pill">{orders.length} orders</span></div><div className="admin-section-card">{loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : orders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Products</th><th>Placed</th><th>Total</th><th>Status</th><th>Details</th></tr></thead><tbody>{orders.map(order => <>
    <tr key={order._id}><td><strong>#{order._id.slice(-8).toUpperCase()}</strong></td><td><div>{order.user?.name || order.shippingAddress.name}</div><small>{order.user?.email}</small></td><td>{order.products.reduce((sum, line) => sum + line.quantity, 0)} items</td><td>{formatDate(order.createdAt)}</td><td><strong>{formatPrice(order.totalAmount)}</strong></td><td><select className="status-select" value={order.orderStatus} disabled={saving === order._id || (statusOptions[order.orderStatus] || [order.orderStatus]).length === 1} onChange={event => setStatus(order, event.target.value)} aria-label={`Update order ${order._id} status`}>{(statusOptions[order.orderStatus] || [order.orderStatus]).map(status => <option key={status} value={status}>{status}</option>)}</select></td><td><button type="button" className="button button--tiny button--outline" aria-expanded={expanded === order._id} onClick={() => setExpanded(current => current === order._id ? '' : order._id)}>{expanded === order._id ? 'Hide' : 'View'}</button></td></tr>
    {expanded === order._id && <tr key={`${order._id}-details`}><td colSpan="7"><div className="admin-order-details"><div><strong>Deliver to</strong><span>{order.shippingAddress.name} · {order.shippingAddress.phone}</span><span>{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</span></div><div><strong>Items in this order</strong>{order.products.map((line, index) => <span key={`${line.product}-${index}`}>{line.name} · Qty {line.quantity} · {formatPrice(line.unitPrice * line.quantity)}</span>)}</div></div></td></tr>}
  </>)}</tbody></table></div> : <EmptyState title="No orders to manage" description="Orders will appear here after a customer checks out." />}</div></section>;
}

function CustomersManager() {
  const [users, setUsers] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setUsers(await adminApi.users()); } catch (e) { setError(e.message); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  return <section className="admin-page"><div className="admin-toolbar"><div><h2>People who shop with you</h2><p>Customer profiles and their order history.</p></div><span className="admin-total-pill">{users.length} customers</span></div><div className="admin-section-card">{loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : users.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Joined</th><th>Orders</th><th>Total spend</th></tr></thead><tbody>{users.map(user => <tr key={user._id}><td><div className="customer-cell"><span>{user.name.charAt(0).toUpperCase()}</span><strong>{user.name}</strong></div></td><td><div>{user.email}</div><small>{user.phone || 'No phone added'}</small></td><td>{formatDate(user.createdAt)}</td><td>{user.orderCount}</td><td><strong>{formatPrice(user.totalSpent)}</strong></td></tr>)}</tbody></table></div> : <EmptyState title="No customers just yet" description="New customers will show up here." />}</div></section>;
}

export default function AdminDashboard() {
  return <AdminLayout><Routes><Route index element={<Overview />} /><Route path="products" element={<ProductsManager />} /><Route path="orders" element={<OrdersManager />} /><Route path="users" element={<CustomersManager />} /><Route path="*" element={<Overview />} /></Routes></AdminLayout>;
}

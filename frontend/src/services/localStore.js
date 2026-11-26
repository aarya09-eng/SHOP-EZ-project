import seedProducts from '../data/demoProducts.json';

const KEYS = {
  products: 'shopez.demo.products.v1',
  users: 'shopez.demo.users.v1',
  orders: 'shopez.demo.orders.v1',
  cart: 'shopez.demo.cart.v1',
  session: 'shopez.demo.session.v1',
};
export const DEMO_ADMIN = { email: 'admin@shopez.demo', password: 'ShopEZDemo2026!' };
const clone = value => JSON.parse(JSON.stringify(value));
const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : clone(fallback); }
  catch { return clone(fallback); }
};
const write = (key, value) => { localStorage.setItem(key, JSON.stringify(value)); return value; };
const products = () => read(KEYS.products, seedProducts);
const users = () => read(KEYS.users, [{ id: 'demo-admin', name: 'ShopEZ Demo Admin', email: DEMO_ADMIN.email, password: DEMO_ADMIN.password, role: 'admin', phone: '', createdAt: new Date().toISOString() }]);
const orders = () => read(KEYS.orders, []);
const cart = () => read(KEYS.cart, []);
const session = () => read(KEYS.session, null);
const id = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const currentUser = () => { const sid = session(); return sid ? users().find(user => user.id === sid) || null : null; };
const publicUser = user => { if (!user) return null; const { password: _password, ...safe } = user; return safe; };
const sortProducts = (items, sort) => {
  const copy = [...items];
  if (sort === 'price-asc') copy.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
  else if (sort === 'price-desc') copy.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
  else if (sort === 'rating') copy.sort((a, b) => b.rating - a.rating);
  else copy.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return copy;
};

export const localStore = {
  isDemo: true,
  demoAdmin: DEMO_ADMIN,
  listProducts(params = {}) {
    const search = String(params.search || '').toLowerCase();
    let found = products().filter(p => (!params.category || p.category === params.category) && (!search || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search)));
    found = sortProducts(found, params.sort);
    const total = found.length;
    const limit = Math.min(48, Math.max(1, Number(params.limit) || 12));
    const pages = Math.ceil(total / limit);
    const page = Math.max(1, Math.min(Number(params.page) || 1, pages || 1));
    return { success: true, data: found.slice((page - 1) * limit, page * limit), meta: { page, limit, pages, total } };
  },
  getProduct(productId) { const item = products().find(p => p._id === productId); if (!item) throw fail('That product could not be found.', 404); return item; },
  createProduct(data) { const all = products(); const item = { ...data, _id: id('product'), createdAt: new Date().toISOString() }; all.unshift(item); write(KEYS.products, all); return item; },
  updateProduct(productId, data) { const all = products(); const index = all.findIndex(p => p._id === productId); if (index < 0) throw fail('That product could not be found.', 404); all[index] = { ...all[index], ...data, _id: productId }; write(KEYS.products, all); return all[index]; },
  deleteProduct(productId) { const all = products(); const next = all.filter(p => p._id !== productId); if (next.length === all.length) throw fail('That product could not be found.', 404); write(KEYS.products, next); return { id: productId }; },
  uploadImage(file) { return new Promise((resolve, reject) => { if (!file || !/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 2 * 1024 * 1024) return reject(fail('Choose a JPG, PNG, WebP or GIF image up to 2 MB.')); const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(fail('Could not read this image.')); reader.readAsDataURL(file); }); },
  me() { return publicUser(currentUser()); },
  login({ email, password }) { const user = users().find(u => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password); if (!user) throw fail('Email or password is incorrect.', 401); write(KEYS.session, user.id); return publicUser(user); },
  register(data) { const all = users(); const email = String(data.email).trim().toLowerCase(); if (all.some(user => user.email.toLowerCase() === email)) throw fail('An account with this email already exists.', 409); const user = { id: id('user'), name: data.name.trim(), email, password: data.password, phone: data.phone || '', role: 'customer', createdAt: new Date().toISOString() }; all.push(user); write(KEYS.users, all); write(KEYS.session, user.id); return publicUser(user); },
  logout() { localStorage.removeItem(KEYS.session); return { message: 'Signed out.' }; },
  getCart() { return cart(); },
  saveCart(items) { const merged = new Map(); for (const line of items) { const product = line.product; const productId = product?._id || product?.id; if (productId && products().some(p => p._id === productId)) merged.set(productId, { productId, quantity: Math.min(99, Math.max(1, Number(line.quantity) || 1)) }); } return write(KEYS.cart, [...merged.values()].map(line => ({ product: products().find(p => p._id === line.productId), quantity: line.quantity }))); },
  createOrder(payload) {
    const user = currentUser(); if (!user) throw fail('Please sign in to continue.', 401);
    const savedCart = cart(); const byId = new Map(products().map(p => [p._id, p])); const lines = [];
    for (const request of payload.items) { const product = byId.get(request.productId); if (!product) throw fail('A product is no longer available.'); const quantity = Number(request.quantity); if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99 || product.stock < quantity) throw fail(`${product.name} does not have enough stock.`, 409); const unitPrice = product.discountPrice ?? product.price; lines.push({ product: product._id, name: product.name, image: product.images[0] || '', unitPrice, quantity }); product.stock -= quantity; }
    write(KEYS.products, [...byId.values()]);
    const order = { _id: id('order'), user: { _id: user.id, name: user.name, email: user.email, phone: user.phone }, products: lines, shippingAddress: payload.shippingAddress, totalAmount: Number(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0).toFixed(2)), paymentMethod: 'Cash on Delivery', paymentStatus: 'Pending', orderStatus: 'Pending', createdAt: new Date().toISOString() };
    write(KEYS.orders, [order, ...orders()]); write(KEYS.cart, []); return order;
  },
  myOrders() { const user = currentUser(); return orders().filter(order => order.user?._id === user?.id); },
  getOrder(orderId) { const order = orders().find(o => o._id === orderId); if (!order) throw fail('That order could not be found.', 404); const user = currentUser(); if (user.role !== 'admin' && order.user?._id !== user.id) throw fail('You cannot view this order.', 403); return order; },
  allOrders() { return orders(); },
  setOrderStatus(orderId, orderStatus) { const all = orders(); const order = all.find(o => o._id === orderId); if (!order) throw fail('That order could not be found.', 404); const allowed = { Pending: ['Confirmed', 'Cancelled'], Confirmed: ['Shipped', 'Cancelled'], Shipped: ['Delivered'], Delivered: [], Cancelled: [] }; if (orderStatus !== order.orderStatus && !allowed[order.orderStatus]?.includes(orderStatus)) throw fail(`Cannot change an order from ${order.orderStatus} to ${orderStatus}.`, 409); if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') { const byId = new Map(products().map(p => [p._id, p])); order.products.forEach(line => { const product = byId.get(line.product); if (product) product.stock += line.quantity; }); write(KEYS.products, [...byId.values()]); } order.orderStatus = orderStatus; write(KEYS.orders, all); return order; },
  dashboard() { const allProducts = products(); const allOrders = orders(); return { totalProducts: allProducts.length, totalCustomers: users().filter(u => u.role === 'customer').length, totalOrders: allOrders.length, totalSales: allOrders.filter(o => o.orderStatus !== 'Cancelled').reduce((sum, o) => sum + o.totalAmount, 0), recentOrders: allOrders.slice(0, 6) }; },
  customers() { const allOrders = orders(); return users().filter(u => u.role === 'customer').map(({ password: _password, ...user }) => { const mine = allOrders.filter(o => o.user?._id === user.id); return { ...user, orderCount: mine.length, totalSpent: mine.reduce((sum, o) => sum + o.totalAmount, 0) }; }); },
  clearDemoData() { Object.values(KEYS).forEach(key => localStorage.removeItem(key)); },
};

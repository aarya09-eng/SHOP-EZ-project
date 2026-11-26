import axios from 'axios';
import { localStore } from './localStore.js';

const demoMode = import.meta.env.VITE_DEMO_MODE !== 'false';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true, headers: { 'Content-Type': 'application/json' } });

api.interceptors.response.use(response => response, error => {
  const message = error.response?.data?.message || (error.code === 'ERR_NETWORK' ? 'We could not reach ShopEZ right now. Check the server connection and try again.' : 'Something went wrong. Please try again.');
  return Promise.reject(Object.assign(new Error(message), { status: error.response?.status, details: error.response?.data?.errors, original: error }));
});

export const isDemoMode = demoMode;
export const demoStore = localStore;
const run = (demo, remote) => demoMode ? Promise.resolve().then(demo) : remote();

export const productApi = {
  list: params => run(() => localStore.listProducts(params), () => api.get('/products', { params }).then(response => response.data)),
  get: productId => run(() => localStore.getProduct(productId), () => api.get(`/products/${productId}`).then(response => response.data.data)),
  create: product => run(() => localStore.createProduct(product), () => api.post('/products', product).then(response => response.data.data)),
  update: (productId, product) => run(() => localStore.updateProduct(productId, product), () => api.put(`/products/${productId}`, product).then(response => response.data.data)),
  remove: productId => run(() => localStore.deleteProduct(productId), () => api.delete(`/products/${productId}`).then(response => response.data.data)),
  upload: file => run(() => localStore.uploadImage(file), () => { const form = new FormData(); form.append('image', file); return api.post('/admin/products/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(response => response.data.data.url); }),
};
export const authApi = {
  me: () => run(() => localStore.me(), () => api.get('/auth/me').then(response => response.data.data.user)),
  login: credentials => run(() => localStore.login(credentials), () => api.post('/auth/login', credentials).then(response => response.data.data.user)),
  register: data => run(() => localStore.register(data), () => api.post('/auth/register', data).then(response => response.data.data.user)),
  logout: () => run(() => localStore.logout(), () => api.post('/auth/logout').then(response => response.data.data)),
};
export const cartApi = {
  get: () => run(() => localStore.getCart(), () => api.get('/cart').then(response => response.data.data.items)),
  save: items => run(() => localStore.saveCart(items), () => api.put('/cart', { items: items.map(({ product, quantity }) => ({ productId: product._id || product.id, quantity })) }).then(response => response.data.data.items)),
};
export const orderApi = {
  create: payload => run(() => localStore.createOrder(payload), () => api.post('/orders', payload).then(response => response.data.data)),
  mine: () => run(() => localStore.myOrders(), () => api.get('/orders/my-orders').then(response => response.data.data)),
  get: orderId => run(() => localStore.getOrder(orderId), () => api.get(`/orders/${orderId}`).then(response => response.data.data)),
  all: () => run(() => localStore.allOrders(), () => api.get('/orders').then(response => response.data.data)),
  setStatus: (orderId, orderStatus) => run(() => localStore.setOrderStatus(orderId, orderStatus), () => api.put(`/orders/${orderId}/status`, { orderStatus }).then(response => response.data.data)),
};
export const adminApi = {
  dashboard: () => run(() => localStore.dashboard(), () => api.get('/admin/dashboard').then(response => response.data.data)),
  users: () => run(() => localStore.customers(), () => api.get('/admin/users').then(response => response.data.data)),
};
export default api;

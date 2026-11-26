import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { cartApi } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);
const STORAGE_KEY = 'shopez.cart.v1';
const MAX_LINE_QUANTITY = 99;
const itemId = product => String(product?._id || product?.id || '');
const localItems = () => { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value.filter(line => line?.product).map(line => { const stock = Number(line.product.stock); const max = Math.min(MAX_LINE_QUANTITY, Number.isFinite(stock) ? stock : MAX_LINE_QUANTITY); const quantity = Math.min(max, Math.max(1, Math.floor(Number(line.quantity) || 1))); return { ...line, quantity }; }).filter(line => line.quantity > 0) : []; } catch { return []; } };
const unitPrice = product => Number(product?.discountPrice || product?.price || 0);

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const notify = useToast();
  const [items, setItems] = useState(localItems);
  const userRef = useRef(user);

  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);

  useEffect(() => {
    if (authLoading) return;
    let alive = true;
    if (!user) return undefined;
    (async () => {
      try {
        const serverItems = await cartApi.get();
        if (!alive) return;
        const guest = localItems();
        const merged = new Map();
        serverItems.forEach(line => {
          const id = itemId(line.product);
          const stock = Number(line.product?.stock);
          const max = Math.min(MAX_LINE_QUANTITY, Number.isFinite(stock) ? stock : MAX_LINE_QUANTITY);
          const quantity = Math.min(max, Math.max(1, Math.floor(Number(line.quantity) || 1)));
          if (id && quantity > 0) merged.set(id, { ...line, product: line.product, quantity });
        });
        guest.forEach(line => {
          const id = itemId(line.product);
          const existing = merged.get(id);
          const stock = Number(line.product?.stock);
          const max = Math.min(MAX_LINE_QUANTITY, Number.isFinite(stock) ? stock : MAX_LINE_QUANTITY);
          const quantity = Math.min(max, (existing?.quantity || 0) + line.quantity);
          if (id && quantity > 0) merged.set(id, { product: existing?.product || line.product, quantity });
        });
        const next = [...merged.values()];
        setItems(next);
        if (guest.length) await cartApi.save(next);
      } catch {
        if (alive) notify('Your saved cart could not be synced just now. You can keep shopping and retry later.', 'error');
      }
    })();
    return () => { alive = false; };
  }, [user?.id, authLoading]);

  const persist = useCallback(async next => {
    setItems(next);
    if (userRef.current) {
      try { const stored = await cartApi.save(next); setItems(stored); }
      catch (error) { notify(error.message, 'error'); }
    }
  }, [notify]);

  const addItem = useCallback((product, amount = 1) => {
    const id = itemId(product);
    if (!id || Number(product.stock) < 1) { notify('This item is currently out of stock.', 'error'); return; }
    const requested = Math.floor(Number(amount));
    if (!Number.isInteger(requested) || requested < 1) { notify('Choose a valid quantity.', 'error'); return; }
    const next = [...items];
    const index = next.findIndex(line => itemId(line.product) === id);
    const current = index >= 0 ? next[index].quantity : 0;
    const max = Math.min(MAX_LINE_QUANTITY, Number(product.stock));
    if (current + requested > max) { notify(`You can add up to ${max} of this item.`, 'error'); return; }
    if (index >= 0) next[index] = { product, quantity: current + requested };
    else next.push({ product, quantity: requested });
    void persist(next);
    notify(`${product.name} added to your bag.`);
  }, [items, notify, persist]);

  const removeItem = useCallback(id => { void persist(items.filter(line => itemId(line.product) !== id)); }, [items, persist]);
  const setQuantity = useCallback((id, quantity) => {
    const line = items.find(item => itemId(item.product) === id);
    if (!line) return;
    const safe = Math.min(MAX_LINE_QUANTITY, Number(line.product.stock) || MAX_LINE_QUANTITY, Math.max(1, Number(quantity) || 1));
    void persist(items.map(item => itemId(item.product) === id ? { ...item, quantity: safe } : item));
  }, [items, persist]);
  const clear = useCallback(() => { setItems([]); if (userRef.current) void cartApi.save([]).catch(() => {}); }, []);

  const value = useMemo(() => ({
    items, addItem, removeItem, setQuantity, clear,
    itemCount: items.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: items.reduce((sum, line) => sum + unitPrice(line.product) * line.quantity, 0),
  }), [items, addItem, removeItem, setQuantity, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider.');
  return value;
}

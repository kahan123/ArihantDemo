import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, token } from './lib/api.js';
import { bill, partById } from './lib/catalog.js';

const Shop = createContext(null);
export const useShop = () => useContext(Shop);

const read = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or; } catch { return or; } };
const cleanCart = (cart) => Object.fromEntries(Object.entries(cart || {}).filter(([id, n]) => partById(id) && n > 0));

/** The cart, the wish list, who is signed in, how much is left of everything, and short notes in the corner. */
export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => cleanCart(read('arihant:cart', {})));
  const [wishlist, setWishlist] = useState(() => read('arihant:wishlist', []).filter((id) => partById(id)));
  const [me, setMe] = useState(null);
  const [ready, setReady] = useState(() => !token.get());
  const [stock, setStock] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  const toast = useCallback((text, more = {}) => {
    const id = Math.random();
    setToasts((list) => [...list.slice(-2), { id, text, ...more }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000);
  }, []);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const refreshStock = useCallback(() => api('GET', '/stock').then(setStock).catch(() => {}), []);

  /** Signing in joins the list made as a visitor with the one kept in the account. */
  const enter = useCallback((session) => {
    token.set(session.token);
    setMe(session.user);
    setCart((mine) => cleanCart({ ...session.user.cart, ...mine }));
    setWishlist((mine) => [...new Set([...mine, ...session.user.wishlist])].filter((id) => partById(id)));
    refreshStock();
    return session.user;
  }, [refreshStock]);
  const leave = useCallback(() => {
    token.set(null);
    setMe(null);
    refreshStock();
  }, [refreshStock]);

  useEffect(() => {
    refreshStock();
    if (!token.get()) return;
    api('GET', '/me').then(setMe).catch(() => token.set(null)).finally(() => setReady(true));
  }, [refreshStock]);
  useEffect(() => {
    window.addEventListener('arihant:signed-out', leave);
    return () => window.removeEventListener('arihant:signed-out', leave);
  }, [leave]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('arihant:theme', theme);
  }, [theme]);

  // Kept on this device at once, and in the account a moment later.
  const wait = useRef();
  const signedIn = !!me;
  useEffect(() => {
    localStorage.setItem('arihant:cart', JSON.stringify(cart));
    localStorage.setItem('arihant:wishlist', JSON.stringify(wishlist));
    clearTimeout(wait.current);
    if (signedIn) wait.current = setTimeout(() => api('PUT', '/me/lists', { cart, wishlist }).catch(() => {}), 700);
    return () => clearTimeout(wait.current);
  }, [cart, wishlist, signedIn]);

  const add = useCallback((part, qty = 1) => setCart((c) => ({ ...c, [part.id]: Math.min(99_999, (c[part.id] || 0) + qty) })), []);
  const setQty = useCallback((id, qty) => setCart((c) => {
    const next = { ...c };
    if (qty > 0) next[id] = Math.min(99_999, qty);
    else delete next[id];
    return next;
  }), []);
  const toggleWish = useCallback((id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])), []);

  const lines = useMemo(() => Object.entries(cart).map(([id, qty]) => ({ part: partById(id), qty })), [cart]);
  const total = useMemo(() => bill(lines), [lines]);
  const value = { cart, lines, total, add, setQty, emptyCart: () => setCart({}), wishlist, toggleWish, me, ready, enter, leave, stock, refreshStock, toasts, toast, dismiss, theme, setTheme };
  return <Shop.Provider value={value}>{children}</Shop.Provider>;
}

/** Loads something from the server, and again when `reload` is called. */
export function useData(path) {
  const [state, setState] = useState({ path: null, data: null, error: '' });
  const load = useCallback(() => {
    if (!path) return Promise.resolve();
    return api('GET', path).then((data) => setState({ path, data, error: '' }), (error) => setState({ path, data: null, error: error.message }));
  }, [path]);
  useEffect(() => { load(); }, [load]);
  return { data: state.path === path ? state.data : null, error: state.path === path ? state.error : '', reload: load };
}

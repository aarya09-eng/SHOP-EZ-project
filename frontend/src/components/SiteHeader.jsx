import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, UserRound, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const submit = event => { event.preventDefault(); navigate(`/products${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`); setMenuOpen(false); };
  const handleSignOut = async () => { await logout(); navigate('/'); };
  return <>
    <div className="announcement"><span>Complimentary delivery on orders over ₹2,499</span><span className="announcement__sep">·</span><span>Thoughtful picks, delivered simply</span></div>
    <header className="site-header">
      <button className="icon-button mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X /> : <Menu />}</button>
      <Link to="/" className="brand" aria-label="ShopEZ home">
        <span className="brand__mark" aria-hidden="true"><span></span><span></span></span>
        <span className="brand__name">Shop<span>EZ</span></span>
      </Link>
      <nav className={`primary-nav ${menuOpen ? 'primary-nav--open' : ''}`} aria-label="Main navigation">
        <Link to="/products" onClick={() => setMenuOpen(false)}>Shop all</Link>
        <Link to="/products?category=Electronics" onClick={() => setMenuOpen(false)}>Tech</Link>
        <Link to="/products?category=Fashion" onClick={() => setMenuOpen(false)}>Style</Link>
        <Link to="/products?category=Home%20and%20Kitchen" onClick={() => setMenuOpen(false)}>Home</Link>
      </nav>
      <form className="header-search" role="search" onSubmit={submit}>
        <Search size={18} aria-hidden="true" />
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search for something good..." aria-label="Search products" />
        <button type="submit" className="search-submit" aria-label="Submit search"><span>Search</span></button>
      </form>
      <div className="header-actions">
        {user ? <div className="account-menu"><Link to={user.role === 'admin' ? '/admin' : '/orders'} className="account-link"><UserRound size={19} /><span>{user.name.split(' ')[0]}</span><ChevronDown size={14} /></Link><button type="button" className="account-signout" onClick={handleSignOut} aria-label="Sign out"><LogOut size={16} /><span>Sign out</span></button></div> : <Link className="sign-in-link" to="/login">Sign in</Link>}
        <Link to="/cart" className="bag-link" aria-label={`Shopping bag, ${itemCount} items`}><ShoppingBag size={20} /><span className="bag-link__label">Bag</span><span className="bag-count">{itemCount}</span></Link>
      </div>
    </header>
  </>;
}

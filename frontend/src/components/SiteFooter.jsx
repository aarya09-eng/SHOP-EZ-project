import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Send } from 'lucide-react';

export default function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand"><Link to="/" className="brand"><span className="brand__mark" aria-hidden="true"><span></span><span></span></span><span className="brand__name">Shop<span>EZ</span></span></Link><p>Good finds. No extra fuss.<br />Everyday essentials, picked with care.</p><a className="footer-social" href="https://instagram.com" target="_blank" rel="noreferrer">Follow along <Instagram size={16} /><ArrowUpRight size={14} /></a></div>
      <div className="footer-column"><h3>Explore</h3><Link to="/products">Shop everything</Link><Link to="/products?category=Electronics">Tech & gadgets</Link><Link to="/products?category=Fashion">Style edit</Link><Link to="/products?category=Home%20and%20Kitchen">Home finds</Link></div>
      <div className="footer-column"><h3>Your account</h3><Link to="/login">Sign in</Link><Link to="/register">Create an account</Link><Link to="/orders">Track an order</Link><Link to="/cart">Your bag</Link></div>
      <div className="footer-note"><div className="footer-note__icon"><Send size={19} /></div><h3>A little good news.</h3><p>New finds, thoughtful offers, and a more delightful inbox.</p><form onSubmit={event => { event.preventDefault(); event.currentTarget.reset(); }}><label className="sr-only" htmlFor="footer-email">Email address</label><input id="footer-email" type="email" placeholder="Your email address" required /><button aria-label="Subscribe to updates" type="submit"><ArrowUpRight size={17} /></button></form><small>By subscribing, you agree to receive ShopEZ updates.</small></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} ShopEZ. Made for good everyday living.</span><span>Cash on Delivery available · Secure checkout</span></div>
  </footer>;
}

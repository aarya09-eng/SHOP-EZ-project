import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const price = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

export default function ProductCard({ product, compact = false }) {
  const { addItem } = useCart();
  const toast = useToast();
  const id = product._id || product.id;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const image = product.images?.[0];
  return <article className={`product-card ${compact ? 'product-card--compact' : ''}`}>
    <div className="product-card__visual">
      {hasDiscount && <span className="product-badge">-{Math.round((1 - product.discountPrice / product.price) * 100)}%</span>}
      <button type="button" aria-label={`Save ${product.name}`} className="wishlist-button" onClick={() => toast('Wishlist is coming soon.', 'error')}><Heart size={17} /></button>
      <Link to={`/products/${id}`} className="product-card__image-link"><img loading="lazy" src={image} alt={product.name} onError={event => { event.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80'; }} /></Link>
      <button className="quick-add" type="button" disabled={product.stock < 1} onClick={() => addItem(product)}><ShoppingBag size={16} />{product.stock > 0 ? 'Add to bag' : 'Out of stock'}</button>
    </div>
    <div className="product-card__meta"><span className="product-category">{product.category}</span><span className="product-rating"><Star size={13} fill="currentColor" /> {Number(product.rating || 0).toFixed(1)}</span></div>
    <Link to={`/products/${id}`} className="product-name">{product.name}</Link>
    <div className="product-price"><strong>{price(hasDiscount ? product.discountPrice : product.price)}</strong>{hasDiscount && <del>{price(product.price)}</del>}</div>
  </article>;
}

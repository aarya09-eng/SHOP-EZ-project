import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, ShieldCheck, Star, Truck } from 'lucide-react';
import { productApi } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import { EmptyState, ErrorState, LoadingState, QuantityControl } from '../components/States.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useToast } from '../context/ToastContext.jsx';

const price = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
export default function ProductDetailPage() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const toast = useToast();
  const load = async () => { setLoading(true); setError(''); try { const item = await productApi.get(productId); setProduct(item); setQuantity(1); const suggestions = await productApi.list({ category: item.category, limit: 5, sort: 'rating' }); setRelated(suggestions.data.filter(row => row._id !== item._id).slice(0, 4)); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [productId]);
  if (loading) return <div className="page-wrap"><LoadingState label="Opening the details..." /></div>;
  if (error) return <div className="page-wrap"><ErrorState message={error} onRetry={load} /></div>;
  if (!product) return <EmptyState title="This find isn’t here" description="It may have sold out or moved on." action={<Link className="button button--primary" to="/products">Back to the shop</Link>} />;
  const discounted = product.discountPrice && product.discountPrice < product.price;
  return <>
    <div className="page-wrap product-detail"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span><span>{product.name}</span></div>
      <Link to="/products" className="back-link"><ArrowLeft size={16} /> Keep browsing</Link>
      <div className="product-detail__layout"><div className="product-detail__image"><img src={product.images?.[0]} alt={product.name} /><span className="product-detail__image-note">A SHOP-EZ FIND</span></div><div className="product-detail__info"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><div className="detail-rating"><span><Star size={16} fill="currentColor" /> {Number(product.rating).toFixed(1)}</span><i></i><span>Thoughtfully picked</span></div><div className="detail-price"><strong>{price(discounted ? product.discountPrice : product.price)}</strong>{discounted && <><del>{price(product.price)}</del><span className="deal-tag">You save {Math.round((1 - product.discountPrice / product.price) * 100)}%</span></>}</div><p className="product-detail__description">{product.description}</p><div className={`stock-note ${product.stock > 0 ? 'stock-note--available' : 'stock-note--out'}`}>{product.stock > 0 ? <><Check size={16} /> {product.stock < 8 ? `Only ${product.stock} left` : 'In stock and ready to go'}</> : 'Currently out of stock'}</div><div className="detail-buy-row"><QuantityControl value={quantity} max={Math.max(1, Math.min(99, product.stock || 99))} onChange={setQuantity} /><button type="button" className="button button--primary button--large" disabled={product.stock < 1} onClick={() => addItem(product, quantity)}>Add to bag <span>·</span> {price((discounted ? product.discountPrice : product.price) * quantity)}</button><button type="button" aria-label="Save item" className="wishlist-button wishlist-button--detail" onClick={() => toast('Wishlist is coming soon.', 'error')}><Heart size={19} /></button></div><div className="promise-list"><div><Truck size={18} /><span>Complimentary delivery over ₹2,499</span></div><div><ShieldCheck size={18} /><span>Easy Cash on Delivery</span></div></div><div className="detail-accordion"><details><summary>Good to know</summary><p>Check the product description for the everyday details. Need a hand? Reach out through the store support channel.</p></details><details><summary>Delivery & returns</summary><p>Delivery options are shown at checkout. Order status updates are available in your account after purchase.</p></details></div></div></div>
    </div>
    <section className="product-shelf page-wrap"><div className="section-heading"><div><p className="eyebrow">A FEW MORE GOOD THINGS</p><h2>More from {product.category}</h2></div><Link to={`/products?category=${encodeURIComponent(product.category)}`} className="text-link">See all <ArrowLeft size={16} /></Link></div>{related.length ? <div className="product-grid">{related.map(item => <ProductCard product={item} key={item._id} />)}</div> : <EmptyState title="That’s the collection for now" description="Browse the shop for more finds." />}</section>
  </>;
}

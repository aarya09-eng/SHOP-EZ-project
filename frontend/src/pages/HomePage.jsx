import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronRight, Headphones, House, Shirt, Sparkles, Star, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { productApi } from '../services/api.js';

const categories = [
  { title: 'Tech that clicks', label: 'Electronics', icon: Headphones, image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=80', tone: 'blue' },
  { title: 'A little more you', label: 'Fashion', icon: Shirt, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80', tone: 'peach' },
  { title: 'Home, made lovely', label: 'Home and Kitchen', icon: House, image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=80', tone: 'sage' },
  { title: 'Little daily rituals', label: 'Beauty', icon: Sparkles, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80', tone: 'lavender' },
];

function ProductShelf({ title, kicker, products, loading, error, link }) {
  return <section className="product-shelf"><div className="section-heading"><div><p className="eyebrow">{kicker}</p><h2>{title}</h2></div><Link className="text-link" to={link}>See all <ArrowRight size={16} /></Link></div>
    {loading ? <LoadingState label="Gathering a few favorites..." /> : error ? <ErrorState message={error} /> : products.length ? <div className="product-grid product-grid--shelf">{products.map(product => <ProductCard key={product._id} product={product} />)}</div> : <EmptyState title="The shelves are being filled" description="Connect the store catalog and seed your first products to see them here." />}
  </section>;
}

export default function HomePage() {
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => { setLoading(true); setError(''); try { const response = await productApi.list({ limit: 16, sort: 'newest' }); setCatalog(response.data); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const trending = [...catalog].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0, 4);
  const newArrivals = [...catalog].slice(0, 4);
  const bestsellers = [...catalog].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(4, 8);
  return <>
    <section className="hero page-wrap">
      <div className="hero__copy"><div className="hero-kicker"><span className="hero-kicker__spark">✦</span> A BRIGHTER WAY TO BROWSE</div><h1>Good finds.<br /><em>No extra fuss.</em></h1><p>Little upgrades, thoughtful gifts, and everyday things you’ll be glad you found.</p><Link to="/products" className="button button--primary button--large">Find your next favorite <ArrowRight size={18} /></Link><div className="hero-proof"><span><Star size={15} fill="currentColor" /> Everyday favorites, picked with care</span></div></div>
      <div className="hero__visual"><div className="hero-image-frame"><img src="/manus-storage/hero-headphones_d16aa3e7.jpg" alt="Studio-finished wireless headphones from the ShopEZ tech edit" onError={event => { event.currentTarget.src = '/assets/hero-headphones.jpg'; }} /><div className="hero-sticker"><span>THE TECH EDIT</span><strong>Better sound<br />starts here.</strong><Link to="/products?category=Electronics" aria-label="Shop the technology edit"><ArrowUpRight size={18} /></Link></div></div><span className="hero-orbit hero-orbit--one"></span><span className="hero-orbit hero-orbit--two"></span></div>
      <div className="hero-side-note"><span>01 / 04</span><span>Thoughtful little upgrades</span><ChevronRight size={15} /></div>
    </section>
    <section className="trust-strip"><div><Truck size={19} /><span>Free delivery over ₹2,499</span></div><i></i><div><span className="trust-strip__dot"></span><span>Easy Cash on Delivery</span></div><i></i><div><span className="trust-strip__check">✓</span><span>Fresh finds, often</span></div></section>
    <section className="category-section page-wrap"><div className="section-heading"><div><p className="eyebrow">THE SHORTCUTS</p><h2>What are you in the mood for?</h2></div><Link className="text-link" to="/products">Explore the shop <ArrowRight size={16} /></Link></div><div className="category-grid">{categories.map(({ title, label, icon: Icon, image, tone }, index) => <Link to={`/products?category=${encodeURIComponent(label)}`} key={label} className={`category-card category-card--${tone}`}><div className="category-card__copy"><span className="category-index">0{index + 1}</span><Icon size={20} /><h3>{title}</h3><span className="category-link">Shop {label} <ArrowUpRight size={15} /></span></div><img loading="lazy" src={image} alt="" /></Link>)}</div></section>
    <ProductShelf kicker="LOVED A LITTLE LOUDER" title="Trending right now" products={trending} loading={loading} error={error} link="/products?sort=rating" />
    <section className="promo-band page-wrap"><div className="promo-band__pattern"></div><div className="promo-band__copy"><p className="eyebrow">A NOTE FROM US</p><h2>A happy home starts<br />with one good find.</h2><p>Small details make everyday routines feel like your own. Start with a favorite.</p><Link to="/products?category=Home%20and%20Kitchen" className="button button--light">Find home favorites <ArrowRight size={17} /></Link></div><div className="promo-band__visual"><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85" alt="Thoughtful neutral home decor" loading="lazy" /><span className="promo-note">A little softer.<br /><strong>A little more you.</strong></span></div></section>
    <ProductShelf kicker="THE ONE TO KEEP" title="Good things, well loved" products={bestsellers} loading={loading} error={error} link="/products?sort=rating" />
    <section className="new-arrivals page-wrap"><div className="new-arrivals__intro"><p className="eyebrow">FRESH OFF THE SHELF</p><h2>Just found.<br /><em>Just for you.</em></h2><p>New little favorites added to the shop. Have a look around.</p><Link className="button button--outline" to="/products">See what’s new <ArrowRight size={16} /></Link><div className="new-arrivals__mark">✳</div></div><div className="new-arrivals__items">{loading ? <LoadingState /> : error ? <ErrorState message={error} /> : newArrivals.length ? newArrivals.map(product => <ProductCard compact key={product._id} product={product} />) : <EmptyState title="New picks coming soon" description="Products will appear here after the catalog is connected and seeded." />}</div></section>
  </>;
}

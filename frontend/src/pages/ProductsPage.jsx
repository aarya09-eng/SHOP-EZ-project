import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';
import { productApi } from '../services/api.js';

const categories = ['All finds', 'Electronics', 'Fashion', 'Home and Kitchen', 'Beauty', 'Accessories'];
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ data: [], meta: { pages: 0, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);
  const params = useMemo(() => ({ category, search, sort, page, limit: 12 }), [category, search, sort, page]);
  const load = async () => { setLoading(true); setError(''); try { setResult(await productApi.list(params)); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [params]);
  const update = values => { const next = new URLSearchParams(searchParams); Object.entries(values).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key)); if ('category' in values || 'search' in values || 'sort' in values) next.delete('page'); setSearchParams(next); };
  return <section className="page-wrap catalog-page">
    <div className="page-heading"><div><p className="eyebrow">THE SHOP</p><h1>{search ? <>Results for <em>“{search}”</em></> : 'A little something for every day.'}</h1><p className="subheading">Good finds across tech, style, home and the little things.</p></div><span className="catalog-count"><SlidersHorizontal size={16} />{result.meta.total || 0} finds</span></div>
    <div className="catalog-toolbar"><div className="category-pills" aria-label="Filter by category">{categories.map(item => { const value = item === 'All finds' ? '' : item; return <button type="button" key={item} className={(category === value ? 'category-pill category-pill--active' : 'category-pill')} onClick={() => update({ category: value })}>{item}</button>; })}</div><label className="sort-control">Sort by <select value={sort} onChange={event => update({ sort: event.target.value })}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="rating">Top rated</option></select></label></div>
    {loading ? <LoadingState label="Finding the good stuff..." /> : error ? <ErrorState message={error} onRetry={load} /> : result.data.length ? <>
      <div className="product-grid">{result.data.map(product => <ProductCard key={product._id} product={product} />)}</div>
      {result.meta.pages > 1 && <div className="pagination"><button className="button button--outline" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button><span>Page {page} of {result.meta.pages}</span><button className="button button--outline" disabled={page >= result.meta.pages} onClick={() => update({ page: String(page + 1) })}>Next</button></div>}
    </> : <EmptyState title="No finds in this collection just yet" description="Try another category or clear your search." action={<button className="button button--primary" onClick={() => setSearchParams({})}>Browse everything</button>} />}
  </section>;
}

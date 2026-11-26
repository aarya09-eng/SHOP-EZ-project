import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return <section className="page-wrap not-found"><span className="not-found__icon"><Compass size={26} /></span><p className="eyebrow">A LITTLE OFF THE MAP</p><h1>This find wandered off.</h1><p>The page you’re looking for isn’t here, but there’s plenty more to discover.</p><div><Link className="button button--primary" to="/products">Browse the shop</Link><Link className="button button--outline" to="/"><ArrowLeft size={16} /> Back home</Link></div></section>;
}

import { Outlet } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { isDemoMode } from '../services/api.js';

export default function StoreLayout() {
  return <div className="app-shell">{isDemoMode && <div className="announcement" role="note"><span>Demo mode: data stays in this browser and sign-in is not secure.</span><span className="announcement__sep">·</span><span>Sample catalog included</span></div>}<SiteHeader /><main id="main-content"><Outlet /></main><SiteFooter /><button className="back-to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={17} /></button></div>;
}

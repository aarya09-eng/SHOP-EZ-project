import { AlertCircle, LoaderCircle, PackageOpen, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading your finds...' }) {
  return <div className="state-panel state-panel--loading" role="status"><LoaderCircle className="spin" size={24} /><span>{label}</span></div>;
}
export function ErrorState({ message, onRetry }) {
  return <div className="state-panel state-panel--error"><span className="state-icon state-icon--error"><AlertCircle size={21} /></span><h3>That didn’t load.</h3><p>{message}</p>{onRetry && <button className="button button--outline" onClick={onRetry}><RefreshCw size={16} /> Try again</button>}</div>;
}
export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return <div className="state-panel"><span className="state-icon"><PackageOpen size={23} /></span><h3>{title}</h3>{description && <p>{description}</p>}{action}</div>;
}
export function QuantityControl({ value, max = 99, onChange, label = 'Quantity' }) {
  return <div className="quantity-control" aria-label={label}><button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(Math.max(1, value - 1))}>−</button><span>{value}</span><button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>+</button></div>;
}

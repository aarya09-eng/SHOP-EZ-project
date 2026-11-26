import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import StoreLayout from './layouts/StoreLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import { OrderDetailPage, OrdersPage } from './pages/OrdersPages.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { AdminRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import './styles/global.css';

function AppRoutes() {
  return <BrowserRouter><Routes>
    <Route element={<StoreLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:productId" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:orderId" element={<OrderDetailPage />} />
      </Route>
      <Route element={<AdminRoute />}><Route path="/admin/*" element={<AdminDashboard />} /></Route>
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes></BrowserRouter>;
}

export default function App() {
  return <ToastProvider><AuthProvider><CartProvider><AppRoutes /></CartProvider></AuthProvider></ToastProvider>;
}

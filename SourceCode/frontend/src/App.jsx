import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Loading from './components/Loading';
import RequireAuth from './components/RequireAuth';
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import DevicePage from './pages/DevicePage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import MyQuestionsPage from './pages/MyQuestionsPage';
import FavoritesPage from './pages/FavoritesPage';
import { AboutPage, ContactPage, FaqPage, ShippingReturnsPage } from './pages/InfoPages';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

// The admin panel is only downloaded when an admin opens it, so customers load a smaller app.
const AdminPage = lazy(() => import('./pages/admin/AdminPage'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="devices/:id" element={<DevicePage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="shipping-returns" element={<ShippingReturnsPage />} />
        <Route path="contact" element={<ContactPage />} />

        <Route path="checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
        <Route path="orders/success/:id" element={<RequireAuth><OrderSuccessPage /></RequireAuth>} />
        <Route path="orders" element={<RequireAuth><OrderHistoryPage /></RequireAuth>} />
        <Route path="questions" element={<RequireAuth><MyQuestionsPage /></RequireAuth>} />
        <Route path="favorites" element={<RequireAuth><FavoritesPage /></RequireAuth>} />
        <Route path="profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />

        <Route
          path="admin"
          element={(
            <RequireAuth adminOnly>
              <Suspense fallback={<Loading />}><AdminPage /></Suspense>
            </RequireAuth>
          )}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

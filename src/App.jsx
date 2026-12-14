import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { StoreSettingsProvider } from './context/StoreSettingsContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import StoreLayout from './components/layout/StoreLayout';
import HomePage from './pages/storefront/HomePage';
import ShopPage from './pages/storefront/ShopPage';
import ProductDetailPage from './pages/storefront/ProductDetailPage';
import AuraQuizPage from './pages/storefront/AuraQuizPage';
import CartPage from './pages/storefront/CartPage';
import WishlistPage from './pages/storefront/WishlistPage';
import CustomerAuthPage from './pages/storefront/CustomerAuthPage';
import ResetPasswordPage from './pages/storefront/ResetPasswordPage';
import AccountPage from './pages/storefront/AccountPage';
import OrderDetailPage from './pages/storefront/OrderDetailPage';
import CheckoutPage from './pages/storefront/CheckoutPage';
import TrackOrderPage from './pages/storefront/TrackOrderPage';
import AdminGuard, { RoutePermissionGuard } from './components/admin/AdminGuard';
import AdminLayout from './components/admin/AdminLayout';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminSuppliersPage from './pages/admin/AdminSuppliersPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminStaffPage from './pages/admin/AdminStaffPage';
import AdminBannersPage from './pages/admin/AdminBannersPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminLogsPage from './pages/admin/AdminLogsPage';
import StaffGuard, { StaffPermissionGuard } from './components/staff/StaffGuard';
import StaffLayout from './components/staff/StaffLayout';
import StaffLoginPage from './pages/staff/StaffLoginPage';
import StaffDashboardPage from './pages/staff/StaffDashboardPage';
import StaffOrdersPage from './pages/staff/StaffOrdersPage';
import StaffProductsPage from './pages/staff/StaffProductsPage';
import StaffInventoryPage from './pages/staff/StaffInventoryPage';
import StaffCustomersPage from './pages/staff/StaffCustomersPage';
import StaffReviewsPage from './pages/staff/StaffReviewsPage';
import StaffTasksPage from './pages/staff/StaffTasksPage';
import StaffNotificationsPage from './pages/staff/StaffNotificationsPage';
import StaffProfilePage from './pages/staff/StaffProfilePage';
import StaffActivityPage from './pages/staff/StaffActivityPage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <StoreSettingsProvider>
            <WishlistProvider>
              <CartProvider>
              <Routes>
                {/* Phase 2: Complete Customer Storefront */}
                <Route element={<StoreLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/perfume-sprays" element={<ShopPage mode="sprays" />} />
                  <Route path="/perfume-balms" element={<ShopPage mode="balms" />} />
                  <Route path="/roll-on-perfumes" element={<ShopPage mode="rollons" />} />
                  <Route path="/category/:slug" element={<ShopPage />} />
                  <Route path="/collection/:slug" element={<ShopPage mode="collection" />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/aura-quiz" element={<AuraQuizPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route
                    path="/login"
                    element={<CustomerAuthPage defaultMode="login" />}
                  />
                  <Route
                    path="/register"
                    element={<CustomerAuthPage defaultMode="register" />}
                  />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route
                    path="/account/orders/:id"
                    element={<OrderDetailPage />}
                  />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/track-order" element={<TrackOrderPage />} />
                </Route>

                {/* Phase 1 + Phase 3 RBAC: Protected Executive Admin Panel */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route element={<AdminGuard />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="suppliers" element={<AdminSuppliersPage />} />
                    <Route path="inventory" element={<AdminInventoryPage />} />
                    <Route path="coupons" element={<AdminCouponsPage />} />
                    <Route path="orders" element={<AdminOrdersPage />} />
                    <Route path="customers" element={<AdminCustomersPage />} />
                    <Route
                      path="staff"
                      element={
                        <RoutePermissionGuard
                          requiredPermissions={['staff.manage_roles', 'roles.manage']}
                        >
                          <AdminStaffPage />
                        </RoutePermissionGuard>
                      }
                    />
                    <Route path="banners" element={<AdminBannersPage />} />
                    <Route path="reviews" element={<AdminReviewsPage />} />
                    <Route
                      path="settings"
                      element={
                        <RoutePermissionGuard
                          requiredPermissions={['website_settings.manage']}
                        >
                          <AdminSettingsPage />
                        </RoutePermissionGuard>
                      }
                    />
                    <Route path="logs" element={<AdminLogsPage />} />
                  </Route>
                </Route>

                {/* Phase 3: Dedicated Role-Based Staff Operations Portal */}
                <Route path="/staff/login" element={<StaffLoginPage />} />
                <Route element={<StaffGuard />}>
                  <Route path="/staff" element={<StaffLayout />}>
                    <Route index element={<StaffDashboardPage />} />
                    <Route
                      path="orders"
                      element={
                        <StaffPermissionGuard requiredPermissions={['orders.view']}>
                          <StaffOrdersPage />
                        </StaffPermissionGuard>
                      }
                    />
                    <Route
                      path="products"
                      element={
                        <StaffPermissionGuard requiredPermissions={['products.view']}>
                          <StaffProductsPage />
                        </StaffPermissionGuard>
                      }
                    />
                    <Route
                      path="inventory"
                      element={
                        <StaffPermissionGuard requiredPermissions={['inventory.view']}>
                          <StaffInventoryPage />
                        </StaffPermissionGuard>
                      }
                    />
                    <Route
                      path="customers"
                      element={
                        <StaffPermissionGuard requiredPermissions={['customers.view']}>
                          <StaffCustomersPage />
                        </StaffPermissionGuard>
                      }
                    />
                    <Route
                      path="reviews"
                      element={
                        <StaffPermissionGuard
                          requiredPermissions={[
                            'reviews.view',
                            'reviews.moderate',
                            'customers.view',
                          ]}
                        >
                          <StaffReviewsPage />
                        </StaffPermissionGuard>
                      }
                    />
                    <Route path="tasks" element={<StaffTasksPage />} />
                    <Route
                      path="notifications"
                      element={<StaffNotificationsPage />}
                    />
                    <Route path="profile" element={<StaffProfilePage />} />
                    <Route path="activity" element={<StaffActivityPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </CartProvider>
            </WishlistProvider>
          </StoreSettingsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

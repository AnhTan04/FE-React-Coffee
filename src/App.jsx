import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import useAuthStore from './store/authStore';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Carts from './pages/Carts';
import Orders from './pages/Orders';
import Sessions from './pages/Sessions';
import Feedback from './pages/Feedback';

function App() {
  const { fetchAdminProfile, isAuth } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      await fetchAdminProfile();
    };

    initAuth();
  }, [fetchAdminProfile]);

  const protectedRoutes = [
    { path: '/', element: <Dashboard />, title: 'Dashboard' },
    { path: '/users', element: <Users />, title: 'Quản lý người dùng' },
    { path: '/categories', element: <Categories />, title: 'Quản lý danh mục' },
    { path: '/products', element: <Products />, title: 'Quản lý sản phẩm' },
    {path: '/carts', element: <Carts />, title: 'Quản lý giỏ hàng'},
    {path: '/orders', element: <Orders />, title: 'Quản lý đơn hàng'},
    {path: '/sessions', element: <Sessions />, title: 'Quản lý phiên làm việc'},
    {path: '/feedback', element: <Feedback />, title: 'Quản lý Feedback'},
  ];

  const NotFound = () => (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <h1>404</h1>
      <p>Trang bạn yêu cầu không tồn tại</p>
      <Navigate to="/" replace />
    </div>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={isAuth ? <Navigate to="/" replace /> : <Login />} 
        />
        
        {protectedRoutes.map(({ path, element, title }) => (
          <Route
            key={path}
            path={path}
            element={
              <ProtectedRoute>
                <AdminLayout title={title}>
                  {element}
                </AdminLayout>
              </ProtectedRoute>
            }
          />
        ))}

        {/* Xử lý route không tồn tại */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

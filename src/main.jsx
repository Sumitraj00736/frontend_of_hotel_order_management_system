import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import './styles/app.css';
import './styles/tailwind.css';
import './customcss/table.css';
import './customcss/form.css';

// Admin Core Styles
import './common/css/admin/common/adminLayout.css';
import './common/css/admin/common/adminResponsive.css';

// Admin Section Styles
import './common/css/admin/orders/kotCards.css';
import './common/css/admin/orders/kotTicketCard.css';
import './common/css/admin/orders/recentOrderCard.css';
import './common/css/admin/orders/orderDetail.css';
import './common/css/admin/tables/tables.css';
import './common/css/admin/users/users.css';
import App from './App.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';

if (typeof document !== 'undefined') {
  document.body.classList.remove('dark-mode');
}
if (typeof localStorage !== 'undefined') {
  localStorage.removeItem('theme');
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((registration) => {
            const scriptUrl =
              registration.active?.scriptURL ||
              registration.installing?.scriptURL ||
              registration.waiting?.scriptURL ||
              '';
            return !scriptUrl.includes('firebase-messaging-sw.js');
          })
          .map((registration) => registration.unregister())
      );

      if ('caches' in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      }
    } catch (error) {
      console.error('Failed to reset stale caches:', error);
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          style={{ zIndex: 2147483647 }}
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
        <App />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);

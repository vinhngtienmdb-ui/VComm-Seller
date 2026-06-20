import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppProvider } from './context/AppContext';
import B2cSellerDashboard from './components/B2cSellerDashboard';
import Login from './pages/Login';
import Register from './pages/Register';

export default function App() {
  return (
    <AppProvider>
      <Toaster position="top-center" richColors theme="light" />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<B2cSellerDashboard />} />
          <Route path="*" element={<B2cSellerDashboard />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

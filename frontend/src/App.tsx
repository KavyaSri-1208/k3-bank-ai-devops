import React, { useState } from 'react';

import { useAuth } from './context/AuthContext';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import CustomerDashboard from './pages/customer/Dashboard';
import EmployeeDashboard from './pages/employee/Dashboard';
import ManagerDashboard from './pages/manager/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';

export default function App() {

  const { user, logout } = useAuth();

  const [authPage, setAuthPage] =
    useState<'login' | 'register'>('login');

  if (!user) {

    if (authPage === 'register') {
      return (
        <Register
          onLogin={() => setAuthPage('login')}
        />
      );
    }

    return (
      <Login
        onRegister={() => setAuthPage('register')}
      />
    );
  }

  switch (user.role) {

    case 'customer':
      return <CustomerDashboard />;

    case 'employee':
      return <EmployeeDashboard />;

    case 'manager':
      return <ManagerDashboard />;

    case 'admin':
      return <AdminDashboard />;

    default:
      return (
        <div>
          <h1>Access Denied</h1>
          <button onClick={logout}>
            Return to Login
          </button>
        </div>
      );
  }
}

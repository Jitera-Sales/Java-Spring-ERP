import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import LeaveManagementPage from './components/LeaveManagement/LeaveManagementPage';
import EmployeeManagementPage from './components/Employees/EmployeeManagementPage';
import LoginPage from './components/Auth/LoginPage';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import 'bootstrap/dist/css/bootstrap.min.css';
import './components/LeaveManagement/LeaveManagement.css';

/**
 * メインアプリケーションコンポーネント
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* ログインページ */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* 保護されたルート */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              {/* 休暇管理画面 */}
              <Route index element={<Navigate to="/leave-management" replace />} />
              <Route path="leave-management" element={<LeaveManagementPage />} />
              <Route path="employees" element={<EmployeeManagementPage />} />
            </Route>
            
            {/* 404ページ */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
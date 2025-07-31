import React from 'react';
import { Navigate } from 'react-router-dom';
import { Spinner, Container } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';

/**
 * 認証が必要なルートを保護するコンポーネント
 */
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, loading, user, hasRole } = useAuth();

  // 認証状態確認中はローディング表示
  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" size="lg">
            <span className="visually-hidden">読み込み中...</span>
          </Spinner>
          <div className="mt-3">認証状態を確認中...</div>
        </div>
      </Container>
    );
  }

  // 未認証の場合はログインページにリダイレクト
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 特定の権限が必要な場合の権限チェック
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <h3 className="text-danger">アクセス権限がありません</h3>
          <p className="text-muted">
            このページにアクセスするには {requiredRole} 権限が必要です。
          </p>
          <p className="text-muted">
            現在の権限: {user?.role || '不明'}
          </p>
        </div>
      </Container>
    );
  }

  return children;
};

export default ProtectedRoute;
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * ログインページコンポーネント
 */
const LoginPage = () => {
  const { login, isAuthenticated, loading } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 既にログイン済みの場合はリダイレクト
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // 認証状態確認中はローディング表示
  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" role="status" size="lg">
          <span className="visually-hidden">読み込み中...</span>
        </Spinner>
      </Container>
    );
  }

  /**
   * フォーム入力値変更ハンドラ
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // エラーをクリア
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // ログインエラーをクリア
    if (loginError) {
      setLoginError('');
    }
  };

  /**
   * バリデーション実行
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'ユーザー名を入力してください';
    }

    if (!formData.password) {
      newErrors.password = 'パスワードを入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * ログイン処理
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setLoginError('');
      
      const result = await login({
        username: formData.username.trim(),
        password: formData.password
      });

      if (!result.success) {
        setLoginError(result.error);
      }
      // 成功時は自動的にリダイレクトされる
    } catch (error) {
      console.error('Login error:', error);
      setLoginError('ログイン処理中にエラーが発生しました');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Row className="w-100">
        <Col md={6} lg={4} className="mx-auto">
          <Card className="shadow">
            <Card.Header className="text-center bg-primary text-white">
              <h4 className="mb-0">休暇管理システム</h4>
              <small>ログイン</small>
            </Card.Header>
            <Card.Body className="p-4">
              {/* ログインエラー表示 */}
              {loginError && (
                <Alert variant="danger" className="mb-3">
                  {loginError}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                {/* ユーザー名 */}
                <Form.Group className="mb-3">
                  <Form.Label>ユーザー名</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    isInvalid={!!errors.username}
                    placeholder="ユーザー名を入力"
                    autoComplete="username"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.username}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* パスワード */}
                <Form.Group className="mb-4">
                  <Form.Label>パスワード</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    isInvalid={!!errors.password}
                    placeholder="パスワードを入力"
                    autoComplete="current-password"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* ログインボタン */}
                <div className="d-grid">
                  <Button 
                    type="submit" 
                    variant="primary" 
                    size="lg"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        ログイン中...
                      </>
                    ) : (
                      'ログイン'
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
            <Card.Footer className="text-center text-muted">
              <small>© 2025 休暇管理システム</small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LoginPage;
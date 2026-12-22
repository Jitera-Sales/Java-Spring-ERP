import React from 'react';
import { Outlet } from 'react-router-dom';
import { Container, Navbar, Nav, NavDropdown } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';

/**
 * アプリケーションレイアウトコンポーネント
 */
const Layout = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      {/* ナビゲーションバー */}
      <Navbar bg="dark" variant="dark" expand="lg" className="mb-0">
        <Container fluid>
          <Navbar.Brand href="/">
            休暇管理システム
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link href="/leave-management">
                休暇管理
              </Nav.Link>
              {['HR', 'ADMIN'].includes(user?.role) && (
                <Nav.Link href="/approvals/index.html">申請・承認管理</Nav.Link>
              )}
            </Nav>
            
            <Nav>
              <NavDropdown 
                title={`${user?.name || 'ユーザー'} (${user?.role || ''})`} 
                id="user-dropdown"
                align="end"
              >
                <NavDropdown.Item>
                  <div className="text-muted small">
                    従業員ID: {user?.employeeId || 'N/A'}
                  </div>
                  <div className="text-muted small">
                    権限: {user?.role || 'N/A'}
                  </div>
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  ログアウト
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* メインコンテンツ */}
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
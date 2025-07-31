import React, { useState, useEffect } from 'react';
import { Card, Container, Row, Col, Alert } from 'react-bootstrap';
import LeaveRequestForm from './LeaveRequestForm';
import LeaveListView from './LeaveListView';
import DateRangeFilter from './DateRangeFilter';
import { useAuth } from '../../hooks/useAuth';
import { leaveService } from '../../services/leaveService';

/**
 * 休暇管理画面メインコンポーネント
 * 画面ID: LEAVE_MANAGEMENT_001
 */
const LeaveManagementPage = () => {
  const { user, hasRole } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // 権限に応じた表示制御
  const isEmployee = hasRole('EMPLOYEE');
  const isHROrAdmin = hasRole('HR') || hasRole('ADMIN');

  useEffect(() => {
    loadLeaves();
  }, [currentPage]);

  /**
   * 休暇申請一覧を読み込み
   */
  const loadLeaves = async () => {
    try {
      setLoading(true);
      setError('');
      
      let response;
      if (isEmployee) {
        // 従業員は自分の申請のみ取得
        response = await leaveService.getMyLeaves(currentPage);
      } else if (isHROrAdmin) {
        // HR/Adminは全申請を取得
        response = await leaveService.getAllLeaves(currentPage);
      }
      
      setLeaves(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      setError('申請一覧の取得に失敗しました。');
      console.error('Error loading leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 休暇申請作成成功時のハンドラ
   */
  const handleLeaveCreated = (newLeave) => {
    setSuccess('休暇申請が正常に送信されました。');
    setLeaves(prevLeaves => [newLeave, ...prevLeaves]);
    // 成功メッセージを3秒後に消去
    setTimeout(() => setSuccess(''), 3000);
  };

  /**
   * 申請状況更新成功時のハンドラ
   */
  const handleStatusUpdated = (updatedLeave) => {
    setSuccess('申請状況が更新されました。');
    setLeaves(prevLeaves => 
      prevLeaves.map(leave => 
        leave.id === updatedLeave.id ? updatedLeave : leave
      )
    );
    setTimeout(() => setSuccess(''), 3000);
  };

  /**
   * 期間検索実行時のハンドラ
   */
  const handleDateRangeFilter = async (startDate, endDate) => {
    try {
      setLoading(true);
      setError('');
      
      const filteredLeaves = await leaveService.getLeavesByDateRange(startDate, endDate);
      setLeaves(filteredLeaves);
    } catch (err) {
      setError('期間検索に失敗しました。');
      console.error('Error filtering leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * エラーハンドラ
   */
  const handleError = (errorMessage) => {
    setError(errorMessage);
    setTimeout(() => setError(''), 5000);
  };

  return (
    <Container fluid className="leave-management-page">
      <Row className="mb-4">
        <Col>
          <h1 className="page-title">休暇管理</h1>
        </Col>
      </Row>

      {/* エラー・成功メッセージ表示 */}
      {error && (
        <Row className="mb-3">
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {success && (
        <Row className="mb-3">
          <Col>
            <Alert variant="success" dismissible onClose={() => setSuccess('')}>
              {success}
            </Alert>
          </Col>
        </Row>
      )}

      <Row>
        {/* 従業員権限: 休暇申請フォーム表示 */}
        {isEmployee && (
          <Col lg={4} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">休暇申請</h5>
              </Card.Header>
              <Card.Body>
                <LeaveRequestForm 
                  onSuccess={handleLeaveCreated}
                  onError={handleError}
                />
              </Card.Body>
            </Card>
          </Col>
        )}

        {/* HR/Admin権限: 期間検索フォーム表示 */}
        {isHROrAdmin && (
          <Col lg={4} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">期間検索</h5>
              </Card.Header>
              <Card.Body>
                <DateRangeFilter 
                  onFilter={handleDateRangeFilter}
                  onError={handleError}
                />
              </Card.Body>
            </Card>
          </Col>
        )}

        {/* 休暇申請一覧表示 */}
        <Col lg={isEmployee ? 8 : (isHROrAdmin ? 8 : 12)}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                {isEmployee ? '申請履歴' : '休暇申請一覧'}
              </h5>
            </Card.Header>
            <Card.Body>
              <LeaveListView
                leaves={leaves}
                loading={loading}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                onStatusUpdate={handleStatusUpdated}
                onError={handleError}
                userRole={user?.role}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LeaveManagementPage;
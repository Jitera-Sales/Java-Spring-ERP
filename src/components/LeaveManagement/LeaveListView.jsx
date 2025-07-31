import React from 'react';
import { Table, Button, Badge, Pagination, Spinner } from 'react-bootstrap';
import { leaveService } from '../../services/leaveService';

/**
 * 休暇申請一覧表示コンポーネント
 */
const LeaveListView = ({ 
  leaves, 
  loading, 
  currentPage, 
  totalPages, 
  onPageChange, 
  onStatusUpdate, 
  onError,
  userRole 
}) => {
  
  /**
   * 申請状況のバッジ色を取得
   */
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'APPROVED':
        return 'success';
      case 'REJECTED':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  /**
   * 申請状況の日本語表示を取得
   */
  const getStatusLabel = (status) => {
    switch (status) {
      case 'PENDING':
        return '承認待ち';
      case 'APPROVED':
        return '承認済み';
      case 'REJECTED':
        return '却下';
      default:
        return status;
    }
  };

  /**
   * 申請状況更新ハンドラ
   */
  const handleStatusUpdate = async (leaveId, newStatus) => {
    try {
      const updatedLeave = await leaveService.updateLeaveStatus(leaveId, newStatus);
      onStatusUpdate(updatedLeave);
    } catch (error) {
      console.error('Error updating leave status:', error);
      
      if (error.response?.status === 404) {
        onError(`Leave request not found with ID: ${leaveId}`);
      } else if (error.response?.status === 400) {
        onError(`Invalid leave status: ${newStatus}`);
      } else if (error.response?.status === 403) {
        onError('Access denied');
      } else {
        onError('申請状況の更新に失敗しました。');
      }
    }
  };

  /**
   * ページネーション項目生成
   */
  const renderPaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;
    const startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

    // 前へボタン
    items.push(
      <Pagination.Prev
        key="prev"
        disabled={currentPage === 0}
        onClick={() => onPageChange(currentPage - 1)}
      />
    );

    // ページ番号
    for (let page = startPage; page <= endPage; page++) {
      items.push(
        <Pagination.Item
          key={page}
          active={page === currentPage}
          onClick={() => onPageChange(page)}
        >
          {page + 1}
        </Pagination.Item>
      );
    }

    // 次へボタン
    items.push(
      <Pagination.Next
        key="next"
        disabled={currentPage === totalPages - 1}
        onClick={() => onPageChange(currentPage + 1)}
      />
    );

    return items;
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">読み込み中...</span>
        </Spinner>
      </div>
    );
  }

  if (!leaves || leaves.length === 0) {
    return (
      <div className="text-center py-4 text-muted">
        申請データがありません。
      </div>
    );
  }

  return (
    <>
      <div className="table-responsive">
        <Table striped bordered hover>
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              {(userRole === 'HR' || userRole === 'ADMIN') && <th>従業員名</th>}
              <th>休暇種別</th>
              <th>申請期間</th>
              <th>理由</th>
              <th>申請状況</th>
              {(userRole === 'HR' || userRole === 'ADMIN') && <th>操作</th>}
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave) => (
              <tr key={leave.id}>
                <td>{leave.id}</td>
                {(userRole === 'HR' || userRole === 'ADMIN') && (
                  <td>{leave.employee?.name || `ID: ${leave.employeeId}`}</td>
                )}
                <td>{leave.leaveType}</td>
                <td>
                  {leave.startDate} ～ {leave.endDate}
                </td>
                <td>
                  <div 
                    className="text-truncate" 
                    style={{ maxWidth: '200px' }}
                    title={leave.reason}
                  >
                    {leave.reason}
                  </div>
                </td>
                <td>
                  <Badge bg={getStatusBadgeVariant(leave.status)}>
                    {getStatusLabel(leave.status)}
                  </Badge>
                </td>
                {(userRole === 'HR' || userRole === 'ADMIN') && (
                  <td>
                    {leave.status === 'PENDING' && (
                      <div className="d-flex gap-2">
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => handleStatusUpdate(leave.id, 'APPROVED')}
                        >
                          承認
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleStatusUpdate(leave.id, 'REJECTED')}
                        >
                          却下
                        </Button>
                      </div>
                    )}
                    {leave.status !== 'PENDING' && (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {/* ページネーション */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-3">
          <Pagination>
            {renderPaginationItems()}
          </Pagination>
        </div>
      )}

      {/* 件数表示 */}
      <div className="text-muted text-center mt-2">
        {leaves.length}件の申請を表示中 (ページ {currentPage + 1} / {totalPages})
      </div>
    </>
  );
};

export default LeaveListView;
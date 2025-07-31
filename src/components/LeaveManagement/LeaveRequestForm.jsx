import React, { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { leaveService } from '../../services/leaveService';
import { useAuth } from '../../hooks/useAuth';

/**
 * 休暇申請フォームコンポーネント
 */
const LeaveRequestForm = ({ onSuccess, onError }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    employeeId: user?.employeeId || '',
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // 休暇種別の選択肢
  const leaveTypes = [
    { value: '有給休暇', label: '有給休暇' },
    { value: '病気休暇', label: '病気休暇' },
    { value: '特別休暇', label: '特別休暇' },
    { value: '慶弔休暇', label: '慶弔休暇' },
    { value: '育児休暇', label: '育児休暇' },
    { value: '介護休暇', label: '介護休暇' }
  ];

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
  };

  /**
   * バリデーション実行
   */
  const validateForm = () => {
    const newErrors = {};

    // 従業員ID
    if (!formData.employeeId) {
      newErrors.employeeId = 'Employee ID is required';
    }

    // 休暇種別
    if (!formData.leaveType) {
      newErrors.leaveType = 'Leave type is required';
    } else if (formData.leaveType.length > 50) {
      newErrors.leaveType = '休暇種別は50文字以内で入力してください';
    }

    // 開始日
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    } else {
      const startDate = new Date(formData.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (startDate > today) {
        newErrors.startDate = 'Start date cannot be in the future';
      }
    }

    // 終了日
    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    } else {
      const endDate = new Date(formData.endDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (endDate <= today) {
        newErrors.endDate = 'End date must be in the future';
      }
      
      if (formData.startDate && endDate <= new Date(formData.startDate)) {
        newErrors.endDate = 'End date must be after start date';
      }
    }

    // 理由
    if (!formData.reason) {
      newErrors.reason = 'Reason is required';
    } else if (formData.reason.length > 500) {
      newErrors.reason = '理由は500文字以内で入力してください';
    }

    // 開始日と終了日の相関チェック
    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      
      if (startDate >= endDate) {
        newErrors.dateRange = 'Start date cannot be after end date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * フォーム送信ハンドラ
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      
      const leaveRequest = {
        employeeId: parseInt(formData.employeeId),
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason
      };

      const response = await leaveService.createLeaveRequest(leaveRequest);
      
      // フォームをリセット
      setFormData({
        employeeId: user?.employeeId || '',
        leaveType: '',
        startDate: '',
        endDate: '',
        reason: ''
      });
      
      onSuccess(response);
    } catch (error) {
      console.error('Error creating leave request:', error);
      
      // サーバーからのバリデーションエラーを処理
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        onError('休暇申請の送信に失敗しました。');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      {/* 相関エラー表示 */}
      {errors.dateRange && (
        <Alert variant="danger" className="mb-3">
          {errors.dateRange}
        </Alert>
      )}

      {/* 従業員ID */}
      <Form.Group className="mb-3">
        <Form.Label>従業員ID <span className="text-danger">*</span></Form.Label>
        <Form.Control
          type="number"
          name="employeeId"
          value={formData.employeeId}
          onChange={handleChange}
          isInvalid={!!errors.employeeId}
          disabled={!!user?.employeeId} // ログインユーザーのIDが設定されている場合は無効化
        />
        <Form.Control.Feedback type="invalid">
          {errors.employeeId}
        </Form.Control.Feedback>
      </Form.Group>

      {/* 休暇種別 */}
      <Form.Group className="mb-3">
        <Form.Label>休暇種別 <span className="text-danger">*</span></Form.Label>
        <Form.Select
          name="leaveType"
          value={formData.leaveType}
          onChange={handleChange}
          isInvalid={!!errors.leaveType}
        >
          <option value="">選択してください</option>
          {leaveTypes.map(type => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </Form.Select>
        <Form.Control.Feedback type="invalid">
          {errors.leaveType}
        </Form.Control.Feedback>
      </Form.Group>

      {/* 開始日 */}
      <Form.Group className="mb-3">
        <Form.Label>開始日 <span className="text-danger">*</span></Form.Label>
        <Form.Control
          type="date"
          name="startDate"
          value={formData.startDate}
          onChange={handleChange}
          isInvalid={!!errors.startDate}
        />
        <Form.Control.Feedback type="invalid">
          {errors.startDate}
        </Form.Control.Feedback>
      </Form.Group>

      {/* 終了日 */}
      <Form.Group className="mb-3">
        <Form.Label>終了日 <span className="text-danger">*</span></Form.Label>
        <Form.Control
          type="date"
          name="endDate"
          value={formData.endDate}
          onChange={handleChange}
          isInvalid={!!errors.endDate}
        />
        <Form.Control.Feedback type="invalid">
          {errors.endDate}
        </Form.Control.Feedback>
      </Form.Group>

      {/* 理由 */}
      <Form.Group className="mb-3">
        <Form.Label>理由 <span className="text-danger">*</span></Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          name="reason"
          value={formData.reason}
          onChange={handleChange}
          isInvalid={!!errors.reason}
          maxLength={500}
          placeholder="休暇申請の理由を入力してください"
        />
        <Form.Control.Feedback type="invalid">
          {errors.reason}
        </Form.Control.Feedback>
        <Form.Text className="text-muted">
          {formData.reason.length}/500文字
        </Form.Text>
      </Form.Group>

      {/* 申請ボタン */}
      <div className="d-grid">
        <Button 
          type="submit" 
          variant="primary" 
          disabled={submitting}
        >
          {submitting ? '申請中...' : '申請'}
        </Button>
      </div>
    </Form>
  );
};

export default LeaveRequestForm;
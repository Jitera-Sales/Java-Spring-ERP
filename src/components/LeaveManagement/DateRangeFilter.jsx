import React, { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';

/**
 * 期間検索フィルターコンポーネント
 */
const DateRangeFilter = ({ onFilter, onError }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState({});

  /**
   * バリデーション実行
   */
  const validateDates = () => {
    const newErrors = {};

    if (!startDate) {
      newErrors.startDate = '開始日を選択してください';
    }

    if (!endDate) {
      newErrors.endDate = '終了日を選択してください';
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (start > end) {
        newErrors.dateRange = '開始日は終了日より前の日付を選択してください';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * 検索実行ハンドラ
   */
  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!validateDates()) {
      return;
    }

    try {
      onFilter(startDate, endDate);
    } catch (error) {
      onError('期間検索に失敗しました。');
    }
  };

  /**
   * フィルタークリアハンドラ
   */
  const handleClear = () => {
    setStartDate('');
    setEndDate('');
    setErrors({});
    // 空の期間で検索を実行（全件表示）
    onFilter('', '');
  };

  /**
   * 入力値変更ハンドラ
   */
  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
    if (errors.startDate || errors.dateRange) {
      setErrors(prev => ({
        ...prev,
        startDate: '',
        dateRange: ''
      }));
    }
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
    if (errors.endDate || errors.dateRange) {
      setErrors(prev => ({
        ...prev,
        endDate: '',
        dateRange: ''
      }));
    }
  };

  return (
    <Form onSubmit={handleSearch}>
      {/* 相関エラー表示 */}
      {errors.dateRange && (
        <div className="alert alert-danger mb-3">
          {errors.dateRange}
        </div>
      )}

      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>開始日</Form.Label>
            <Form.Control
              type="date"
              value={startDate}
              onChange={handleStartDateChange}
              isInvalid={!!errors.startDate}
            />
            <Form.Control.Feedback type="invalid">
              {errors.startDate}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>終了日</Form.Label>
            <Form.Control
              type="date"
              value={endDate}
              onChange={handleEndDateChange}
              isInvalid={!!errors.endDate}
            />
            <Form.Control.Feedback type="invalid">
              {errors.endDate}
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col>
          <div className="d-flex gap-2">
            <Button type="submit" variant="primary" className="flex-fill">
              検索
            </Button>
            <Button 
              type="button" 
              variant="outline-secondary" 
              onClick={handleClear}
              className="flex-fill"
            >
              クリア
            </Button>
          </div>
        </Col>
      </Row>
    </Form>
  );
};

export default DateRangeFilter;
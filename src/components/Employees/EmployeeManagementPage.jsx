import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Row,
  Spinner,
  Table
} from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';
import { employeeService } from '../../services/employeeService';
import './EmployeeManagement.css';

const PAGE_SIZE = 10;
const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  role: 'EMPLOYEE',
  departmentId: '',
  baseSalary: '',
  bonus: '',
  deduction: '',
  performanceRating: '',
  password: '',
  active: true
};

const getErrorMessage = (error) =>
  error.response?.data?.message || error.response?.data?.error || '処理に失敗しました。時間をおいて再度お試しください。';

const EmployeeManagementPage = () => {
  const { user } = useAuth();
  const canManage = ['ADMIN', 'HR'].includes(user?.role);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [query, setQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const loadData = useCallback(async () => {
    if (!canManage) {
      setLoading(false);
      setError('従業員一覧を閲覧する権限がありません。');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const employeeData = await employeeService.getEmployees();
      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      if (canManage) {
        const departmentData = await employeeService.getDepartments();
        setDepartments(Array.isArray(departmentData) ? departmentData : []);
      }
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredEmployees = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesQuery = !normalizedQuery || [employee.name, employee.email, employee.phone]
        .some((value) => String(value || '').toLowerCase().includes(normalizedQuery));
      const matchesDepartment = !departmentFilter || String(employee.departmentId) === departmentFilter;
      const matchesRole = !roleFilter || employee.role === roleFilter;
      return matchesQuery && matchesDepartment && matchesRole;
    });
  }, [employees, query, departmentFilter, roleFilter]);

  const pageCount = Math.ceil(filteredEmployees.length / PAGE_SIZE);
  const visibleEmployees = filteredEmployees.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  useEffect(() => {
    setPage(0);
  }, [query, departmentFilter, roleFilter]);

  const openProfile = (employee) => {
    setEditing(false);
    setSelectedEmployee(employee);
    setShowModal(true);
  };

  const openCreateForm = () => {
    setEditing(true);
    setSelectedEmployee(null);
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditForm = (employee) => {
    setEditing(true);
    setSelectedEmployee(employee);
    setFormData({
      name: employee.name || '',
      email: employee.email || '',
      phone: employee.phone || '',
      role: employee.role || 'EMPLOYEE',
      departmentId: employee.departmentId ? String(employee.departmentId) : '',
      baseSalary: employee.baseSalary ?? '',
      bonus: employee.bonus ?? '',
      deduction: employee.deduction ?? '',
      performanceRating: employee.performanceRating ?? '',
      password: '',
      active: employee.active ?? true
    });
    setShowModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    const payload = {
      ...formData,
      departmentId: formData.departmentId ? Number(formData.departmentId) : null,
      baseSalary: formData.baseSalary === '' ? null : Number(formData.baseSalary),
      bonus: formData.bonus === '' ? null : Number(formData.bonus),
      deduction: formData.deduction === '' ? null : Number(formData.deduction),
      performanceRating: formData.performanceRating === '' ? null : formData.performanceRating
    };
    if (!payload.password) delete payload.password;
    try {
      if (selectedEmployee) {
        await employeeService.updateEmployee(selectedEmployee.id, payload);
        setSuccess('従業員情報を更新しました。');
      } else {
        await employeeService.createEmployee(payload);
        setSuccess('従業員を登録しました。');
      }
      setShowModal(false);
      await loadData();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (employee) => {
    setActionId(employee.id);
    setError('');
    setSuccess('');
    try {
      await employeeService.toggleStatus(employee.id);
      setSuccess(`${employee.name}さんのステータスを更新しました。`);
      await loadData();
    } catch (actionError) {
      setError(getErrorMessage(actionError));
    } finally {
      setActionId(null);
    }
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  return (
    <Container fluid className="employee-page">
      <div className="employee-page-heading">
        <div>
          <p className="employee-eyebrow">PEOPLE DIRECTORY</p>
          <h1>従業員管理</h1>
          <p className="text-muted mb-0">従業員のプロフィールと所属情報を確認できます。</p>
        </div>
        {canManage && <Button onClick={openCreateForm}>＋ 従業員を追加</Button>}
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

      <Card className="employee-directory-card">
        <Card.Body>
          <div className="employee-toolbar">
            <Form.Control
              className="employee-search"
              type="search"
              aria-label="従業員を検索"
              placeholder="名前・メール・電話番号で検索"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {canManage && (
              <>
                <Form.Select aria-label="部門で絞り込み" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
                  <option value="">すべての部門</option>
                  {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
                </Form.Select>
                <Form.Select aria-label="役割で絞り込み" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                  <option value="">すべての役割</option>
                  {['ADMIN', 'HR', 'FINANCE', 'INVENTORY', 'EMPLOYEE'].map((role) => <option key={role} value={role}>{role}</option>)}
                </Form.Select>
              </>
            )}
            <span className="employee-count">{filteredEmployees.length} 名</span>
          </div>

          {loading ? (
            <div className="employee-loading"><Spinner animation="border" role="status"><span className="visually-hidden">読み込み中</span></Spinner></div>
          ) : (
            <>
              <div className="table-responsive">
                <Table hover className="employee-table align-middle mb-0">
                  <thead><tr><th>従業員</th><th>部門</th><th>役割</th><th>電話番号</th><th>ステータス</th><th className="text-end">操作</th></tr></thead>
                  <tbody>
                    {visibleEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <button type="button" className="employee-name-button" onClick={() => openProfile(employee)}>
                            <span className="employee-avatar">{(employee.name || '?').slice(0, 1)}</span>
                            <span><strong>{employee.name}</strong><small>{employee.email}</small></span>
                          </button>
                        </td>
                        <td>{employee.departmentName || '—'}</td>
                        <td><Badge bg="light" text="dark" className="role-badge">{employee.role || '—'}</Badge></td>
                        <td>{employee.phone || '—'}</td>
                        <td><Badge bg={employee.active ? 'success' : 'secondary'}>{employee.active ? '在籍' : '無効'}</Badge></td>
                        <td>
                          <div className="employee-actions">
                            <Button variant="outline-primary" size="sm" onClick={() => openProfile(employee)}>詳細</Button>
                            {canManage && <Button variant="outline-secondary" size="sm" onClick={() => openEditForm(employee)}>編集</Button>}
                            {canManage && <Button variant={employee.active ? 'outline-danger' : 'outline-success'} size="sm" disabled={actionId === employee.id} onClick={() => handleToggleStatus(employee)}>{actionId === employee.id ? '処理中…' : employee.active ? '無効化' : '有効化'}</Button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {visibleEmployees.length === 0 && <tr><td colSpan="6" className="employee-empty">{employees.length ? '条件に一致する従業員がいません。' : '従業員情報がありません。'}</td></tr>}
                  </tbody>
                </Table>
              </div>
              {pageCount > 1 && (
                <div className="employee-pagination">
                  <Button variant="outline-secondary" size="sm" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>前へ</Button>
                  <span>{page + 1} / {pageCount}</span>
                  <Button variant="outline-secondary" size="sm" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => current + 1)}>次へ</Button>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>{selectedEmployee ? (editing ? '従業員情報を編集' : '従業員プロフィール') : '従業員を追加'}</Modal.Title>
        </Modal.Header>
        {selectedEmployee && !editing ? (
          <Modal.Body>
            <div className="profile-summary"><span className="employee-avatar employee-avatar-large">{(selectedEmployee.name || '?').slice(0, 1)}</span><div><h4>{selectedEmployee.name}</h4><span className="text-muted">{selectedEmployee.role}</span></div></div>
            <Row className="profile-fields">
              <Col md={6}><small>メールアドレス</small><p>{selectedEmployee.email || '—'}</p></Col>
              <Col md={6}><small>電話番号</small><p>{selectedEmployee.phone || '—'}</p></Col>
              <Col md={6}><small>部門</small><p>{selectedEmployee.departmentName || '—'}</p></Col>
              <Col md={6}><small>在籍状況</small><p>{selectedEmployee.active ? '在籍' : '無効'}</p></Col>
              <Col md={4}><small>基本給</small><p>{selectedEmployee.baseSalary ?? '—'}</p></Col>
              <Col md={4}><small>賞与</small><p>{selectedEmployee.bonus ?? '—'}</p></Col>
              <Col md={4}><small>控除</small><p>{selectedEmployee.deduction ?? '—'}</p></Col>
              <Col md={6}><small>評価</small><p>{selectedEmployee.performanceRating ?? '—'}</p></Col>
            </Row>
          </Modal.Body>
        ) : (
          <Form onSubmit={handleSave}>
            <Modal.Body>
              {selectedEmployee && <Alert variant="info">従業員ID: {selectedEmployee.id}　|　部門: {selectedEmployee.departmentName || '—'}</Alert>}
              <Row>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>氏名 *</Form.Label><Form.Control name="name" value={formData.name} onChange={updateForm} required maxLength={100} /></Form.Group></Col>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>メールアドレス *</Form.Label><Form.Control type="email" name="email" value={formData.email} onChange={updateForm} required /></Form.Group></Col>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>電話番号 *</Form.Label><Form.Control name="phone" value={formData.phone} onChange={updateForm} required /></Form.Group></Col>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>部門 *</Form.Label><Form.Select name="departmentId" value={formData.departmentId} onChange={updateForm} required><option value="">部門を選択</option>{departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</Form.Select></Form.Group></Col>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>役割 *</Form.Label><Form.Select name="role" value={formData.role} onChange={updateForm} required>{['ADMIN', 'HR', 'FINANCE', 'INVENTORY', 'EMPLOYEE'].map((role) => <option key={role} value={role}>{role}</option>)}</Form.Select></Form.Group></Col>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>{selectedEmployee ? 'パスワード変更（任意）' : '初期パスワード *'}</Form.Label><Form.Control type="password" name="password" value={formData.password} onChange={updateForm} required={!selectedEmployee} autoComplete="new-password" /></Form.Group></Col>
                <Col md={4}><Form.Group className="mb-3"><Form.Label>基本給</Form.Label><Form.Control type="number" min="0" step="0.01" name="baseSalary" value={formData.baseSalary} onChange={updateForm} /></Form.Group></Col>
                <Col md={4}><Form.Group className="mb-3"><Form.Label>賞与</Form.Label><Form.Control type="number" min="0" step="0.01" name="bonus" value={formData.bonus} onChange={updateForm} /></Form.Group></Col>
                <Col md={4}><Form.Group className="mb-3"><Form.Label>控除</Form.Label><Form.Control type="number" min="0" step="0.01" name="deduction" value={formData.deduction} onChange={updateForm} /></Form.Group></Col>
                <Col md={6}><Form.Group className="mb-3"><Form.Label>評価</Form.Label><Form.Control type="number" min="0" step="0.1" name="performanceRating" value={formData.performanceRating} onChange={updateForm} /></Form.Group></Col>
                {selectedEmployee && <Col md={6}><Form.Group className="mb-3"><Form.Label>ステータス</Form.Label><Form.Select name="active" value={String(formData.active)} onChange={(event) => setFormData((current) => ({ ...current, active: event.target.value === 'true' }))}><option value="true">在籍</option><option value="false">無効</option></Form.Select></Form.Group></Col>}
              </Row>
            </Modal.Body>
            <Modal.Footer><Button variant="secondary" onClick={() => setShowModal(false)}>キャンセル</Button><Button type="submit" disabled={saving}>{saving ? '保存中…' : '保存'}</Button></Modal.Footer>
          </Form>
        )}
        {selectedEmployee && !editing && <Modal.Footer><Button variant="secondary" onClick={() => setShowModal(false)}>閉じる</Button>{canManage && <Button onClick={() => openEditForm(selectedEmployee)}>編集</Button>}</Modal.Footer>}
      </Modal>
    </Container>
  );
};

export default EmployeeManagementPage;

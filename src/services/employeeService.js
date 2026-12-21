import axios from 'axios';

const API_URL = '/api/employees';

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('authToken')}`
  }
});

export const employeeService = {
  async getEmployees() {
    const response = await axios.get(API_URL, getAuthConfig());
    return response.data;
  },

  async getDepartments() {
    const response = await axios.get('/api/departments', getAuthConfig());
    return response.data;
  },

  async createEmployee(employee) {
    const response = await axios.post(API_URL, employee, getAuthConfig());
    return response.data;
  },

  async updateEmployee(id, employee) {
    const response = await axios.put(`${API_URL}/${id}`, employee, getAuthConfig());
    return response.data;
  },

  async toggleStatus(id) {
    const response = await axios.put(`${API_URL}/${id}/toggle-status`, {}, getAuthConfig());
    return response.data;
  }
};

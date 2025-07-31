<changes><change><info>残りのAPIメソッドを追加</info><content>}

  /**
   * 自分の休暇申請一覧取得（従業員用）
   * GET /api/leaves/my
   */
  async getMyLeaves(page = 0, size = 10) {
    try {
      const response = await this.api.get('/my', {
        params: { page, size }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching my leaves:', error);
      throw error;
    }
  }

  /**
   * 全休暇申請一覧取得（HR/Admin用）
   * GET /api/leaves
   */
  async getAllLeaves(page = 0, size = 10) {
    try {
      const response = await this.api.get('', {
        params: { page, size }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching all leaves:', error);
      throw error;
    }
  }

  /**
   * 期間指定での休暇申請取得
   * GET /api/leaves/search
   */
  async getLeavesByDateRange(startDate, endDate, page = 0, size = 10) {
    try {
      const params = { page, size };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await this.api.get('/search', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching leaves by date range:', error);
      throw error;
    }
  }

  /**
   * 特定の休暇申請詳細取得
   * GET /api/leaves/{id}
   */
  async getLeaveById(leaveId) {
    try {
      const response = await this.api.get(`/${leaveId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching leave by ID:', error);
      throw error;
    }
  }

  /**
   * 休暇申請削除（申請者のみ、承認待ち状態のみ）
   * DELETE /api/leaves/{id}
   */
  async deleteLeaveRequest(leaveId) {
    try {
      await this.api.delete(`/${leaveId}`);
      return true;
    } catch (error) {
      console.error('Error deleting leave request:', error);
      throw error;
    }
  }

  /**
   * 従業員の休暇残日数取得
   * GET /api/leaves/balance/{employeeId}
   */
  async getLeaveBalance(employeeId) {
    try {
      const response = await this.api.get(`/balance/${employeeId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching leave balance:', error);
      throw error;
    }
  }
}

// シングルトンインスタンスをエクスポート
export const leaveService = new LeaveService();</content></change>
          </changes>
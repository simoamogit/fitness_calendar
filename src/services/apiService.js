// frontend/src/services/apiService.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log(`🔄 API Request: ${options.method || 'GET'} ${url}`);
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(`✅ API Response: ${url}`, data);
      return data;
    } catch (error) {
      console.error('❌ API Request Error:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Routine endpoints
  async getRoutines(year, month) {
    return this.request(`/routines/${year}/${month}`);
  }

  async createRoutine(routineData) {
    return this.request('/routines', {
      method: 'POST',
      body: JSON.stringify(routineData),
    });
  }

  async toggleRoutineCompletion(routineId) {
    return this.request(`/routines/${routineId}/toggle`, {
      method: 'PATCH',
    });
  }

  async deleteRoutine(routineId) {
    return this.request(`/routines/${routineId}`, {
      method: 'DELETE',
    });
  }

  // Statistiche
  async getMonthlyStats(year, month) {
    return this.request(`/stats/${year}/${month}`);
  }
}

const apiService = new ApiService();
export default apiService;
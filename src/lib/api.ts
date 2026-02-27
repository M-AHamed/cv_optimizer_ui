import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, null, {
            params: { refresh_token: refreshToken },
          });
          const { access_token, refresh_token: newRefreshToken } = response.data;
          localStorage.setItem('access_token', access_token);
          localStorage.setItem('refresh_token', newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: { email: string; password: string; full_name?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', null, { params: { refresh_token: refreshToken } }),
};

export const usersAPI = {
  getMe: () => api.get('/users/me'),
  getSettings: () => api.get('/users/me/settings'),
  updateSettings: (data: {
    openai_key?: string;
    anthropic_key?: string;
    azure_api_key?: string;
    azure_endpoint?: string;
    azure_deployment?: string;
    ollama_url?: string;
    default_provider?: string;
  }) => api.put('/users/me/settings', data),
  getUsage: () => api.get('/users/me/usage'),
};

export const cvAPI = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/cv/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  list: () => api.get('/cv/list'),
  delete: (id: number) => api.delete(`/cv/${id}`),
  getProfile: () => api.get('/cv/profile'),
  updateProfile: (data: {
    summary?: string;
    skills?: string[];
    experience?: any[];
    education?: any[];
    projects?: any[];
  }) => api.put('/cv/profile', data),
};

export const agentAPI = {
  chat: (message: string, conversationId?: number) =>
    api.post('/agent/chat', { message, conversation_id: conversationId }),
  getConversations: () => api.get('/agent/chat'),
  getConversation: (id: number) => api.get(`/agent/chat/${id}`),
  tailorCV: (jobDescription: string) =>
    api.post('/agent/tailor', { job_description: jobDescription }),
  listTailored: () => api.get('/agent/tailor'),
  exportPDF: (id: number) => 
    api.get(`/agent/tailor/${id}/export`, { responseType: 'blob' }),
};

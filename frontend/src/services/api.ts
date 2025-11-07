// API Base URL - adjust based on your backend configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// API Response type
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any[];
}

// Generic fetch wrapper
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  requireAuth: boolean = true
): Promise<ApiResponse<T>> {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(requireAuth && token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// Auth API
export const authAPI = {
  sendRegistrationOTP: async (email: string) => {
    const response = await apiRequest<{ message: string }>('/auth/send-registration-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }, false);
    return response;
  },

  register: async (userData: {
    email: string;
    password: string;
    role: 'patient' | 'doctor';
    otp: string;
    doctorIds?: string[];
    [key: string]: any;
  }) => {
    const response = await apiRequest<{
      id: string;
      email: string;
      role: string;
      token: string;
      doctorLinksRequested?: number;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }, false);
    return response;
  },

  sendLoginOTP: async (email: string, password: string) => {
    const response = await apiRequest<{ message: string }>('/auth/send-login-otp', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false);
    return response;
  },

  login: async (email: string, password: string, otp: string) => {
    const response = await apiRequest<{
      id: string;
      email: string;
      role: string;
      fullName?: string;
      token: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, otp }),
    }, false);
    return response;
  },

  forgotPassword: async (email: string) => {
    const response = await apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }, false);
    return response;
  },

  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const response = await apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    }, false);
    return response;
  },

  getMe: async () => {
    const response = await apiRequest<any>('/auth/me', {
      method: 'GET',
    });
    return response;
  },
};

// BP Readings API
export const bpReadingsAPI = {
  create: async (reading: {
    systolic: number;
    diastolic: number;
    heartRate: number;
    source?: 'manual' | 'iot';
    notes?: string;
    timeSlot?: string;
  }) => {
    const response = await apiRequest<any>('/bp-readings', {
      method: 'POST',
      body: JSON.stringify(reading),
    });
    return response;
  },

  getDailyStatus: async () => {
    const response = await apiRequest<any>('/bp-readings/daily-status', {
      method: 'GET',
    });
    return response;
  },

  getAll: async (params?: {
    startDate?: string;
    endDate?: string;
    limit?: number;
    patientId?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.startDate) queryParams.append('startDate', params.startDate);
    if (params?.endDate) queryParams.append('endDate', params.endDate);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.patientId) queryParams.append('patientId', params.patientId);
    
    const query = queryParams.toString();
    const response = await apiRequest<any>(
      `/bp-readings${query ? `?${query}` : ''}`,
      { method: 'GET' }
    );
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest<any>(`/bp-readings/${id}`, {
      method: 'GET',
    });
    return response;
  },

  update: async (id: string, reading: {
    systolic?: number;
    diastolic?: number;
    heartRate?: number;
    notes?: string;
  }) => {
    const response = await apiRequest<any>(`/bp-readings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reading),
    });
    return response;
  },

  delete: async (id: string) => {
    const response = await apiRequest<any>(`/bp-readings/${id}`, {
      method: 'DELETE',
    });
    return response;
  },

  getTrend: async (patientId?: string) => {
    const query = patientId ? `?patientId=${patientId}` : '';
    const response = await apiRequest<any>(`/bp-readings/trend${query}`, {
      method: 'GET',
    });
    return response;
  },
};

// Chatbot API
export const chatbotAPI = {
  sendMessage: async (message: string) => {
    const response = await apiRequest<{
      userMessage: any;
      assistantMessage: any;
    }>('/chatbot/message', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
    return response;
  },

  getHistory: async (limit?: number) => {
    const query = limit ? `?limit=${limit}` : '';
    const response = await apiRequest<any[]>(`/chatbot/history${query}`, {
      method: 'GET',
    });
    return response;
  },

  clearHistory: async () => {
    const response = await apiRequest<any>('/chatbot/history', {
      method: 'DELETE',
    });
    return response;
  },
};

// Medical History API
export const medicalHistoryAPI = {
  create: async (record: {
    type: 'condition' | 'medication' | 'allergy' | 'surgery';
    title: string;
    description: string;
    status?: 'active' | 'resolved' | 'ongoing';
    date?: string;
  }) => {
    const response = await apiRequest<any>('/medical-history', {
      method: 'POST',
      body: JSON.stringify(record),
    });
    return response;
  },

  getAll: async (params?: {
    type?: string;
    status?: string;
    patientId?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.type) queryParams.append('type', params.type);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.patientId) queryParams.append('patientId', params.patientId);
    
    const query = queryParams.toString();
    const response = await apiRequest<any>(
      `/medical-history${query ? `?${query}` : ''}`,
      { method: 'GET' }
    );
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest<any>(`/medical-history/${id}`, {
      method: 'GET',
    });
    return response;
  },

  update: async (id: string, record: {
    type?: 'condition' | 'medication' | 'allergy' | 'surgery';
    title?: string;
    description?: string;
    status?: 'active' | 'resolved' | 'ongoing';
    date?: string;
  }) => {
    const response = await apiRequest<any>(`/medical-history/${id}`, {
      method: 'PUT',
      body: JSON.stringify(record),
    });
    return response;
  },

  delete: async (id: string) => {
    const response = await apiRequest<any>(`/medical-history/${id}`, {
      method: 'DELETE',
    });
    return response;
  },
};

// Recommendations API
export const recommendationsAPI = {
  generate: async (assignedDoctorIds?: string[]) => {
    const response = await apiRequest<any>('/recommendations/generate', {
      method: 'POST',
      body: JSON.stringify({ assignedDoctorIds }),
    });
    return response;
  },

  getAll: async (params?: {
    status?: string;
    patientId?: string;
    assignedToMe?: boolean;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.patientId) queryParams.append('patientId', params.patientId);
    if (params?.assignedToMe) queryParams.append('assignedToMe', 'true');
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    const response = await apiRequest<any[]>(
      `/recommendations${query ? `?${query}` : ''}`,
      { method: 'GET' }
    );
    return response;
  },

  getPending: async () => {
    const response = await apiRequest<any[]>('/recommendations/pending', {
      method: 'GET',
    });
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest<any>(`/recommendations/${id}`, {
      method: 'GET',
    });
    return response;
  },

  approve: async (id: string, doctorNotes?: string) => {
    const response = await apiRequest<any>(`/recommendations/${id}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ doctorNotes }),
    });
    return response;
  },

  reject: async (id: string, doctorNotes: string) => {
    const response = await apiRequest<any>(`/recommendations/${id}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ doctorNotes }),
    });
    return response;
  },

  modify: async (id: string, doctorNotes: string, medications?: any[]) => {
    const response = await apiRequest<any>(`/recommendations/${id}/modify`, {
      method: 'PUT',
      body: JSON.stringify({ doctorNotes, medications }),
    });
    return response;
  },

  assign: async (id: string, doctorIds: string[]) => {
    const response = await apiRequest<any>(`/recommendations/${id}/assign`, {
      method: 'POST',
      body: JSON.stringify({ doctorIds }),
    });
    return response;
  },

  selectMedications: async (id: string, selectedMedications: any[], doctorIds?: string[]) => {
    const response = await apiRequest<any>(`/recommendations/${id}/select-medications`, {
      method: 'PUT',
      body: JSON.stringify({ selectedMedications, doctorIds }),
    });
    return response;
  },
};

// Users API
export const usersAPI = {
  // Public endpoint - no auth required
  getDoctors: async () => {
    const response = await apiRequest<any[]>('/users/doctors', {
      method: 'GET',
    }, false); // false = no auth required
    return response;
  },

  getMe: async () => {
    const response = await apiRequest<any>('/users/me', {
      method: 'GET',
    });
    return response;
  },

  updateMe: async (userData: any) => {
    const response = await apiRequest<any>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    return response;
  },

  getPatients: async () => {
    const response = await apiRequest<any[]>('/users/patients', {
      method: 'GET',
    });
    return response;
  },

  getPatientById: async (id: string) => {
    const response = await apiRequest<any>(`/users/patients/${id}`, {
      method: 'GET',
    });
    return response;
  },

  requestDoctors: async (doctorIds: string[]) => {
    const response = await apiRequest<any>('/users/doctor-requests', {
      method: 'POST',
      body: JSON.stringify({ doctorIds }),
    });
    return response;
  },

  getMyDoctors: async () => {
    const response = await apiRequest<{
      approved: any[];
      requested: any[];
      declined: any[];
    }>('/users/my-doctors', {
      method: 'GET',
    });
    return response;
  },
};

// Doctor Dashboard API
export const doctorDashboardAPI = {
  getStats: async () => {
    const response = await apiRequest<{
      pendingReviews: number;
      approvedToday: number;
      modifiedToday: number;
      totalPatients: number;
    }>('/doctor-dashboard/stats', {
      method: 'GET',
    });
    return response;
  },

  getPatientOverview: async (patientId: string) => {
    const response = await apiRequest<{
      patient: any;
      bpStats: any;
      recommendations: any;
    }>(`/doctor-dashboard/patient-overview/${patientId}`, {
      method: 'GET',
    });
    return response;
  },

  getRequests: async () => {
    const response = await apiRequest<any[]>('/doctor-dashboard/requests', {
      method: 'GET',
    });
    return response;
  },

  acceptRequest: async (requestId: string) => {
    const response = await apiRequest<any>(`/doctor-dashboard/requests/${requestId}/accept`, {
      method: 'PUT',
    });
    return response;
  },

  declineRequest: async (requestId: string) => {
    const response = await apiRequest<any>(`/doctor-dashboard/requests/${requestId}/decline`, {
      method: 'PUT',
    });
    return response;
  },

  getAssignedPatients: async () => {
    const response = await apiRequest<any[]>('/doctor-dashboard/assigned-patients', {
      method: 'GET',
    });
    return response;
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    const response = await apiRequest<{ message: string; timestamp: string }>('/health', {
      method: 'GET',
    });
    return response;
  },
};


export const API_BASE_URL = import.meta.env.VITE_BACKEND_URL
  ? `${import.meta.env.VITE_BACKEND_URL.replace(/\/$/, '')}/api`
  : (typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:5000/api'
      : 'https://tvk-marappalam-api.onrender.com/api');

export const BACKEND_URL = API_BASE_URL.replace(/\/api$/, '');

const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('tvk_admin_token');
  const headers = {};
  if (API_BASE_URL.includes('loca.lt')) {
    headers['Bypass-Tunnel-Reminder'] = 'true';
  }
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Public news
  getNews: async () => {
    const res = await fetch(`${API_BASE_URL}/news`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch news');
    return res.json();
  },

  // Public events
  getEvents: async () => {
    const res = await fetch(`${API_BASE_URL}/events`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch events');
    return res.json();
  },

  // Public leadership
  getLeaders: async () => {
    const res = await fetch(`${API_BASE_URL}/leaders`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch leadership');
    return res.json();
  },

  // Track complaint
  getComplaintStatus: async (id) => {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}`, { headers: getHeaders() });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to retrieve complaint');
    }
    return res.json();
  },

  // File complaint
  fileComplaint: async (formData) => {
    const res = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      headers: getHeaders(true), // Multer handles boundaries, so don't set Content-Type manually
      body: formData
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to submit complaint');
    }
    return res.json();
  },

  // Admin login
  adminLogin: async (username, password) => {
    const res = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Invalid credentials');
    }
    const data = await res.json();
    localStorage.setItem('tvk_admin_token', data.token);
    return data;
  },

  // Admin register
  adminRegister: async (username, password) => {
    const res = await fetch(`${API_BASE_URL}/admin/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to register account');
    }
    const data = await res.json();
    localStorage.setItem('tvk_admin_token', data.token);
    return data;
  },

  // Admin get complaints
  adminGetComplaints: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/complaints`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Unauthorized or failed to fetch complaints');
    return res.json();
  },

  // Admin update complaint
  adminUpdateComplaint: async (id, status, remarks) => {
    const res = await fetch(`${API_BASE_URL}/admin/complaints/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status, remarks })
    });
    if (!res.ok) throw new Error('Failed to update complaint');
    return res.json();
  },

  // Admin delete complaint
  adminDeleteComplaint: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/complaints/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete complaint');
    return res.json();
  },

  // Admin stats
  adminGetStats: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch statistics');
    return res.json();
  },

  // Admin news management
  adminCreateNews: async (newsData) => {
    const res = await fetch(`${API_BASE_URL}/admin/news`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(newsData)
    });
    if (!res.ok) throw new Error('Failed to create news');
    return res.json();
  },

  adminUpdateNews: async (id, newsData) => {
    const res = await fetch(`${API_BASE_URL}/admin/news/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(newsData)
    });
    if (!res.ok) throw new Error('Failed to update news');
    return res.json();
  },

  adminDeleteNews: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/news/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete news');
    return res.json();
  },

  // Admin event management
  adminCreateEvent: async (eventData) => {
    const res = await fetch(`${API_BASE_URL}/admin/events`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(eventData)
    });
    if (!res.ok) throw new Error('Failed to create event');
    return res.json();
  },

  adminUpdateEvent: async (id, eventData) => {
    const res = await fetch(`${API_BASE_URL}/admin/events/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(eventData)
    });
    if (!res.ok) throw new Error('Failed to update event');
    return res.json();
  },

  adminDeleteEvent: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/events/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete event');
    return res.json();
  },

  // Admin Leadership management
  adminGetLeaders: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/leaders`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch leaders');
    return res.json();
  },

  adminCreateLeader: async (leaderData) => {
    const res = await fetch(`${API_BASE_URL}/admin/leaders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(leaderData)
    });
    if (!res.ok) throw new Error('Failed to create leader profile');
    return res.json();
  },

  adminUpdateLeader: async (id, leaderData) => {
    const res = await fetch(`${API_BASE_URL}/admin/leaders/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(leaderData)
    });
    if (!res.ok) throw new Error('Failed to update leader profile');
    return res.json();
  },

  adminDeleteLeader: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/leaders/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete leader profile');
    return res.json();
  },

  adminGetUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch admin users');
    return res.json();
  },

  adminCreateUser: async (userData) => {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || 'Failed to create user');
    }
    return res.json();
  },

  adminDeleteUser: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete user');
    return res.json();
  },

  adminGetCitizens: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/users/citizens`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch citizen users');
    return res.json();
  },

  adminDeleteCitizen: async (id) => {
    const res = await fetch(`${API_BASE_URL}/admin/users/citizens/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete citizen user');
    return res.json();
  }
};

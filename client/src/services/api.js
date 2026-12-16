const TOKEN_KEY = 'apexbuild_admin_token';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const publicApi = {
  getBootstrap: () => request('/api/public/bootstrap'),
  getSpamChallenge: () => request('/api/public/spam-challenge'),
  getProjects: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/public/projects${qs ? `?${qs}` : ''}`);
  },
  getProject: (idOrSlug) => request(`/api/public/projects/${encodeURIComponent(idOrSlug)}`),
  getServices: () => request('/api/public/services'),
  getService: (slug) => request(`/api/public/services/${encodeURIComponent(slug)}`),
  getJobs: () => request('/api/public/jobs'),
  submitInquiry: (payload) => request('/api/public/inquiries', { method: 'POST', body: payload }),
  calculateCost: (payload) => request('/api/public/calculator', { method: 'POST', body: payload }),
  applyForJob: (formData) => request('/api/public/careers/apply', { method: 'POST', body: formData }),
  registerVendor: (formData) => request('/api/public/vendors/register', { method: 'POST', body: formData }),
};

export const adminApi = {
  login: (credentials) => request('/api/admin/login', { method: 'POST', body: credentials }),
  me: () => request('/api/admin/me', { auth: true }),
  overview: () => request('/api/admin/overview', { auth: true }),
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/api/admin/upload-image', { method: 'POST', body: fd, auth: true });
  },
  getProjects: () => request('/api/admin/projects', { auth: true }),
  createProject: (data) => request('/api/admin/projects', { method: 'POST', body: data, auth: true }),
  updateProject: (id, data) => request(`/api/admin/projects/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteProject: (id) => request(`/api/admin/projects/${id}`, { method: 'DELETE', auth: true }),

  getServices: () => request('/api/admin/services', { auth: true }),
  createService: (data) => request('/api/admin/services', { method: 'POST', body: data, auth: true }),
  updateService: (id, data) => request(`/api/admin/services/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteService: (id) => request(`/api/admin/services/${id}`, { method: 'DELETE', auth: true }),

  getTestimonials: () => request('/api/admin/testimonials', { auth: true }),
  createTestimonial: (data) => request('/api/admin/testimonials', { method: 'POST', body: data, auth: true }),
  updateTestimonial: (id, data) => request(`/api/admin/testimonials/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteTestimonial: (id) => request(`/api/admin/testimonials/${id}`, { method: 'DELETE', auth: true }),

  getInquiries: () => request('/api/admin/inquiries', { auth: true }),
  updateInquiry: (id, data) => request(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: data, auth: true }),
  deleteInquiry: (id) => request(`/api/admin/inquiries/${id}`, { method: 'DELETE', auth: true }),

  getCalculatorLeads: () => request('/api/admin/calculator-leads', { auth: true }),
  updateCalculatorLead: (id, data) =>
    request(`/api/admin/calculator-leads/${id}`, { method: 'PATCH', body: data, auth: true }),

  getJobs: () => request('/api/admin/jobs', { auth: true }),
  createJob: (data) => request('/api/admin/jobs', { method: 'POST', body: data, auth: true }),
  updateJob: (id, data) => request(`/api/admin/jobs/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteJob: (id) => request(`/api/admin/jobs/${id}`, { method: 'DELETE', auth: true }),

  getApplications: () => request('/api/admin/applications', { auth: true }),
  updateApplication: (id, data) =>
    request(`/api/admin/applications/${id}`, { method: 'PATCH', body: data, auth: true }),

  getVendors: () => request('/api/admin/vendors', { auth: true }),
  updateVendor: (id, data) => request(`/api/admin/vendors/${id}`, { method: 'PATCH', body: data, auth: true }),

  getSettings: () => request('/api/admin/settings', { auth: true }),
  updateSettings: (data) => request('/api/admin/settings', { method: 'PUT', body: data, auth: true }),
  triggerBackup: () => request('/api/admin/backup', { method: 'POST', auth: true }),
};

const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('naita_admin_token');
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem('naita_admin_token', token);
  } else {
    localStorage.removeItem('naita_admin_token');
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'NAITA-Portal');

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      errMsg = data.error || errMsg;
    } catch {
      // ignore non-json error body
    }
    throw new Error(errMsg);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getHome: () => request<any>('/public/home'),
  getCategories: () => request<any[]>('/public/courses/categories'),
  getCourses: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<{ total: number; results: any[] }>(`/public/courses${qs}`);
  },
  getCourse: (id: string | number) => request<any>(`/public/courses/${id}`),
  getInstitutions: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<{ total: number; results: any[]; districts: any[] }>(`/public/institutions${qs}`);
  },
  getInstitution: (id: string | number) => request<any>(`/public/institutions/${id}`),
  getGovernance: () => request<{ profiles: any[]; departments: any[] }>('/public/governance'),
  getAbout: () => request<{ settings: any; annualReports: any[] }>('/public/about'),
  getNews: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<{ posts: any[]; events: any[]; advertisements: any[] }>(`/public/news${qs}`);
  },
  getNewsArticle: (slug: string) => request<any>(`/public/news/${encodeURIComponent(slug)}`),
  getDownloads: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<{ total: number; results: any[] }>(`/public/downloads${qs}`);
  },
  getCareers: () => request<{ opportunities: any[]; partners: any[] }>('/public/careers'),
  getFaqs: () => request<any[]>('/public/faqs'),
  getTranslations: () => request<Record<string, Record<string, string>>>('/public/translations'),

  aiRecommend: (payload: { query: string; lang: string; education?: string; district?: string; history?: { role: string; text: string }[] }) =>
    request<any>('/ai/recommend', { method: 'POST', body: JSON.stringify(payload) }),

  submitApplication: (formData: FormData) =>
    request<any>('/applications', { method: 'POST', body: formData }),
  trackApplication: (referenceNumber: string, verificationValue: string) =>
    request<any>('/applications/track', {
      method: 'POST',
      body: JSON.stringify({ referenceNumber, verificationValue }),
    }),
  getApplicationPdfUrl: (referenceNumber: string, token: string, inline = false) =>
    `${API_BASE}/applications/${encodeURIComponent(referenceNumber)}/pdf?token=${encodeURIComponent(token)}${inline ? '&inline=1' : ''}`,
  submitContactInquiry: (payload: Record<string, any>) =>
    request<any>('/inquiries/contact', { method: 'POST', body: JSON.stringify(payload) }),
  submitPartnerInquiry: (payload: Record<string, any>) =>
    request<any>('/inquiries/partner', { method: 'POST', body: JSON.stringify(payload) }),

  login: (identifier: string, password: string) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: identifier, password }),
    }),
  getMe: () => request<{ user: any }>('/auth/me'),

  // Admin endpoints
  adminUploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return request<{ url: string; filename: string }>('/admin/upload-image', {
      method: 'POST',
      body: fd,
    });
  },
  adminOverview: () => request<any>('/admin/overview'),
  adminGetCourses: () => request<any[]>('/admin/courses'),
  adminCreateCourse: (payload: any) =>
    request<any>('/admin/courses', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateCourse: (id: number, payload: any) =>
    request<any>(`/admin/courses/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteCourse: (id: number) =>
    request<any>(`/admin/courses/${id}`, { method: 'DELETE' }),
  adminGetApplications: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`/admin/applications${qs}`);
  },
  adminCreateApplication: (payload: any) =>
    request<any>('/admin/applications', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateApplication: (id: number, payload: any) =>
    request<any>(`/admin/applications/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminUpdateApplicationStatus: (id: number, status: string, statusNotes: string) =>
    request<any>(`/admin/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, statusNotes }),
    }),
  adminGetDistrictManagers: () => request<any[]>('/admin/district-managers'),
  adminAssignApplication: (
    id: number,
    payload: {
      assignedDistrict: string;
      assignedInstitutionId?: number | null;
      assignedInstitutionName?: string;
      assignedManagerId?: number | null;
    }
  ) =>
    request<any>(`/admin/applications/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteApplication: (id: number) =>
    request<any>(`/admin/applications/${id}`, { method: 'DELETE' }),
  adminGetInstitutions: () => request<any[]>('/admin/institutions'),
  adminCreateInstitution: (payload: any) =>
    request<any>('/admin/institutions', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateInstitution: (id: number, payload: any) =>
    request<any>(`/admin/institutions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteInstitution: (id: number) =>
    request<any>(`/admin/institutions/${id}`, { method: 'DELETE' }),
  adminGetProfiles: () => request<any[]>('/admin/profiles'),
  adminCreateProfile: (payload: any) =>
    request<any>('/admin/profiles', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProfile: (id: number, payload: any) =>
    request<any>(`/admin/profiles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteProfile: (id: number) =>
    request<any>(`/admin/profiles/${id}`, { method: 'DELETE' }),
  adminGetNews: () => request<any[]>('/admin/news'),
  adminCreateNews: (payload: any) =>
    request<any>('/admin/news', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteNews: (id: number) =>
    request<any>(`/admin/news/${id}`, { method: 'DELETE' }),
  adminCreateDownload: (payload: any) =>
    request<any>('/admin/downloads', { method: 'POST', body: JSON.stringify(payload) }),
  adminGetInquiries: () => request<{ contactInquiries: any[]; partnerInquiries: any[] }>('/admin/inquiries'),
  adminUpsertTranslation: (lang: 'en' | 'si' | 'ta', nsKey: string, value: string) =>
    request<any>('/admin/translations', {
      method: 'POST',
      body: JSON.stringify({ lang, nsKey, value }),
    }),
  adminGetUsers: () =>
    request<{ users: any[]; roles: any[]; permissionAreas?: any[] }>('/admin/users'),
  adminGetRoles: () => request<{ roles: any[]; permissionAreas: any[] }>('/admin/roles'),
  adminCreateRole: (payload: { name: string; description: string; permissions: string[] }) =>
    request<any>('/admin/roles', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateRole: (id: string, payload: { description?: string; permissions: string[] }) =>
    request<any>(`/admin/roles/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteRole: (id: string) =>
    request<any>(`/admin/roles/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminCreateUser: (payload: any) =>
    request<any>('/admin/users', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateUser: (id: number, payload: any) =>
    request<any>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminDeleteUser: (id: number) =>
    request<any>(`/admin/users/${id}`, { method: 'DELETE' }),
  adminGetSetting: (key: string) => request<any>(`/admin/settings/${encodeURIComponent(key)}`),
  adminUpdateSetting: (key: string, payload: any) =>
    request<any>(`/admin/settings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminGetAuditLogs: () => request<any[]>('/admin/audit-logs'),
};

// Shared API Client for Ethio Microcredit Providers S.C

export class ApiError extends Error {
  constructor(message, status = 500, code = 'API_ERROR', retryAfterSeconds = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error || `Request failed with status ${response.status}`,
      response.status,
      payload?.code || 'HTTP_ERROR',
      payload?.retryAfterSeconds ?? null
    );
  }

  return payload;
}

export async function fetchStaffSession() {
  return apiRequest('/api/v1/auth/me');
}

export async function setupInitialAdmin(payload) {
  return apiRequest('/api/v1/auth/setup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginStaff(credentials) {
  return apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export async function logoutStaff() {
  return apiRequest('/api/v1/auth/logout', {
    method: 'POST',
  });
}

export async function fetchStaffUsers() {
  const res = await apiRequest('/api/v1/auth/users');
  return res.data || [];
}

export async function createStaffUser(payload) {
  return apiRequest('/api/v1/auth/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

function buildFilterQuery(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.search) params.set('search', filters.search);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export async function fetchLoanApplications(filters = {}) {
  const res = await apiRequest(`/api/v1/loan-applications${buildFilterQuery(filters)}`);
  return res.data || [];
}

export async function fetchLoanApplicationByRef(refId) {
  const res = await apiRequest(`/api/v1/loan-applications/${encodeURIComponent(refId.trim())}`);
  return res.data || null;
}

export async function createLoanApplication(application) {
  return apiRequest('/api/v1/loan-applications', {
    method: 'POST',
    body: JSON.stringify(application),
  });
}

export async function patchLoanApplicationStatus(refId, status, notes = '') {
  return apiRequest(`/api/v1/loan-applications/${encodeURIComponent(refId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  });
}

export async function fetchInquiries(filters = {}) {
  const res = await apiRequest(`/api/v1/inquiries${buildFilterQuery(filters)}`);
  return res.data || [];
}

export async function patchInquiryStatus(ticketId, status, notes = '') {
  return apiRequest(`/api/v1/inquiries/${encodeURIComponent(ticketId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  });
}

export async function submitContactInquiry(inquiry) {
  return apiRequest('/api/v1/inquiries', {
    method: 'POST',
    body: JSON.stringify(inquiry),
  });
}

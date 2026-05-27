// ================================================================
// CredPal — API Service Layer
// Connects to your XAMPP backend at localhost
// ================================================================

// Change this to your machine's local IP if testing on a real device
// e.g. 'http://192.168.1.100/credpal'
export const API_BASE = 'http://10.30.162.100:3000/credpal';
// export const API_BASE = 'http://localhost/credpal'; // iOS simulator

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
}

export function getToken() {
  return authToken;
}

async function request<T>(
  method: string,
  path: string,
  body?: object,
  isFormData = false
): Promise<T> {
  const headers: Record<string, string> = {};

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const options: RequestInit = {
    method,
    headers,
  };

  if (body) {
    options.body = isFormData
      ? (body as unknown as FormData)
      : JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

// ── AUTH ──────────────────────────────────────────────────────
export const AuthAPI = {
  register: (payload: {
    name: string;
    email?: string;
    phone?: string;
    password: string;
    role: 'wholesaler' | 'retailer';
    business_name?: string;
    state?: string;
    lga?: string;
  }) => request<any>('POST', '/auth/register', payload),

  login: (login: string, password: string) =>
    request<any>('POST', '/auth/login', { email: login, phone: login, password }),

  logout: () => request<any>('POST', '/auth/logout'),

  me: () => request<any>('GET', '/auth/me'),

  updateProfile: (payload: object) => request<any>('PUT', '/auth/me', payload),

  changePassword: (current_password: string, new_password: string) =>
    request<any>('POST', '/auth/change-password', { current_password, new_password }),
};

// ── RELATIONSHIPS ─────────────────────────────────────────────
export const RelationshipsAPI = {
  list: () => request<any>('GET', '/relationships'),

  linkRequest: (partner_id: number) =>
    request<any>('POST', '/relationships', { partner_id }),

  respond: (id: number, action: 'accept' | 'decline', credit_limit?: number) =>
    request<any>('PATCH', `/relationships/${id}/respond`, { action, credit_limit }),

  updateCreditLimit: (id: number, credit_limit: number) =>
    request<any>('PATCH', `/relationships/${id}/credit-limit`, { credit_limit }),
};

// ── PRODUCTS ──────────────────────────────────────────────────
export const ProductsAPI = {
  list: (params?: { search?: string; category?: string; page?: number }) => {
    const q = new URLSearchParams();
    if (params?.search)   q.set('search', params.search);
    if (params?.category) q.set('category', params.category);
    if (params?.page)     q.set('page', String(params.page));
    return request<any>('GET', `/products?${q.toString()}`);
  },

  get: (id: number) => request<any>('GET', `/products/${id}`),

  create: (payload: object) => request<any>('POST', '/products', payload),

  update: (id: number, payload: object) =>
    request<any>('PUT', `/products/${id}`, payload),

  delete: (id: number) => request<any>('DELETE', `/products/${id}`),

  updateStatus: (id: number, status: 'active' | 'inactive') =>
    request<any>('PATCH', `/products/${id}/status`, { status }),
};

// ── ORDERS ────────────────────────────────────────────────────
export const OrdersAPI = {
  list: (params?: { status?: string; page?: number }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.page)   q.set('page', String(params.page));
    return request<any>('GET', `/orders?${q.toString()}`);
  },

  get: (id: number) => request<any>('GET', `/orders/${id}`),

  create: (payload: {
    supplier_id: number;
    due_date: string;
    notes?: string;
    items: { product_id: number; qty: number }[];
  }) => request<any>('POST', '/orders', payload),

  confirm:        (id: number) => request<any>('PATCH', `/orders/${id}/confirm`),
  dispatch:       (id: number, dispatch_notes?: string) =>
    request<any>('PATCH', `/orders/${id}/dispatch`, { dispatch_notes }),
  confirmDelivery:(id: number, otp: string) =>
    request<any>('PATCH', `/orders/${id}/deliver`, { otp }),
  cancel:         (id: number) => request<any>('PATCH', `/orders/${id}/cancel`),
};

// ── CREDIT ACCOUNTS ───────────────────────────────────────────
export const CreditAPI = {
  list: () => request<any>('GET', '/credit-accounts'),

  get: (id: number) => request<any>('GET', `/credit-accounts/${id}`),

  withPartner: (partnerId: number) =>
    request<any>('GET', `/credit-accounts/with/${partnerId}`),

  transactions: (id: number, page = 1) =>
    request<any>('GET', `/credit-accounts/${id}/transactions?page=${page}`),

  freeze:   (id: number) => request<any>('PATCH', `/credit-accounts/${id}/freeze`),
  unfreeze: (id: number) => request<any>('PATCH', `/credit-accounts/${id}/unfreeze`),
};

// ── PAYMENTS ──────────────────────────────────────────────────
export const PaymentsAPI = {
  list: (params?: { status?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    return request<any>('GET', `/payments?${q.toString()}`);
  },

  get: (id: number) => request<any>('GET', `/payments/${id}`),

  create: (payload: {
    supplier_id: number;
    amount: number;
    method: 'cash' | 'bank_transfer' | 'pos' | 'mobile_money';
    reference_number?: string;
    buyer_note?: string;
  }) => request<any>('POST', '/payments', payload),

  confirm: (id: number, supplier_note?: string) =>
    request<any>('PATCH', `/payments/${id}/confirm`, { supplier_note }),

  reject: (id: number, reason: string) =>
    request<any>('PATCH', `/payments/${id}/reject`, { reason }),
};

// ── DISPUTES ──────────────────────────────────────────────────
export const DisputesAPI = {
  list: (params?: { status?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    return request<any>('GET', `/disputes?${q.toString()}`);
  },

  get: (id: number) => request<any>('GET', `/disputes/${id}`),

  create: (payload: object) => request<any>('POST', '/disputes', payload),

  respond: (id: number, message: string) =>
    request<any>('POST', `/disputes/${id}/respond`, { message }),
};

// ── NOTIFICATIONS ─────────────────────────────────────────────
export const NotificationsAPI = {
  list: (unread = false) =>
    request<any>('GET', `/notifications${unread ? '?unread=1' : ''}`),

  markRead:    (id: number) => request<any>('PATCH', `/notifications/${id}/read`),
  markAllRead: ()           => request<any>('POST', '/notifications/read-all'),
  delete:      (id: number) => request<any>('DELETE', `/notifications/${id}`),
};

// ── ANALYTICS ─────────────────────────────────────────────────
export const AnalyticsAPI = {
  dashboard:  () => request<any>('GET', '/analytics/dashboard'),
  creditBook: () => request<any>('GET', '/analytics/credit-book'),
  overdue:    () => request<any>('GET', '/analytics/overdue'),
};

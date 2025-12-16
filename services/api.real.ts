
import { Order, OrderStatus, Customer, FabricItem, StyleOption, SystemSettings, Tailor, Showroom, Factory, Employee, JobRole, SupportMessage } from '../types';

const getBaseUrl = () => {
    try {
        if (typeof window !== 'undefined') {
            const storedUrl = localStorage.getItem('custom_api_url');
            if (storedUrl && storedUrl.trim() !== '') {
                return storedUrl.replace(/\/$/, '');
            }
            // @ts-ignore
            if (import.meta.env.VITE_API_URL) {
                // @ts-ignore
                return import.meta.env.VITE_API_URL;
            }
            const hostname = window.location.hostname;
            const protocol = window.location.protocol; // Detect 'http:' or 'https:'
            if (!hostname || hostname.trim() === '') {
                return 'http://localhost:5000/api';
            }
            // Construct default URL matching current protocol
            return `${protocol}//${hostname}:5000/api`;
        }
        return 'http://localhost:5000/api';
    } catch (e) {
        return 'http://localhost:5000/api';
    }
}

export const refreshApiUrl = () => {
    window.location.reload();
};

const API_URL = getBaseUrl();
console.log('Connecting to Backend API at:', API_URL);

// --- SECURE REQUEST WRAPPER ---
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
        const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;
        
        // --- AUTH INJECTION ---
        const token = localStorage.getItem('jwt_token');
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...(options?.headers || {}),
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
            ...options,
            headers
        });

        if (response.status === 401 || response.status === 403) {
            console.warn("Unauthorized Access - Token might be expired");
        }

        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = `API Error: ${response.status} ${response.statusText}`;
            
            try {
                // Parse specific JSON error from backend (e.g. "Username already taken")
                const errorJson = JSON.parse(errorText);
                if (errorJson.error) errorMessage = errorJson.error;
                else if (errorJson.message) errorMessage = errorJson.message;
            } catch (e) {
                // Fallback if not JSON
                if (errorText && errorText.length < 100) errorMessage += ` - ${errorText}`;
            }
            
            throw new Error(errorMessage);
        }
        
        if (response.status === 204 || response.headers.get('content-length') === '0') {
             return {} as T;
        }

        return response.json();
    } catch (err: any) {
        console.error(`Request Failed: ${endpoint}`, err);
        
        // --- AUTO LOGGING TO SERVER (If not the logs endpoint itself) ---
        if (!endpoint.includes('/logs')) {
            try {
                // Fire and forget logging
                fetch(`${API_URL}/logs`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        tenantId: 'UNKNOWN', // Or extract from token if possible
                        companyName: 'Frontend Client',
                        errorType: 'CLIENT_API_ERROR',
                        message: err.message || 'Unknown Network Error',
                        url: endpoint
                    })
                });
            } catch(e) {/* Ignore log failure */}
        }

        throw err;
    }
}

// Unified Auth Function
const authenticateUser = async (username: string, password: string, companyId: string) => {
    const res = await request<any>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password, companyId }) });
    if(res.token) localStorage.setItem('jwt_token', res.token);
    return res;
};

export const api = {
  // 0. Unified Auth (Replaces separate logins)
  auth: {
      login: authenticateUser,
      registerTenant: async (data: any) => {
          const res = await request<any>('/auth/register-tenant', { method: 'POST', body: JSON.stringify(data) });
          if(res.token) localStorage.setItem('jwt_token', res.token);
          return res;
      },
      getCompanyInfo: () => request<{ID: string, CompanyName: string, CreatedAt: string, SubscriptionEndDate?: string, PlanType?: string}>('/company-info'),
      getAllTenants: () => request<any[]>('/tenants'), // Super Admin Only
      updateTenantStatus: (id: string, status: string) => request<any>(`/tenants/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
      updateTenant: (id: string, data: any) => request<any>(`/tenants/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      updateProfile: (data: any) => request<void>('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }), // Update own profile
      
      // Logs
      getLogs: () => request<any[]>('/logs'),
      logError: (data: {tenantId: string, companyName: string, errorType: string, message: string, url: string}) => request<void>('/logs', { method: 'POST', body: JSON.stringify(data) })
  },

  // Support
  support: {
      getMessages: (tenantId?: string) => request<SupportMessage[]>(`/support/messages${tenantId ? `?tenantId=${tenantId}` : ''}`),
      getConversations: () => request<any[]>('/support/conversations'), // Super Admin
      sendMessage: (message: string, targetTenantId?: string) => request<void>('/support/messages', { method: 'POST', body: JSON.stringify({ message, targetTenantId }) })
  },

  // 1. Factories
  factories: {
    getAll: () => request<Factory[]>('/factories'),
    create: (factory: Omit<Factory, 'id'>) => request<Factory>('/factories', { method: 'POST', body: JSON.stringify(factory) }),
    update: (factory: Factory) => request<Factory>(`/factories/${factory.id}`, { method: 'PUT', body: JSON.stringify(factory) }),
    authenticate: (u: string, p: string, cid: string) => authenticateUser(u, p, cid) // Alias
  },

  // 2. Showrooms
  showrooms: {
    getAll: () => request<Showroom[]>('/showrooms'),
    getById: (id: string) => request<Showroom>(`/showrooms/${id}`),
    update: (showroom: Showroom) => request<Showroom>(`/showrooms/${showroom.id}`, { method: 'PUT', body: JSON.stringify(showroom) }),
    create: (showroom: Omit<Showroom, 'id'>) => request<Showroom>('/showrooms', { method: 'POST', body: JSON.stringify(showroom) }),
    authenticate: (u: string, p: string, cid: string) => authenticateUser(u, p, cid) // Alias
  },

  // 3. Employees
  employees: {
    getAll: () => request<Employee[]>('/employees'),
    getByRole: (role: JobRole) => request<Employee[]>(`/employees?role=${role}`),
    create: (emp: Omit<Employee, 'id'>) => request<Employee>('/employees', { method: 'POST', body: JSON.stringify(emp) }),
    update: (emp: Employee) => request<Employee>(`/employees/${emp.id}`, { method: 'PUT', body: JSON.stringify(emp) }),
    delete: (id: string) => request<void>(`/employees/${id}`, { method: 'DELETE' })
  },

  // 4. Customers
  customers: {
    getAll: () => request<Customer[]>('/customers'),
    getByShowroom: (showroomId: string) => request<Customer[]>(`/customers?showroomId=${showroomId}`),
    getByPhone: (phone: string) => request<Customer | undefined>(`/customers/search?phone=${phone}`),
    create: (customer: Omit<Customer, 'id'>) => request<Customer>('/customers', { method: 'POST', body: JSON.stringify(customer) }),
    update: (customer: Customer) => request<Customer>(`/customers/${customer.id}`, { method: 'PUT', body: JSON.stringify(customer) })
  },

  // 5. Fabrics & Inventory
  inventory: {
    getAll: () => request<FabricItem[]>('/inventory'),
    update: (items: FabricItem[]) => request<FabricItem[]>('/inventory', { method: 'POST', body: JSON.stringify(items) }), 
    deductFabric: (fabricName: string, color: string, quantity: number) => request<boolean>('/inventory/deduct', { method: 'POST', body: JSON.stringify({ fabricName, color, quantity }) })
  },

  // 6. Style Options
  styles: {
    getAll: () => request<StyleOption[]>('/styles'),
    getByCategory: (category: string) => request<StyleOption[]>(`/styles?category=${category}`),
    update: (styles: StyleOption[]) => request<StyleOption[]>('/styles', { method: 'POST', body: JSON.stringify(styles) })
  },

  // 7. Orders
  orders: {
    getAll: () => request<Order[]>('/orders'),
    getByShowroom: (showroomId: string) => request<Order[]>(`/orders?showroomId=${showroomId}`),
    getByStatus: (status: OrderStatus) => request<Order[]>(`/orders?status=${status}`),
    getByCustomer: (customerId: string) => request<Order[]>(`/orders?customerId=${customerId}`),
    track: (query: string) => request<any>(`/public/track-order?query=${query}`),
    create: (order: Omit<Order, 'id'>) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(order) }),
    update: (order: Order) => request<Order>(`/orders/${order.id}`, { method: 'PUT', body: JSON.stringify(order) }),
    updateStatus: (id: string, status: OrderStatus) => request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    incrementPrintCount: (id: string, type: 'print' | 'invoice' | 'factory') => request<Order>(`/orders/${id}/print-count`, { method: 'PATCH', body: JSON.stringify({ type }) })
  },

  // 8. System Settings
  settings: {
    get: () => request<SystemSettings>('/settings'),
    update: (settings: SystemSettings) => request<SystemSettings>('/settings', { method: 'PUT', body: JSON.stringify(settings) })
  },

  // 9. Utils & Setup
  utils: {
    clearAllData: () => Promise.reject("Not allowed in production"),
    exportData: () => request<string>('/export'),
    importData: () => Promise.reject("Not allowed in production"),
    testConnection: (customUrl?: string) => request<{success: boolean, message: string}>(customUrl ? `${customUrl}/health` : '/health'),
    initializeDb: () => request<{success: boolean, message: string}>('/setup/init-db', { method: 'POST' }),
    getCurrentUrl: () => API_URL
  }
};

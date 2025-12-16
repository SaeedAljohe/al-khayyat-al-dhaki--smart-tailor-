
import { 
  Order, OrderStatus, Customer, FabricItem, StyleOption, 
  SystemSettings, Tailor, Showroom, Factory, Employee, JobRole, Role 
} from '../types';

// --- MOCK DATA STATE ---
// We use a module-level variable to track the currently "logged in" tenant for the mock session.
// In a real app, this is handled by the server validating the JWT token per request.
let activeTenantId = '12345'; // Default start tenant

// Helper to attach tenantId to data
const withTenant = (data: any, tid: string = activeTenantId) => ({ ...data, tenantId: tid });

// Seed Tenants
let tenants = [
    { 
        ID: '12345', 
        CompanyName: 'الخياط الذكي (تجريبي)', 
        CreatedAt: new Date('2023-01-01').toISOString(), 
        SubscriptionStatus: 'ACTIVE', 
        SubscriptionEndDate: new Date(Date.now() + 86400000 * 365).toISOString(),
        PlanType: 'PREMIUM',
        ContactPhone: '0551234567'
    },
    { 
        ID: '54321', 
        CompanyName: 'شركة منافسة (معزولة)', 
        CreatedAt: new Date('2023-05-01').toISOString(), 
        SubscriptionStatus: 'ACTIVE', 
        SubscriptionEndDate: new Date(Date.now() + 86400000 * 100).toISOString(),
        PlanType: 'STANDARD',
        ContactPhone: '0599999999'
    }
];

// Seed Admin Users (For Login)
let mockUsers = [
    { tenantId: '12345', username: 'admin', password: '123', role: Role.ADMIN, name: 'Admin' },
    { tenantId: '54321', username: 'admin', password: '123', role: Role.ADMIN, name: 'Admin' }
];

// Seed Factories (Tenant 12345)
let factories: any[] = [
    withTenant({ id: 'fac1', name: 'المصنع الرئيسي', username: 'factory', password: '123' }, '12345'),
    withTenant({ id: 'fac2', name: 'مصنع الشركة الثانية', username: 'fac2', password: '123' }, '54321')
];

// Seed Showrooms (Tenant 12345)
let showrooms: any[] = [
    withTenant({ id: 'sh1', name: 'فرع العليا', vatNumber: '300011122233303', address: 'طريق الملك فهد، الرياض', isActive: true, username: 'olaya', password: '123', linkedFactoryId: 'fac1' }, '12345'),
    withTenant({ id: 'sh2', name: 'فرع التخصصي', vatNumber: '300011122233303', address: 'شارع التخصصي، الرياض', isActive: true, username: 'takh', password: '123', linkedFactoryId: 'fac1' }, '12345'),
    withTenant({ id: 'sh3', name: 'فرع الشركة الثانية', vatNumber: '555', address: 'جدة', isActive: true, username: 'jeddah', password: '123', linkedFactoryId: 'fac2' }, '54321')
];

// Seed Employees
let employees: any[] = [
    withTenant({ id: 'emp1', name: 'عبدالرحمن خان', role: 'TAILOR', phone: '0500000001', joinDate: '2023-01-01', factoryId: 'fac1' }, '12345'),
    withTenant({ id: 'emp2', name: 'محمد علي', role: 'TAILOR', phone: '0500000002', joinDate: '2023-02-01', factoryId: 'fac1' }, '12345'),
    withTenant({ id: 'mgr1', name: 'خالد مدير', role: 'SHOWROOM_MGR', phone: '0500000003', joinDate: '2023-01-01', managedShowroomId: 'sh1' }, '12345'),
    withTenant({ id: 'emp3', name: 'خياط شركة 2', role: 'TAILOR', phone: '059999999', joinDate: '2023-01-01', factoryId: 'fac2' }, '54321')
];

// Seed Customers
let customers: any[] = [
  withTenant({
    id: 'cust1', name: 'سعد القحطاني', phone: '0555555555', showroomId: 'sh1', totalSpent: 350, ordersCount: 1,
    measurements: { length: 58, shoulder: 17, chest: 24, waist: 22, kom: 25, neck: 16, hand: 8, kabk: 9, mafsal: 10, khatwa: 30, belly: 23, hips: 24, wrist: 8 }
  }, '12345'),
  withTenant({
    id: 'cust2', name: 'عميل الشركة الثانية', phone: '0544444444', showroomId: 'sh3', totalSpent: 0, ordersCount: 0,
    measurements: { length: 60, shoulder: 18, chest: 26, waist: 24, kom: 26, neck: 17, hand: 9, kabk: 10, mafsal: 11, khatwa: 32, belly: 25, hips: 27, wrist: 9 }
  }, '54321')
];

// Seed Orders
let orders: any[] = [
  withTenant({
    id: '1001', customerId: 'cust1', customerName: 'سعد القحطاني', phone: '0555555555', showroomId: 'sh1',
    date: new Date().toISOString().split('T')[0], deliveryDate: '2023-12-30', status: OrderStatus.SEWING,
    measurements: { length: 58, shoulder: 17, chest: 24, waist: 22, kom: 25, neck: 16, hand: 8, kabk: 9, mafsal: 10, khatwa: 30, belly: 23, hips: 24, wrist: 8 },
    fabric: 'ياباني فاخر', fabricColor: 'أبيض', fabricUsed: 3.5, price: 350,
    collarType: 'قلابي', cuffType: 'كبك', pocketType: 'مربع', placketType: 'ظاهر',
    printCount: 0, invoicePrintCount: 0, factoryPrintCount: 0, assignedTailorId: 'emp1'
  }, '12345')
];

// Seed Inventory
let inventory: any[] = [
    withTenant({ id: 'fab1', name: 'ياباني فاخر', pricePerMeter: 35, variants: [{color: 'أبيض', quantity: 120}, {color: 'سكري', quantity: 80}] }, '12345'),
    withTenant({ id: 'fab2', name: 'قماش شركة 2', pricePerMeter: 50, variants: [{color: 'أبيض', quantity: 50}] }, '54321')
];

// Seed Styles (Shared usually, but can be tenant specific)
let styles: any[] = [
    withTenant({ id: 'st1', name: 'سادة', category: 'collar', iconId: 'SadahCollar' }, '12345'),
    withTenant({ id: 'st2', name: 'قلابي', category: 'collar', iconId: 'QallabiCollar' }, '12345'),
    // ... Copy common styles to other tenant or use shared logic logic if desired. For strict isolation:
    withTenant({ id: 'st1_2', name: 'سادة', category: 'collar', iconId: 'SadahCollar' }, '54321'),
    withTenant({ id: 'st4', name: 'سادة', category: 'sleeve', iconId: 'PlainSleeve' }, '12345'),
    withTenant({ id: 'st5', name: 'كبك', category: 'sleeve', iconId: 'CuffSleeve' }, '12345'),
    withTenant({ id: 'st6', name: 'مربع', category: 'pocket', iconId: 'SquarePocket' }, '12345'),
    withTenant({ id: 'st7', name: 'ظاهر', category: 'placket', iconId: 'VisibleButtons' }, '12345'),
];

// Seed Settings
let settings: SystemSettings = {
  measurementUnit: 'inch',
  fabricCalculationType: 'fixed',
  defaultFabricUsage: 3.5,
  vatRate: 0.15,
  measurementConfig: {
    length: true, shoulder: true, chest: true, belly: true, hips: true,
    kom: true, mafsal: true, wrist: true, neck: true, placketLength: true,
    collarWidth: true, khatwa: true, waist: false, hand: false, kabk: true,
    chestWidth: false, sideLength: false, shoulderSlope: false, armholeDepth: false
  }
};

let systemLogs: any[] = [];

// Seed Support Messages
let supportMessages = [
    { id: 1, tenantId: '12345', senderRole: 'ADMIN', message: 'Hello Support', timestamp: new Date(Date.now() - 100000).toISOString(), isRead: false },
    { id: 2, tenantId: '12345', senderRole: 'SUPER_ADMIN', message: 'How can I help?', timestamp: new Date().toISOString(), isRead: true }
];

// Helper to mimic async delay
const delay = <T>(data: T, ms: number = 300): Promise<T> => 
    new Promise(resolve => setTimeout(() => resolve(data), ms));

// --- HELPER: CHECK USERNAME UNIQUENESS ---
const checkUsernameExists = (username: string, tenantId: string, excludeId?: string) => {
    if (!username) return false;
    const lowerUser = username.toLowerCase();
    
    // Check Admins
    if (mockUsers.some(u => u.username.toLowerCase() === lowerUser && u.tenantId === tenantId)) return true;
    
    // Check Showrooms (Excluding current if update)
    if (showrooms.some(s => s.username?.toLowerCase() === lowerUser && s.tenantId === tenantId && s.id !== excludeId)) return true;
    
    // Check Factories (Excluding current if update)
    if (factories.some(f => f.username?.toLowerCase() === lowerUser && f.tenantId === tenantId && f.id !== excludeId)) return true;

    return false;
};

// --- API IMPLEMENTATION ---

export const api = {
  auth: {
      login: (username: string, password: string, companyId: string) => {
          if (username === 'super' && password === 'setup123') {
              return delay({ success: true, role: Role.SUPER_ADMIN, name: 'Technical Support', id: 'super', token: 'mock-token-super', companyName: 'Super Admin' });
          }

          // 1. Check Tenant
          const tenant = tenants.find(t => t.ID === companyId);
          if (!tenant) return delay(null, 200).then(() => { throw new Error('404: Company not found'); });
          
          if (tenant.SubscriptionStatus !== 'ACTIVE') {
              return delay(null, 200).then(() => { throw new Error(`Subscription is ${tenant.SubscriptionStatus}`); });
          }

          // 2. Set Active Tenant Context
          activeTenantId = companyId;

          // 3. Verify Admin User from mockUsers
          const adminUser = mockUsers.find(u => u.tenantId === companyId && u.username === username && u.password === password && u.role === Role.ADMIN);
          if (adminUser) {
               return delay({ success: true, role: Role.ADMIN, name: adminUser.name, id: 'admin-'+companyId, token: 'mock-token-admin', companyName: tenant.CompanyName });
          }
          
          // Check Showroom Managers
          const showroom = showrooms.find(s => s.username === username && s.password === password && s.tenantId === companyId);
          if (showroom) {
              return delay({ success: true, role: Role.SHOWROOM, name: showroom.name, id: showroom.id, hasFactoryAccess: showroom.hasFactoryAccess, token: 'mock-token-sh', companyName: tenant.CompanyName });
          }

          // Check Factory Managers
          const factory = factories.find(f => f.username === username && f.password === password && f.tenantId === companyId);
          if (factory) {
              return delay({ success: true, role: Role.FACTORY, name: factory.name, id: factory.id, token: 'mock-token-fac', companyName: tenant.CompanyName });
          }

          return delay(null, 200).then(() => { throw new Error('401: Invalid Credentials'); });
      },
      registerTenant: (data: any) => {
          // Check if admin username is already taken in the system (mock simplification, usually strict per tenant, but new tenant has new ID)
          // For a new tenant, the ID is new, so collision risk is low unless we check globally. 
          // However, let's just proceed as tenant ID separates scopes.
          
          const newTenantId = Math.floor(10000 + Math.random() * 90000).toString();
          const newTenant = {
              ID: newTenantId,
              CompanyName: data.companyName,
              CreatedAt: new Date().toISOString(),
              SubscriptionStatus: 'ACTIVE',
              SubscriptionEndDate: new Date(Date.now() + 86400000 * 30 * (data.months || 1)).toISOString(),
              PlanType: data.plan || 'STANDARD',
              ContactPhone: data.phone || ''
          };
          tenants.unshift(newTenant);
          
          // Seed Admin User for the new tenant
          if (data.username && data.password) {
              mockUsers.push({
                  tenantId: newTenantId,
                  username: data.username,
                  password: data.password,
                  role: Role.ADMIN,
                  name: 'Admin'
              });
          }

          // Seed defaults for new tenant
          activeTenantId = newTenant.ID;
          return delay({ success: true, token: 'mock-token-new', role: Role.ADMIN, name: 'Admin', tenantId: newTenant.ID, companyName: newTenant.CompanyName });
      },
      getCompanyInfo: () => {
          const t = tenants.find(t => t.ID === activeTenantId);
          return delay(t || { ID: '0', CompanyName: 'Unknown' });
      },
      getAllTenants: () => {
          // Enrich tenants with AdminUsername for UI
          const enriched = tenants.map(t => {
              const admin = mockUsers.find(u => u.tenantId === t.ID && u.role === Role.ADMIN);
              return { ...t, AdminUsername: admin?.username };
          });
          return delay(enriched);
      },
      updateTenant: (id: string, data: any) => {
          tenants = tenants.map(t => t.ID === id ? { ...t, ...data } : t);
          
          // Update admin credentials if provided
          if (data.adminUsername || data.adminPassword) {
              const idx = mockUsers.findIndex(u => u.tenantId === id && u.role === Role.ADMIN);
              if (idx >= 0) {
                  if (data.adminUsername) mockUsers[idx].username = data.adminUsername;
                  if (data.adminPassword) mockUsers[idx].password = data.adminPassword;
              } else if (data.adminUsername && data.adminPassword) {
                  // Create if missing (rare case in mock)
                  mockUsers.push({
                      tenantId: id,
                      username: data.adminUsername,
                      password: data.adminPassword,
                      role: Role.ADMIN,
                      name: 'Admin'
                  });
              }
          }
          return delay({ success: true });
      },
      updateTenantStatus: (id: string, status: string) => {
          tenants = tenants.map(t => t.ID === id ? { ...t, SubscriptionStatus: status } : t);
          return delay({ success: true });
      },
      updateProfile: (data: any) => {
          // Update current admin profile
          const idx = mockUsers.findIndex(u => u.tenantId === activeTenantId && u.role === Role.ADMIN);
          if (idx >= 0) {
              if (data.username) {
                  // Check uniqueness excluding self
                  const isTaken = mockUsers.some(u => u.username === data.username && u.tenantId === activeTenantId && u !== mockUsers[idx]) ||
                                  showrooms.some(s => s.username === data.username && s.tenantId === activeTenantId) ||
                                  factories.some(f => f.username === data.username && f.tenantId === activeTenantId);
                  
                  if (isTaken) return delay(null, 100).then(() => { throw new Error('Username already taken'); });
                  mockUsers[idx].username = data.username;
              }
              if (data.password) mockUsers[idx].password = data.password;
              if (data.displayName) mockUsers[idx].name = data.displayName;
          }
          return delay({ success: true });
      },
      getLogs: () => delay([...systemLogs]),
      logError: (data: any) => { systemLogs.unshift(data); return delay({ success: true }); }
  },

  support: {
      getMessages: (tenantId?: string) => {
          const tid = tenantId || activeTenantId;
          // Mark relevant messages as read
          const readerRole = tenantId ? 'SUPER_ADMIN' : 'ADMIN'; 
          const senderToMarkRead = readerRole === 'SUPER_ADMIN' ? 'ADMIN' : 'SUPER_ADMIN';
          
          supportMessages.forEach(m => {
              if (m.tenantId === tid && m.senderRole === senderToMarkRead) m.isRead = true;
          });

          return delay(supportMessages.filter(m => m.tenantId === tid).sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()));
      },
      getConversations: () => {
          const conversations = tenants.map(t => {
              const msgs = supportMessages.filter(m => m.tenantId === t.ID);
              if (msgs.length === 0) return null;
              
              const lastMsg = msgs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
              const unread = msgs.filter(m => m.senderRole === 'ADMIN' && !m.isRead).length;
              
              return {
                  TenantID: t.ID,
                  CompanyName: t.CompanyName,
                  LastMessageTime: lastMsg.timestamp,
                  LastMessage: lastMsg.message,
                  UnreadCount: unread
              };
          }).filter(c => c !== null);
          return delay(conversations);
      },
      sendMessage: (message: string, targetTenantId?: string) => {
          const tid = targetTenantId || activeTenantId;
          const role = targetTenantId ? 'SUPER_ADMIN' : 'ADMIN'; // If target provided, it's super admin sending
          
          const newMsg = {
              id: Date.now(),
              tenantId: tid,
              senderRole: role,
              message,
              timestamp: new Date().toISOString(),
              isRead: false
          };
          supportMessages.push(newMsg as any);
          return delay(undefined);
      }
  },

  factories: {
    getAll: () => delay(factories.filter(f => f.tenantId === activeTenantId)),
    create: (factory: any) => {
        if (checkUsernameExists(factory.username, activeTenantId)) {
            return delay(null, 100).then(() => { throw new Error('Username already taken'); });
        }
        const newFactory = withTenant({ ...factory, id: 'fac' + Date.now() });
        factories.push(newFactory);
        return delay(newFactory);
    },
    update: (factory: Factory) => {
        if (checkUsernameExists(factory.username || '', activeTenantId, factory.id)) {
            return delay(null, 100).then(() => { throw new Error('Username already taken'); });
        }
        factories = factories.map(f => f.id === factory.id ? factory : f);
        return delay(factory);
    },
    authenticate: (u: string, p: string) => delay(null)
  },

  showrooms: {
    getAll: () => delay(showrooms.filter(s => s.tenantId === activeTenantId)),
    getById: (id: string) => delay(showrooms.find(s => s.id === id && s.tenantId === activeTenantId)),
    create: (showroom: any) => {
        if (checkUsernameExists(showroom.username, activeTenantId)) {
            return delay(null, 100).then(() => { throw new Error('Username already taken'); });
        }
        const newShowroom = withTenant({ ...showroom, id: 'sh' + Date.now() });
        showrooms.push(newShowroom);
        return delay(newShowroom);
    },
    update: (showroom: Showroom) => {
        if (checkUsernameExists(showroom.username || '', activeTenantId, showroom.id)) {
            return delay(null, 100).then(() => { throw new Error('Username already taken'); });
        }
        showrooms = showrooms.map(s => s.id === showroom.id ? showroom : s);
        return delay(showroom);
    },
    authenticate: (u: string, p: string) => delay(null)
  },

  employees: {
    getAll: () => delay(employees.filter(e => e.tenantId === activeTenantId)),
    getByRole: (role: JobRole) => delay(employees.filter(e => e.role === role && e.tenantId === activeTenantId)),
    create: (emp: any) => {
        const newEmp = withTenant({ ...emp, id: 'emp' + Date.now() });
        employees.push(newEmp);
        return delay(newEmp);
    },
    update: (emp: Employee) => {
        employees = employees.map(e => e.id === emp.id ? emp : e);
        return delay(emp);
    },
    delete: (id: string) => {
        employees = employees.filter(e => e.id !== id);
        return delay(undefined);
    }
  },

  customers: {
    getAll: () => delay(customers.filter(c => c.tenantId === activeTenantId)),
    getByShowroom: (sid: string) => delay(customers.filter(c => c.showroomId === sid && c.tenantId === activeTenantId)),
    create: (cust: any) => {
        const newCust = withTenant({ ...cust, id: 'cust' + Date.now() });
        customers.push(newCust);
        return delay(newCust);
    },
    update: (cust: Customer) => {
        customers = customers.map(c => c.id === cust.id ? cust : c);
        return delay(cust);
    }
  },

  inventory: {
    getAll: () => delay(inventory.filter(i => i.tenantId === activeTenantId)),
    update: (items: FabricItem[]) => {
        // Remove old items for this tenant
        inventory = inventory.filter(i => i.tenantId !== activeTenantId);
        // Add new items with tenantId
        const newItems = items.map(i => withTenant(i));
        inventory.push(...newItems);
        return delay(newItems);
    },
    deductFabric: (fabricName: string, color: string, qty: number) => {
        const item = inventory.find(i => i.name === fabricName && i.tenantId === activeTenantId);
        if (item) {
            const v = item.variants.find((v: any) => v.color === color);
            if (v) v.quantity = Math.max(0, v.quantity - qty);
        }
        return delay(true);
    }
  },

  styles: {
    getAll: () => delay(styles.filter(s => s.tenantId === activeTenantId)),
    update: (newStyles: StyleOption[]) => {
        styles = styles.filter(s => s.tenantId !== activeTenantId);
        const added = newStyles.map(s => withTenant(s));
        styles.push(...added);
        return delay(added);
    },
    getByCategory: (cat: string) => delay(styles.filter(s => s.category === cat && s.tenantId === activeTenantId))
  },

  orders: {
    getAll: () => delay(orders.filter(o => o.tenantId === activeTenantId)),
    getByShowroom: (sid: string) => delay(orders.filter(o => o.showroomId === sid && o.tenantId === activeTenantId)),
    create: (order: any) => {
        const newOrder = withTenant({ ...order, id: Math.floor(1000 + Math.random() * 9000).toString() });
        orders.unshift(newOrder);
        return delay(newOrder);
    },
    track: (query: string) => {
        const order = orders.find(o => o.id === query || o.phone === query);
        if (order) return delay(order);
        return delay(null, 100).then(() => { throw new Error('Order not found'); });
    },
    update: (order: Order) => {
        orders = orders.map(o => o.id === order.id ? order : o);
        return delay(order);
    },
    updateStatus: (id: string, status: OrderStatus) => {
        const o = orders.find(o => o.id === id);
        if (o) o.status = status;
        return delay(o as Order);
    },
    incrementPrintCount: (id: string, type: 'print' | 'invoice' | 'factory') => {
        const order = orders.find(o => o.id === id);
        if (order) {
             if(type === 'print') order.printCount = (order.printCount || 0) + 1;
             if(type === 'invoice') order.invoicePrintCount = (order.invoicePrintCount || 0) + 1;
             if(type === 'factory') order.factoryPrintCount = (order.factoryPrintCount || 0) + 1;
        }
        return delay(order as Order);
    }
  },

  settings: {
    get: () => delay(settings), // Settings could also be tenanted, but kept simple for mock
    update: (s: SystemSettings) => { settings = s; return delay(s); }
  },

  utils: {
    clearAllData: () => { orders = orders.filter(o => o.tenantId !== activeTenantId); return delay(true); },
    exportData: () => delay(JSON.stringify({ orders: orders.filter(o => o.tenantId === activeTenantId) })),
    importData: () => delay(true),
    testConnection: () => delay({ success: true, message: 'Mock OK' }),
    initializeDb: () => delay({ success: true, message: 'Mock Reset' }),
    getCurrentUrl: () => 'Mock Mode'
  }
};

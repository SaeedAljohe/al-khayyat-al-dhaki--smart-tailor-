
import React, { useState, useEffect, useCallback } from 'react';
import { Role, Order, OrderStatus, Customer, FabricItem, StyleOption, SystemSettings, Tailor, Showroom, Factory, Employee } from './types';
import { ReceptionView, ReceptionTabType } from './components/ReceptionView';
import { TailorView } from './components/TailorView';
import { ManagerView } from './components/ManagerView';
import { CustomerView } from './components/CustomerView';
import { LoginView } from './components/LoginView';
import { SuperAdminView } from './components/SuperAdminView';
import { LayoutDashboard, Scissors, Menu, X, MonitorCheck, LogOut, Globe, Building2, User, Package, Shirt, FileText, Users, Settings, BarChart3, Wifi, WifiOff } from 'lucide-react';
import { LanguageProvider, useLanguage } from './utils/LanguageContext';

// --- API SWITCHING ---
// Switched to Real API for Server Connection
import { api } from './services/api.real'; 
// import { api } from './services/api'; // Mock API (Disabled)

export type ManagerTabType = 'dashboard' | 'analytics' | 'management' | 'factories' | 'staff' | 'inventory' | 'styles' | 'settings' | 'reports_fin' | 'reports_ops';

const AppContent: React.FC = () => {
  const { t, toggleLanguage, language, dir } = useLanguage();
  
  // App Loading State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [currentUser, setCurrentUser] = useState<string>('');
  const [currentCompanyName, setCurrentCompanyName] = useState<string>('');
  const [loggedInEntityId, setLoggedInEntityId] = useState<string | null>(null);

  // Data State
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [inventory, setInventory] = useState<FabricItem[]>([]);
  const [styleOptions, setStyleOptions] = useState<StyleOption[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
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
  });
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [managerTab, setManagerTab] = useState<ManagerTabType>('dashboard');
  const [receptionTab, setReceptionTab] = useState<ReceptionTabType>('new_order');

  // --- DATA FETCHING ---
  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const [o, c, sh, f, e, i, s, cfg, comp] = await Promise.all([
        api.orders.getAll(),
        api.customers.getAll(),
        api.showrooms.getAll(),
        api.factories.getAll(),
        api.employees.getAll(),
        api.inventory.getAll(),
        api.styles.getAll(),
        api.settings.get(),
        api.auth.getCompanyInfo().catch(() => ({ CompanyName: 'Smart Tailor' }))
      ]);

      setOrders(o);
      setCustomers(c);
      setShowrooms(sh);
      setFactories(f);
      setEmployees(e);
      setInventory(i);
      setStyleOptions(s);
      setSettings(cfg);
      if(!currentCompanyName) setCurrentCompanyName(comp.CompanyName);
      setIsConnected(true);

    } catch (err: any) {
      console.error(err);
      setError('Failed to load data. Please check connection.');
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, currentCompanyName]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --- HANDLERS ---
  const handleLogin = (role: Role, username: string, entityId?: string) => {
    setCurrentRole(role);
    setCurrentUser(username);
    setLoggedInEntityId(entityId || null);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentRole(null);
    setCurrentUser('');
    setLoggedInEntityId(null);
    setCurrentCompanyName('');
    setOrders([]); 
    localStorage.removeItem('jwt_token'); // Clear Token
  };

  const handleAddOrder = async (order: Order) => {
    const newOrder = await api.orders.create(order);
    setOrders(prev => [newOrder, ...prev]);
  };

  const handleUpdateOrder = async (order: Order) => {
    const updated = await api.orders.update(order);
    setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
  };

  const handleUpdateStatus = async (id: string, status: OrderStatus) => {
    const updated = await api.orders.updateStatus(id, status);
    setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
  };

  // --- RENDER ---
  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} showrooms={showrooms} orders={orders} api={api} />;
  }

  if (currentRole === Role.SUPER_ADMIN) {
      return (
          <div className="min-h-screen bg-gray-50 flex flex-col">
              <header className="bg-white shadow-sm p-4 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold">SA</div>
                      <h1 className="font-bold text-navy-900">Technical Support Console</h1>
                  </div>
                  <button onClick={handleLogout} className="text-sm font-bold text-gray-500 hover:text-red-600 flex items-center gap-1">
                      <LogOut className="w-4 h-4"/> {t('logout')}
                  </button>
              </header>
              <SuperAdminView api={api} />
          </div>
      );
  }

  const tailorsList: Tailor[] = employees.filter(e => e.role === 'TAILOR').map(e => ({
      id: e.id, name: e.name, joinDate: e.joinDate, factoryId: e.factoryId
  }));

  return (
    <div className={`min-h-screen bg-sand-50 text-navy-900 flex transition-all duration-300 ${dir === 'rtl' ? 'font-sans' : 'font-sans'}`}>
      
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 ${dir === 'rtl' ? 'right-0' : 'left-0'} z-50 w-64 bg-navy-900 text-white shadow-2xl transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : (dir === 'rtl' ? 'translate-x-full' : '-translate-x-full')} lg:translate-x-0 lg:static lg:shrink-0`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex flex-col">
                {/* COMPANY NAME DISPLAY */}
                <h1 className="text-xl font-black text-gold-500 tracking-wide">{currentCompanyName || t('appTitle')}</h1>
                <div className="flex items-center gap-1 mt-1">
                    {isConnected ? <Wifi className="w-3 h-3 text-green-500"/> : <WifiOff className="w-3 h-3 text-red-500"/>}
                    <span className="text-[10px] text-gray-400 font-mono">v3.6.0</span>
                </div>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white"><X /></button>
          </div>

          <div className="bg-navy-800 rounded-xl p-4 mb-6 flex items-center gap-3 border border-navy-700">
             <div className="w-10 h-10 rounded-full bg-gold-500 flex items-center justify-center text-navy-900 font-bold text-lg">
                 {currentUser.charAt(0).toUpperCase()}
             </div>
             <div className="overflow-hidden">
                 <p className="font-bold text-sm truncate">{currentUser}</p>
                 <p className="text-[10px] text-gray-400 uppercase tracking-wider">{currentRole}</p>
             </div>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
            {currentRole === Role.ADMIN && (
              <>
                <SidebarItem icon={<LayoutDashboard />} label={t('dashboard')} active={managerTab === 'dashboard'} onClick={() => setManagerTab('dashboard')} />
                <SidebarItem icon={<BarChart3 />} label={t('analytics')} active={managerTab === 'analytics'} onClick={() => setManagerTab('analytics')} />
                <SidebarItem icon={<MonitorCheck />} label={t('ordersFollowUp')} active={managerTab === 'reports_ops'} onClick={() => setManagerTab('reports_ops')} />
                <SidebarItem icon={<FileText />} label={t('finance')} active={managerTab === 'reports_fin'} onClick={() => setManagerTab('reports_fin')} />
                
                <div className="py-2"><hr className="border-navy-800"/></div>
                
                <SidebarItem icon={<Users />} label={t('staff')} active={managerTab === 'staff'} onClick={() => setManagerTab('staff')} />
                <SidebarItem icon={<Package />} label={t('inventory')} active={managerTab === 'inventory'} onClick={() => setManagerTab('inventory')} />
                <SidebarItem icon={<Shirt />} label={t('styles')} active={managerTab === 'styles'} onClick={() => setManagerTab('styles')} />
                <SidebarItem icon={<Scissors />} label={t('factories')} active={managerTab === 'factories'} onClick={() => setManagerTab('factories')} />
                <SidebarItem icon={<Building2 />} label={t('showrooms')} active={managerTab === 'management'} onClick={() => setManagerTab('management')} />
                
                <div className="py-2"><hr className="border-navy-800"/></div>
                
                <SidebarItem icon={<Settings />} label={t('settings')} active={managerTab === 'settings'} onClick={() => setManagerTab('settings')} />
              </>
            )}
            
            {currentRole === Role.SHOWROOM && (
              <>
                <SidebarItem icon={<Scissors />} label={t('newOrder')} active={receptionTab === 'new_order'} onClick={() => setReceptionTab('new_order')} />
                <SidebarItem icon={<User />} label={t('customersList')} active={receptionTab === 'customers'} onClick={() => setReceptionTab('customers')} />
                <SidebarItem icon={<MonitorCheck />} label={t('ordersFollowUp')} active={receptionTab === 'orders'} onClick={() => setReceptionTab('orders')} />
              </>
            )}

            {currentRole === Role.FACTORY && (
               <div className="bg-navy-800/50 rounded-lg p-3 text-center">
                   <p className="text-xs text-gray-400 mb-2">Factory Console</p>
                   <div className="font-bold text-gold-500">{factories.find(f => f.id === loggedInEntityId)?.name || 'Main Factory'}</div>
               </div>
            )}
          </nav>

          <div className="pt-4 mt-4 border-t border-navy-800 space-y-2">
             <button onClick={toggleLanguage} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-navy-800 transition-colors text-sm font-bold text-gray-300">
                <Globe className="w-5 h-5" /> {language === 'ar' ? 'English' : 'العربية'}
             </button>
             <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-900/50 text-red-400 transition-colors text-sm font-bold">
                <LogOut className="w-5 h-5" /> {t('logout')}
             </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white shadow-sm p-4 flex justify-between items-center z-40">
           <div className="font-bold text-navy-900">{currentCompanyName || t('appTitle')}</div>
           <button onClick={() => setIsSidebarOpen(true)} className="text-navy-900"><Menu /></button>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-8">
           {isLoading && orders.length === 0 ? (
               <div className="h-full flex items-center justify-center text-gray-400 flex-col gap-4">
                   <div className="w-10 h-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
                   <p className="font-bold animate-pulse">Loading System Data...</p>
               </div>
           ) : (
               <>
                 {currentRole === Role.ADMIN && (
                    <ManagerView 
                        activeTab={managerTab} 
                        orders={orders} 
                        customers={customers}
                        inventory={inventory} setInventory={setInventory}
                        styleOptions={styleOptions} setStyleOptions={setStyleOptions}
                        tailors={tailorsList} setTailors={()=>{}} // Read only in manager view via staff tab
                        showrooms={showrooms} setShowrooms={setShowrooms}
                        factories={factories} setFactories={setFactories}
                        settings={settings} setSettings={setSettings}
                        onUpdateOrder={handleUpdateOrder}
                        employees={employees} setEmployees={setEmployees}
                        api={api}
                    />
                 )}

                 {currentRole === Role.SHOWROOM && (
                    <ReceptionView 
                        activeTab={receptionTab}
                        orders={orders}
                        customers={customers}
                        onAddOrder={handleAddOrder}
                        onAddCustomer={async (c) => { const nc = await api.customers.create(c); setCustomers([...customers, nc]); }}
                        onUpdateCustomer={async (c) => { const uc = await api.customers.update(c); setCustomers(customers.map(cust => cust.id === uc.id ? uc : cust)); }}
                        onUpdateStatus={handleUpdateStatus}
                        onUpdateOrder={handleUpdateOrder}
                        inventory={inventory}
                        styleOptions={styleOptions}
                        tailors={tailorsList}
                        settings={settings}
                        showrooms={showrooms}
                        forcedShowroomId={loggedInEntityId}
                    />
                 )}

                 {currentRole === Role.FACTORY && (
                    <TailorView 
                        orders={orders} // In real API, this is already filtered by factory
                        onUpdateStatus={handleUpdateStatus}
                        onUpdateOrder={handleUpdateOrder}
                        styleOptions={styleOptions}
                        tailors={tailorsList}
                        settings={settings}
                    />
                 )}
               </>
           )}
        </div>
      </main>
    </div>
  );
};

const App = () => (
  <LanguageProvider>
    <AppContent />
  </LanguageProvider>
);

const SidebarItem = ({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-bold text-sm
      ${active ? 'bg-gold-500 text-navy-900 shadow-lg shadow-gold-500/20' : 'text-gray-400 hover:bg-navy-800 hover:text-white'}
    `}
  >
    {React.cloneElement(icon, { size: 20 })}
    {label}
  </button>
);

export default App;

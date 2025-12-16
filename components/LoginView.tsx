
import React, { useState } from 'react';
import { Role, Showroom, Order, OrderStatus } from '../types';
import { User, Lock, Search, ShieldCheck, Scissors, Store, LayoutDashboard, CheckCircle2, Clock, Circle, Settings as SettingsIcon, Building2, UserPlus, Globe, Phone, Mail, Link2, Save, X } from 'lucide-react';
import { useLanguage } from '../utils/LanguageContext';

interface LoginViewProps {
  onLogin: (role: Role, username: string, entityId?: string) => void;
  showrooms: Showroom[]; 
  orders: Order[]; 
  api: any; 
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, showrooms, orders, api }) => {
  const { t, toggleLanguage, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'staff' | 'customer' | 'register'>('staff');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [companyId, setCompanyId] = useState('');
  
  // Registration State
  const [regCompanyName, setRegCompanyName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');

  // Tracking State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Connection Settings State
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [customApiUrl, setCustomApiUrl] = useState(api.utils.getCurrentUrl());

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        // Emergency Tech Support Login
        if(username === 'super' && password === 'setup123') {
            onLogin(Role.SUPER_ADMIN, 'Technical Support');
            return;
        }

        // Unified Login Call
        const response = await api.auth.login(username, password, companyId);
        
        if (response.success && response.role) {
            onLogin(response.role, response.name, response.id);
        } else {
            setError(t('loginError'));
        }

    } catch (err: any) {
        console.error("Login Error", err);
        const errMsg = err.message || '';
        if (errMsg.includes('401') || errMsg.includes('404')) {
            setError('بيانات الدخول أو رقم الشركة غير صحيح');
        } else {
            setError("تعذر الاتصال بالسيرفر. تأكد من تشغيل السيرفر أو صحة الرابط في الإعدادات.");
        }
    } finally {
        setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setIsLoading(true);
      
      try {
          const res = await api.auth.registerTenant({
              companyName: regCompanyName,
              username: regUsername,
              password: regPassword,
              phone: regPhone,
              email: regEmail
          });
          
          if(res.success && res.token) {
              alert(`تم تسجيل شركتك بنجاح! رقم تعريف الشركة هو: ${res.tenantId}`);
              onLogin(Role.ADMIN, 'Admin', res.tenantId);
          }
      } catch (err: any) {
          setError(err.message?.includes('taken') ? "اسم المستخدم محجوز" : "فشل التسجيل. حاول مرة أخرى.");
      } finally {
          setIsLoading(false);
      }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    
    setIsLoading(true);
    setTrackedOrder(null);
    setError('');

    try {
        const order = await api.orders.track(trackQuery.trim());
        setTrackedOrder(order);
    } catch (err) {
        setError(t('orderNotFound'));
    } finally {
        setIsLoading(false);
    }
  };

  const handleSaveConfig = () => {
      localStorage.setItem('custom_api_url', customApiUrl);
      window.location.reload();
  };

  const getStepStatus = (stepStatus: OrderStatus, currentStatus: OrderStatus) => {
    const statusOrder = [
      OrderStatus.PENDING,
      OrderStatus.APPROVED,
      OrderStatus.CUTTING,
      OrderStatus.SEWING,
      OrderStatus.READY_FACTORY,
      OrderStatus.SENT_TO_SHOWROOM,
      OrderStatus.READY_SHOWROOM,
      OrderStatus.DELIVERED
    ];
    
    const currentIndex = statusOrder.indexOf(currentStatus);
    const stepIndex = statusOrder.indexOf(stepStatus);

    if (currentStatus === stepStatus) return 'current';
    if (currentIndex > stepIndex) return 'completed';
    return 'pending';
  };

  const trackingSteps = [
    { status: OrderStatus.PENDING, label: t('reviewing') },
    { status: OrderStatus.CUTTING, label: t('cuttingSewing') },
    { status: OrderStatus.SENT_TO_SHOWROOM, label: t('shipping') },
    { status: OrderStatus.READY_SHOWROOM, label: t('readyPickup') },
    { status: OrderStatus.DELIVERED, label: t('delivered') },
  ];

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gold-500 rounded-full blur-[150px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500 rounded-full blur-[150px]"></div>
      </div>

      {/* Top Controls */}
      <div className="absolute top-6 left-6 z-50 flex gap-2">
          <button 
            onClick={toggleLanguage}
            className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full font-bold text-sm hover:bg-white/20 transition-all flex items-center gap-2"
          >
            <Globe className="w-4 h-4" />
            {language === 'ar' ? 'English' : 'العربية'}
          </button>
          
          <button 
            onClick={() => setIsConfigOpen(true)}
            className="bg-white/10 backdrop-blur-md border border-white/20 text-white p-2 rounded-full hover:bg-white/20 transition-all"
            title="Connection Settings"
          >
            <Link2 className="w-4 h-4"/>
          </button>
      </div>

      {/* Connection Config Modal */}
      {isConfigOpen && (
          <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white p-6 rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-navy-900 flex items-center gap-2"><Link2 className="w-5 h-5"/> Server Connection</h3>
                      <button onClick={() => setIsConfigOpen(false)}><X className="w-5 h-5 text-gray-500"/></button>
                  </div>
                  <p className="text-xs text-gray-500 mb-4">Enter the backend server URL (e.g. for LAN access).</p>
                  <input 
                      value={customApiUrl}
                      onChange={e => setCustomApiUrl(e.target.value)}
                      className="w-full border p-3 rounded-xl mb-4 font-mono text-sm"
                      placeholder="http://localhost:5000/api"
                  />
                  <div className="flex gap-2">
                      <button onClick={handleSaveConfig} className="flex-1 bg-navy-900 text-white py-2 rounded-lg font-bold flex justify-center items-center gap-2">
                          <Save className="w-4 h-4"/> Save & Reload
                      </button>
                      <button onClick={() => {localStorage.removeItem('custom_api_url'); window.location.reload()}} className="px-4 py-2 text-xs text-red-500 hover:bg-red-50 rounded-lg">
                          Reset
                      </button>
                  </div>
              </div>
          </div>
      )}

      <div className={`bg-white w-full rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10 animate-fade-in min-h-[500px] transition-all duration-500 ease-in-out ${activeTab === 'customer' ? 'max-w-md' : 'max-w-4xl'}`}>
        {/* Right Side (Visual) - Hidden when activeTab is customer */}
        <div className={`md:w-1/2 bg-sand-50 p-8 flex-col justify-center items-center text-center border-b md:border-b-0 md:border-l border-gray-100 relative transition-all duration-500 ${activeTab === 'customer' ? 'hidden' : 'flex'}`}>
           <div className="mb-6 relative">
              <div className="w-32 h-32 bg-navy-900 rounded-full flex items-center justify-center shadow-xl z-10 relative">
                 <Scissors className="w-16 h-16 text-gold-500" />
              </div>
              <div className="absolute inset-0 bg-gold-500 rounded-full blur-xl opacity-20"></div>
           </div>
           <h1 className="text-3xl font-black text-navy-900 mb-2 tracking-wide">{t('appTitle')}</h1>
           <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
             {t('smartTailorDesc')}
           </p>
           
           <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-xs">
              <div className="flex flex-col items-center gap-1">
                 <div className="p-2 bg-white rounded-lg shadow-sm"><LayoutDashboard className="w-5 h-5 text-navy-800"/></div>
                 <span className="text-[10px] font-bold text-gray-400">{t('management')}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                 <div className="p-2 bg-white rounded-lg shadow-sm"><Store className="w-5 h-5 text-navy-800"/></div>
                 <span className="text-[10px] font-bold text-gray-400">{t('reception')}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                 <div className="p-2 bg-white rounded-lg shadow-sm"><Scissors className="w-5 h-5 text-navy-800"/></div>
                 <span className="text-[10px] font-bold text-gray-400">{t('manufacturing')}</span>
              </div>
           </div>
        </div>

        {/* Left Side (Form) */}
        <div className={`p-8 md:p-12 bg-white flex flex-col transition-all duration-500 ${activeTab === 'customer' ? 'w-full' : 'md:w-1/2'}`}>
          <div className="flex bg-gray-100 p-1 rounded-xl mb-8 shrink-0">
            <button 
              onClick={() => { setActiveTab('staff'); setError(''); setTrackedOrder(null); }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${activeTab === 'staff' || activeTab === 'register' ? 'bg-white text-navy-900 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t('staffLogin')}
            </button>
            <button 
              onClick={() => { setActiveTab('customer'); setError(''); setTrackedOrder(null); }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${activeTab === 'customer' ? 'bg-white text-navy-900 shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t('trackOrderBtn')}
            </button>
          </div>

          {activeTab === 'staff' ? (
            <form onSubmit={handleStaffLogin} className="space-y-5 flex-1 flex flex-col justify-center animate-in fade-in slide-in-from-right">
              <div className="text-center mb-2">
                <h2 className="text-xl font-bold text-navy-900">{t('loginSystemTitle')}</h2>
                <p className="text-xs text-gray-400 mt-1">{t('loginSubtitle')}</p>
              </div>
              
              <div className="space-y-4">
                <div className="relative group">
                  <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-gold-600 transition-colors" />
                  <input 
                    type="text" 
                    value={companyId}
                    onChange={e => setCompanyId(e.target.value)}
                    placeholder="رقم تعريف الشركة"
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
                <div className="relative group">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-gold-600 transition-colors" />
                  <input 
                    type="text" 
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder={t('username')}
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
                <div className="relative group">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-gold-600 transition-colors" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={t('password')}
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              {error && <div className="text-red-500 text-xs font-bold text-center bg-red-50 p-2 rounded-lg">{error}</div>}

              <button 
                type="submit" 
                disabled={isLoading}
                className={`w-full bg-navy-900 hover:bg-navy-800 text-white py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isLoading ? '...' : <><ShieldCheck className="w-5 h-5"/> {t('login')}</>}
              </button>

              <div className="mt-2 text-center flex flex-col gap-2">
                  <button type="button" onClick={() => setActiveTab('register')} className="text-xs text-blue-600 hover:underline font-bold">
                      تسجيل شركة جديدة؟
                  </button>
                  <button type="button" onClick={() => {setUsername('super'); setPassword('setup123');}} className="text-xs text-gray-300 hover:text-navy-900 flex items-center justify-center gap-1 mx-auto transition-colors">
                      <SettingsIcon className="w-3 h-3"/> Technical Support Access
                  </button>
              </div>
            </form>
          ) : activeTab === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4 flex-1 flex flex-col justify-center animate-in fade-in slide-in-from-right">
                <div className="text-center mb-2">
                    <h2 className="text-xl font-bold text-navy-900">إنشاء حساب جديد</h2>
                    <p className="text-xs text-gray-400 mt-1">سجل منشأتك الآن وابدأ العمل</p>
                </div>
                
                <div className="space-y-3">
                    <div className="relative group">
                        <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input value={regCompanyName} onChange={e => setRegCompanyName(e.target.value)} placeholder="اسم المنشأة / المحل" className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 bg-gray-50 focus:bg-white" required />
                    </div>
                    <div className="relative group">
                        <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input value={regUsername} onChange={e => setRegUsername(e.target.value)} placeholder="اسم مستخدم المدير" className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 bg-gray-50 focus:bg-white" required />
                    </div>
                    <div className="relative group">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="كلمة المرور" className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 bg-gray-50 focus:bg-white" required />
                    </div>
                    <div className="relative group">
                        <Phone className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input value={regPhone} onChange={e => setRegPhone(e.target.value)} placeholder="رقم الجوال (05...)" className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 bg-gray-50 focus:bg-white" required />
                    </div>
                    <div className="relative group">
                        <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 bg-gray-50 focus:bg-white" required />
                    </div>
                </div>

                {error && <div className="text-red-500 text-xs font-bold text-center bg-red-50 p-2 rounded-lg">{error}</div>}

                <button type="submit" disabled={isLoading} className="w-full bg-gold-600 hover:bg-gold-700 text-white py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2">
                    {isLoading ? '...' : <><UserPlus className="w-5 h-5"/> تسجيل</>}
                </button>
                <button type="button" onClick={() => setActiveTab('staff')} className="text-xs text-gray-500 hover:text-navy-900 font-bold">عودة لتسجيل الدخول</button>
            </form>
          ) : (
            <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in slide-in-from-right">
                {!trackedOrder ? (
                    <form onSubmit={handleTrackOrder} className="space-y-5 flex-1 flex flex-col justify-center">
                      <div className="text-center mb-6">
                        <h2 className="text-xl font-bold text-navy-900">{t('trackOrderTitle')}</h2>
                        <p className="text-xs text-gray-400 mt-1">{t('trackOrderSubtitle')}</p>
                      </div>

                      <div className="relative group">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-gold-600 transition-colors" />
                        <input 
                          type="text" 
                          value={trackQuery}
                          onChange={e => setTrackQuery(e.target.value)}
                          placeholder={`${t('orderId')} (1001)`}
                          className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white text-left font-mono"
                          dir="ltr"
                        />
                      </div>

                      {error && <div className="text-red-500 text-xs font-bold text-center bg-red-50 p-2 rounded-lg">{error}</div>}

                      <button type="submit" className="w-full bg-gold-600 hover:bg-gold-700 text-white py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                        {isLoading ? '...' : t('trackSearchBtn')}
                      </button>
                      
                      <div className="text-center mt-4 text-[10px] text-gray-400">
                          {t('noLoginNeeded')}
                      </div>
                    </form>
                ) : (
                    <div className="flex-1 overflow-y-auto pr-1">
                        <button onClick={() => setTrackedOrder(null)} className="text-xs text-gray-500 hover:text-navy-900 mb-4 flex items-center gap-1 font-bold">
                            <Search className="w-3 h-3"/> {t('searchAnother')}
                        </button>
                        
                        <div className="bg-navy-900 text-white p-4 rounded-xl mb-4 shadow-lg relative overflow-hidden">
                             <div className="absolute top-0 right-0 w-32 h-32 bg-gold-50 rounded-full blur-2xl opacity-10 pointer-events-none -mr-10 -mt-10"></div>
                             <div className="relative z-10">
                                 <div className="text-gold-500 font-mono text-xl font-black mb-1">#{trackedOrder.id}</div>
                                 <h3 className="text-lg font-bold mb-2">{trackedOrder.customerName}</h3>
                                 <div className="flex justify-between items-end text-xs text-gray-300">
                                     <div>{t('deliveryDate')}: <span className="font-mono text-white">{trackedOrder.deliveryDate}</span></div>
                                 </div>
                             </div>
                        </div>

                        <div className="space-y-4 pl-2 border-l-2 border-gray-100 ml-3 py-2">
                             {trackingSteps.map((step, idx) => {
                               const state = getStepStatus(step.status, trackedOrder.status);
                               // Custom merge logic for visuals
                               let isCompleted = state === 'completed';
                               if (step.status === OrderStatus.CUTTING && (trackedOrder.status === OrderStatus.SEWING || trackedOrder.status === OrderStatus.READY_FACTORY)) {
                                 isCompleted = true;
                               }
                               
                               const isCurrentDelivered = state === 'current' && step.status === OrderStatus.DELIVERED;

                               return (
                                 <div key={idx} className="flex items-center gap-3 relative">
                                    <div className={`
                                      w-7 h-7 rounded-full flex items-center justify-center border-2 shrink-0 z-10 bg-white
                                      ${state === 'completed' || isCompleted || isCurrentDelivered ? 'border-green-500 text-green-500' : 
                                        state === 'current' ? 'border-gold-500 text-gold-500' : 
                                        'border-gray-200 text-gray-300'}
                                    `}>
                                      {state === 'completed' || isCompleted || isCurrentDelivered ? <CheckCircle2 className="w-4 h-4" /> : 
                                       state === 'current' ? <Clock className="w-4 h-4 animate-pulse" /> : 
                                       <Circle className="w-4 h-4" />}
                                    </div>
                                    <div className={`text-sm ${state === 'current' ? 'font-bold text-navy-900' : 'text-gray-500'}`}>
                                       {step.label}
                                       {state === 'current' && !isCurrentDelivered && <span className="block text-[10px] text-gold-600 font-normal">{t('workingOnIt')}</span>}
                                    </div>
                                 </div>
                               );
                             })}
                        </div>
                    </div>
                )}
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

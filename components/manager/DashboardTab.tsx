
import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, Showroom, FabricItem, Tailor, SystemSettings } from '../../types';
import { Activity, TrendingUp, DollarSign, Store, Check, Building2, PieChart, Scissors, AlertCircle, Fingerprint, Plus, Users, UserPlus, ShoppingBag, Bell } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface DashboardTabProps {
  orders: Order[];
  showrooms: Showroom[];
  inventory: FabricItem[];
  tailors: Tailor[];
  settings: SystemSettings;
  onUpdateOrder: (order: Order) => void;
  api: any; // Injected API
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ orders, showrooms, inventory, tailors, settings, onUpdateOrder, api }) => {
  const { t } = useLanguage();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [companyInfo, setCompanyInfo] = useState<{ID: string, CompanyName: string} | null>(null);

  useEffect(() => {
      if (api && api.auth) {
          api.auth.getCompanyInfo()
            .then((info: any) => setCompanyInfo(info))
            .catch((err: any) => console.error("Failed to load company info", err));
      }
  }, [api]);
  
  const monthlyOrders = orders.filter(o => o.date.startsWith(selectedMonth));
  
  const totalRevenue = monthlyOrders.reduce((sum, order) => sum + order.price, 0);
  const totalVAT = totalRevenue * (settings.vatRate / (1 + settings.vatRate));
  const totalNet = totalRevenue - totalVAT;
  const totalCompletedMonth = monthlyOrders.filter(o => o.status === OrderStatus.DELIVERED).length;

  // Alerts Logic
  const lowStockItems = inventory.flatMap(i => i.variants.filter(v => v.quantity < 50).map(v => ({ name: i.name, color: v.color, qty: v.quantity })));
  const lateOrders = orders.filter(o => o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.READY_SHOWROOM && new Date(o.deliveryDate) < new Date());
  
  const showroomStats = showrooms.map(s => {
      const sOrders = monthlyOrders.filter(o => o.showroomId === s.id);
      const sRevenue = sOrders.reduce((sum, o) => sum + o.price, 0);
      return { 
          ...s, 
          ordersCount: sOrders.length, 
          revenue: sRevenue, 
          completed: sOrders.filter(o => o.status === OrderStatus.DELIVERED).length, 
          active: sOrders.filter(o => o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.READY_SHOWROOM).length 
      };
  });

  const fabricStats = inventory.map(item => {
      const consumed = monthlyOrders
          .filter(o => o.fabric === item.name)
          .reduce((sum, o) => sum + o.fabricUsed, 0);
      const totalStock = item.variants.reduce((sum, v) => sum + v.quantity, 0);
      const lowStockVariants = item.variants.filter(v => v.quantity < 50);
      return { ...item, consumed, totalStock, lowStockVariants };
  });

  const tailorStats = tailors.map(t => {
      const completedMonth = monthlyOrders.filter(o => o.assignedTailorId === t.id && o.status === OrderStatus.DELIVERED).length;
      const currentBacklog = orders.filter(o => o.assignedTailorId === t.id && (o.status === OrderStatus.APPROVED || o.status === OrderStatus.CUTTING || o.status === OrderStatus.SEWING)).length;
      return { ...t, completedMonth, currentBacklog };
  });

  const reprintRequests = orders.filter(o => o.reprintRequested);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
             <div>
                <h2 className="text-2xl font-black text-navy-900 flex items-center gap-2">
                    <Activity className="w-7 h-7 text-gold-600"/> {t('dashboard')}
                </h2>
                <p className="text-gray-500 text-sm mt-1">{new Date().toLocaleDateString('en-US', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}</p>
             </div>
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border shadow-sm">
                <span className="text-xs font-bold text-gray-400 uppercase">{t('period')}:</span>
                <input 
                    type="month" 
                    value={selectedMonth} 
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-transparent text-sm font-bold outline-none text-navy-900"
                />
            </div>
        </div>
        
        {/* TOP: Company Info & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Company Card */}
            <div className="lg:col-span-2 bg-gradient-to-r from-navy-900 to-navy-800 text-white p-6 rounded-3xl shadow-lg flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-2xl font-black mb-1">{companyInfo?.CompanyName || t('loading')}</h3>
                    <p className="text-navy-200 text-sm flex items-center gap-2 mb-4">
                        <Fingerprint className="w-4 h-4"/> 
                        {t('companyId')}: <span className="bg-white/20 px-2 py-0.5 rounded font-mono font-bold text-white select-all">{companyInfo?.ID || '...'}</span>
                    </p>
                    
                    {/* Quick Stats Mini-Bar */}
                    <div className="flex gap-4">
                        <div className="bg-black/20 px-3 py-1.5 rounded-lg">
                            <span className="text-xs text-gold-400 block font-bold uppercase">{t('activeOrdersCount')}</span>
                            <span className="font-mono font-bold">{orders.filter(o => o.status !== OrderStatus.DELIVERED).length}</span>
                        </div>
                        <div className="bg-black/20 px-3 py-1.5 rounded-lg">
                            <span className="text-xs text-green-400 block font-bold uppercase">{t('staff')}</span>
                            <span className="font-mono font-bold">{tailors.length}</span>
                        </div>
                    </div>
                </div>
                <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
                    <Building2 className="w-40 h-40 -mb-8 -mr-8"/>
                </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-center">
                <h4 className="font-bold text-navy-900 mb-3 text-sm uppercase tracking-wide">{t('quickActions')}</h4>
                <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-gold-50 text-gray-600 hover:text-gold-700 rounded-xl transition-all border border-gray-100 hover:border-gold-200 group">
                        <div className="bg-white p-2 rounded-full shadow-sm mb-1 group-hover:scale-110 transition-transform"><Plus className="w-4 h-4"/></div>
                        <span className="text-xs font-bold">{t('newOrder')}</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-700 rounded-xl transition-all border border-gray-100 hover:border-blue-200 group">
                        <div className="bg-white p-2 rounded-full shadow-sm mb-1 group-hover:scale-110 transition-transform"><UserPlus className="w-4 h-4"/></div>
                        <span className="text-xs font-bold">{t('add')} {t('staff')}</span>
                    </button>
                </div>
            </div>
        </div>

        {/* ALERTS SECTION (If any) */}
        {(lowStockItems.length > 0 || lateOrders.length > 0) && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-4 animate-in slide-in-from-top-4">
                <h3 className="font-bold text-red-800 text-sm mb-3 flex items-center gap-2">
                    <Bell className="w-4 h-4"/> {t('systemAlerts')}
                </h3>
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                    {lowStockItems.slice(0, 3).map((item, idx) => (
                        <div key={`stock-${idx}`} className="bg-white p-2 px-3 rounded-lg border border-red-100 shadow-sm flex items-center gap-2 min-w-fit">
                            <AlertCircle className="w-4 h-4 text-red-500"/>
                            <span className="text-xs font-bold text-gray-700">{t('lowStock')}: {item.name} ({item.color}) - {item.qty}m</span>
                        </div>
                    ))}
                    {lateOrders.slice(0, 3).map((order, idx) => (
                        <div key={`late-${idx}`} className="bg-white p-2 px-3 rounded-lg border border-red-100 shadow-sm flex items-center gap-2 min-w-fit">
                            <AlertCircle className="w-4 h-4 text-orange-500"/>
                            <span className="text-xs font-bold text-gray-700">{t('lateOrder')} #{order.id} ({order.deliveryDate})</span>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* MAIN STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-gray-500 mb-1 text-xs font-bold uppercase tracking-wider">{t('totalRevenue')}</p>
                        <h3 className="text-2xl font-black text-navy-900">{totalRevenue.toLocaleString()}</h3>
                    </div>
                    <div className="bg-green-100 p-2.5 rounded-xl text-green-700"><TrendingUp className="w-5 h-5"/></div>
                </div>
                <div className="mt-4 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-3/4"></div>
                </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-gray-500 mb-1 text-xs font-bold uppercase tracking-wider">{t('netIncome')}</p>
                        <h3 className="text-2xl font-black text-green-600">{totalNet.toLocaleString()}</h3>
                    </div>
                    <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-700"><DollarSign className="w-5 h-5"/></div>
                </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-gray-500 mb-1 text-xs font-bold uppercase tracking-wider">{t('newOrders')}</p>
                        <h3 className="text-2xl font-black text-orange-600">{monthlyOrders.length}</h3>
                    </div>
                    <div className="bg-orange-100 p-2.5 rounded-xl text-orange-700"><ShoppingBag className="w-5 h-5"/></div>
                </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-gray-500 mb-1 text-xs font-bold uppercase tracking-wider">{t('completed')}</p>
                        <h3 className="text-2xl font-black text-blue-600">{totalCompletedMonth}</h3>
                    </div>
                    <div className="bg-blue-100 p-2.5 rounded-xl text-blue-700"><Check className="w-5 h-5"/></div>
                </div>
            </div>
        </div>

        {/* DETAILS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Showrooms Table */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h4 className="font-bold text-lg mb-4 text-navy-900 flex items-center gap-2">
                    <Store className="w-5 h-5 text-gray-400"/> {t('showroomsPerformance')}
                </h4>
                <div className="overflow-x-auto">
                    <table className="w-full text-start text-sm">
                        <thead className="bg-gray-50 text-gray-500">
                            <tr>
                                <th className="p-3 text-start rounded-l-lg">{t('name')}</th>
                                <th className="p-3 text-start">{t('newOrders')}</th>
                                <th className="p-3 text-start">{t('completed')}</th>
                                <th className="p-3 text-start rounded-r-lg">{t('totalRevenue')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {showroomStats.map(s => (
                                <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                                    <td className="p-3 font-bold flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${s.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                        {s.name}
                                    </td>
                                    <td className="p-3 font-bold">{s.ordersCount}</td>
                                    <td className="p-3 text-green-600 font-bold">{s.completed}</td>
                                    <td className="p-3 font-bold">{s.revenue.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Inventory Usage */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h4 className="font-bold text-lg mb-4 text-navy-900 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-gray-400"/> {t('inventoryUsage')}
                </h4>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                    {fabricStats.map(fc => (
                        <div key={fc.id} className="border-b pb-3 last:border-0">
                            <div className="flex justify-between items-center mb-1">
                                <span className="font-bold text-sm text-navy-900">{fc.name}</span>
                                <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600">{t('stock')}: {fc.totalStock}m</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 mb-2 overflow-hidden">
                                <div className="bg-navy-900 h-2 rounded-full" style={{width: `${Math.min((fc.consumed / (fc.totalStock + 1)) * 100, 100)}%`}}></div>
                            </div>
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>{t('consumed')}: <b>{fc.consumed}m</b></span>
                                {fc.lowStockVariants.length > 0 && (
                                    <span className="text-red-500 font-bold flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Low Variants: {fc.lowStockVariants.length}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Tailors Table */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h4 className="font-bold text-lg mb-4 text-navy-900 flex items-center gap-2">
                <Scissors className="w-5 h-5 text-gray-400"/> {t('tailorPerformance')}
            </h4>
            <div className="overflow-x-auto">
                <table className="w-full text-start text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                        <tr>
                            <th className="p-3 text-start rounded-l-lg">{t('name')}</th>
                            <th className="p-3 text-start">{t('backlog')}</th>
                            <th className="p-3 text-start rounded-r-lg">{t('doneMo')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tailorStats.map(t => (
                            <tr key={t.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                                <td className="p-3 font-bold flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-navy-700">
                                        {t.name.charAt(0)}
                                    </div>
                                    {t.name}
                                </td>
                                <td className="p-3">
                                    <span className="bg-orange-50 text-orange-700 px-2 py-1 rounded font-bold">{t.currentBacklog}</span>
                                </td>
                                <td className="p-3 text-green-600 font-bold">{t.completedMonth}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
        
        {/* Reprint Requests */}
        {reprintRequests.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                <h3 className="font-bold text-red-800 text-lg mb-4 flex items-center gap-2"><AlertCircle className="w-5 h-5"/> {t('reprintRequests')}</h3>
                <div className="space-y-3">
                    {reprintRequests.map(req => (
                        <div key={req.id} className="bg-white p-4 rounded-xl flex justify-between items-center shadow-sm">
                            <div>
                                <div className="font-bold text-navy-900">#{req.id} - {req.customerName}</div>
                                <div className="text-sm text-gray-500">{req.reprintReason}</div>
                            </div>
                            <button onClick={() => { window.print(); onUpdateOrder({...req, reprintRequested: false}); }} className="bg-navy-900 text-white px-4 py-2 rounded-lg font-bold">{t('approvePrint')}</button>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );
};

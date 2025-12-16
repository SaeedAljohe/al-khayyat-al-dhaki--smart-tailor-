import React, { useState } from 'react';
import { Order, Showroom, SystemSettings, Factory, Tailor, OrderStatus } from '../../types';
import { Filter, Store, Scissors, Factory as FactoryIcon, CheckCircle2, AlertTriangle, Clock, Users, ClipboardList, Search, Edit, Save, X, Printer, Calendar } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface ReportsTabProps {
  orders: Order[];
  showrooms: Showroom[];
  settings: SystemSettings;
  type: 'financial' | 'operational';
  factories: Factory[];
  tailors: Tailor[];
  onUpdateOrder: (order: Order) => void;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({ orders, showrooms, settings, type, factories, tailors, onUpdateOrder }) => {
  const { t } = useLanguage();
  
  // State for Filters
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedReportShowroom, setSelectedReportShowroom] = useState('');

  // State for Workflow Sub-tabs (Operational Only)
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<'staff' | 'orders'>('staff');
  
  // State for Order Editing
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>(OrderStatus.PENDING);

  const filteredOrders = orders.filter(o => {
      const dateMatch = (!dateFrom || o.date >= dateFrom) && (!dateTo || o.date <= dateTo);
      const showroomMatch = !selectedReportShowroom || o.showroomId === selectedReportShowroom;
      return dateMatch && showroomMatch;
  });

  // Financial Calculations
  const gross = filteredOrders.reduce((acc, o) => acc + o.price, 0);
  const vat = gross * (settings.vatRate / (1 + settings.vatRate));
  const net = gross - vat;

  // --- Operational Calculations (Staff Monitoring) ---
  const showroomMatrix = showrooms.map(sh => {
      const shOrders = filteredOrders.filter(o => o.showroomId === sh.id);
      return {
          id: sh.id,
          name: sh.name,
          pending: shOrders.filter(o => o.status === OrderStatus.PENDING).length,
          inProduction: shOrders.filter(o => [OrderStatus.APPROVED, OrderStatus.CUTTING, OrderStatus.SEWING].includes(o.status)).length,
          ready: shOrders.filter(o => [OrderStatus.READY_FACTORY, OrderStatus.SENT_TO_SHOWROOM, OrderStatus.READY_SHOWROOM].includes(o.status)).length,
          delivered: shOrders.filter(o => o.status === OrderStatus.DELIVERED).length,
          alteration: shOrders.filter(o => o.status === OrderStatus.ALTERATION).length,
          total: shOrders.length
      };
  });

  const factoryMatrix = factories.map(fac => {
      const facOrders = filteredOrders.filter(o => {
          const showroom = showrooms.find(s => s.id === o.showroomId);
          return showroom?.linkedFactoryId === fac.id;
      });
      return {
          id: fac.id,
          name: fac.name,
          pending: facOrders.filter(o => o.status === OrderStatus.PENDING).length,
          inProduction: facOrders.filter(o => [OrderStatus.APPROVED, OrderStatus.CUTTING, OrderStatus.SEWING].includes(o.status)).length,
          ready: facOrders.filter(o => [OrderStatus.READY_FACTORY, OrderStatus.SENT_TO_SHOWROOM].includes(o.status)).length,
          returned: facOrders.filter(o => o.status === OrderStatus.ALTERATION).length,
          total: facOrders.length
      };
  });

  const tailorStats = tailors.map(tailor => {
      const tOrders = filteredOrders.filter(o => o.assignedTailorId === tailor.id);
      return {
          id: tailor.id,
          name: tailor.name,
          active: tOrders.filter(o => [OrderStatus.APPROVED, OrderStatus.CUTTING, OrderStatus.SEWING].includes(o.status)).length,
          completed: tOrders.filter(o => [OrderStatus.READY_FACTORY, OrderStatus.SENT_TO_SHOWROOM, OrderStatus.READY_SHOWROOM, OrderStatus.DELIVERED].includes(o.status)).length,
          alteration: tOrders.filter(o => o.status === OrderStatus.ALTERATION).length,
          totalAssigned: tOrders.length
      };
  });

  // --- Order Monitoring Logic ---
  const filteredMonitoringOrders = orders.filter(o => {
      const matchSearch = o.id.includes(orderSearch) || o.customerName.includes(orderSearch) || o.phone.includes(orderSearch);
      const matchStatus = !statusFilter || o.status === statusFilter;
      const dateMatch = (!dateFrom || o.date >= dateFrom) && (!dateTo || o.date <= dateTo);
      const showroomMatch = !selectedReportShowroom || o.showroomId === selectedReportShowroom;
      
      return matchSearch && matchStatus && dateMatch && showroomMatch;
  });

  const openEditStatus = (order: Order) => {
      setEditingOrder(order);
      setNewStatus(order.status);
  };

  const saveStatusChange = () => {
      if (editingOrder) {
          onUpdateOrder({
              ...editingOrder,
              status: newStatus
          });
          setEditingOrder(null);
      }
  };

  const handlePrint = () => {
      window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in">
        {/* PRINT HEADER (Visible only when printing) */}
        <div className="hidden print:block mb-8 text-center border-b-2 border-black pb-4">
             <h1 className="text-3xl font-black mb-2">{t('appTitle')}</h1>
             <h2 className="text-xl font-bold uppercase tracking-widest text-gray-600">
                 {type === 'financial' ? t('financialReport') : t('operationsReport')}
             </h2>
             <div className="flex justify-between mt-4 text-sm font-bold text-gray-500">
                 <span>{t('generatedOn')}: {new Date().toLocaleDateString()}</span>
                 <span>{t('period')}: {dateFrom || '---'} {t('to')} {dateTo || '---'}</span>
             </div>
        </div>

        {/* Filters Header (Hidden when printing) */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-4 items-end print:hidden">
            <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">{t('from')}</label>
                <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border p-2 rounded-lg text-sm" />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">{t('to')}</label>
                <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border p-2 rounded-lg text-sm" />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">{t('showrooms')}</label>
                <select value={selectedReportShowroom} onChange={e => setSelectedReportShowroom(e.target.value)} className="border p-2 rounded-lg text-sm">
                    <option value="">{t('allShowrooms')}</option>
                    {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>
            <button className="bg-navy-900 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:bg-navy-800 transition-colors">
                <Filter className="w-4 h-4"/> {t('filter')}
            </button>
            <div className="flex-1"></div>
            <button onClick={handlePrint} className="bg-gold-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:bg-gold-600 transition-colors">
                <Printer className="w-4 h-4"/> {t('printReport')}
            </button>
        </div>

        {/* FINANCIAL REPORT VIEW */}
        {type === 'financial' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2">
                
                {/* 1. Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4">
                    <div className="bg-white p-6 rounded-2xl shadow-sm text-center border-b-4 border-navy-900 print:border-2 print:border-gray-300 print:shadow-none">
                        <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">{t('grossSales')}</p>
                        <h3 className="text-3xl font-black text-navy-900 mt-2">{gross.toLocaleString()} <span className="text-sm text-gray-400">{t('sar')}</span></h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm text-center border-b-4 border-red-500 print:border-2 print:border-gray-300 print:shadow-none">
                        <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">{t('vat')}</p>
                        <h3 className="text-3xl font-black text-red-600 mt-2">{vat.toLocaleString()} <span className="text-sm text-gray-400">{t('sar')}</span></h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm text-center border-b-4 border-green-500 print:border-2 print:border-gray-300 print:shadow-none">
                        <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">{t('netSales')}</p>
                        <h3 className="text-3xl font-black text-green-600 mt-2">{net.toLocaleString()} <span className="text-sm text-gray-400">{t('sar')}</span></h3>
                    </div>
                </div>

                {/* 2. Detailed Transaction Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:border-2 print:border-gray-300 print:shadow-none print:rounded-none">
                    <div className="p-4 bg-gray-50 border-b flex justify-between items-center print:bg-white print:border-b-2 print:border-black">
                        <h3 className="font-bold text-navy-900 flex items-center gap-2">
                            <ClipboardList className="w-5 h-5"/> {t('transactionDetails')}
                        </h3>
                        <span className="text-xs text-gray-500 print:hidden">{filteredOrders.length} {t('ordersFollowUp')}</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-center text-sm">
                            <thead className="bg-white text-gray-600 border-b-2 border-gray-100 print:border-black">
                                <tr>
                                    <th className="p-3 text-start">{t('orderId')}</th>
                                    <th className="p-3">{t('date')}</th>
                                    <th className="p-3 text-start">{t('name')}</th>
                                    <th className="p-3">{t('showrooms')}</th>
                                    <th className="p-3">{t('total')}</th>
                                    <th className="p-3 text-red-600">{t('vat')}</th>
                                    <th className="p-3 text-green-600">{t('netIncome')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y print:divide-gray-300">
                                {filteredOrders.map(order => {
                                    const orderVat = order.price * (settings.vatRate / (1 + settings.vatRate));
                                    const orderNet = order.price - orderVat;
                                    return (
                                        <tr key={order.id} className="hover:bg-gray-50 print:hover:bg-transparent">
                                            <td className="p-3 text-start font-mono font-bold">#{order.id}</td>
                                            <td className="p-3 text-gray-500">{order.date}</td>
                                            <td className="p-3 text-start font-bold">{order.customerName}</td>
                                            <td className="p-3 text-xs">{showrooms.find(s=>s.id === order.showroomId)?.name}</td>
                                            <td className="p-3 font-bold">{order.price.toLocaleString()}</td>
                                            <td className="p-3 text-red-600">{orderVat.toFixed(2)}</td>
                                            <td className="p-3 text-green-600 font-bold">{orderNet.toFixed(2)}</td>
                                        </tr>
                                    );
                                })}
                                {/* Totals Row */}
                                <tr className="bg-gray-50 font-black border-t-2 border-gray-200 print:bg-gray-100 print:border-black">
                                    <td colSpan={4} className="p-3 text-end uppercase tracking-wider">{t('total')}</td>
                                    <td className="p-3 text-navy-900">{gross.toLocaleString()}</td>
                                    <td className="p-3 text-red-600">{vat.toLocaleString()}</td>
                                    <td className="p-3 text-green-600">{net.toLocaleString()}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}

        {/* OPERATIONAL (WORKFLOW) VIEW */}
        {type === 'operational' && (
            <div className="space-y-6">
                
                {/* Sub-Tabs Navigation (Hidden when printing) */}
                <div className="flex bg-gray-100 p-1 rounded-xl w-fit print:hidden">
                    <button 
                        onClick={() => setActiveWorkflowTab('staff')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeWorkflowTab === 'staff' ? 'bg-white text-navy-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Users className="w-4 h-4"/> {t('staffMonitoring')}
                    </button>
                    <button 
                        onClick={() => setActiveWorkflowTab('orders')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeWorkflowTab === 'orders' ? 'bg-white text-navy-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <ClipboardList className="w-4 h-4"/> {t('orderMonitoring')}
                    </button>
                </div>

                {/* TAB 1: STAFF MONITORING */}
                {activeWorkflowTab === 'staff' && (
                    <div className="space-y-8 animate-in fade-in">
                        {/* 1. Showrooms Matrix */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:border-2 print:border-gray-300 print:shadow-none">
                            <div className="p-4 bg-gray-50 border-b flex items-center gap-2 print:bg-white print:border-black">
                                <Store className="w-5 h-5 text-navy-900"/>
                                <h3 className="font-bold text-navy-900">{t('showroomsPerformance')}</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-center text-sm">
                                    <thead className="bg-white text-gray-500 border-b print:text-black">
                                        <tr>
                                            <th className="p-3 text-start">{t('name')}</th>
                                            <th className="p-3 bg-yellow-50 text-yellow-700 print:bg-white print:text-black">{t('waiting')}</th>
                                            <th className="p-3 bg-blue-50 text-blue-700 print:bg-white print:text-black">{t('inProgress')}</th>
                                            <th className="p-3 bg-green-50 text-green-700 print:bg-white print:text-black">{t('readyPickup')}</th>
                                            <th className="p-3 bg-gray-50 text-gray-700 print:bg-white print:text-black">{t('delivered')}</th>
                                            <th className="p-3 bg-red-50 text-red-700 print:bg-white print:text-black">{t('alteration')}</th>
                                            <th className="p-3 font-bold">{t('total')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y print:divide-gray-300">
                                        {showroomMatrix.map(sh => (
                                            <tr key={sh.id} className="hover:bg-gray-50 print:hover:bg-transparent">
                                                <td className="p-3 text-start font-bold">{sh.name}</td>
                                                <td className="p-3 font-bold text-yellow-600 print:text-black">{sh.pending}</td>
                                                <td className="p-3 font-bold text-blue-600 print:text-black">{sh.inProduction}</td>
                                                <td className="p-3 font-bold text-green-600 print:text-black">{sh.ready}</td>
                                                <td className="p-3 font-bold text-gray-600 print:text-black">{sh.delivered}</td>
                                                <td className="p-3 font-bold text-red-600 print:text-black">{sh.alteration}</td>
                                                <td className="p-3 font-black">{sh.total}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* 2. Factories Matrix */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:border-2 print:border-gray-300 print:shadow-none print:break-inside-avoid">
                            <div className="p-4 bg-gray-50 border-b flex items-center gap-2 print:bg-white print:border-black">
                                <FactoryIcon className="w-5 h-5 text-navy-900"/>
                                <h3 className="font-bold text-navy-900">{t('factoryManagement')}</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-center text-sm">
                                    <thead className="bg-white text-gray-500 border-b print:text-black">
                                        <tr>
                                            <th className="p-3 text-start">{t('name')}</th>
                                            <th className="p-3 bg-yellow-50 text-yellow-700 print:bg-white print:text-black">{t('waiting')}</th>
                                            <th className="p-3 bg-blue-50 text-blue-700 print:bg-white print:text-black">{t('activeProductionLine')}</th>
                                            <th className="p-3 bg-green-50 text-green-700 print:bg-white print:text-black">{t('completed')} (In Factory)</th>
                                            <th className="p-3 bg-red-50 text-red-700 print:bg-white print:text-black">{t('returnedToFactory')}</th>
                                            <th className="p-3 font-bold">{t('total')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y print:divide-gray-300">
                                        {factoryMatrix.map(fac => (
                                            <tr key={fac.id} className="hover:bg-gray-50 print:hover:bg-transparent">
                                                <td className="p-3 text-start font-bold">{fac.name}</td>
                                                <td className="p-3 font-bold text-yellow-600 print:text-black">{fac.pending}</td>
                                                <td className="p-3 font-bold text-blue-600 print:text-black">{fac.inProduction}</td>
                                                <td className="p-3 font-bold text-green-600 print:text-black">{fac.ready}</td>
                                                <td className="p-3 font-bold text-red-600 print:text-black">{fac.returned}</td>
                                                <td className="p-3 font-black">{fac.total}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* 3. Tailors Grid */}
                        <div className="print:break-inside-avoid">
                            <div className="flex items-center gap-2 mb-4">
                                <Scissors className="w-5 h-5 text-navy-900"/>
                                <h3 className="font-bold text-navy-900 text-lg">{t('tailorPerformance')}</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print:grid-cols-3">
                                {tailorStats.map(stat => (
                                    <div key={stat.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow print:border-gray-300 print:shadow-none">
                                        <div className="flex justify-between items-center mb-3">
                                            <h4 className="font-bold text-lg">{stat.name}</h4>
                                            <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500 print:border print:bg-white">Total: {stat.totalAssigned}</span>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                            <div className="bg-blue-50 p-2 rounded-lg text-blue-700 print:bg-white print:text-black print:border">
                                                <span className="block font-bold text-lg">{stat.active}</span>
                                                <span>{t('inProgress')}</span>
                                            </div>
                                            <div className="bg-green-50 p-2 rounded-lg text-green-700 print:bg-white print:text-black print:border">
                                                <span className="block font-bold text-lg">{stat.completed}</span>
                                                <span>{t('completed')}</span>
                                            </div>
                                            <div className="bg-red-50 p-2 rounded-lg text-red-700 print:bg-white print:text-black print:border">
                                                <span className="block font-bold text-lg">{stat.alteration}</span>
                                                <span>{t('alteration')}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: ORDER MONITORING & EDITING */}
                {activeWorkflowTab === 'orders' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 animate-in fade-in print:border-2 print:border-gray-300 print:shadow-none print:rounded-none">
                        <div className="p-4 border-b flex flex-col md:flex-row justify-between items-center gap-4 print:hidden">
                             <h3 className="font-bold text-navy-900 flex items-center gap-2">
                                <ClipboardList className="w-5 h-5"/> {t('allOrders')}
                             </h3>
                             <div className="flex gap-2 w-full md:w-auto">
                                 <div className="relative flex-1 md:w-64">
                                     <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                                     <input 
                                         value={orderSearch}
                                         onChange={e => setOrderSearch(e.target.value)}
                                         placeholder={`${t('searchPlaceholder')} / ID`}
                                         className="w-full pr-10 pl-4 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:ring-1 focus:ring-navy-900 outline-none"
                                     />
                                 </div>
                                 <select 
                                     value={statusFilter} 
                                     onChange={e => setStatusFilter(e.target.value)}
                                     className="border rounded-lg text-sm px-2 bg-gray-50"
                                 >
                                     <option value="">{t('allStatuses')}</option>
                                     {Object.values(OrderStatus).map(st => <option key={st} value={st}>{t(st)}</option>)}
                                 </select>
                             </div>
                        </div>
                        
                        {/* Print Header for Orders Tab */}
                        <div className="hidden print:block p-4 border-b">
                            <h3 className="font-bold text-lg">{t('orderMonitoring')}</h3>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-start text-sm">
                                <thead className="bg-gray-50 text-gray-600 print:text-black print:border-b-2 print:border-black">
                                    <tr>
                                        <th className="p-4 text-start">{t('orderId')}</th>
                                        <th className="p-4 text-start">{t('date')}</th>
                                        <th className="p-4 text-start">{t('name')}</th>
                                        <th className="p-4 text-start">{t('showrooms')}</th>
                                        <th className="p-4 text-start">{t('status')}</th>
                                        <th className="p-4 text-start print:hidden">{t('actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y print:divide-gray-300">
                                    {filteredMonitoringOrders.map(order => (
                                        <tr key={order.id} className="hover:bg-gray-50 print:hover:bg-transparent">
                                            <td className="p-4 font-mono font-bold text-navy-900">#{order.id}</td>
                                            <td className="p-4 text-gray-500 text-xs">{order.date}</td>
                                            <td className="p-4 font-bold">{order.customerName}</td>
                                            <td className="p-4 text-xs text-gray-500">
                                                {showrooms.find(s => s.id === order.showroomId)?.name}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold border print:border-black print:bg-white print:text-black
                                                    ${order.status === OrderStatus.DELIVERED ? 'bg-green-100 text-green-800 border-green-200' : 
                                                      order.status === OrderStatus.ALTERATION ? 'bg-red-100 text-red-800 border-red-200' :
                                                      'bg-gray-100 text-gray-800 border-gray-200'}
                                                `}>
                                                    {t(order.status)}
                                                </span>
                                            </td>
                                            <td className="p-4 print:hidden">
                                                <button 
                                                    onClick={() => openEditStatus(order)}
                                                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100"
                                                >
                                                    <Edit className="w-3 h-3"/> {t('editStatus')}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredMonitoringOrders.length === 0 && (
                                        <tr><td colSpan={6} className="p-8 text-center text-gray-400 font-bold">{t('noOrdersFound')}</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* STATUS EDIT MODAL (Hidden when printing) */}
        {editingOrder && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:hidden">
                <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl animate-in zoom-in duration-200">
                     <div className="flex justify-between items-center mb-4 border-b pb-3">
                        <h3 className="font-bold text-lg text-navy-900">{t('changeStatusTitle')}</h3>
                        <button onClick={() => setEditingOrder(null)}><X className="w-5 h-5 text-gray-400"/></button>
                     </div>
                     <div className="mb-4 bg-gray-50 p-3 rounded-lg text-sm border">
                         <p className="font-bold text-navy-900 mb-1">Order #{editingOrder.id}</p>
                         <p className="text-gray-500">{editingOrder.customerName}</p>
                     </div>
                     <label className="block text-xs font-bold text-gray-500 mb-2">{t('newStatus')}</label>
                     <select 
                        value={newStatus}
                        onChange={e => setNewStatus(e.target.value as OrderStatus)}
                        className="w-full border-2 border-gray-200 p-3 rounded-xl font-bold text-navy-900 mb-6 focus:border-navy-900 outline-none"
                     >
                         {Object.values(OrderStatus).map(st => (
                             <option key={st} value={st}>{t(st)}</option>
                         ))}
                     </select>
                     <button 
                        onClick={saveStatusChange}
                        className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold flex justify-center gap-2 hover:bg-navy-800"
                     >
                         <Save className="w-4 h-4"/> {t('update')}
                     </button>
                </div>
            </div>
        )}
    </div>
  );
};
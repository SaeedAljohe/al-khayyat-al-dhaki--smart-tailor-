
import React, { useState } from 'react';
import { Order, OrderStatus, StyleOption, Tailor, SystemSettings } from '../types';
import { Scissors, CheckCircle, Clock, Truck, PlayCircle, ClipboardCheck, Printer, AlertTriangle, X, UserCog, Check, RotateCcw, Users } from 'lucide-react';
import { ThobeVisualizer } from './ThobeVisualizer';
import { useLanguage } from '../utils/LanguageContext';

interface FactoryViewProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  onUpdateOrder: (order: Order) => void;
  styleOptions: StyleOption[];
  tailors: Tailor[];
  settings: SystemSettings;
}

export const TailorView: React.FC<FactoryViewProps> = ({ orders, onUpdateStatus, onUpdateOrder, styleOptions, tailors, settings }) => {
  const { t } = useLanguage();
  const pendingOrders = orders.filter(o => o.status === OrderStatus.PENDING);
  // Include ALTERATION in active orders
  const activeOrders = orders.filter(o => [OrderStatus.APPROVED, OrderStatus.CUTTING, OrderStatus.SEWING, OrderStatus.READY_FACTORY, OrderStatus.ALTERATION].includes(o.status));

  // Print Modal State
  const [printOrder, setPrintOrder] = useState<Order | null>(null);
  
  // Derived state to ensure modal shows live data (updated print count) immediately
  const livePrintOrder = printOrder ? orders.find(o => o.id === printOrder.id) || printOrder : null;

  const [reprintReason, setReprintReason] = useState('');
  const [showReprintModal, setShowReprintModal] = useState<string | null>(null);

  // Assignment Modal
  const [assignModalOrder, setAssignModalOrder] = useState<Order | null>(null);
  const [recommendedTailorId, setRecommendedTailorId] = useState<string>('');
  const [manualTailorId, setManualTailorId] = useState<string>('');

  const getTailorStats = (tailorId: string) => {
      const active = orders.filter(o => 
          o.assignedTailorId === tailorId && 
          (o.status === OrderStatus.APPROVED || o.status === OrderStatus.CUTTING || o.status === OrderStatus.SEWING || o.status === OrderStatus.ALTERATION)
      ).length;

      const completed = orders.filter(o => 
          o.assignedTailorId === tailorId && 
          (o.status === OrderStatus.READY_FACTORY || o.status === OrderStatus.SENT_TO_SHOWROOM || o.status === OrderStatus.READY_SHOWROOM || o.status === OrderStatus.DELIVERED)
      ).length;

      return { active, completed };
  };

  const getRecommendedTailor = () => {
      // 1. Calculate stats for all tailors
      const stats = tailors.map(t => ({
          ...t,
          ...getTailorStats(t.id)
      }));

      // 2. Sort Logic
      // Priority 1: Least Active Orders
      // Priority 2: Least Total Completed Orders (Load Balancing/Fairness)
      stats.sort((a, b) => {
          if (a.active !== b.active) {
              return a.active - b.active;
          }
          return a.completed - b.completed;
      });

      return stats.length > 0 ? stats[0].id : '';
  };

  const openAssignModal = (order: Order) => {
      const rec = getRecommendedTailor();
      setAssignModalOrder(order);
      setRecommendedTailorId(rec);
      setManualTailorId(order.preferredTailorId || rec); // Default to preferred if exists, else recommended
  };

  const approvePreferredTailor = () => {
      if (assignModalOrder && assignModalOrder.preferredTailorId) {
          onUpdateOrder({
              ...assignModalOrder,
              status: OrderStatus.APPROVED,
              assignedTailorId: assignModalOrder.preferredTailorId
          });
          setAssignModalOrder(null);
      }
  };

  const applyAutoAssign = () => {
       if (assignModalOrder && recommendedTailorId) {
          onUpdateOrder({
              ...assignModalOrder,
              status: OrderStatus.APPROVED,
              assignedTailorId: recommendedTailorId
          });
          setAssignModalOrder(null);
      }
  };

  const confirmAssignment = () => {
      if (assignModalOrder && manualTailorId) {
          onUpdateOrder({
              ...assignModalOrder,
              status: OrderStatus.APPROVED,
              assignedTailorId: manualTailorId
          });
          setAssignModalOrder(null);
      }
  };

  const getNextStatus = (current: OrderStatus): OrderStatus | null => {
    switch (current) {
      case OrderStatus.APPROVED: return OrderStatus.CUTTING;
      case OrderStatus.CUTTING: return OrderStatus.SEWING;
      case OrderStatus.SEWING: return OrderStatus.READY_FACTORY;
      case OrderStatus.ALTERATION: return OrderStatus.READY_FACTORY; // Alteration goes back to Ready Factory
      case OrderStatus.READY_FACTORY: return OrderStatus.SENT_TO_SHOWROOM;
      default: return null;
    }
  };

  const getStyleImage = (category: string, styleName: string) => {
      const style = styleOptions.find(s => s.category === category && s.name === styleName);
      if (!style) return null;
      if (style.imageUrl) return <img src={style.imageUrl} alt={styleName} className="w-16 h-16 object-contain border rounded bg-white" />;
      return <div className="w-16 h-16 bg-gray-100 border rounded flex items-center justify-center text-xs text-gray-400 font-bold">{styleName}</div>;
  };

  const handlePrintJobSheet = (order: Order) => {
      if (order.factoryPrintCount > 0 && !order.reprintRequested) {
          setPrintOrder(null); // Close main print modal
          setShowReprintModal(order.id);
          return;
      }
      if (order.reprintRequested) {
           alert(t('reprintPendingAlert'));
           return;
      }
      window.print();
      onUpdateOrder({ ...order, factoryPrintCount: order.factoryPrintCount + 1 });
  };

  const handleSubmitReprintRequest = (orderId: string) => {
      if (!reprintReason) {
          alert(t('enterReasonAlert'));
          return;
      }
      const order = orders.find(o => o.id === orderId);
      if (order) {
          onUpdateOrder({
              ...order,
              reprintRequested: true,
              reprintReason: 'Factory: ' + reprintReason
          });
          setShowReprintModal(null);
          setReprintReason('');
          alert(t('requestSentAlert'));
      }
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center print:hidden">
         <h1 className="text-2xl font-black text-navy-900 flex items-center gap-3">
             <span className="w-10 h-10 bg-gold-500 text-white rounded-xl flex items-center justify-center"><Scissors className="w-6 h-6"/></span>
             {t('factoryManagement')}
         </h1>
         <div className="flex gap-4">
             <div className="text-center px-4 border-l rtl:border-r rtl:border-l-0">
                 <span className="block text-2xl font-bold text-orange-600">{pendingOrders.length}</span>
                 <span className="text-xs text-gray-500 font-bold">{t('waiting')}</span>
             </div>
             <div className="text-center px-4">
                 <span className="block text-2xl font-bold text-green-600">{activeOrders.length}</span>
                 <span className="text-xs text-gray-500 font-bold">{t('active')}</span>
             </div>
         </div>
      </div>

      {/* Tailor Stats Dashboard */}
      <div className="print:hidden">
          <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-500"/> {t('tailorPerformanceLive')}
          </h2>
          {tailors.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {tailors.map(tailor => {
                      const stats = getTailorStats(tailor.id);
                      return (
                          <div key={tailor.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-start mb-3">
                                  <span className="font-bold text-navy-900">{tailor.name}</span>
                                  {stats.active > 0 ? <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span> : <span className="w-2.5 h-2.5 rounded-full bg-gray-300"></span>}
                              </div>
                              <div className="flex gap-2 text-xs">
                                  <div className="bg-orange-50 text-orange-700 px-3 py-1.5 rounded-lg flex-1 text-center group-hover:bg-orange-100 transition-colors">
                                      <span className="block font-black text-xl mb-1">{stats.active}</span>
                                      <span>{t('waiting')}</span>
                                  </div>
                                  <div className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg flex-1 text-center group-hover:bg-green-100 transition-colors">
                                      <span className="block font-black text-xl mb-1">{stats.completed}</span>
                                      <span>{t('completed')}</span>
                                  </div>
                              </div>
                          </div>
                      )
                  })}
              </div>
          ) : (
              <div className="bg-gray-50 p-6 rounded-2xl text-center text-gray-400 font-bold border border-dashed border-gray-200">
                  {t('noOrdersFound')}
              </div>
          )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 print:hidden">
          
          {/* Pending Orders Section (Left Sidebar style) */}
          <div className="lg:col-span-1 space-y-4">
             <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-orange-500" />
                {t('pendingAssignment')} ({pendingOrders.length})
             </h2>
             <div className="space-y-3">
                {pendingOrders.map(order => (
                    <div key={order.id} className="bg-white border border-orange-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                            <span className="font-bold font-mono text-lg">#{order.id}</span>
                            <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500">{order.date}</span>
                        </div>
                        <p className="text-sm font-bold text-navy-900 mb-1">{order.customerName}</p>
                        <p className="text-xs text-gray-500 mb-3">{order.fabric} - {order.fabricColor}</p>
                        
                        {order.preferredTailorId && (
                            <div className="bg-yellow-50 text-yellow-800 text-[10px] p-2 rounded-lg mb-3 flex items-center gap-1 border border-yellow-100">
                                <AlertTriangle className="w-3 h-3"/>
                                {t('requestedTailor')}: <b>{tailors.find(t=>t.id===order.preferredTailorId)?.name}</b>
                            </div>
                        )}

                        <button 
                            onClick={() => openAssignModal(order)}
                            className="w-full bg-navy-900 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-navy-800 flex justify-center gap-2 shadow-lg shadow-navy-100"
                        >
                            <UserCog className="w-4 h-4"/> {t('assign')}
                        </button>
                    </div>
                ))}
                {pendingOrders.length === 0 && (
                    <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-8 text-center text-gray-400 text-sm">
                        {t('noNewOrders')}
                    </div>
                )}
             </div>
          </div>

          {/* Production Line (Main Area) */}
          <div className="lg:col-span-3">
            <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
                <Scissors className="w-5 h-5 text-gold-600" />
                {t('activeProductionLine')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeOrders.map(order => {
                    const isAlteration = order.status === OrderStatus.ALTERATION;
                    const nextStep = getNextStatus(order.status);
                    const isReadyToShip = order.status === OrderStatus.READY_FACTORY;

                    return (
                        <div key={order.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden flex flex-col relative group hover:-translate-y-1 transition-all duration-300 ${isAlteration ? 'border-red-400 ring-4 ring-red-50' : 'border-gray-200'}`}>
                            {/* Header */}
                            <div className={`p-4 border-b flex justify-between items-center ${isAlteration ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-100'}`}>
                                <span className="font-mono font-black text-xl text-navy-900">#{order.id}</span>
                                <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wider ${isAlteration ? 'bg-red-600 text-white shadow-red-200 shadow-lg' : 'bg-white text-navy-600 border border-gray-200'}`}>
                                    {t(order.status)}
                                </span>
                            </div>
                            
                            {/* Body */}
                            <div className="p-5 flex-1 space-y-3">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-navy-900 text-lg">
                                        {order.customerName.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-navy-900 truncate">{order.customerName}</p>
                                        <p className="text-xs text-gray-500 truncate">{tailors.find(t => t.id === order.assignedTailorId)?.name || t('unassigned')}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                                    <div className="bg-gray-50 p-2 rounded-lg">
                                        <span className="block text-gray-400 mb-0.5">{t('fabric')}</span>
                                        <span className="font-bold text-navy-900">{order.fabric}</span>
                                    </div>
                                    <div className="bg-gray-50 p-2 rounded-lg">
                                        <span className="block text-gray-400 mb-0.5">{t('color')}</span>
                                        <span className="font-bold text-navy-900">{order.fabricColor}</span>
                                    </div>
                                </div>

                                {isAlteration && order.notes && (
                                    <div className="bg-red-50 p-3 rounded-xl text-xs text-red-800 border border-red-100 flex gap-2 items-start">
                                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5"/>
                                        <div>
                                            <b className="block mb-1">{t('alterationReason')}:</b>
                                            {order.notes.split('\n').pop()?.replace('[تعديل]:', '')}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer Actions */}
                            <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                                <button 
                                    onClick={() => setPrintOrder(order)}
                                    className="p-3 bg-white border border-gray-200 text-navy-700 rounded-xl hover:bg-navy-50 hover:border-navy-200 transition-colors"
                                    title={t('jobSheet')}
                                >
                                    <Printer className="w-5 h-5"/>
                                </button>
                                <button 
                                    onClick={() => {
                                        if (nextStep) onUpdateStatus(order.id, nextStep);
                                    }}
                                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 text-white shadow-lg
                                        ${isReadyToShip
                                        ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-200' 
                                        : isAlteration ? 'bg-red-600 hover:bg-red-500 shadow-red-200' 
                                        : 'bg-navy-900 hover:bg-navy-800 shadow-navy-200'
                                        }`}
                                >
                                    {isReadyToShip ? t('sendToShowroom') : t('completeStage')}
                                    {isReadyToShip ? <Truck className="w-4 h-4"/> : <CheckCircle className="w-4 h-4"/>}
                                </button>
                            </div>
                        </div>
                    );
                })}
                {activeOrders.length === 0 && (
                    <div className="col-span-full py-20 text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Scissors className="w-10 h-10 text-gray-300"/>
                        </div>
                        <p className="text-gray-400 font-bold">{t('productionLineEmpty')}</p>
                    </div>
                )}
            </div>
          </div>
      </div>
      
      {/* Assign Modal */}
      {assignModalOrder && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:hidden">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
                  <h3 className="font-bold text-lg mb-4 text-navy-900 border-b pb-2">{t('assignTailorTitle')} #{assignModalOrder.id}</h3>
                  
                  {assignModalOrder.preferredTailorId ? (
                      <div className="mb-6 space-y-3">
                          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl">
                              <div className="flex items-start gap-3 mb-3">
                                  <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                                  <div>
                                      <h4 className="font-bold text-yellow-800 text-sm">{t('receptionRecommendation')}</h4>
                                      <p className="text-xs text-yellow-700 mt-1">
                                          {t('customerPrefers')}: <b>{tailors.find(t => t.id === assignModalOrder.preferredTailorId)?.name}</b>
                                      </p>
                                  </div>
                              </div>
                              <div className="flex gap-2">
                                  <button 
                                      onClick={approvePreferredTailor}
                                      className="flex-1 bg-yellow-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-yellow-700 flex items-center justify-center gap-2 shadow-sm transition-colors"
                                  >
                                      <Check className="w-4 h-4"/> {t('approve')}
                                  </button>
                                  <button 
                                      onClick={applyAutoAssign}
                                      className="flex-1 bg-white border border-yellow-600 text-yellow-700 py-2.5 rounded-lg text-sm font-bold hover:bg-yellow-50 flex items-center justify-center gap-2 transition-colors"
                                  >
                                       <UserCog className="w-4 h-4"/> {t('autoAssign')}
                                  </button>
                              </div>
                          </div>
                          
                          <div className="relative text-center">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200"></div>
                                </div>
                                <span className="relative bg-white px-2 text-xs text-gray-400 font-bold">{t('orSelectManually')}</span>
                          </div>
                      </div>
                  ) : (
                      <div className="mb-4 bg-blue-50 border border-blue-200 p-3 rounded-lg text-sm">
                           <span className="font-bold text-blue-800 block mb-1">{t('systemRec')}:</span>
                           {t('suggests')}: <b>{tailors.find(t => t.id === recommendedTailorId)?.name}</b>
                      </div>
                  )}

                  <label className="block text-sm font-bold text-gray-600 mb-2">{t('selectTailor')}</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto mb-6">
                      {tailors.map(tailor => {
                          const stats = getTailorStats(tailor.id);
                          return (
                              <label key={tailor.id} className={`flex justify-between items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${manualTailorId === tailor.id ? 'border-gold-500 bg-gold-50 ring-1 ring-gold-500' : 'border-gray-200'}`}>
                                  <div className="flex items-center gap-3">
                                      <input 
                                        type="radio" 
                                        name="tailor" 
                                        value={tailor.id} 
                                        checked={manualTailorId === tailor.id} 
                                        onChange={() => setManualTailorId(tailor.id)} 
                                      />
                                      <span className="font-bold">{tailor.name}</span>
                                  </div>
                                  <span className="text-xs text-gray-500">({stats.active} {t('waiting')})</span>
                              </label>
                          );
                      })}
                  </div>

                  <div className="flex gap-3">
                      <button onClick={confirmAssignment} className="flex-1 bg-navy-900 text-white py-2 rounded-lg font-bold">{t('confirmAssignment')}</button>
                      <button onClick={() => setAssignModalOrder(null)} className="px-4 border rounded-lg hover:bg-gray-50">{t('cancel')}</button>
                  </div>
              </div>
          </div>
      )}

      {/* JOB SHEET PRINT MODAL - UPDATED */}
      {livePrintOrder && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
            <div className="bg-white w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl animate-in fade-in zoom-in duration-200 print:shadow-none print:max-w-none print:max-h-none print:rounded-none print:overflow-visible">
                <div className="bg-navy-900 text-white p-4 flex justify-between items-center shrink-0 print:hidden rounded-t-3xl">
                   <h3 className="font-bold flex items-center gap-2"><Printer className="w-5 h-5"/> {t('jobSheet')}</h3>
                   <button onClick={() => setPrintOrder(null)}><X className="w-5 h-5"/></button>
                </div>

                <div className="p-8 overflow-y-auto print:p-0 print:m-0 print:overflow-visible">
                    {/* Header */}
                    <div className="border-b-4 border-navy-900 pb-4 mb-6 flex justify-between items-start print:mb-2">
                        <div>
                            <h1 className="text-4xl font-black mb-2 text-navy-900">{t('appTitle')}</h1>
                            <div className="flex gap-2">
                                <span className={`px-3 py-1 text-sm font-bold rounded-full ${livePrintOrder.status === OrderStatus.ALTERATION ? 'bg-red-600 text-white' : 'bg-black text-white'}`}>
                                    {livePrintOrder.status === OrderStatus.ALTERATION ? t('alterationDept') : t('productionDept')}
                                </span>
                                <span className="bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm font-bold">Ref: {livePrintOrder.showroomId}</span>
                            </div>
                        </div>
                        <div className="text-left">
                            <div className="font-barcode text-6xl text-navy-900">{livePrintOrder.id}</div>
                            <div className="text-lg font-bold mt-1">{t('orderId')} #{livePrintOrder.id}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-8 print:gap-4">
                        
                        {/* LEFT COLUMN: VISUALIZER & MEASUREMENTS */}
                        <div className="col-span-12 lg:col-span-7 print:col-span-7">
                            <div className="mb-4">
                                {/* Use Shared Visualizer in Print Mode (shows values) */}
                                <ThobeVisualizer 
                                    isPrintMode={true} 
                                    measurements={livePrintOrder.measurements} 
                                    showDualUnits={settings.measurementUnit === 'both'}
                                    measurementConfig={settings.measurementConfig} // Filter Disabled lines
                                />
                            </div>
                            
                            {/* Detailed Measurements Table as Backup */}
                            <div className="border-2 border-navy-900 rounded-xl overflow-hidden">
                                <div className="bg-navy-900 text-white text-center py-1 font-bold text-sm">{t('detailedMeasurements')}</div>
                                <div className="grid grid-cols-3 gap-0 bg-white">
                                    {Object.entries(livePrintOrder.measurements).map(([key, val]) => {
                                        // Hide measurement if disabled in settings
                                        if (settings.measurementConfig && settings.measurementConfig[key] === false) return null;
                                        
                                        return (
                                            <div key={key} className="border-b border-l rtl:border-r rtl:border-l-0 border-gray-200 p-2 flex justify-between items-center last:border-b-0">
                                                <span className="text-xs font-bold text-gray-500 uppercase">{t(key)}</span>
                                                <div className="flex flex-col items-end">
                                                    <span className="font-black text-lg text-navy-900 leading-none">{val} {settings.measurementUnit === 'both' ? '"' : ''}</span>
                                                    {settings.measurementUnit === 'both' && (
                                                        <span className="text-[10px] font-bold text-gray-400">{((val || 0) * 2.54).toFixed(1)} {t('cm')}</span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: INFO & STYLES */}
                        <div className="col-span-12 lg:col-span-5 print:col-span-5 flex flex-col gap-4">
                            
                            {/* Tailor & Date */}
                            <div className="bg-gray-100 p-4 rounded-xl border-2 border-gray-300 text-center">
                                <span className="text-xs uppercase font-bold text-gray-500 block mb-1">{t('assignedTailor')}</span>
                                <span className="text-3xl font-black text-navy-900 block">{tailors.find(t => t.id === livePrintOrder.assignedTailorId)?.name || '____'}</span>
                                <div className="border-t border-gray-300 mt-2 pt-2 flex justify-between text-xs font-bold text-gray-500">
                                    <span>{t('date')}: {livePrintOrder.date}</span>
                                    <span>{t('deliveryDate')}: {livePrintOrder.deliveryDate}</span>
                                </div>
                            </div>

                            {/* Customer & Fabric */}
                            <div className="bg-white p-4 border-2 border-gray-200 rounded-xl space-y-3">
                                <div>
                                    <span className="text-xs font-bold text-gray-400 block">{t('name')}</span>
                                    <span className="text-xl font-bold text-navy-900">{livePrintOrder.customerName}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="text-xs font-bold text-gray-400 block">{t('fabric')}</span>
                                        <span className="text-lg font-bold">{livePrintOrder.fabric}</span>
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-gray-400 block">{t('color')}</span>
                                        <span className="text-lg font-bold">{livePrintOrder.fabricColor}</span>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-gray-400 block">{t('fabricConsumption')}</span>
                                    <span className="text-lg font-bold">{livePrintOrder.fabricUsed} {t('meter')}</span>
                                </div>
                            </div>

                            {/* Style Icons Grid */}
                            <div className="border-2 border-navy-900 rounded-xl overflow-hidden">
                                <div className="bg-navy-900 text-white p-2 font-bold text-center">{t('modelStyles')}</div>
                                <div className="grid grid-cols-2 gap-2 p-2">
                                    <div className="text-center border p-2 rounded">
                                        <span className="block text-[10px] text-gray-500">{t('collar')}</span>
                                        <div className="flex justify-center my-1">{getStyleImage('collar', livePrintOrder.collarType)}</div>
                                        <span className="font-bold text-sm">{livePrintOrder.collarType}</span>
                                    </div>
                                    <div className="text-center border p-2 rounded">
                                        <span className="block text-[10px] text-gray-500">{t('sleeve')}</span>
                                        <div className="flex justify-center my-1">{getStyleImage('sleeve', livePrintOrder.cuffType)}</div>
                                        <span className="font-bold text-sm">{livePrintOrder.cuffType}</span>
                                    </div>
                                    <div className="text-center border p-2 rounded">
                                        <span className="block text-[10px] text-gray-500">{t('pocket')}</span>
                                        <div className="flex justify-center my-1">{getStyleImage('pocket', livePrintOrder.pocketType)}</div>
                                        <span className="font-bold text-sm">{livePrintOrder.pocketType}</span>
                                    </div>
                                    <div className="text-center border p-2 rounded">
                                        <span className="block text-[10px] text-gray-500">{t('placket')}</span>
                                        <div className="flex justify-center my-1">{getStyleImage('placket', livePrintOrder.placketType)}</div>
                                        <span className="font-bold text-sm">{livePrintOrder.placketType}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            {livePrintOrder.notes && (
                                <div className={`border-2 p-4 rounded-xl flex-1 ${livePrintOrder.status === OrderStatus.ALTERATION ? 'bg-red-50 border-red-500' : 'bg-yellow-50 border-yellow-400'}`}>
                                    <h4 className={`font-black text-sm mb-2 uppercase ${livePrintOrder.status === OrderStatus.ALTERATION ? 'text-red-800' : 'text-yellow-800'}`}>
                                        {livePrintOrder.status === OrderStatus.ALTERATION ? `⚠️ ${t('alterationReason')}` : `📝 ${t('notes')}`}
                                    </h4>
                                    <p className="text-sm font-bold whitespace-pre-wrap">{livePrintOrder.notes}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="print:hidden mt-6">
                        <button 
                            onClick={() => handlePrintJobSheet(livePrintOrder)}
                            className={`w-full bg-navy-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all
                                ${livePrintOrder.factoryPrintCount > 0 && !livePrintOrder.reprintRequested ? 'bg-gray-400 cursor-not-allowed' : 'hover:bg-navy-800'}
                            `}
                        >
                            <Printer className="w-5 h-5"/> {livePrintOrder.factoryPrintCount > 0 && !livePrintOrder.reprintRequested ? t('alreadyPrinted') : t('printJobSheet')}
                        </button>
                    </div>
                </div>
            </div>
         </div>
      )}

      {/* Reprint Request Modal for Factory */}
      {showReprintModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:hidden">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
                  <h3 className="text-xl font-bold text-red-600 mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-6 h-6"/> {t('reprintWarning')}
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm">
                      {t('reprintQuotaExceeded')}
                  </p>
                  <label className="block text-sm font-bold text-navy-900 mb-1">{t('lossReason')}</label>
                  <textarea 
                      value={reprintReason}
                      onChange={e => setReprintReason(e.target.value)}
                      className="w-full border p-2 rounded-lg mb-4 h-24"
                      placeholder="..."
                  ></textarea>
                  <div className="flex gap-2">
                      <button 
                          onClick={() => handleSubmitReprintRequest(showReprintModal)}
                          className="flex-1 bg-red-600 text-white py-2 rounded-lg font-bold hover:bg-red-700"
                      >
                          {t('sendRequest')}
                      </button>
                      <button 
                          onClick={() => { setShowReprintModal(null); setReprintReason(''); }}
                          className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                      >
                          {t('cancel')}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

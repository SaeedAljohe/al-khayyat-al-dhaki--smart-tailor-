import React, { useState } from 'react';
import { Order, OrderStatus, Showroom } from '../../types';
import { useLanguage } from '../../utils/LanguageContext';
import { RotateCcw, X, MessageSquareWarning, Search, CheckCircle, PackageCheck, UserCheck, ShoppingBag } from 'lucide-react';
import { sendOrderReadyWhatsApp } from '../../utils/whatsapp';

interface OrdersTabProps {
  orders: Order[];
  currentShowroomId: string;
  onUpdateOrder: (order: Order) => void;
  showrooms?: Showroom[];
}

export const OrdersTab: React.FC<OrdersTabProps> = ({ orders, currentShowroomId, onUpdateOrder, showrooms = [] }) => {
  const { t } = useLanguage();
  
  // Alteration Modal State
  const [returnModalOrder, setReturnModalOrder] = useState<Order | null>(null);
  const [alterationNote, setAlterationNote] = useState('');
  
  // Delivery Modal State
  const [deliveryModalOrder, setDeliveryModalOrder] = useState<Order | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');

  // --- Alteration Logic ---
  const handleOpenReturnModal = (order: Order) => {
      setReturnModalOrder(order);
      setAlterationNote('');
  };

  const handleSubmitReturn = () => {
      if (returnModalOrder && alterationNote.trim()) {
          const updatedOrder: Order = {
              ...returnModalOrder,
              status: OrderStatus.ALTERATION,
              notes: (returnModalOrder.notes ? returnModalOrder.notes + '\n' : '') + `[${t('alteration')}]: ${alterationNote}`
          };
          onUpdateOrder(updatedOrder);
          setReturnModalOrder(null);
          alert(t('returnedToFactory'));
      } else {
          alert(t('fillAllFields'));
      }
  };

  // --- Receive Logic ---
  const handleReceiveOrder = (order: Order) => {
      onUpdateOrder({
          ...order,
          status: OrderStatus.READY_SHOWROOM
      });

      // Find the showroom to get the address for WhatsApp
      const showroom = showrooms.find(s => s.id === order.showroomId);
      if (showroom) {
          sendOrderReadyWhatsApp(order, showroom);
      }
  };

  // --- Delivery Logic (Modal Based) ---
  const handleOpenDeliveryModal = (order: Order) => {
      setDeliveryModalOrder(order);
  };

  const confirmDelivery = () => {
      if (deliveryModalOrder) {
          onUpdateOrder({
              ...deliveryModalOrder,
              status: OrderStatus.DELIVERED,
              // We could add a 'completedDate' here if the type supported it
          });
          setDeliveryModalOrder(null);
      }
  };

  const filteredOrders = orders.filter(o => {
      const matchShowroom = o.showroomId === currentShowroomId;
      const matchSearch = o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.id.includes(searchQuery) || 
                          o.phone.includes(searchQuery);
      return matchShowroom && matchSearch;
  });

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in relative">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h3 className="font-bold text-navy-900 text-lg">{t('ordersFollowUp')}</h3>
            <div className="relative w-full md:w-1/3">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4"/>
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-navy-900"
                />
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="p-4 rounded-tr-lg text-start">{t('orderId')}</th>
                        <th className="p-4 text-start">{t('name')}</th>
                        <th className="p-4 text-start">{t('status')}</th>
                        <th className="p-4 rounded-tl-lg text-start">{t('actions')}</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map(o => (
                            <tr key={o.id} className={`border-b last:border-0 transition-colors ${o.status === OrderStatus.DELIVERED ? 'bg-green-50/50' : 'hover:bg-gray-50'}`}>
                                <td className="p-4 font-mono font-bold text-navy-900">#{o.id}</td>
                                <td className="p-4 font-bold">{o.customerName}</td>
                                <td className="p-4">
                                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold
                                        ${o.status === OrderStatus.DELIVERED ? 'bg-green-600 text-white shadow-sm' : 
                                          o.status === OrderStatus.ALTERATION ? 'bg-red-100 text-red-700' :
                                          o.status === OrderStatus.READY_SHOWROOM ? 'bg-blue-100 text-blue-700' :
                                          o.status === OrderStatus.SENT_TO_SHOWROOM ? 'bg-orange-100 text-orange-700' :
                                          'bg-gray-100 text-gray-700'}
                                    `}>
                                        {t(o.status)}
                                    </span>
                                </td>
                                <td className="p-4 flex flex-wrap gap-2 items-center">
                                    {/* Action Buttons based on Status */}
                                    
                                    {o.status === OrderStatus.SENT_TO_SHOWROOM && (
                                        <button 
                                            onClick={() => handleReceiveOrder(o)}
                                            className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg border border-blue-200 transition-all"
                                        >
                                            <PackageCheck className="w-3 h-3"/> {t('receive')}
                                        </button>
                                    )}

                                    {o.status === OrderStatus.READY_SHOWROOM && (
                                        <button 
                                            onClick={() => handleOpenDeliveryModal(o)}
                                            className="flex items-center gap-1 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg shadow-sm shadow-green-200 transition-all transform active:scale-95"
                                        >
                                            <UserCheck className="w-3 h-3"/> {t('deliver')}
                                        </button>
                                    )}

                                    {o.status === OrderStatus.DELIVERED && (
                                        <span className="text-green-700 font-bold text-xs flex items-center gap-1 bg-green-100 px-4 py-2 rounded-lg border border-green-200 animate-in zoom-in duration-300">
                                            <CheckCircle className="w-4 h-4"/> {t('completed')}
                                        </span>
                                    )}

                                    {/* Return for Alteration is available if it was sent to showroom, is ready in showroom, or delivered */}
                                    {(o.status === OrderStatus.SENT_TO_SHOWROOM || o.status === OrderStatus.READY_SHOWROOM || o.status === OrderStatus.DELIVERED) && (
                                        <button 
                                            onClick={() => handleOpenReturnModal(o)}
                                            className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg border border-red-200 transition-all opacity-60 hover:opacity-100"
                                            title={t('returnForAlteration')}
                                        >
                                            <RotateCcw className="w-3 h-3"/> {t('returnForAlteration')}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr><td colSpan={4} className="p-8 text-center text-gray-400">لا توجد طلبات مطابقة</td></tr>
                    )}
                </tbody>
            </table>
        </div>

        {/* --- Alteration Modal --- */}
        {returnModalOrder && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in duration-200">
                    <div className="flex justify-between items-center mb-4 border-b pb-3">
                        <h3 className="font-black text-lg text-red-600 flex items-center gap-2">
                            <MessageSquareWarning className="w-5 h-5"/> {t('returnForAlteration')}
                        </h3>
                        <button onClick={() => setReturnModalOrder(null)} className="p-1 hover:bg-gray-100 rounded-full"><X className="w-5 h-5 text-gray-500"/></button>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="bg-gray-50 p-3 rounded-xl border">
                            <p className="text-sm font-bold text-navy-900">طلب #{returnModalOrder.id} - {returnModalOrder.customerName}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-600 mb-2">{t('alterationNote')}</label>
                            <textarea 
                                value={alterationNote}
                                onChange={e => setAlterationNote(e.target.value)}
                                className="w-full border-2 border-gray-200 focus:border-red-500 focus:ring-0 p-3 rounded-xl outline-none h-32 text-sm"
                                placeholder="مثال: تضييق الخصر 1 إنش، تقصير الطول..."
                            />
                        </div>

                        <div className="pt-2 flex gap-3">
                            <button 
                                onClick={handleSubmitReturn}
                                className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200"
                            >
                                {t('confirmReturn')}
                            </button>
                            <button 
                                onClick={() => setReturnModalOrder(null)}
                                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200"
                            >
                                {t('cancel')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- Delivery Confirmation Modal --- */}
        {deliveryModalOrder && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in duration-200">
                    
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 border-4 border-green-50">
                            <ShoppingBag className="w-8 h-8"/>
                        </div>
                        <h3 className="font-black text-2xl text-navy-900 mb-1">{t('confirmDeliverTitle')}</h3>
                        <p className="text-gray-500 text-sm">{t('confirmDeliver')}</p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6 space-y-3">
                        <div className="flex justify-between items-center border-b pb-2">
                            <span className="text-gray-500 text-sm">{t('orderId')}</span>
                            <span className="font-mono font-bold text-lg text-navy-900">#{deliveryModalOrder.id}</span>
                        </div>
                        <div className="flex justify-between items-center border-b pb-2">
                            <span className="text-gray-500 text-sm">{t('name')}</span>
                            <span className="font-bold text-navy-900">{deliveryModalOrder.customerName}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-gray-500 text-sm">{t('total')}</span>
                            <span className="font-bold text-green-600 text-xl">{deliveryModalOrder.price} {t('sar')}</span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button 
                            onClick={confirmDelivery}
                            className="flex-1 bg-green-600 text-white py-3.5 rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-200 flex justify-center items-center gap-2"
                        >
                            <UserCheck className="w-5 h-5"/> {t('deliver')}
                        </button>
                        <button 
                            onClick={() => setDeliveryModalOrder(null)}
                            className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-xl font-bold hover:bg-gray-200"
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

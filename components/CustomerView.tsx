import React, { useState } from 'react';
import { Order, OrderStatus } from '../types';
import { Search, Package, User, CheckCircle2, Circle, Clock } from 'lucide-react';

interface CustomerViewProps {
  orders: Order[];
}

export const CustomerView: React.FC<CustomerViewProps> = ({ orders }) => {
  const [searchId, setSearchId] = useState('');
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;

    const order = orders.find(o => o.id === searchId.trim() || o.phone.includes(searchId.trim()));
    if (order) {
      setFoundOrder(order);
      setError('');
    } else {
      setFoundOrder(null);
      setError('لم يتم العثور على طلب مطابق.');
    }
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

  // Simplified view for customers
  const steps = [
    { status: OrderStatus.PENDING, label: 'قيد المراجعة' },
    { status: OrderStatus.CUTTING, label: 'القص والخياطة' },
    { status: OrderStatus.SENT_TO_SHOWROOM, label: 'الشحن للمعرض' },
    { status: OrderStatus.READY_SHOWROOM, label: 'جاهز للاستلام' },
    { status: OrderStatus.DELIVERED, label: 'تم التسليم' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-navy-900">تتبع حالة طلبك</h2>
        <p className="text-gray-500">أدخل رقم الفاتورة أو رقم الجوال</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gold-500 outline-none text-lg"
              placeholder="مثال: 1001"
            />
          </div>
          <button 
            type="submit"
            className="bg-gold-600 hover:bg-gold-500 text-white px-6 py-3 rounded-xl font-bold transition-transform transform active:scale-95"
          >
            بحث
          </button>
        </form>
        {error && <div className="mt-4 text-red-600 text-center">{error}</div>}
      </div>

      {foundOrder && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-fade-in">
          <div className="bg-navy-900 text-white p-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-gold-500 font-mono text-xl mb-1">{foundOrder.id}</div>
                <h3 className="text-xl font-bold">{foundOrder.customerName}</h3>
              </div>
              <div className="text-left">
                <span className="block text-xs text-gray-300">موعد التسليم</span>
                <span className="font-mono font-bold">{foundOrder.deliveryDate}</span>
              </div>
            </div>
          </div>

          <div className="p-8 bg-gray-50">
            <div className="space-y-6">
                 {steps.map((step, idx) => {
                   const state = getStepStatus(step.status, foundOrder.status);
                   // Custom check to merge production steps visual
                   let isCompleted = state === 'completed';
                   if (step.status === OrderStatus.CUTTING && (foundOrder.status === OrderStatus.SEWING || foundOrder.status === OrderStatus.READY_FACTORY)) {
                     isCompleted = true;
                   }
                   
                   const isCurrentDelivered = state === 'current' && step.status === OrderStatus.DELIVERED;

                   return (
                     <div key={idx} className="flex items-center gap-4">
                        <div className={`
                          w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0
                          ${state === 'completed' || isCompleted || isCurrentDelivered ? 'bg-green-500 border-green-500 text-white' : 
                            state === 'current' ? 'bg-gold-500 border-gold-500 text-white' : 
                            'bg-white border-gray-300 text-gray-300'}
                        `}>
                          {state === 'completed' || isCompleted || isCurrentDelivered ? <CheckCircle2 className="w-5 h-5" /> : 
                           state === 'current' ? <Clock className="w-5 h-5 animate-pulse" /> : 
                           <Circle className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className={`font-bold ${state === 'pending' ? 'text-gray-400' : 'text-navy-900'}`}>
                            {step.label}
                          </p>
                        </div>
                     </div>
                   );
                 })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
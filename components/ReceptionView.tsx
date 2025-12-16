
import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, Customer, FabricItem, StyleOption, SystemSettings, Tailor, Showroom } from '../types';
import { Building, AlertCircle, Factory as FactoryIcon } from 'lucide-react';
import { useLanguage } from '../utils/LanguageContext';
import { NewOrderTab } from './reception/NewOrderTab';
import { CustomersTab } from './reception/CustomersTab';
import { OrdersTab } from './reception/OrdersTab';
import { TailorView } from './TailorView'; 

export type ReceptionTabType = 'new_order' | 'customers' | 'orders' | 'factory'; 

interface ShowroomViewProps {
  activeTab: ReceptionTabType;
  orders: Order[];
  customers: Customer[];
  onAddOrder: (order: Order) => void;
  onAddCustomer: (customer: Customer) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  onUpdateOrder: (order: Order) => void;
  inventory: FabricItem[];
  styleOptions: StyleOption[];
  tailors: Tailor[];
  settings: SystemSettings;
  showrooms: Showroom[];
  forcedShowroomId?: string | null;
}

export const ReceptionView: React.FC<ShowroomViewProps> = ({ 
  activeTab,
  orders, 
  customers, 
  onAddOrder, 
  onAddCustomer, 
  onUpdateCustomer, 
  onUpdateStatus, 
  onUpdateOrder,
  inventory,
  styleOptions,
  tailors,
  settings,
  showrooms,
  forcedShowroomId
}) => {
  const { t } = useLanguage();
  // If forcedShowroomId is present, use it. Otherwise default to first available.
  const [currentShowroomId, setCurrentShowroomId] = useState<string>(forcedShowroomId || showrooms[0]?.id || '');
  const currentShowroom = showrooms.find(s => s.id === currentShowroomId) || showrooms[0];

  useEffect(() => {
      if(forcedShowroomId) {
          setCurrentShowroomId(forcedShowroomId);
      } else if (!currentShowroomId && showrooms.length > 0) {
          setCurrentShowroomId(showrooms[0].id);
      }
  }, [forcedShowroomId, showrooms, currentShowroomId]);

  // --- STRICT FILTER TAILORS ---
  // If linkedFactoryId is present, strictly match tailors with that factoryId.
  // If no linked factory, show tailors with no factory assignment (freelancers) or handle as needed.
  const availableTailors = tailors.filter(t => 
    currentShowroom?.linkedFactoryId 
      ? t.factoryId === currentShowroom.linkedFactoryId 
      : !t.factoryId // Show unassigned tailors if showroom has no factory
  );

  if (!currentShowroom) {
      return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400 bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-10 h-10 text-gray-300" />
              </div>
              <h2 className="text-xl font-bold text-navy-900 mb-2">{t('noCustomersInShowroom')?.replace('عملاء', 'بيانات') || 'No Data Available'}</h2>
              <p className="text-sm max-w-md text-center">لا توجد معارض مسجلة في النظام. يرجى التواصل مع المسؤول لإضافة معرض.</p>
          </div>
      );
  }

  return (
    <div className="space-y-6">
      {/* Showroom Header Selector */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 gap-3">
          <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-navy-900">
                 {activeTab === 'new_order' && t('newOrder')}
                 {activeTab === 'customers' && t('customersList')}
                 {activeTab === 'orders' && t('ordersFollowUp')}
                 {activeTab === 'factory' && t('factoryManagement')}
              </h2>
              {/* Connected Factory Indicator */}
              {currentShowroom.linkedFactoryId && (
                  <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-gold-50 text-gold-700 rounded-full border border-gold-200 text-xs font-bold">
                      <FactoryIcon className="w-3 h-3"/>
                      <span>{t('linkedFactory')}</span>
                  </div>
              )}
          </div>
          
          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border">
              <Building className="w-4 h-4 text-gray-500"/>
              {forcedShowroomId ? (
                   <div className="font-bold text-navy-900 text-sm px-2">
                       {currentShowroom.name} <span className="text-xs text-gray-400">({t('fixedShowroom')})</span>
                   </div>
              ) : (
                  <select 
                    value={currentShowroomId} 
                    onChange={e => setCurrentShowroomId(e.target.value)} 
                    className="bg-transparent font-bold text-navy-900 text-sm outline-none"
                  >
                      {showrooms.map(s => <option key={s.id} value={s.id}>{s.name} {s.isActive ? '' : `(${t('inactive')})`}</option>)}
                  </select>
              )}
          </div>
      </div>

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        {activeTab === 'new_order' && (
          <NewOrderTab 
             orders={orders}
             customers={customers}
             onAddOrder={onAddOrder}
             onAddCustomer={onAddCustomer}
             onUpdateOrder={onUpdateOrder}
             inventory={inventory}
             styleOptions={styleOptions}
             tailors={availableTailors} // Strictly filtered tailors
             settings={settings}
             currentShowroomId={currentShowroomId}
             currentShowroom={currentShowroom}
          />
        )}
        
        {activeTab === 'customers' && (
          <CustomersTab 
             customers={customers}
             currentShowroomId={currentShowroomId}
             currentShowroomName={currentShowroom.name}
             onAddCustomer={onAddCustomer}
             onUpdateCustomer={onUpdateCustomer}
          />
        )}
        
        {activeTab === 'orders' && (
          <OrdersTab 
             orders={orders}
             currentShowroomId={currentShowroomId}
             onUpdateOrder={onUpdateOrder}
             showrooms={showrooms}
          />
        )}

        {/* Integrated Factory View for Small Businesses */}
        {activeTab === 'factory' && (
           <div className="border-t-4 border-gold-500 pt-4 rounded-t-xl">
              <TailorView 
                orders={orders} 
                tailors={availableTailors} // Strictly filtered tailors
                onUpdateStatus={onUpdateStatus} 
                onUpdateOrder={onUpdateOrder}
                styleOptions={styleOptions}
                settings={settings}
              />
           </div>
        )}
      </div>
    </div>
  );
};


import React, { useState } from 'react';
import { Customer, Showroom } from '../../types';
import { useLanguage } from '../../utils/LanguageContext';
import { UserPlus, Edit, X } from 'lucide-react';

interface CustomersTabProps {
  customers: Customer[];
  currentShowroomId: string;
  currentShowroomName: string;
  onAddCustomer: (customer: Customer) => void;
  onUpdateCustomer: (customer: Customer) => void;
}

export const CustomersTab: React.FC<CustomersTabProps> = ({ customers, currentShowroomId, currentShowroomName, onAddCustomer, onUpdateCustomer }) => {
  const { t } = useLanguage();
  // Customer Management
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [mgmtCustName, setMgmtCustName] = useState('');
  const [mgmtCustPhone, setMgmtCustPhone] = useState('');

  const initialMeasurements = {
      length: 58, shoulder: 16, chest: 22, waist: 20, kom: 24, neck: 15, hand: 7, kabk: 9, mafsal: 10, khatwa: 30
  };

  // Management: Open Add Modal
  const openAddCustomerModal = () => {
      setEditingCustomer(null);
      setMgmtCustName('');
      setMgmtCustPhone('');
      setIsCustomerModalOpen(true);
  };

  // Management: Open Edit Modal
  const openEditCustomerModal = (customer: Customer) => {
      setEditingCustomer(customer);
      setMgmtCustName(customer.name);
      setMgmtCustPhone(customer.phone);
      setIsCustomerModalOpen(true);
  };

  // Management: Save Customer (Add or Edit)
  const handleSaveCustomerMgmt = () => {
      if(!mgmtCustName || !mgmtCustPhone) {
          alert(t('fillAllFields'));
          return;
      }

      if (editingCustomer) {
          // Update
          const updated: Customer = {
              ...editingCustomer,
              name: mgmtCustName,
              phone: mgmtCustPhone
          };
          onUpdateCustomer(updated);
      } else {
          // Add New
          const newCust: Customer = {
              id: Math.random().toString(36).substr(2, 9),
              name: mgmtCustName,
              phone: mgmtCustPhone,
              measurements: initialMeasurements,
              totalSpent: 0,
              ordersCount: 0,
              showroomId: currentShowroomId
          };
          onAddCustomer(newCust);
      }
      setIsCustomerModalOpen(false);
  };

  return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
          <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg text-navy-900">{t('customersList')} ({currentShowroomName})</h3>
              <button 
                  onClick={openAddCustomerModal}
                  className="bg-navy-900 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-navy-800"
              >
                  <UserPlus className="w-4 h-4"/> {t('add')}
              </button>
          </div>
          
          <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="p-4 rounded-tr-lg text-start">{t('name')}</th>
                          <th className="p-4 text-start">{t('phone')}</th>
                          <th className="p-4 text-start">{t('lastOrder')}</th>
                          <th className="p-4 rounded-tl-lg text-start">{t('actions')}</th>
                      </tr>
                  </thead>
                  <tbody>
                      {customers.filter(c => c.showroomId === currentShowroomId).map(c => (
                          <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50">
                              <td className="p-4 font-bold">{c.name}</td>
                              <td className="p-4 text-gray-600">{c.phone}</td>
                              <td className="p-4 text-gray-500">{c.lastOrderDate || t('new')}</td>
                              <td className="p-4">
                                  <button 
                                      onClick={() => openEditCustomerModal(c)}
                                      className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors flex items-center gap-1 font-bold text-xs"
                                  >
                                      <Edit className="w-4 h-4"/> {t('edit')}
                                  </button>
                              </td>
                          </tr>
                      ))}
                      {customers.filter(c => c.showroomId === currentShowroomId).length === 0 && (
                          <tr>
                              <td colSpan={4} className="p-8 text-center text-gray-400">{t('noCustomersInShowroom')}</td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>

          {/* Customer Management Modal */}
          {isCustomerModalOpen && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                  <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl animate-fade-in">
                      <div className="flex justify-between items-center mb-4 border-b pb-3">
                          <h3 className="font-bold text-lg text-navy-900">
                              {editingCustomer ? t('edit') : t('newCustomerTitle')}
                          </h3>
                          <button onClick={() => setIsCustomerModalOpen(false)}><X className="w-5 h-5 text-gray-500"/></button>
                      </div>
                      
                      <div className="space-y-4">
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">{t('name')}</label>
                              <input 
                                  value={mgmtCustName}
                                  onChange={e => setMgmtCustName(e.target.value)}
                                  className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-navy-900 outline-none"
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">{t('phone')}</label>
                              <input 
                                  value={mgmtCustPhone}
                                  onChange={e => setMgmtCustPhone(e.target.value)}
                                  className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-navy-900 outline-none"
                              />
                          </div>

                          <div className="pt-2 flex gap-3">
                              <button 
                                  onClick={handleSaveCustomerMgmt}
                                  className="flex-1 bg-navy-900 text-white py-2.5 rounded-lg font-bold hover:bg-navy-800"
                              >
                                  {t('save')}
                              </button>
                              <button 
                                  onClick={() => setIsCustomerModalOpen(false)}
                                  className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-bold hover:bg-gray-200"
                              >
                                  {t('cancel')}
                              </button>
                          </div>
                      </div>
                  </div>
              </div>
          )}
      </div>
  );
};

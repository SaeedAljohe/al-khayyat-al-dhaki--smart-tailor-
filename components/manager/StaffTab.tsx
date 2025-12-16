
import React, { useState } from 'react';
import { Employee, JobRole, Showroom, Factory, PLAN_LIMITS } from '../../types';
import { UserPlus, Edit, Trash2, Store, Factory as FactoryIcon, Loader2, LockKeyhole } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface StaffTabProps {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  showrooms: Showroom[];
  factories: Factory[];
  api: any;
  planType: string;
}

export const StaffTab: React.FC<StaffTabProps> = ({ employees, setEmployees, showrooms, factories, api, planType }) => {
  const { t } = useLanguage();
  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({ role: 'TAILOR' });
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Plan Limits Logic
  // @ts-ignore
  const tailorLimit = PLAN_LIMITS[planType]?.tailors || 10;
  // @ts-ignore
  const managerLimit = PLAN_LIMITS[planType]?.managers || 1;

  const currentTailors = employees.filter(e => e.role === 'TAILOR').length;
  const currentManagers = employees.filter(e => e.role !== 'TAILOR').length;

  const isTailorLimitReached = currentTailors >= tailorLimit;
  const isManagerLimitReached = currentManagers >= managerLimit;

  // Determine if the currently selected role is blocked
  const isBlocked = newEmployee.role === 'TAILOR' ? isTailorLimitReached : isManagerLimitReached;
  const currentLimitDisplay = newEmployee.role === 'TAILOR' ? `${currentTailors} / ${tailorLimit}` : `${currentManagers} / ${managerLimit}`;

  const handleAddEmployee = async () => {
      if (isBlocked) {
          alert(`Upgrade your plan to add more ${newEmployee.role === 'TAILOR' ? 'Tailors' : 'Managers'}.`);
          return;
      }

      if(newEmployee.name && newEmployee.role && newEmployee.phone) {
          setIsSubmitting(true);
          try {
              const payload = {
                  name: newEmployee.name,
                  role: newEmployee.role,
                  phone: newEmployee.phone,
                  managedShowroomId: newEmployee.role === 'SHOWROOM_MGR' ? newEmployee.managedShowroomId : undefined,
                  factoryId: (newEmployee.role === 'TAILOR' || newEmployee.role === 'FACTORY_MGR') ? newEmployee.factoryId : undefined
              };
              
              const created = await api.employees.create(payload);
              
              setEmployees(prev => {
                  if (prev.some(e => e.id === created.id)) return prev;
                  return [...prev, created];
              });

              setNewEmployee({ role: 'TAILOR', managedShowroomId: '', factoryId: '' });
          } catch (e) {
              console.error(e);
              alert('Failed to add employee');
          } finally {
              setIsSubmitting(false);
          }
      } else {
          alert(t('fillAllFields'));
      }
  };

  const handleUpdateEmployee = async () => {
      if(editingEmployee) {
          setIsSubmitting(true);
          try {
              const payload = {
                  ...editingEmployee,
                  managedShowroomId: editingEmployee.role === 'SHOWROOM_MGR' ? editingEmployee.managedShowroomId : undefined,
                  factoryId: (editingEmployee.role === 'TAILOR' || editingEmployee.role === 'FACTORY_MGR') ? editingEmployee.factoryId : undefined
              };

              const updated = await api.employees.update(payload);
              setEmployees(employees.map(e => e.id === updated.id ? updated : e));
              setEditingEmployee(null);
          } catch (e) {
              console.error(e);
              alert('Failed to update employee');
          } finally {
              setIsSubmitting(false);
          }
      }
  };

  const handleDeleteEmployee = async (id: string) => {
      if(window.confirm(t('confirmDelete'))) {
          try {
              await api.employees.delete(id);
              setEmployees(employees.filter(e => e.id !== id));
          } catch (e) {
              console.error(e);
              alert('Failed to delete employee');
          }
      }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit relative overflow-hidden">
            <h3 className="font-bold text-lg mb-4 text-navy-900 flex items-center justify-between">
                <span className="flex items-center gap-2"><UserPlus className="w-5 h-5"/> {t('add')} {t('staff')}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${isBlocked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {currentLimitDisplay} Used
                </span>
            </h3>

            {isBlocked && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6 mt-10">
                    <LockKeyhole className="w-10 h-10 text-gray-400 mb-2"/>
                    <h4 className="font-bold text-navy-900">Limit Reached</h4>
                    <p className="text-xs text-gray-500 mt-1">Upgrade plan to add more.</p>
                </div>
            )}

            <div className="space-y-4">
                <div>
                    <label className="text-xs text-gray-500 block mb-1">{t('role')}</label>
                    <select 
                      value={newEmployee.role} 
                      onChange={e => setNewEmployee({...newEmployee, role: e.target.value as JobRole})}
                      className="w-full border p-2 rounded-lg bg-white"
                    >
                        <option value="TAILOR">{t('tailor')} ({tailorLimit} max)</option>
                        <option value="SHOWROOM_MGR">{t('showroomMgr')}</option>
                        <option value="FACTORY_MGR">{t('factoryMgr')}</option>
                    </select>
                </div>

                <input value={newEmployee.name || ''} onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} className="w-full border p-2 rounded-lg" placeholder={t('name')} disabled={isBlocked} />
                <input value={newEmployee.phone || ''} onChange={e => setNewEmployee({...newEmployee, phone: e.target.value})} className="w-full border p-2 rounded-lg" placeholder={t('phone')} disabled={isBlocked} />
                
                {newEmployee.role === 'SHOWROOM_MGR' && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <label className="text-xs text-blue-600 block mb-1 font-bold">{t('managedShowroom')}:</label>
                        <select 
                            value={newEmployee.managedShowroomId || ''} 
                            onChange={e => setNewEmployee({...newEmployee, managedShowroomId: e.target.value})}
                            className="w-full border border-blue-200 bg-blue-50 p-2 rounded-lg focus:ring-2 focus:ring-blue-300 outline-none"
                            disabled={isBlocked}
                        >
                            <option value="">-- {t('selectShowroom')} --</option>
                            {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                )}

                {(newEmployee.role === 'TAILOR' || newEmployee.role === 'FACTORY_MGR') && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <label className="text-xs text-orange-600 block mb-1 font-bold">{t('factory')}:</label>
                        <select 
                            value={newEmployee.factoryId || ''} 
                            onChange={e => setNewEmployee({...newEmployee, factoryId: e.target.value})}
                            className="w-full border border-orange-200 bg-orange-50 p-2 rounded-lg focus:ring-2 focus:ring-orange-300 outline-none"
                            disabled={isBlocked}
                        >
                            <option value="">-- {t('generalFactory')} --</option>
                            {factories.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                    </div>
                )}

                <button 
                    onClick={handleAddEmployee} 
                    disabled={isSubmitting || isBlocked}
                    className="w-full bg-navy-900 text-white py-2 rounded-lg font-bold flex justify-center items-center gap-2 disabled:bg-gray-300"
                >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : t('save')}
                </button>
            </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-lg mb-2 text-navy-900">{t('staffList')}</h3>
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-start text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-4 text-start">{t('name')}</th>
                            <th className="p-4 text-start">{t('role')}</th>
                            <th className="p-4 text-start">{t('phone')}</th>
                            <th className="p-4 text-start">{t('actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map(emp => (
                            <tr key={emp.id} className="border-b last:border-0 hover:bg-gray-50">
                                <td className="p-4 font-bold flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                        {emp.name.charAt(0)}
                                    </div>
                                    {emp.name}
                                </td>
                                <td className="p-4">
                                    <div className="flex flex-col">
                                        <span className={`px-2 py-1 rounded text-xs font-bold w-fit
                                            ${emp.role === 'TAILOR' ? 'bg-orange-100 text-orange-700' : 
                                              emp.role === 'SHOWROOM_MGR' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}
                                        `}>
                                            {emp.role === 'TAILOR' ? t('tailor') : emp.role === 'SHOWROOM_MGR' ? t('showroomMgr') : t('factoryMgr')}
                                        </span>
                                        {emp.role === 'SHOWROOM_MGR' && emp.managedShowroomId && (
                                            <span className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                                                <Store className="w-3 h-3"/>
                                                {showrooms.find(s => s.id === emp.managedShowroomId)?.name || t('unknown')}
                                            </span>
                                        )}
                                        {(emp.role === 'TAILOR' || emp.role === 'FACTORY_MGR') && emp.factoryId && (
                                            <span className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                                                <FactoryIcon className="w-3 h-3"/>
                                                {factories.find(f => f.id === emp.factoryId)?.name || t('unknown')}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="p-4 text-gray-500">{emp.phone}</td>
                                <td className="p-4 flex gap-2">
                                    <button onClick={() => setEditingEmployee(emp)} className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Edit className="w-4 h-4"/></button>
                                    <button onClick={() => handleDeleteEmployee(emp.id)} className="text-red-600 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {editingEmployee && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
                    <h3 className="font-bold text-lg mb-4">{t('edit')}</h3>
                    <div className="space-y-4">
                        <input value={editingEmployee.name} onChange={e => setEditingEmployee({...editingEmployee, name: e.target.value})} className="w-full border p-2 rounded" />
                        <input value={editingEmployee.phone} onChange={e => setEditingEmployee({...editingEmployee, phone: e.target.value})} className="w-full border p-2 rounded" />
                        
                        <div>
                            <label className="text-xs text-gray-500 block mb-1">{t('role')}</label>
                            <select 
                              value={editingEmployee.role} 
                              onChange={e => setEditingEmployee({...editingEmployee, role: e.target.value as JobRole})}
                              className="w-full border p-2 rounded"
                            >
                                <option value="TAILOR">{t('tailor')}</option>
                                <option value="SHOWROOM_MGR">{t('showroomMgr')}</option>
                                <option value="FACTORY_MGR">{t('factoryMgr')}</option>
                            </select>
                        </div>

                        {editingEmployee.role === 'SHOWROOM_MGR' && (
                            <div className="animate-in fade-in slide-in-from-top-2">
                                <label className="text-xs text-blue-600 block mb-1 font-bold">{t('managedShowroom')}:</label>
                                <select 
                                    value={editingEmployee.managedShowroomId || ''} 
                                    onChange={e => setEditingEmployee({...editingEmployee, managedShowroomId: e.target.value})}
                                    className="w-full border border-blue-200 bg-blue-50 p-2 rounded-lg focus:ring-2 focus:ring-blue-300 outline-none"
                                >
                                    <option value="">-- {t('selectShowroom')} --</option>
                                    {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        )}

                        {(editingEmployee.role === 'TAILOR' || editingEmployee.role === 'FACTORY_MGR') && (
                            <div className="animate-in fade-in slide-in-from-top-2">
                                <label className="text-xs text-orange-600 block mb-1 font-bold">{t('factory')}:</label>
                                <select 
                                    value={editingEmployee.factoryId || ''} 
                                    onChange={e => setEditingEmployee({...editingEmployee, factoryId: e.target.value})}
                                    className="w-full border border-orange-200 bg-orange-50 p-2 rounded-lg focus:ring-2 focus:ring-orange-300 outline-none"
                                >
                                    <option value="">-- {t('generalFactory')} --</option>
                                    {factories.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                </select>
                            </div>
                        )}

                        <div className="flex gap-2">
                            <button 
                                onClick={handleUpdateEmployee} 
                                disabled={isSubmitting}
                                className="flex-1 bg-navy-900 text-white py-2 rounded flex justify-center items-center gap-2"
                            >
                                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : t('save')}
                            </button>
                            <button onClick={() => setEditingEmployee(null)} className="flex-1 bg-gray-100 py-2 rounded">{t('cancel')}</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

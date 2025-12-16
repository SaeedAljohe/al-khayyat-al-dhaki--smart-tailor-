
import React, { useState } from 'react';
import { Factory, PLAN_LIMITS } from '../../types';
import { Plus, Edit, User, Lock, Factory as FactoryIcon, LockKeyhole } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface FactoriesTabProps {
  factories: Factory[];
  setFactories: React.Dispatch<React.SetStateAction<Factory[]>>;
  api: any;
  planType: string;
}

export const FactoriesTab: React.FC<FactoriesTabProps> = ({ factories, setFactories, api, planType }) => {
  const { t } = useLanguage();
  
  // Plan Limits
  // @ts-ignore
  const limit = PLAN_LIMITS[planType]?.factories || 0;
  const currentCount = factories.length;
  const isLimitReached = currentCount >= limit;

  // State for Adding
  const [newFactory, setNewFactory] = useState<Partial<Factory>>({});
  
  // State for Editing
  const [editingFactory, setEditingFactory] = useState<Factory | null>(null);

  // --- Handlers ---
  const handleAddFactory = async () => {
      if (isLimitReached) {
          alert(`Upgrade your plan to add factories. Limit: ${limit}`);
          return;
      }

      if(newFactory.name && newFactory.username && newFactory.password) {
          try {
              const created = await api.factories.create(newFactory as any);
              
              setFactories(prev => {
                  if (prev.some(f => f.id === created.id)) return prev;
                  return [...prev, created];
              });

              setNewFactory({});
          } catch (e: any) {
              alert('Error: ' + e.message);
          }
      } else {
          alert(t('fillAllFields'));
      }
  };

  const handleUpdateFactory = async () => {
      if(editingFactory) {
          try {
              const updated = await api.factories.update(editingFactory);
              setFactories(factories.map(f => f.id === updated.id ? updated : f));
              setEditingFactory(null);
          } catch (e: any) {
              alert('Error: ' + e.message);
          }
      }
  };

  return (
    <div className="space-y-8 animate-fade-in">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             {/* ADD FORM */}
             <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit relative overflow-hidden">
                <h3 className="font-bold text-lg mb-4 text-navy-900 flex items-center justify-between">
                    <span className="flex items-center gap-2"><Plus className="w-5 h-5"/> {t('add')} {t('factory')}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${isLimitReached ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                        {currentCount} / {limit}
                    </span>
                </h3>

                {isLimitReached && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6">
                        <LockKeyhole className="w-12 h-12 text-gray-400 mb-2"/>
                        <h4 className="font-bold text-navy-900">Plan Limit Reached</h4>
                        <p className="text-xs text-gray-500 mt-1">
                            {limit === 0 ? "Basic plan uses General Factory only." : "Upgrade to add more factories."}
                        </p>
                    </div>
                )}

                <div className="space-y-4">
                    <input 
                        value={newFactory.name || ''} 
                        onChange={e => setNewFactory({...newFactory, name: e.target.value})} 
                        className="w-full border p-2 rounded-lg" 
                        placeholder={t('name')} 
                        disabled={isLimitReached}
                    />
                    
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                       <h4 className="text-xs font-bold text-yellow-800 mb-2 flex items-center gap-1"><Lock className="w-3 h-3"/> {t('loginCredentials')}</h4>
                       <input 
                            value={newFactory.username || ''} 
                            onChange={e => setNewFactory({...newFactory, username: e.target.value})} 
                            className="w-full border p-2 rounded-lg mb-2 bg-white" 
                            placeholder={t('username')} 
                            disabled={isLimitReached}
                        />
                       <input 
                            value={newFactory.password || ''} 
                            onChange={e => setNewFactory({...newFactory, password: e.target.value})} 
                            className="w-full border p-2 rounded-lg bg-white" 
                            placeholder={t('password')} 
                            type="text" 
                            disabled={isLimitReached}
                        />
                    </div>

                    <button onClick={handleAddFactory} disabled={isLimitReached} className="w-full bg-navy-900 text-white py-2 rounded-lg font-bold disabled:bg-gray-300">{t('save')}</button>
                </div>
            </div>

            {/* LIST */}
            <div className="lg:col-span-2 space-y-4">
                 <h3 className="font-bold text-lg text-navy-900 flex items-center gap-2"><FactoryIcon className="w-5 h-5"/> {t('factories')}</h3>
                 {factories.map(f => (
                    <div key={f.id} className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center shadow-sm">
                        <div>
                            <h4 className="font-bold text-lg text-navy-900">{f.name}</h4>
                            <div className="flex gap-2 mt-2">
                                <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded flex items-center gap-1"><User className="w-3 h-3"/> {f.username || '---'}</p>
                            </div>
                        </div>
                        <button onClick={() => setEditingFactory(f)} className="text-blue-600 bg-blue-50 p-2 rounded-lg hover:bg-blue-100"><Edit className="w-5 h-5"/></button>
                    </div>
                ))}
            </div>
        </div>

        {/* EDIT MODAL */}
        {editingFactory && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl animate-in zoom-in duration-200">
                    <h3 className="font-bold text-lg mb-4 text-navy-900">{t('edit')} {t('factory')}</h3>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">{t('name')}</label>
                            <input 
                                value={editingFactory.name} 
                                onChange={e => setEditingFactory({...editingFactory, name: e.target.value})} 
                                className="w-full border p-2 rounded-lg" 
                            />
                        </div>

                        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            <h4 className="text-xs font-bold text-yellow-800 mb-2 flex items-center gap-1"><Lock className="w-3 h-3"/> {t('loginCredentials')}</h4>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 mb-1">{t('username')}</label>
                                <input 
                                    value={editingFactory.username || ''} 
                                    onChange={e => setEditingFactory({...editingFactory, username: e.target.value})} 
                                    className="w-full border p-2 rounded-lg mb-2 bg-white" 
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 mb-1">{t('password')}</label>
                                <input 
                                    value={editingFactory.password || ''} 
                                    onChange={e => setEditingFactory({...editingFactory, password: e.target.value})} 
                                    className="w-full border p-2 rounded-lg bg-white" 
                                    type="text" 
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button onClick={handleUpdateFactory} className="flex-1 bg-navy-900 text-white py-2 rounded-lg font-bold">{t('save')}</button>
                            <button onClick={() => setEditingFactory(null)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-bold hover:bg-gray-200">{t('cancel')}</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};


import React, { useState } from 'react';
import { Showroom, Factory, PLAN_LIMITS } from '../../types';
import { Plus, Edit, User, Lock, MapPin, Building2, ShieldCheck, LockKeyhole } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface ShowroomsTabProps {
  showrooms: Showroom[];
  setShowrooms: React.Dispatch<React.SetStateAction<Showroom[]>>;
  factories: Factory[];
  setFactories: React.Dispatch<React.SetStateAction<Factory[]>>;
  api: any;
  planType: string;
}

export const ShowroomsTab: React.FC<ShowroomsTabProps> = ({ showrooms, setShowrooms, factories, setFactories, api, planType }) => {
  const { t } = useLanguage();
  
  // Plan Limit Logic
  // @ts-ignore
  const limit = PLAN_LIMITS[planType]?.showrooms || 1;
  const currentCount = showrooms.length;
  const isLimitReached = currentCount >= limit;

  // Showroom State
  const [editingShowroom, setEditingShowroom] = useState<Showroom | null>(null);
  const [newShowroom, setNewShowroom] = useState<Partial<Showroom>>({ isActive: true, hasFactoryAccess: false });

  // --- Showroom Handlers ---
  const handleAddShowroom = async () => {
      if (isLimitReached) {
          alert(`Upgrade your plan to add more showrooms. Limit: ${limit}`);
          return;
      }

      if(newShowroom.name && newShowroom.vatNumber && newShowroom.username && newShowroom.password) {
          try {
              const created = await api.showrooms.create(newShowroom as any);
              
              setShowrooms(prev => {
                  if (prev.some(s => s.id === created.id)) return prev;
                  return [...prev, created];
              });

              setNewShowroom({ isActive: true, hasFactoryAccess: false });
          } catch (e: any) {
              alert('Error: ' + e.message);
          }
      } else {
          alert(t('fillAllFields'));
      }
  };

  const handleUpdateShowroom = async () => {
      if(editingShowroom) {
          try {
              const updated = await api.showrooms.update(editingShowroom);
              setShowrooms(showrooms.map(s => s.id === updated.id ? updated : s));
              setEditingShowroom(null);
          } catch (e: any) {
              alert('Error: ' + e.message);
          }
      }
  };

  return (
    <div className="space-y-8 animate-fade-in">
        
        {/* SHOWROOM SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit relative overflow-hidden">
                <h3 className="font-bold text-lg mb-4 text-navy-900 flex items-center justify-between">
                    <span className="flex items-center gap-2"><Plus className="w-5 h-5"/> {t('add')} {t('showrooms')}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${isLimitReached ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                        {currentCount} / {limit}
                    </span>
                </h3>

                {isLimitReached && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6">
                        <LockKeyhole className="w-12 h-12 text-gray-400 mb-2"/>
                        <h4 className="font-bold text-navy-900">Plan Limit Reached</h4>
                        <p className="text-xs text-gray-500 mt-1">Upgrade your plan to add more showrooms.</p>
                    </div>
                )}

                <div className="space-y-4">
                    <input value={newShowroom.name || ''} onChange={e => setNewShowroom({...newShowroom, name: e.target.value})} className="w-full border p-2 rounded-lg" placeholder={t('name')} disabled={isLimitReached}/>
                    <input value={newShowroom.vatNumber || ''} onChange={e => setNewShowroom({...newShowroom, vatNumber: e.target.value})} className="w-full border p-2 rounded-lg" placeholder={t('vatNumber')} disabled={isLimitReached}/>
                    
                    <div className="relative">
                        <input value={newShowroom.address || ''} onChange={e => setNewShowroom({...newShowroom, address: e.target.value})} className="w-full border p-2 rounded-lg" placeholder={t('address')} disabled={isLimitReached}/>
                    </div>
                    
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input value={newShowroom.googleMapUrl || ''} onChange={e => setNewShowroom({...newShowroom, googleMapUrl: e.target.value})} className="w-full border p-2 pl-9 rounded-lg text-sm" placeholder={t('googleMapUrl')} dir="ltr" disabled={isLimitReached}/>
                    </div>
                    
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                       <h4 className="text-xs font-bold text-yellow-800 mb-2 flex items-center gap-1"><Lock className="w-3 h-3"/> {t('loginCredentials')}</h4>
                       <input value={newShowroom.username || ''} onChange={e => setNewShowroom({...newShowroom, username: e.target.value})} className="w-full border p-2 rounded-lg mb-2 bg-white" placeholder={t('username')} disabled={isLimitReached}/>
                       <input value={newShowroom.password || ''} onChange={e => setNewShowroom({...newShowroom, password: e.target.value})} className="w-full border p-2 rounded-lg bg-white" placeholder={t('password')} type="text" disabled={isLimitReached}/>
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 block mb-1">{t('linkedFactory')}</label>
                        <select 
                          value={newShowroom.linkedFactoryId || ''} 
                          onChange={e => setNewShowroom({...newShowroom, linkedFactoryId: e.target.value})}
                          className="w-full border p-2 rounded-lg"
                          disabled={isLimitReached}
                        >
                            <option value="">{t('generalFactory')}</option>
                            {factories.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                    </div>
                    
                    <div className="flex flex-col gap-3 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer p-2 border rounded-lg hover:bg-gray-50 transition-colors">
                            <input type="checkbox" checked={newShowroom.isActive} onChange={e => setNewShowroom({...newShowroom, isActive: e.target.checked})} className="accent-navy-900 w-4 h-4" disabled={isLimitReached}/>
                            <span className="text-sm font-bold text-navy-900">{t('active')}</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-2 border rounded-lg hover:bg-gold-50 transition-colors border-gold-200 bg-gold-50/30">
                            <input type="checkbox" checked={newShowroom.hasFactoryAccess} onChange={e => setNewShowroom({...newShowroom, hasFactoryAccess: e.target.checked})} className="accent-gold-600 w-4 h-4" disabled={isLimitReached}/>
                            <span className="text-sm font-bold text-gold-800 flex items-center gap-1"><ShieldCheck className="w-4 h-4"/> {t('hasFactoryAccess')}</span>
                        </label>
                    </div>

                    <button onClick={handleAddShowroom} disabled={isLimitReached} className="w-full bg-navy-900 text-white py-2 rounded-lg font-bold disabled:bg-gray-300">{t('save')}</button>
                </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
                 <h3 className="font-bold text-lg text-navy-900 flex items-center gap-2"><Building2 className="w-5 h-5"/> {t('showrooms')}</h3>
                {showrooms.map(s => (
                    <div key={s.id} className="bg-white p-4 rounded-xl border border-gray-100 flex justify-between items-center shadow-sm">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-bold text-lg text-navy-900">{s.name}</h4>
                                <span className={`text-[10px] px-2 py-0.5 rounded ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {s.isActive ? t('active') : t('inactive')}
                                </span>
                                {s.hasFactoryAccess && (
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-gold-100 text-gold-700 flex items-center gap-1">
                                        <ShieldCheck className="w-3 h-3"/> {t('factoryMgr')}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-500">{s.address} | VAT: {s.vatNumber}</p>
                            {s.googleMapUrl && <a href={s.googleMapUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1 mt-1"><MapPin className="w-3 h-3"/> {s.googleMapUrl}</a>}
                            <div className="flex gap-2 mt-2">
                                <p className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">Factory: {factories.find(f => f.id === s.linkedFactoryId)?.name || t('generalFactory')}</p>
                                <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded flex items-center gap-1"><User className="w-3 h-3"/> {s.username}</p>
                            </div>
                        </div>
                        <button onClick={() => setEditingShowroom(s)} className="text-blue-600 bg-blue-50 p-2 rounded-lg hover:bg-blue-100"><Edit className="w-5 h-5"/></button>
                    </div>
                ))}
            </div>

            {editingShowroom && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
                        <h3 className="font-bold text-lg mb-4">{t('edit')}</h3>
                        <div className="space-y-4">
                            <input value={editingShowroom.name} onChange={e => setEditingShowroom({...editingShowroom, name: e.target.value})} className="w-full border p-2 rounded" placeholder={t('name')} />
                            <input value={editingShowroom.vatNumber} onChange={e => setEditingShowroom({...editingShowroom, vatNumber: e.target.value})} className="w-full border p-2 rounded" placeholder={t('vatNumber')} />
                            <input value={editingShowroom.address} onChange={e => setEditingShowroom({...editingShowroom, address: e.target.value})} className="w-full border p-2 rounded" placeholder={t('address')} />
                            
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input value={editingShowroom.googleMapUrl || ''} onChange={e => setEditingShowroom({...editingShowroom, googleMapUrl: e.target.value})} className="w-full border p-2 pl-9 rounded text-sm" placeholder={t('googleMapUrl')} dir="ltr" />
                            </div>

                            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            <h4 className="text-xs font-bold text-yellow-800 mb-2">{t('loginCredentials')}</h4>
                            <input value={editingShowroom.username || ''} onChange={e => setEditingShowroom({...editingShowroom, username: e.target.value})} className="w-full border p-2 rounded mb-2 bg-white" placeholder={t('username')} />
                            <input value={editingShowroom.password || ''} onChange={e => setEditingShowroom({...editingShowroom, password: e.target.value})} className="w-full border p-2 rounded bg-white" placeholder={t('password')} />
                            </div>

                            <select 
                            value={editingShowroom.linkedFactoryId || ''} 
                            onChange={e => setEditingShowroom({...editingShowroom, linkedFactoryId: e.target.value})}
                            className="w-full border p-2 rounded"
                            >
                                <option value="">{t('generalFactory')}</option>
                                {factories.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                            </select>
                            
                            <div className="flex flex-col gap-3 pt-2">
                                <label className="flex items-center gap-2 cursor-pointer p-2 border rounded-lg hover:bg-gray-50 transition-colors">
                                    <input type="checkbox" checked={editingShowroom.isActive} onChange={e => setEditingShowroom({...editingShowroom, isActive: e.target.checked})} className="accent-navy-900 w-4 h-4"/>
                                    <span className="text-sm font-bold text-navy-900">{t('active')}</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer p-2 border rounded-lg hover:bg-gold-50 transition-colors border-gold-200 bg-gold-50/30">
                                    <input type="checkbox" checked={editingShowroom.hasFactoryAccess || false} onChange={e => setEditingShowroom({...editingShowroom, hasFactoryAccess: e.target.checked})} className="accent-gold-600 w-4 h-4"/>
                                    <span className="text-sm font-bold text-gold-800 flex items-center gap-1"><ShieldCheck className="w-4 h-4"/> {t('hasFactoryAccess')}</span>
                                </label>
                            </div>

                            <div className="flex gap-2">
                                <button onClick={handleUpdateShowroom} className="flex-1 bg-navy-900 text-white py-2 rounded">{t('save')}</button>
                                <button onClick={() => setEditingShowroom(null)} className="flex-1 bg-gray-100 py-2 rounded">{t('cancel')}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

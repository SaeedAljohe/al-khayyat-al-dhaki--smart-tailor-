
import React, { useState, useEffect } from 'react';
import { SystemSettings } from '../../types';
import { Save, Cog, Ruler, Calculator, Percent, Info, CheckCircle, Server, SlidersHorizontal, User, Lock, ShieldCheck, Loader2, Building, Calendar, CreditCard, Copy } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface SettingsTabProps {
  settings: SystemSettings;
  setSettings: React.Dispatch<React.SetStateAction<SystemSettings>>;
  api: any; // Injected API
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings, setSettings, api }) => {
  const { t } = useLanguage();
  
  // Settings State
  const [localSettings, setLocalSettings] = useState<SystemSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  // Admin Profile State
  const [adminProfile, setAdminProfile] = useState({ username: '', password: '', displayName: '' });
  const [profileStatus, setProfileStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // Company Info State
  const [companyInfo, setCompanyInfo] = useState<any>(null);

  useEffect(() => {
      // Load Company Info if API is available
      if (api && api.auth) {
          api.auth.getCompanyInfo()
            .then((info: any) => setCompanyInfo(info))
            .catch((err: any) => console.error(err));
      }
  }, [api]);

  const handleSave = () => {
    setSettings(localSettings);
    // Persist settings to backend
    if (api && api.settings) {
        api.settings.update(localSettings)
            .then(() => {
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 2000);
            })
            .catch(() => alert("Failed to save settings"));
    }
  };

  const handleUpdateProfile = async () => {
      if (!adminProfile.username || !adminProfile.displayName) {
          alert('Username and Display Name are required');
          return;
      }
      setProfileStatus('saving');
      try {
          if (api && api.auth) {
              await api.auth.updateProfile(adminProfile);
              setProfileStatus('success');
              // Clear password field for security
              setAdminProfile(p => ({ ...p, password: '' }));
              setTimeout(() => setProfileStatus('idle'), 3000);
          }
      } catch (e: any) {
          console.error(e);
          alert(e.message || 'Update failed');
          setProfileStatus('error');
      }
  };

  const toggleMeasurement = (key: string) => {
      setLocalSettings(prev => ({
          ...prev,
          measurementConfig: {
              ...prev.measurementConfig,
              [key]: !prev.measurementConfig[key]
          }
      }));
  };

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      alert(t('copied'));
  };

  // Grouping measurements for the settings UI
  const measurementGroups = [
      {
          title: t('groupGeneral'),
          keys: ['length']
      },
      {
          title: t('groupUpper'),
          keys: ['shoulder', 'chest', 'belly', 'hips', 'chestWidth']
      },
      {
          title: t('groupSleeves'),
          keys: ['kom', 'mafsal', 'wrist', 'kabk']
      },
      {
          title: t('groupNeck'),
          keys: ['neck', 'placketLength', 'collarWidth']
      },
      {
          title: t('groupLower'),
          keys: ['khatwa', 'sideLength']
      },
      {
          title: t('groupAdvanced'),
          keys: ['shoulderSlope', 'armholeDepth']
      }
  ];

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-6 pb-12">
      
      {/* 1. SUBSCRIPTION & COMPANY INFO CARD */}
      {companyInfo && (
          <div className="bg-gradient-to-br from-navy-900 to-navy-800 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mt-20 -mr-20 blur-3xl"></div>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                  <div>
                      <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                              <Building className="w-6 h-6 text-gold-500"/>
                          </div>
                          <h2 className="text-3xl font-black tracking-tight">{companyInfo.CompanyName}</h2>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-navy-200">
                          <div className="flex items-center gap-1.5 bg-navy-950/30 px-3 py-1.5 rounded-lg border border-navy-700/50">
                              <span className="text-gray-400">{t('companyId')}:</span>
                              <span className="font-mono font-bold text-white tracking-wider">{companyInfo.ID}</span>
                              <button onClick={() => copyToClipboard(companyInfo.ID)} className="ml-2 hover:text-gold-500"><Copy className="w-3 h-3"/></button>
                          </div>
                          <div className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4"/>
                              <span>{t('joined')}: {new Date(companyInfo.CreatedAt).toLocaleDateString()}</span>
                          </div>
                      </div>
                  </div>

                  <div className="flex gap-4">
                      <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center min-w-[120px]">
                          <p className="text-xs text-navy-300 uppercase font-bold mb-1">{t('plan')}</p>
                          <p className="text-xl font-black text-gold-400">{companyInfo.PlanType || 'STANDARD'}</p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center min-w-[120px]">
                          <p className="text-xs text-navy-300 uppercase font-bold mb-1">{t('subscriptionStatus')}</p>
                          <p className="text-xl font-black text-green-400">ACTIVE</p>
                      </div>
                  </div>
              </div>
              
              {companyInfo.SubscriptionEndDate && (
                  <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-2 text-sm text-navy-200">
                      <CreditCard className="w-4 h-4 text-gold-500"/>
                      <span>{t('subscriptionExpires')}: <b className="text-white">{new Date(companyInfo.SubscriptionEndDate).toLocaleDateString()}</b></span>
                  </div>
              )}
          </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 2. ADMIN PROFILE */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="p-2 bg-gold-50 text-gold-700 rounded-lg">
                      <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                      <h3 className="font-bold text-navy-900">{t('adminProfile')}</h3>
                      <p className="text-xs text-gray-500">{t('loginManagement')}</p>
                  </div>
              </div>
              
              <div className="space-y-4">
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">{t('displayName')}</label>
                      <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                          <input 
                              value={adminProfile.displayName}
                              onChange={e => setAdminProfile({...adminProfile, displayName: e.target.value})}
                              placeholder="e.g. Manager"
                              className="w-full pl-9 pr-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-gold-500 text-sm font-bold text-navy-900"
                          />
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">{t('username')}</label>
                      <input 
                          value={adminProfile.username}
                          onChange={e => setAdminProfile({...adminProfile, username: e.target.value})}
                          placeholder={t('username')}
                          className="w-full px-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-gold-500 text-sm"
                      />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">{t('newPassword')}</label>
                      <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                          <input 
                              type="password"
                              value={adminProfile.password}
                              onChange={e => setAdminProfile({...adminProfile, password: e.target.value})}
                              placeholder={t('optional')}
                              className="w-full pl-9 pr-3 py-2 border rounded-xl outline-none focus:ring-2 focus:ring-gold-500 text-sm"
                          />
                      </div>
                  </div>
                  
                  <button 
                      onClick={handleUpdateProfile}
                      disabled={profileStatus === 'saving'}
                      className={`w-full py-2.5 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 text-sm mt-2
                          ${profileStatus === 'success' ? 'bg-green-600' : 'bg-navy-900 hover:bg-navy-800 shadow-lg'}
                      `}
                  >
                      {profileStatus === 'saving' ? <Loader2 className="w-4 h-4 animate-spin"/> : profileStatus === 'success' ? <CheckCircle className="w-4 h-4"/> : <Save className="w-4 h-4"/>}
                      {profileStatus === 'success' ? t('savedSuccess') : t('updateProfile')}
                  </button>
              </div>
          </div>

          {/* 3. SYSTEM CONFIGURATION */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
              <div className="p-2 bg-navy-50 text-navy-900 rounded-lg">
                <Cog className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-navy-900">{t('generalSettings')}</h3>
                <p className="text-xs text-gray-500">{t('systemConfigDesc')}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* VAT Setting */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-2">
                  <Percent className="w-3 h-3 text-gold-600"/> {t('vatRate')}
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={Math.round(localSettings.vatRate * 100)} 
                    onChange={e => setLocalSettings({...localSettings, vatRate: Number(e.target.value) / 100})}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-navy-900 outline-none transition-all font-bold text-navy-900"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">%</span>
                </div>
              </div>

              {/* Default Fabric Usage */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-2">
                  <ScissorsIcon className="w-3 h-3 text-gold-600" /> {t('defaultFabricUsage')}
                </label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.1"
                    value={localSettings.defaultFabricUsage} 
                    onChange={e => setLocalSettings({...localSettings, defaultFabricUsage: Number(e.target.value)})}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-navy-900 outline-none transition-all font-bold text-navy-900"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">M</span>
                </div>
              </div>

              {/* Measurement Unit */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 flex items-center gap-2">
                  <Ruler className="w-3 h-3 text-gold-600"/> {t('measurementUnit')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                   {['inch', 'cm', 'both'].map((unit) => (
                     <button
                       key={unit}
                       onClick={() => setLocalSettings({...localSettings, measurementUnit: unit as any})}
                       className={`py-2 rounded-lg text-xs font-bold border transition-all
                         ${localSettings.measurementUnit === unit 
                           ? 'bg-navy-900 text-white border-navy-900 shadow-md' 
                           : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                         }`}
                     >
                       {t(unit)}
                     </button>
                   ))}
                </div>
              </div>

              {/* Fabric Calculation Type */}
              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-700 flex items-center gap-2">
                   <Calculator className="w-3 h-3 text-gold-600"/> {t('fabricCalculation')}
                 </label>
                 <select 
                   value={localSettings.fabricCalculationType}
                   onChange={e => setLocalSettings({...localSettings, fabricCalculationType: e.target.value as any})}
                   className="w-full p-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-900 outline-none text-sm font-bold text-navy-900"
                 >
                    <option value="fixed">{t('fixed')}</option>
                    <option value="dynamic">{t('dynamic')}</option>
                 </select>
              </div>
            </div>

            {/* --- MEASUREMENT CONFIGURATION --- */}
            <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-gold-50 text-gold-700 rounded-lg">
                        <SlidersHorizontal className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-navy-900 text-sm">{t('measurementsConfig')}</h3>
                        <p className="text-xs text-gray-500">{t('measurementsConfigDesc')}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    {measurementGroups.map((group, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <h4 className="font-bold text-navy-900 mb-2 text-xs uppercase tracking-wider opacity-70">{group.title}</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {group.keys.map(key => (
                                    <label key={key} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all select-none ${localSettings.measurementConfig?.[key] ? 'bg-white border-gold-400 shadow-sm' : 'bg-gray-100 border-transparent opacity-60'}`}>
                                        <div className={`w-4 h-4 rounded flex items-center justify-center border ${localSettings.measurementConfig?.[key] ? 'bg-gold-500 border-gold-500 text-white' : 'bg-white border-gray-300'}`}>
                                            {localSettings.measurementConfig?.[key] && <CheckCircle className="w-3 h-3"/>}
                                        </div>
                                        <input 
                                            type="checkbox" 
                                            className="hidden" 
                                            checked={localSettings.measurementConfig?.[key] || false}
                                            onChange={() => toggleMeasurement(key)}
                                        />
                                        <span className="text-[10px] font-bold text-gray-700">{t(key)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
               <button 
                 onClick={handleSave}
                 className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white transition-all transform active:scale-95
                   ${isSaved ? 'bg-green-600' : 'bg-navy-900 hover:bg-navy-800 shadow-xl'}
                 `}
               >
                 {isSaved ? t('savedSuccess') : <><Save className="w-5 h-5" /> {t('save')}</>}
               </button>
            </div>
          </div>
      </div>

      {/* System Status Footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-full text-green-600"><CheckCircle className="w-5 h-5"/></div>
              <div>
                  <p className="text-xs text-gray-500 font-bold uppercase">Frontend Module</p>
                  <p className="font-bold text-navy-900 text-sm">v3.5.0 (Stable)</p>
              </div>
          </div>
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Server className="w-5 h-5"/></div>
              <div>
                  <p className="text-xs text-gray-500 font-bold uppercase">{t('backendUrl')}</p>
                  <p className="font-bold text-navy-900 text-sm">{api && api.utils ? api.utils.getCurrentUrl() : 'Loading...'}</p>
              </div>
          </div>
      </div>
    </div>
  );
};

// Helper icon
const ScissorsIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></svg>
);


import React, { useState, useEffect } from 'react';
import { Users, RefreshCw, Plus, Building2, ShieldCheck, CheckCircle, AlertTriangle, Power, X, Calendar, Edit, Phone, Lock, Check, Mail } from 'lucide-react';
import { useLanguage } from '../../utils/LanguageContext';

interface TenantsTabProps {
    api: any;
}

export const TenantsTab: React.FC<TenantsTabProps> = ({ api }) => {
    const { t } = useLanguage();
    const [tenants, setTenants] = useState<any[]>([]);
    
    // Create/Edit Tenant State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentTenantId, setCurrentTenantId] = useState('');
    
    // Form Fields
    const [companyName, setCompanyName] = useState('');
    const [adminUser, setAdminUser] = useState('');
    const [adminPass, setAdminPass] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState(''); // Added Email State
    const [months, setMonths] = useState(12);
    const [plan, setPlan] = useState('STANDARD');
    
    // Edit specific fields
    const [subscriptionEndDate, setSubscriptionEndDate] = useState('');
    const [status, setStatus] = useState('');

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadTenants();
    }, []);

    const loadTenants = async () => {
        try {
            const data = await api.auth.getAllTenants();
            setTenants(data);
        } catch (e) {
            console.error("Failed to load tenants", e);
        }
    };

    const openCreateModal = () => {
        setEditMode(false);
        setCompanyName('');
        setAdminUser('');
        setAdminPass('');
        setPhone('');
        setEmail('');
        setMonths(12);
        setPlan('STANDARD');
        setIsModalOpen(true);
    };

    const openEditModal = (tenant: any) => {
        setEditMode(true);
        setCurrentTenantId(tenant.ID);
        setCompanyName(tenant.CompanyName);
        setPhone(tenant.ContactPhone || '');
        setEmail(tenant.ContactEmail || '');
        setPlan(tenant.PlanType || 'STANDARD');
        setSubscriptionEndDate(tenant.SubscriptionEndDate ? new Date(tenant.SubscriptionEndDate).toISOString().slice(0, 10) : '');
        setStatus(tenant.SubscriptionStatus);
        
        // Populated from new endpoint
        setAdminUser(tenant.AdminUsername || '');
        setAdminPass(''); // Always clear password on open
        
        setIsModalOpen(true);
    };

    const handleSaveTenant = async () => {
        if (!companyName) {
            alert('Company Name is required');
            return;
        }
        setIsSubmitting(true);
        try {
            if (editMode) {
                // Update
                const payload: any = {
                    CompanyName: companyName,
                    PlanType: plan,
                    SubscriptionEndDate: subscriptionEndDate,
                    ContactPhone: phone,
                    ContactEmail: email,
                    SubscriptionStatus: status
                };
                
                // Only send admin creds if provided/changed
                if (adminUser) payload.adminUsername = adminUser;
                if (adminPass) payload.adminPassword = adminPass;

                await api.auth.updateTenant(currentTenantId, payload);
                alert('Updated successfully');
            } else {
                // Create
                if (!adminUser || !adminPass) {
                    alert('Admin credentials required for new tenant');
                    setIsSubmitting(false);
                    return;
                }
                const res = await api.auth.registerTenant({
                    companyName,
                    username: adminUser,
                    password: adminPass,
                    phone,
                    email,
                    months,
                    plan
                });
                // Display the new Tenant ID specifically
                alert(`Created successfully! \nTenant ID: ${res.tenantId}`);
            }
            setIsModalOpen(false);
            loadTenants();
        } catch (e: any) {
            alert('Failed: ' + e.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        if (window.confirm(`Change status to ${newStatus}?`)) {
            try {
                await api.auth.updateTenantStatus(id, newStatus);
                setTenants(prev => prev.map(t => t.ID === id ? { ...t, SubscriptionStatus: newStatus } : t));
            } catch (e) {
                alert('Failed to update status');
            }
        }
    };

    const getDaysRemaining = (endDateStr: string) => {
        if (!endDateStr) return 0;
        const end = new Date(endDateStr);
        const now = new Date();
        const diff = end.getTime() - now.getTime();
        return Math.ceil(diff / (1000 * 3600 * 24));
    };

    const PLAN_DETAILS = [
        {
            key: 'BASIC',
            name: t('planBasic'),
            price: 150,
            features: [
                `1 ${t('featureAdmin')}`,
                `1 ${t('featureShowroomMgr')} (${t('mergedMgr')})`,
                `10 ${t('featureTailors')}`,
                `${t('featureSupport')} (${t('supportBasic')})`
            ],
            color: 'gray'
        },
        {
            key: 'STANDARD',
            name: t('planGrowth'),
            price: 200,
            features: [
                `1 ${t('featureAdmin')}`,
                `2 ${t('featureFactoryMgr')}`,
                `2 ${t('featureShowroomMgr')}`,
                `30 ${t('featureTailors')}`,
                `${t('featureSupport')} (${t('supportGrowth')})`
            ],
            color: 'gold'
        },
        {
            key: 'PREMIUM',
            name: t('planEnterprise'),
            price: 300,
            features: [
                `1 ${t('featureAdmin')}`,
                `${t('unlimited')} ${t('featureFactoryMgr')}`,
                `${t('unlimited')} ${t('featureShowroomMgr')}`,
                `${t('unlimited')} ${t('featureTailors')}`,
                `${t('featureSupport')} (${t('supportEnterprise')})`
            ],
            color: 'navy'
        }
    ];

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200 animate-in fade-in">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-black text-navy-900 flex items-center gap-2">
                        <Users className="w-7 h-7 text-gold-600"/> Platform Subscribers
                    </h2>
                    <p className="text-gray-500">Manage companies, subscriptions, and access.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={loadTenants} className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">
                        <RefreshCw className="w-5 h-5"/>
                    </button>
                    <button 
                        onClick={openCreateModal}
                        className="bg-navy-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-navy-800 transition-all flex items-center gap-2 shadow-lg"
                    >
                        <Plus className="w-5 h-5"/> New Company
                    </button>
                </div>
            </div>
            
            <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 font-bold uppercase tracking-wider">
                        <tr>
                            <th className="p-5">Company</th>
                            <th className="p-5">Subscription</th>
                            <th className="p-5">Plan</th>
                            <th className="p-5 text-center">Status</th>
                            <th className="p-5 text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {tenants.map(tenant => {
                            const daysLeft = getDaysRemaining(tenant.SubscriptionEndDate);
                            const isExpired = tenant.SubscriptionStatus === 'EXPIRED' || daysLeft < 0;
                            
                            return (
                                <tr key={tenant.ID} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-5">
                                        <div className="font-bold text-navy-900 text-base">{tenant.CompanyName}</div>
                                        <div className="text-xs text-gray-400 font-mono">ID: {tenant.ID}</div>
                                        {tenant.ContactPhone && <div className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Phone className="w-3 h-3"/> {tenant.ContactPhone}</div>}
                                        {tenant.ContactEmail && <div className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Mail className="w-3 h-3"/> {tenant.ContactEmail}</div>}
                                    </td>
                                    <td className="p-5">
                                        {tenant.SubscriptionEndDate ? (
                                            <div>
                                                <div className="font-bold text-gray-700">{new Date(tenant.SubscriptionEndDate).toLocaleDateString()}</div>
                                                <div className={`text-xs font-bold mt-1 ${daysLeft < 7 ? 'text-red-500' : 'text-green-600'}`}>
                                                    {daysLeft > 0 ? `${daysLeft} days remaining` : 'Expired'}
                                                </div>
                                            </div>
                                        ) : <span className="text-gray-400">---</span>}
                                    </td>
                                    <td className="p-5">
                                        <span className={`px-2 py-1 rounded text-xs font-bold border 
                                            ${tenant.PlanType === 'PREMIUM' ? 'bg-navy-100 text-navy-800 border-navy-200' : 
                                              tenant.PlanType === 'STANDARD' ? 'bg-gold-100 text-gold-800 border-gold-200' : 
                                              'bg-gray-100 text-gray-600 border-gray-200'}
                                        `}>
                                            {tenant.PlanType === 'PREMIUM' ? t('planEnterprise') : tenant.PlanType === 'STANDARD' ? t('planGrowth') : t('planBasic')}
                                        </span>
                                    </td>
                                    <td className="p-5 text-center">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1
                                            ${tenant.SubscriptionStatus === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}
                                        `}>
                                            {tenant.SubscriptionStatus === 'ACTIVE' ? <CheckCircle className="w-3 h-3"/> : <AlertTriangle className="w-3 h-3"/>}
                                            {tenant.SubscriptionStatus}
                                        </span>
                                    </td>
                                    <td className="p-5 flex justify-end gap-2">
                                        <button onClick={() => openEditModal(tenant)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                            <Edit className="w-4 h-4"/>
                                        </button>
                                        <button 
                                            onClick={() => handleToggleStatus(tenant.ID, tenant.SubscriptionStatus)}
                                            className={`p-2 rounded-lg transition-colors
                                                ${tenant.SubscriptionStatus === 'ACTIVE' 
                                                    ? 'text-red-600 hover:bg-red-50' 
                                                    : 'text-green-600 hover:bg-green-50'}
                                            `}
                                            title={tenant.SubscriptionStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
                                        >
                                            <Power className="w-4 h-4"/>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {tenants.length === 0 && (
                            <tr>
                                <td colSpan={5} className="p-12 text-center text-gray-400 font-bold">No companies registered yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* CREATE/EDIT MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white w-full max-w-2xl rounded-3xl p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors z-10"
                        >
                            <X className="w-5 h-5 text-gray-500"/>
                        </button>

                        <h3 className="text-2xl font-black text-navy-900 mb-6">{editMode ? 'Edit Subscription' : 'Create New Company'}</h3>

                        <div className="space-y-6">
                            {/* General Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">COMPANY NAME</label>
                                    <div className="relative">
                                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                        <input 
                                            value={companyName}
                                            onChange={e => setCompanyName(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-navy-900 font-bold"
                                            placeholder="e.g. Al-Fakher Tailors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">CONTACT PHONE</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                        <input 
                                            value={phone}
                                            onChange={e => setPhone(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none"
                                            placeholder="055..."
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">CONTACT EMAIL</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                        <input 
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none"
                                            placeholder="admin@company.com"
                                            type="email"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* PLAN SELECTION - UPDATED */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider">Select Subscription Plan</label>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {PLAN_DETAILS.map((p) => (
                                        <div 
                                            key={p.key}
                                            onClick={() => setPlan(p.key)}
                                            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all relative flex flex-col justify-between
                                                ${plan === p.key 
                                                    ? `bg-${p.color === 'navy' ? 'navy-900' : p.color === 'gold' ? 'gold-50' : 'gray-100'} border-${p.color === 'navy' ? 'navy-900' : p.color === 'gold' ? 'gold-500' : 'gray-400'}` 
                                                    : 'bg-white border-gray-100 hover:border-gray-300 hover:shadow-md'
                                                }
                                            `}
                                        >
                                            {plan === p.key && (
                                                <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-0.5">
                                                    <Check className="w-3 h-3"/>
                                                </div>
                                            )}
                                            
                                            <div className="mb-2">
                                                <h4 className={`font-black text-sm uppercase ${plan === p.key && p.color === 'navy' ? 'text-white' : 'text-navy-900'}`}>{p.name}</h4>
                                                <div className={`text-xl font-bold ${plan === p.key && p.color === 'navy' ? 'text-gold-400' : 'text-navy-900'}`}>
                                                    {p.price} <span className="text-[10px] font-normal">{t('planPrice')}</span>
                                                </div>
                                            </div>
                                            
                                            <ul className="space-y-1">
                                                {p.features.map((feat, idx) => (
                                                    <li key={idx} className={`text-[10px] flex items-start gap-1 ${plan === p.key && p.color === 'navy' ? 'text-gray-300' : 'text-gray-600'}`}>
                                                        <span className="mt-0.5 opacity-70">•</span> {feat}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Duration / Date */}
                            <div>
                                {editMode ? (
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1">EXPIRY DATE</label>
                                        <input 
                                            type="date" 
                                            value={subscriptionEndDate} 
                                            onChange={e => setSubscriptionEndDate(e.target.value)} 
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl"
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1">DURATION (MONTHS)</label>
                                        <input 
                                            type="number" 
                                            value={months} 
                                            onChange={e => setMonths(Number(e.target.value))} 
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Edit specific status */}
                            {editMode && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">STATUS</label>
                                    <select value={status} onChange={e => setStatus(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl">
                                        <option value="ACTIVE">Active</option>
                                        <option value="SUSPENDED">Suspended</option>
                                        <option value="EXPIRED">Expired</option>
                                    </select>
                                </div>
                            )}

                            {/* Credentials (Create OR Update) */}
                            <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 space-y-3">
                                <h4 className="text-xs font-bold text-yellow-800 flex items-center gap-1 uppercase tracking-wide">
                                    <ShieldCheck className="w-4 h-4"/> Admin Credentials
                                </h4>
                                {editMode && <p className="text-[10px] text-yellow-700">Leave username/password blank to keep unchanged.</p>}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-yellow-800 mb-1">USERNAME</label>
                                        <input 
                                            value={adminUser}
                                            onChange={e => setAdminUser(e.target.value)}
                                            className="w-full px-3 py-2 border border-yellow-200 rounded-lg bg-white outline-none focus:border-yellow-500"
                                            placeholder="Admin Username"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-yellow-800 mb-1">PASSWORD</label>
                                        <input 
                                            type="password"
                                            value={adminPass}
                                            onChange={e => setAdminPass(e.target.value)}
                                            className="w-full px-3 py-2 border border-yellow-200 rounded-lg bg-white outline-none focus:border-yellow-500"
                                            placeholder={editMode ? "New (Optional)" : "Password"}
                                        />
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={handleSaveTenant}
                                disabled={isSubmitting}
                                className="w-full bg-navy-900 text-white py-4 rounded-xl font-bold hover:bg-navy-800 transition-all shadow-lg flex items-center justify-center gap-2 mt-4"
                            >
                                {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin"/> : (editMode ? 'Update Subscription' : 'Create Account')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

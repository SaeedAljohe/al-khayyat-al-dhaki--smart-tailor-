
import React, { useState } from 'react';
import { Server, Building2, ScrollText, MessageSquare } from 'lucide-react';
import { TenantsTab } from './superadmin/TenantsTab';
import { ConfigTab } from './superadmin/ConfigTab';
import { SystemLogsTab } from './superadmin/SystemLogsTab';
import { SupportInbox } from './superadmin/SupportInbox';

interface SuperAdminViewProps {
    api: any;
}

export const SuperAdminView: React.FC<SuperAdminViewProps> = ({ api }) => {
    const [activeTab, setActiveTab] = useState<'tenants' | 'logs' | 'config' | 'support'>('tenants');

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-8">
            
            {/* Top Navigation */}
            <div className="flex justify-center mb-8">
                <div className="bg-white p-1 rounded-2xl shadow-sm border border-gray-200 flex flex-wrap justify-center gap-1">
                    <button 
                        onClick={() => setActiveTab('tenants')}
                        className={`px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${activeTab === 'tenants' ? 'bg-navy-900 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        <Building2 className="w-5 h-5"/> Tenant Management
                    </button>
                    <button 
                        onClick={() => setActiveTab('support')}
                        className={`px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${activeTab === 'support' ? 'bg-navy-900 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        <MessageSquare className="w-5 h-5"/> Support Inbox
                    </button>
                    <button 
                        onClick={() => setActiveTab('logs')}
                        className={`px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${activeTab === 'logs' ? 'bg-navy-900 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        <ScrollText className="w-5 h-5"/> Error Logs
                    </button>
                    <button 
                        onClick={() => setActiveTab('config')}
                        className={`px-6 py-2 rounded-xl font-bold flex items-center gap-2 transition-all ${activeTab === 'config' ? 'bg-navy-900 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        <Server className="w-5 h-5"/> System Config
                    </button>
                </div>
            </div>

            {/* TAB CONTENT */}
            {activeTab === 'tenants' && <TenantsTab api={api} />}
            {activeTab === 'support' && <SupportInbox api={api} />}
            {activeTab === 'logs' && <SystemLogsTab api={api} />}
            {activeTab === 'config' && <ConfigTab api={api} />}
        </div>
    );
};

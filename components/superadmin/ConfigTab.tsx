import React, { useState, useEffect } from 'react';
import { Server, Database, Save, CheckCircle, AlertTriangle, RefreshCw, Lock } from 'lucide-react';

interface ConfigTabProps {
    api: any;
}

export const ConfigTab: React.FC<ConfigTabProps> = ({ api }) => {
    const currentUrl = api.utils.getCurrentUrl();
    const [apiUrl, setApiUrl] = useState(currentUrl.replace('/api', ''));
    const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
    const [dbStatus, setDbStatus] = useState<'idle' | 'initializing' | 'success' | 'error'>('idle');
    const [configStatus, setConfigStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [superToken, setSuperToken] = useState<string>('');

    // Server Config State
    const [serverConfig, setServerConfig] = useState({
        dbServer: '',
        dbName: '',
        dbUser: '',
        dbPassword: '',
        dbInstance: '',
        smtpHost: '',
        smtpUser: '',
        smtpPass: ''
    });

    // Get Super Admin Token
    const getSuperToken = async (): Promise<string> => {
        try {
            const response = await fetch(`${apiUrl}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: 'super',
                    password: 'setup123'
                })
            });
            
            const data = await response.json();
            if (data.success && data.token) {
                return data.token;
            } else {
                throw new Error(data.error || 'Failed to get super admin token');
            }
        } catch (error) {
            console.error('Super admin login failed:', error);
            throw error;
        }
    };

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                // Get token first
                const token = await getSuperToken();
                setSuperToken(token);
                
                // Fetch server config
                const response = await fetch(`${apiUrl}/api/setup/config`, {
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setServerConfig(prev => ({
                        ...prev,
                        dbServer: data.dbServer || '',
                        dbName: data.dbName || '',
                        dbUser: data.dbUser || '',
                        dbInstance: data.dbInstance || '',
                        smtpHost: data.smtpHost || '',
                        smtpUser: data.smtpUser || ''
                    }));
                } else {
                    console.warn('Could not fetch server config, using defaults');
                }
            } catch (err) {
                console.error("Error fetching config:", err);
            }
        };

        if (apiUrl) {
            fetchConfig();
        }
    }, [apiUrl]);

    const handleSaveUrl = () => {
        const fullUrl = apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
        localStorage.setItem('custom_api_url', fullUrl);
        window.location.reload();
    };

    const handleTestConnection = async () => {
        setTestStatus('testing');
        setMessage('');
        try {
            const response = await fetch(`${apiUrl}/api/health`);
            if (response.ok) {
                setTestStatus('success');
                setMessage('✅ Connected to Smart Tailor API!');
            } else {
                setTestStatus('error');
                setMessage('❌ Server responded with error');
            }
        } catch (e) {
            setTestStatus('error');
            setMessage('❌ Connection Failed. Check URL or Server status.');
        }
    };

    const handleSaveServerConfig = async () => {
        if (!window.confirm("This will update the server's .env file. You must RESTART the server application manually for changes to take effect. Continue?")) return;
        
        setConfigStatus('saving');
        try {
            // Use stored token or get new one
            let token = superToken;
            if (!token) {
                token = await getSuperToken();
                setSuperToken(token);
            }
            
            const res = await fetch(`${apiUrl}/api/setup/config`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(serverConfig)
            });
            
            const data = await res.json();
            if (data.success) {
                setConfigStatus('success');
                alert('✅ ' + data.message);
            } else {
                setConfigStatus('error');
                alert('❌ ' + (data.error || 'Failed to save config'));
            }
        } catch (e: any) {
            setConfigStatus('error');
            alert("❌ Error: " + e.message);
        } finally {
            setTimeout(() => setConfigStatus('idle'), 2000);
        }
    };

    const handleInitDb = async () => {
        if (!window.confirm("WARNING: This will attempt to create database tables. Continue?")) return;
        
        setDbStatus('initializing');
        try {
            // Get token
            let token = superToken;
            if (!token) {
                token = await getSuperToken();
                setSuperToken(token);
            }
            
            const res = await fetch(`${apiUrl}/api/setup/init-db`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await res.json();
            if (data.success) {
                setDbStatus('success');
                alert("✅ " + data.message);
            } else {
                setDbStatus('error');
                alert("❌ " + (data.error || 'Database initialization failed'));
            }
        } catch (e: any) {
            setDbStatus('error');
            alert("❌ Error: " + e.message);
        } finally {
            setTimeout(() => setDbStatus('idle'), 2000);
        }
    };

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200 animate-in fade-in space-y-10">
            
            {/* 1. FRONTEND CONNECTION */}
            <div className="space-y-4">
                <h3 className="font-bold text-navy-900 flex items-center gap-2 text-xl border-b pb-2">
                    <Server className="w-6 h-6 text-gold-600"/> Frontend Connection
                </h3>
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Backend API URL</label>
                    <div className="flex gap-2">
                        <input 
                            value={apiUrl}
                            onChange={e => setApiUrl(e.target.value)}
                            className="flex-1 p-4 border rounded-xl font-mono text-sm outline-none focus:ring-2 focus:ring-navy-900"
                            placeholder="http://localhost:5000"
                        />
                        <button 
                            onClick={handleTestConnection}
                            className="bg-blue-600 text-white px-6 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                            disabled={testStatus === 'testing'}
                        >
                            {testStatus === 'testing' ? (
                                <>
                                    <RefreshCw className="w-5 h-5 animate-spin"/>
                                    Testing
                                </>
                            ) : 'Test Connection'}
                        </button>
                    </div>
                    {message && (
                        <div className={`mt-3 text-sm font-bold flex items-center gap-2 ${testStatus === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {testStatus === 'success' ? <CheckCircle className="w-4 h-4"/> : <AlertTriangle className="w-4 h-4"/>}
                            {message}
                        </div>
                    )}
                    <div className="mt-4 flex justify-between items-center">
                        <button 
                            onClick={handleSaveUrl}
                            className="text-sm text-blue-600 hover:underline font-bold"
                        >
                            Save URL & Reload
                        </button>
                        <span className="text-xs text-gray-500">
                            Current: {localStorage.getItem('custom_api_url') || 'Using default'}
                        </span>
                    </div>
                </div>
            </div>

            {/* 2. BACKEND CONFIGURATION */}
            <div className="space-y-4">
                <h3 className="font-bold text-navy-900 flex items-center gap-2 text-xl border-b pb-2">
                    <Database className="w-6 h-6 text-navy-600"/> Server Configuration (.env)
                </h3>
                
                <div className="bg-navy-50 p-6 rounded-2xl border border-navy-100 space-y-6">
                    {/* Database Section */}
                    <div>
                        <h4 className="text-sm font-bold text-navy-800 mb-3 flex items-center gap-2">
                            <Lock className="w-4 h-4"/> Database Settings
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">DB Server</label>
                                <input 
                                    value={serverConfig.dbServer} 
                                    onChange={e => setServerConfig({...serverConfig, dbServer: e.target.value})}
                                    className="w-full p-3 border rounded-lg font-mono text-sm" 
                                    placeholder="192.168.0.196" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">DB Name</label>
                                <input 
                                    value={serverConfig.dbName} 
                                    onChange={e => setServerConfig({...serverConfig, dbName: e.target.value})}
                                    className="w-full p-3 border rounded-lg font-mono text-sm" 
                                    placeholder="SmartTailorDB" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">DB Instance</label>
                                <input 
                                    value={serverConfig.dbInstance} 
                                    onChange={e => setServerConfig({...serverConfig, dbInstance: e.target.value})}
                                    className="w-full p-3 border rounded-lg font-mono text-sm" 
                                    placeholder="SQLEXPRESS (leave empty for default)" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">DB User</label>
                                <input 
                                    value={serverConfig.dbUser} 
                                    onChange={e => setServerConfig({...serverConfig, dbUser: e.target.value})}
                                    className="w-full p-3 border rounded-lg font-mono text-sm" 
                                    placeholder="sa" 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs font-bold text-gray-500 mb-1">DB Password</label>
                                <input 
                                    type="password"
                                    value={serverConfig.dbPassword} 
                                    onChange={e => setServerConfig({...serverConfig, dbPassword: e.target.value})}
                                    className="w-full p-3 border rounded-lg font-mono text-sm" 
                                    placeholder="Leave empty to keep current" 
                                />
                            </div>
                        </div>
                    </div>

                    {/* Email Section */}
                    <div className="pt-4 border-t border-navy-200">
                        <h4 className="text-sm font-bold text-navy-800 mb-3">Email Settings (SMTP)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">SMTP Host</label>
                                <input 
                                    value={serverConfig.smtpHost} 
                                    onChange={e => setServerConfig({...serverConfig, smtpHost: e.target.value})}
                                    className="w-full p-3 border rounded-lg text-sm" 
                                    placeholder="smtp.gmail.com" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">SMTP User</label>
                                <input 
                                    value={serverConfig.smtpUser} 
                                    onChange={e => setServerConfig({...serverConfig, smtpUser: e.target.value})}
                                    className="w-full p-3 border rounded-lg text-sm" 
                                    placeholder="email@gmail.com" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">SMTP Password</label>
                                <input 
                                    type="password"
                                    value={serverConfig.smtpPass} 
                                    onChange={e => setServerConfig({...serverConfig, smtpPass: e.target.value})}
                                    className="w-full p-3 border rounded-lg text-sm" 
                                    placeholder="App password" 
                                />
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <button 
                        onClick={handleSaveServerConfig}
                        disabled={configStatus === 'saving'}
                        className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 transition-colors flex items-center justify-center gap-2 shadow-lg mt-4"
                    >
                        {configStatus === 'saving' ? (
                            <>
                                <RefreshCw className="w-5 h-5 animate-spin"/>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="w-5 h-5"/>
                                Save Configuration to Server
                            </>
                        )}
                    </button>
                    
                    {configStatus === 'success' && (
                        <div className="mt-3 text-green-600 text-sm font-bold flex items-center gap-2">
                            <CheckCircle className="w-4 h-4"/> Configuration saved! Restart server to apply.
                        </div>
                    )}
                </div>
            </div>

            {/* 3. DANGER ZONE */}
            <div className="space-y-4 pt-4 border-t">
                <h3 className="font-bold text-red-600 flex items-center gap-2 text-xl">
                    <AlertTriangle className="w-6 h-6"/> Danger Zone
                </h3>
                <div className="bg-red-50 p-6 rounded-2xl border border-red-100">
                    <div className="mb-4">
                        <h4 className="text-sm font-bold text-red-800 mb-1">Database Initialization</h4>
                        <p className="text-xs text-red-600 mb-3">Creates missing tables. Safe if tables exist, but backup first.</p>
                        <button 
                            onClick={handleInitDb}
                            disabled={dbStatus === 'initializing'}
                            className="bg-white text-red-700 border border-red-300 py-3 px-6 rounded-lg font-bold hover:bg-red-50 transition-colors text-sm flex items-center gap-2"
                        >
                            {dbStatus === 'initializing' ? (
                                <>
                                    <RefreshCw className="w-4 h-4 animate-spin"/>
                                    Initializing...
                                </>
                            ) : 'Initialize Database Tables'}
                        </button>
                    </div>
                    
                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <h4 className="text-sm font-bold text-yellow-800 mb-2">⚠️ Important Note</h4>
                        <p className="text-xs text-yellow-700">
                            This is the <strong>NEW MULTI-TENANT SYSTEM</strong>. If you need the old system, 
                            change the API URL to point to the old backend or restart the old server.
                        </p>
                    </div>
                </div>
            </div>

            {/* Connection Status */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-blue-800">System Status</p>
                        <p className="text-xs text-blue-600">
                            Backend: <span className="font-mono">{apiUrl}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${testStatus === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-xs font-bold">
                            {testStatus === 'success' ? 'Connected' : 'Disconnected'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
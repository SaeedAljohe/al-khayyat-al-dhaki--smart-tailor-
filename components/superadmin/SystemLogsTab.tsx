
import React, { useState, useEffect } from 'react';
import { AlertCircle, RefreshCw, Filter, Search } from 'lucide-react';

interface SystemLogsTabProps {
    api: any;
}

export const SystemLogsTab: React.FC<SystemLogsTabProps> = ({ api }) => {
    const [logs, setLogs] = useState<any[]>([]);
    const [filter, setFilter] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const loadLogs = async () => {
        setIsLoading(true);
        try {
            const data = await api.auth.getLogs();
            setLogs(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadLogs();
        const interval = setInterval(loadLogs, 30000); // Auto refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const filteredLogs = logs.filter(l => 
        l.CompanyName?.toLowerCase().includes(filter.toLowerCase()) || 
        l.ErrorType?.toLowerCase().includes(filter.toLowerCase()) ||
        l.Message?.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200 animate-in fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-black text-red-600 flex items-center gap-2">
                        <AlertCircle className="w-7 h-7"/> System Logs
                    </h2>
                    <p className="text-gray-500">Real-time error tracking and system events.</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
                        <input 
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                            placeholder="Search Logs..."
                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>
                    <button onClick={loadLogs} className="p-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">
                        <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`}/>
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm bg-gray-900 text-gray-300 font-mono text-xs">
                <table className="w-full text-left">
                    <thead className="bg-gray-800 text-gray-400 font-bold uppercase">
                        <tr>
                            <th className="p-4">Time</th>
                            <th className="p-4">Company</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">Message</th>
                            <th className="p-4">URL</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {filteredLogs.map(log => (
                            <tr key={log.ID} className="hover:bg-gray-800 transition-colors">
                                <td className="p-4 text-gray-500 whitespace-nowrap">{new Date(log.Timestamp).toLocaleString()}</td>
                                <td className="p-4 font-bold text-white">{log.CompanyName || 'N/A'} <span className="text-gray-600">({log.TenantID})</span></td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${log.ErrorType === 'LOGIN_FAIL' ? 'bg-orange-900 text-orange-200' : 'bg-red-900 text-red-200'}`}>
                                        {log.ErrorType}
                                    </span>
                                </td>
                                <td className="p-4 break-all max-w-md">{log.Message}</td>
                                <td className="p-4 text-blue-400 break-all max-w-xs">{log.Url}</td>
                            </tr>
                        ))}
                        {filteredLogs.length === 0 && (
                            <tr>
                                <td colSpan={5} className="p-12 text-center text-gray-600">No logs found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

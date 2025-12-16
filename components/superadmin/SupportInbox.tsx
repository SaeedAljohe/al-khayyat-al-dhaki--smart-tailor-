
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, User, Building2, Clock, Search } from 'lucide-react';
import { SupportMessage } from '../../types';

interface SupportInboxProps {
    api: any;
}

export const SupportInbox: React.FC<SupportInboxProps> = ({ api }) => {
    const [conversations, setConversations] = useState<any[]>([]);
    const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Initial Load & Polling for Inbox List
    useEffect(() => {
        loadConversations();
        const interval = setInterval(loadConversations, 15000);
        return () => clearInterval(interval);
    }, []);

    // Polling for Active Chat
    useEffect(() => {
        if (selectedTenantId) {
            loadMessages(selectedTenantId);
            const interval = setInterval(() => loadMessages(selectedTenantId), 5000);
            return () => clearInterval(interval);
        }
    }, [selectedTenantId]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const loadConversations = async () => {
        try {
            const data = await api.support.getConversations();
            setConversations(data);
        } catch (e) {
            console.error(e);
        }
    };

    const loadMessages = async (tenantId: string) => {
        try {
            const data = await api.support.getMessages(tenantId);
            setMessages(data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleSelectConversation = (tenantId: string) => {
        setSelectedTenantId(tenantId);
        // Optimistically update read count in list
        setConversations(prev => prev.map(c => c.TenantID === tenantId ? { ...c, UnreadCount: 0 } : c));
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedTenantId) return;

        try {
            await api.support.sendMessage(newMessage, selectedTenantId);
            setNewMessage('');
            loadMessages(selectedTenantId);
        } catch (e) {
            alert('Failed to send');
        }
    };

    const selectedConversation = conversations.find(c => c.TenantID === selectedTenantId);

    return (
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden h-[700px] flex animate-in fade-in">
            {/* Sidebar List */}
            <div className="w-1/3 border-r border-gray-200 flex flex-col bg-gray-50">
                <div className="p-4 border-b bg-white flex justify-between items-center">
                    <h3 className="font-bold text-navy-900 text-lg">Support Inbox</h3>
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">
                        {conversations.reduce((acc, c) => acc + c.UnreadCount, 0)} New
                    </span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {conversations.length === 0 && (
                        <div className="text-center text-gray-400 mt-10">No active tickets</div>
                    )}
                    {conversations.map(conv => (
                        <button
                            key={conv.TenantID}
                            onClick={() => handleSelectConversation(conv.TenantID)}
                            className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 hover:bg-white hover:shadow-sm
                                ${selectedTenantId === conv.TenantID ? 'bg-white shadow-md ring-1 ring-navy-900' : ''}
                            `}
                        >
                            <div className="bg-gray-200 p-2 rounded-full">
                                <Building2 className="w-5 h-5 text-gray-600"/>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold text-sm text-navy-900 truncate">{conv.CompanyName}</span>
                                    {conv.UnreadCount > 0 && (
                                        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 rounded-full">{conv.UnreadCount}</span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 truncate">{conv.LastMessage}</p>
                                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                    <Clock className="w-3 h-3"/>
                                    {new Date(conv.LastMessageTime).toLocaleString()}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
                {selectedTenantId ? (
                    <>
                        {/* Header */}
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                            <div>
                                <h3 className="font-bold text-navy-900">{selectedConversation?.CompanyName}</h3>
                                <p className="text-xs text-gray-500">Tenant ID: {selectedTenantId}</p>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                            {messages.map((msg) => (
                                <div key={msg.id} className={`flex ${msg.senderRole === 'SUPER_ADMIN' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] rounded-2xl p-4 shadow-sm text-sm
                                        ${msg.senderRole === 'SUPER_ADMIN' 
                                            ? 'bg-navy-900 text-white rounded-br-none' 
                                            : 'bg-gray-100 text-gray-800 rounded-bl-none border border-gray-200'}
                                    `}>
                                        <p>{msg.message}</p>
                                        <p className={`text-[10px] mt-2 text-right opacity-70`}>
                                            {new Date(msg.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-4 border-t bg-gray-50 flex gap-2">
                            <input 
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                className="flex-1 border p-3 rounded-xl outline-none focus:ring-2 focus:ring-navy-900"
                                placeholder="Reply to tenant..."
                            />
                            <button type="submit" className="bg-navy-900 text-white px-6 rounded-xl hover:bg-navy-800 font-bold transition-colors">
                                <Send className="w-5 h-5"/>
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                        <MessageSquare className="w-16 h-16 mb-4"/>
                        <p className="text-lg font-bold">Select a conversation to start chatting</p>
                    </div>
                )}
            </div>
        </div>
    );
};

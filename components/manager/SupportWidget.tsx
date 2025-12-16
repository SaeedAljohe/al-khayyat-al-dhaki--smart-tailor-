
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, User } from 'lucide-react';
import { SupportMessage } from '../../types';

interface SupportWidgetProps {
    api: any;
}

export const SupportWidget: React.FC<SupportWidgetProps> = ({ api }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [unreadCount, setUnreadCount] = useState(0);

    const loadMessages = async () => {
        try {
            const data = await api.support.getMessages();
            setMessages(data);
            const unread = data.filter((m: SupportMessage) => !m.isRead && m.senderRole === 'SUPER_ADMIN').length;
            setUnreadCount(unread);
        } catch (e) {
            console.error("Failed to load messages", e);
        }
    };

    // Poll for messages every 10 seconds
    useEffect(() => {
        if (isOpen) loadMessages();
        const interval = setInterval(loadMessages, 10000);
        return () => clearInterval(interval);
    }, [isOpen]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!newMessage.trim()) return;

        try {
            await api.support.sendMessage(newMessage);
            setNewMessage('');
            loadMessages();
        } catch (e) {
            alert('Failed to send message');
        }
    };

    return (
        <div className="fixed bottom-6 left-6 z-50">
            {/* Toggle Button */}
            {!isOpen && (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="bg-navy-900 text-white p-4 rounded-full shadow-2xl hover:bg-navy-800 transition-all relative group"
                >
                    <MessageSquare className="w-6 h-6"/>
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-bounce">
                            {unreadCount}
                        </span>
                    )}
                    <span className="absolute left-full ml-2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Tech Support
                    </span>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 flex flex-col border border-gray-200 animate-in slide-in-from-bottom-10" style={{height: '500px'}}>
                    {/* Header */}
                    <div className="bg-navy-900 text-white p-4 rounded-t-2xl flex justify-between items-center shadow-md">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-white/10 rounded-full">
                                <User className="w-4 h-4 text-gold-500"/>
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">Technical Support</h3>
                                <p className="text-[10px] text-gray-300">Direct line to System Admin</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded-full"><X className="w-5 h-5"/></button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 custom-scrollbar">
                        {messages.length === 0 && (
                            <div className="text-center text-gray-400 text-xs py-8">
                                No messages yet. How can we help?
                            </div>
                        )}
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.senderRole === 'ADMIN' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] rounded-2xl p-3 text-sm shadow-sm
                                    ${msg.senderRole === 'ADMIN' 
                                        ? 'bg-blue-600 text-white rounded-br-none' 
                                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'}
                                `}>
                                    <p>{msg.message}</p>
                                    <p className={`text-[10px] mt-1 text-right ${msg.senderRole === 'ADMIN' ? 'text-blue-200' : 'text-gray-400'}`}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2">
                        <input 
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-navy-900"
                        />
                        <button type="submit" className="bg-navy-900 text-white p-2.5 rounded-xl hover:bg-navy-800 transition-colors">
                            <Send className="w-4 h-4"/>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

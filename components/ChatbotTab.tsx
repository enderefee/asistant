import React, { useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import ChatMessageComponent from './ChatMessage';

interface ChatbotTabProps {
    messages: ChatMessage[];
    input: string;
    setInput: (input: string) => void;
    isLoading: boolean;
    error: string | null;
    onSend: (e: React.FormEvent) => void;
}

const ChatbotTab: React.FC<ChatbotTabProps> = ({
    messages,
    input,
    setInput,
    isLoading,
    error,
    onSend
}) => {
    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex flex-col h-[65vh]">
            <div className="flex-grow overflow-y-auto pr-4 -mr-4 mb-4 custom-scrollbar">
                {messages.map((msg, index) => (
                    <ChatMessageComponent key={index} message={msg} />
                ))}
                 {isLoading && messages[messages.length-1]?.role !== 'model' && (
                     <ChatMessageComponent message={{role: 'model', text: '...'}} />
                 )}
                <div ref={messagesEndRef} />
            </div>
             {error && <p className="text-red-400 text-sm text-center mb-2">{error}</p>}
            <form onSubmit={onSend} className="flex items-center space-x-2 border-t border-gray-700 pt-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Bir soru sorun..."
                    className="flex-grow bg-gray-700 text-gray-100 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="bg-emerald-600 text-white rounded-lg p-2 disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-emerald-500 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default ChatbotTab;
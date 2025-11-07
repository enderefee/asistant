import React from 'react';
import type { ChatMessage } from '../types';

interface ChatMessageProps {
    message: ChatMessage;
}

const ChatMessageComponent: React.FC<ChatMessageProps> = ({ message }) => {
    const isModel = message.role === 'model';

    return (
        <div className={`flex my-2 ${isModel ? 'justify-start' : 'justify-end'}`}>
            <div
                className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${
                    isModel
                        ? 'bg-gray-600 text-gray-100 rounded-bl-none'
                        : 'bg-blue-600 text-white rounded-br-none'
                }`}
            >
                <p className="whitespace-pre-wrap">{message.text}</p>
            </div>
        </div>
    );
};

export default ChatMessageComponent;
import React from 'react';
import { ChatMessage } from '../types';

interface ChatWindowProps {
  messages: ChatMessage[];
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages }) => {
  return (
    <>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[70%] p-3 rounded-lg shadow-md ${
              message.sender === 'user'
                ? 'bg-blue-500 text-white ml-auto'
                : 'bg-gray-200 text-gray-800 mr-auto'
            } text-sm`}
          >
            <p className="whitespace-pre-wrap">{message.text}</p>
            <span className={`block text-xs mt-1 ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'} text-right`}>
              {message.timestamp}
            </span>
          </div>
        </div>
      ))}
    </>
  );
};
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage } from './types';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import { LoadingSpinner } from './components/LoadingSpinner';
import { getBotResponse } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const newUserMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    };

    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setLoading(true);

    try {
      const botResponseText = await getBotResponse(text);
      const newBotMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      };
      setMessages((prevMessages) => [...prevMessages, newBotMessage]);
    } catch (error) {
      console.error('Error fetching bot response:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'Rất tiếc, đã có lỗi xảy ra. Vui lòng thử lại sau.',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  return (
    <div className="flex flex-col h-screen w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden md:h-[90vh]">
      {/* Header */}
      <header className="p-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md text-center">
        <h1 className="text-2xl font-bold">Chatbot Edu 🎓</h1>
        <p className="text-sm opacity-90">Bạn đồng hành USSH</p>
      </header>

      {/* Chat Window */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        <ChatWindow messages={messages} />
        <div ref={messagesEndRef} />
        {loading && (
          <div className="flex justify-center p-2">
            <LoadingSpinner />
          </div>
        )}
      </div>

      {/* Chat Input */}
      <div className="sticky bottom-0 bg-white p-4 border-t border-gray-200 shadow-lg">
        <ChatInput onSendMessage={handleSendMessage} loading={loading} />
      </div>
    </div>
  );
};

export default App;
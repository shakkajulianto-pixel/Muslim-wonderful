'use client';

import { useState, useRef, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatInput from '@/components/ChatInput';
import ChatMessage from '@/components/ChatMessage';
import { Sparkles, Bot } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  isLoading?: boolean;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ id: string; title: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch');

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        imageUrl: data.imageUrl,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Add to history if it's the first message
      if (messages.length === 0) {
        setChatHistory(prev => [{ id: Date.now().toString(), title: content.substring(0, 30) + (content.length > 30 ? '...' : '') }, ...prev]);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Maaf, saya mengalami kendala saat memproses permintaan Anda. Silakan coba lagi.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden font-sans">
      <Sidebar onNewChat={handleNewChat} chatHistory={chatHistory} />

      <main className="flex-1 flex flex-col relative">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-4">
            <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xl shadow-purple-500/20">
              <Bot size={40} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
              Scrapt AI
            </h1>
            <p className="text-zinc-400 text-center max-w-md mb-8">
              AI paling canggih untuk menjawab persoalan, membuat kode, dan menciptakan gambar memukau.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
              {[
                { title: "Jelaskan konsep", desc: "Jelaskan tentang komputasi kuantum secara sederhana", icon: <Sparkles size={16} /> },
                { title: "Buat kode", desc: "Buat fungsi fibonacci dengan TypeScript", icon: <Sparkles size={16} /> },
                { title: "Buat gambar", desc: "buatkan gambar kota masa depan gaya cyberpunk", icon: <Sparkles size={16} /> },
                { title: "Selesaikan masalah", desc: "Bantu saya debug memory leak di Node.js", icon: <Sparkles size={16} /> }
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(item.desc)}
                  className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-all text-left group"
                >
                  <div className="flex items-center gap-2 mb-1 text-purple-400 group-hover:text-purple-300">
                    {item.icon}
                    <span className="text-xs font-semibold uppercase tracking-wider">{item.title}</span>
                  </div>
                  <p className="text-sm text-zinc-400">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <ChatMessage
                message={{
                  role: 'assistant',
                  content: '',
                  isLoading: true
                }}
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </main>
    </div>
  );
}

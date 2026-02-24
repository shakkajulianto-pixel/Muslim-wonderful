import React from 'react';
import { Plus, MessageSquare, Settings, User, Bot } from 'lucide-react';

interface SidebarProps {
  onNewChat: () => void;
  chatHistory: { id: string; title: string }[];
}

const Sidebar: React.FC<SidebarProps> = ({ onNewChat, chatHistory }) => {
  return (
    <div className="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-full text-zinc-300">
      <div className="p-4">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 transition-colors rounded-lg text-white font-medium mb-6"
        >
          <Plus size={18} />
          New Chat
        </button>

        <div className="space-y-2">
          <p className="px-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Recent History</p>
          <div className="space-y-1">
            {chatHistory.length > 0 ? (
              chatHistory.map((chat) => (
                <button
                  key={chat.id}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-zinc-800 rounded-md transition-colors text-left truncate"
                >
                  <MessageSquare size={16} className="shrink-0" />
                  <span className="truncate">{chat.title}</span>
                </button>
              ))
            ) : (
              <p className="px-3 py-2 text-sm text-zinc-600 italic">No recent chats</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-auto p-4 border-t border-zinc-800 space-y-2">
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-zinc-800 rounded-md transition-colors">
          <Bot size={18} />
          Scrapt AI Plus
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-zinc-800 rounded-md transition-colors text-left">
          <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold text-white uppercase">
            S
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-medium truncate">User Account</span>
            <span className="text-xs text-zinc-500 truncate">scrapt@ai.dev</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

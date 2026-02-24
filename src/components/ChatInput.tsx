import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Code, Mic, Paperclip } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 pb-8 pt-2">
      <form
        onSubmit={handleSubmit}
        className="relative group bg-zinc-800 border border-zinc-700 rounded-2xl shadow-xl transition-all focus-within:border-zinc-500"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Scrapt AI anything..."
          className="w-full bg-transparent text-white py-4 pl-4 pr-32 resize-none focus:outline-none max-h-[200px]"
        />
        <div className="absolute right-2 bottom-2 flex items-center gap-1">
          <button
            type="button"
            className="p-2 text-zinc-400 hover:text-white transition-colors"
            title="Attach file"
          >
            <Paperclip size={20} />
          </button>
          <button
            type="button"
            className="p-2 text-zinc-400 hover:text-white transition-colors"
            title="Generate Image"
            onClick={() => setInput(prev => prev + " generate an image of ")}
          >
            <ImageIcon size={20} />
          </button>
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`p-2 rounded-xl transition-all ${
              input.trim() && !isLoading
                ? 'bg-white text-black hover:bg-zinc-200'
                : 'text-zinc-600 cursor-not-allowed'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
        <div className="absolute left-4 -top-8 flex gap-4">
          <button
            type="button"
            onClick={() => setInput("Explain this code: ")}
            className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
          >
            <Code size={12} /> Explain Code
          </button>
          <button
            type="button"
            onClick={() => setInput("Generate an image of ")}
            className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
          >
            <ImageIcon size={12} /> Create Image
          </button>
        </div>
      </form>
      <p className="text-[10px] text-center text-zinc-500 mt-2">
        Scrapt AI can make mistakes. Check important info.
      </p>
    </div>
  );
};

export default ChatInput;

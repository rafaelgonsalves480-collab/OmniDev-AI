import React, { useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Icons } from './Icon';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isProcessing: boolean;
  onSendMessage: (msg: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isProcessing, onSendMessage }) => {
  const [input, setInput] = React.useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-omni-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 bg-omni-900 flex justify-between items-center">
        <h2 className="text-omni-cyan font-bold flex items-center gap-2">
          <Icons.MessageSquare size={18} />
          AI Copilot
        </h2>
        <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full">Gemini 2.5 Flash</span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-slate-500 mt-10">
            <Icons.Cpu size={48} className="mx-auto mb-3 opacity-20" />
            <p>I'm watching your screen.</p>
            <p className="text-sm">Ask me to fix bugs, explain code, or design UIs.</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[85%] rounded-lg p-3 text-sm ${
                msg.role === 'user' 
                  ? 'bg-omni-cyan text-omni-900 font-medium' 
                  : 'bg-slate-700 text-slate-200'
              }`}
            >
              {msg.role === 'model' ? (
                 <div className="markdown-content">
                    <ReactMarkdown 
                        components={{
                            code({node, className, children, ...props}) {
                                return <code className="bg-black/30 rounded px-1 text-amber-300" {...props}>{children}</code>
                            }
                        }}
                    >
                        {msg.text}
                    </ReactMarkdown>
                 </div>
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}
        
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-slate-700 text-slate-200 rounded-lg p-3 text-sm flex items-center gap-2">
               <Icons.Cpu size={14} className="animate-spin text-omni-cyan" />
               Analyzing visual context...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-3 bg-omni-900 border-t border-slate-700">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type instructions (e.g., 'Fix this error')..."
            className="w-full bg-slate-800 text-white placeholder-slate-500 rounded-lg pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-omni-cyan border border-slate-700"
            disabled={isProcessing}
          />
          <button 
            type="submit"
            disabled={!input.trim() || isProcessing}
            className="absolute right-2 top-2 p-1.5 bg-omni-cyan text-omni-900 rounded-md hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Icons.Play size={18} fill="currentColor" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
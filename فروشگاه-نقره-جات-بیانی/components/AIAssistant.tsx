import React, { useState, useRef, useEffect } from 'react';
import { useProducts } from '../context/ProductContext';
import { startChat } from '../services/geminiService';
import { Chat } from '@google/genai';
import { Sparkles, X, Send, Bot, User, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../types';

declare var marked: any;

const AIAssistant = (): React.ReactNode => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { products } = useProducts();
  const chatRef = useRef<Chat | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);
  
  const initializeChat = () => {
    chatRef.current = startChat(products);
    setMessages([{ role: 'model', content: 'سلام! من دستیار خرید شما در فروشگاه نقره بیانی هستم. چطور می‌توانم در انتخاب یک قطعه جواهر خاص به شما کمک کنم؟' }]);
  };

  const toggleChat = () => {
    if (!isOpen && messages.length === 0) {
      initializeChat();
    }
    setIsOpen(!isOpen);
  };
  
  const handleClearChat = () => {
    initializeChat();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      if (!chatRef.current) {
        throw new Error("Chat is not initialized");
      }
      const stream = await chatRef.current.sendMessageStream({ message: currentInput });
      
      let modelResponse = '';
      setMessages(prev => [...prev, { role: 'model', content: '' }]);

      for await (const chunk of stream) {
        modelResponse += chunk.text;
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = { role: 'model', content: modelResponse };
            return newMessages;
        });
      }

    } catch (error) {
      console.error("AI chat error:", error);
      setMessages(prev => [...prev, { role: 'model', content: 'متاسفانه در حال حاضر امکان پاسخگویی وجود ندارد. لطفاً بعداً دوباره امتحان کنید.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={toggleChat}
        className={`fixed bottom-6 left-6 z-[100] w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ease-in-out group
          ${isOpen 
            ? 'bg-slate-700 scale-95' 
            : 'bg-gradient-to-br from-slate-800 to-slate-600 dark:from-slate-100 dark:to-slate-400 hover:scale-110'
          }`}
        aria-label="Open AI Assistant"
      >
         <Sparkles className={`transition-all duration-300 ${isOpen ? 'text-white scale-0 opacity-0' : 'text-white dark:text-black scale-100 opacity-100'}`} size={28} />
         <X className={`absolute transition-all duration-300 ${isOpen ? 'text-white scale-100 opacity-100' : 'scale-0 opacity-0'}`} size={28} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 left-6 z-50 w-[350px] h-[500px] glass-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
          <header className="p-4 border-b border-[var(--glass-border-light)] dark:border-[var(--glass-border-dark)] flex justify-between items-center bg-transparent">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <Bot className="text-slate-600 dark:text-slate-300" size={24}/>
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-black"></span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">دستیار هوشمند بیانی</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">آنلاین</p>
                </div>
            </div>
            <button
                onClick={handleClearChat}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-700/50 rounded-full transition-colors"
                aria-label="شروع مجدد گفتگو"
              >
                <RefreshCw size={18} />
            </button>
          </header>

          <main ref={messagesContainerRef} className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar">
            {messages.map((msg, index) => (
              <div key={index} className={`flex items-end gap-2.5 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-600 dark:bg-slate-700' : 'bg-slate-200 dark:bg-slate-800'}`}>
                  {msg.role === 'user' ? <User size={16} className="text-slate-200 dark:text-slate-300" /> : <Bot size={16} className="text-slate-700 dark:text-slate-300" />}
                </div>
                <div className={`p-3 rounded-xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 rounded-br-none' : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
                   <div className="prose-styles max-h-[40vh] overflow-y-auto custom-scrollbar"
                        dangerouslySetInnerHTML={{ __html: marked.parse(msg.content || '') }} />
                   {isLoading && msg.role === 'model' && index === messages.length - 1 && msg.content === '' && (
                       <p className="prose-styles">...</p>
                   )}
                </div>
              </div>
            ))}
             {isLoading && messages[messages.length-1].role === 'user' && (
                <div className="flex items-end gap-2.5 max-w-[85%] mr-auto">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center flex-shrink-0"><Bot size={16} className="text-slate-700 dark:text-slate-300" /></div>
                    <div className="p-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-bl-none">
                        <div className="flex gap-1.5 items-center">
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-0"></span>
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-150"></span>
                            <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-300"></span>
                        </div>
                    </div>
                </div>
            )}
          </main>

          <footer className="p-3 border-t border-[var(--glass-border-light)] dark:border-[var(--glass-border-dark)] bg-transparent">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="پیام خود را بنویسید..."
                className="luxe-input flex-1 py-2"
                disabled={isLoading}
              />
              <button type="submit" className="bg-slate-800 text-white dark:bg-slate-200 dark:text-black p-2.5 rounded-lg disabled:opacity-50 hover:bg-slate-900 dark:hover:bg-white transition-colors" disabled={isLoading || !input.trim()}>
                <Send size={18} />
              </button>
            </form>
          </footer>
        </div>
      )}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
        .prose-styles * { white-space: normal; word-break: break-word; }
        .prose-styles p { margin-block-end: 0.5rem; }
        .prose-styles p:last-child { margin-block-end: 0; }
        .prose-styles ul, .prose-styles ol { margin-inline-start: 1.5rem; margin-block: 0.75rem; }
        .prose-styles li { margin-block-end: 0.25rem; }
        .prose-styles blockquote { border-inline-start: 4px solid #cbd5e1; padding-inline-start: 1rem; margin-inline-start: 0.5rem; font-style: italic; color: #64748b; }
        html.dark .prose-styles blockquote { border-inline-start-color: #475569; color: #94a3b8; }
        .prose-styles pre { background-color: #f1f5f9; color: #1e293b; padding: 0.75rem; border-radius: 0.5rem; margin-block: 0.75rem; font-size: 0.875rem; overflow-x: auto; text-align: left; direction: ltr; }
        html.dark .prose-styles pre { background-color: #1e293b; color: #e2e8f0; }
        .prose-styles code:not(pre > code) { background-color: #e2e8f0; color: #dc2626; padding: 0.125rem 0.25rem; border-radius: 0.25rem; font-size: 0.875rem; }
        html.dark .prose-styles code:not(pre > code) { background-color: #334155; color: #f87171; }
        .prose-styles a { color: #2563eb; text-decoration: underline; }
        html.dark .prose-styles a { color: #60a5fa; }
      `}</style>
    </>
  );
};

export default AIAssistant;
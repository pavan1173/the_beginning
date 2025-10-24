
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createChat } from '../services/geminiService';
import type { ChatMessage } from '../types';
import type { Chat } from '@google/genai';
import { Send, User, Bot, CornerDownLeft } from 'lucide-react';

const Chatbot: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            role: 'model',
            content: "Hello! I'm your creative AI assistant. How can I help you today? Feel free to ask me anything!"
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        chatRef.current = createChat();
    }, []);

    const handleSend = useCallback(async () => {
        if (!input.trim() || isLoading || !chatRef.current) return;

        const userMessage: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        
        // Add a placeholder for the model's response
        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        try {
            const stream = await chatRef.current.sendMessageStream({ message: input });

            let accumulatedText = '';
            for await (const chunk of stream) {
                accumulatedText += chunk.text;
                setMessages(prev =>
                    prev.map((msg, index) =>
                        index === prev.length - 1 ? { ...msg, content: accumulatedText } : msg
                    )
                );
            }
        } catch (error) {
            console.error("Error sending message:", error);
            const errorMessage: ChatMessage = { role: 'model', content: 'Sorry, something went wrong. Please try again.' };
            setMessages(prev => [...prev.slice(0, -1), errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading]);

    const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto bg-slate-800/50 rounded-xl shadow-2xl shadow-indigo-500/10 border border-slate-700">
            <div className="flex-grow p-6 overflow-y-auto space-y-6">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && (
                             <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                                <Bot size={22} className="text-white"/>
                            </div>
                        )}
                        <div className={`max-w-xl p-4 rounded-2xl shadow-md ${msg.role === 'user' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-lg' : 'bg-slate-700 text-slate-200 rounded-bl-lg'}`}>
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.content || <span className="inline-block w-2 h-4 bg-slate-400 animate-pulse rounded-full"></span>}</p>
                        </div>
                         {msg.role === 'user' && (
                             <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center shadow-lg">
                                <User size={22} className="text-white"/>
                            </div>
                        )}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="border-t border-slate-700 p-4 bg-slate-800/80 rounded-b-xl">
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask me anything..."
                        disabled={isLoading}
                        rows={1}
                        className="w-full bg-slate-700 text-slate-200 rounded-full py-3 pl-5 pr-20 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow duration-200 shadow-inner"
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                        aria-label="Send message"
                        className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full text-white disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 transition-transform duration-200 ease-in-out"
                    >
                       {isLoading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <Send size={20} />}
                       <span className="sr-only">Send</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;

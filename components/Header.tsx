
import React from 'react';
import type { AppView } from '../types';
import type { LucideProps } from 'lucide-react';

interface MenuItem {
    id: AppView;
    label: string;
    icon: React.ComponentType<LucideProps>;
}

interface HeaderProps {
    currentView: AppView;
    setCurrentView: (view: AppView) => void;
    menuItems: MenuItem[];
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, menuItems }) => {
    return (
        <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <svg className="h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
                        <span className="text-xl font-bold ml-2 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">AI Creative Suite</span>
                    </div>
                    <nav className="hidden md:flex md:space-x-1 lg:space-x-2">
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setCurrentView(item.id)}
                                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                                    currentView === item.id
                                        ? 'bg-indigo-600 text-white shadow-md'
                                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                                }`}
                                aria-current={currentView === item.id ? 'page' : undefined}
                            >
                                <item.icon className="h-5 w-5 mr-2" />
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
             {/* Mobile Navigation */}
             <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-800/90 backdrop-blur-sm border-t border-slate-700 flex justify-around p-1 shadow-t-lg">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setCurrentView(item.id)}
                        className={`flex flex-col items-center justify-center w-full p-2 rounded-lg transition-colors duration-200 ${
                            currentView === item.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-700'
                        }`}
                        aria-current={currentView === item.id ? 'page' : undefined}
                    >
                        <item.icon className="h-6 w-6" />
                        <span className="text-xs mt-1">{item.label}</span>
                    </button>
                ))}
            </nav>
        </header>
    );
};

export default Header;

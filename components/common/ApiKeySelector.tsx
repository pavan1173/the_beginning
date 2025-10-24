
import React from 'react';
import { KeyRound } from 'lucide-react';

interface ApiKeySelectorProps {
    onSelectKey: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey }) => {
    return (
        <div className="bg-slate-800/50 border border-indigo-500/30 rounded-lg p-8 text-center max-w-lg mx-auto mt-10 shadow-lg shadow-indigo-500/10 ring-1 ring-inset ring-indigo-500/20">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-500 mb-4">
                <KeyRound className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Select API Key for Veo</h2>
            <p className="text-slate-400 mb-6">
                Video generation with Veo requires you to select your own API key. This is a mandatory step to proceed.
            </p>
            <button
                onClick={onSelectKey}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transform hover:scale-105"
            >
                Select Your API Key
            </button>
            <p className="mt-4 text-xs text-slate-500">
                For more information on billing, please visit the{' '}
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
                    official documentation
                </a>.
            </p>
        </div>
    );
};

export default ApiKeySelector;

import React, { useState, useRef } from 'react';
import { editImage, fileToBase64 } from '../services/geminiService';
import Spinner from './common/Spinner';
import { Upload, Wand2, RefreshCw, RotateCcw, RotateCw } from 'lucide-react';

const ImageEditor: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [history, setHistory] = useState<string[]>([]);
    const [currentHistoryIndex, setCurrentHistoryIndex] = useState<number>(-1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setOriginalImage(reader.result as string);
                setHistory([]);
                setCurrentHistoryIndex(-1);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = async () => {
        if (!imageFile || !prompt.trim()) {
            setError('Please upload an image and provide an editing prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);

        try {
            const base64Image = await fileToBase64(imageFile);
            const result = await editImage(prompt, base64Image, imageFile.type);
            const newHistory = history.slice(0, currentHistoryIndex + 1);
            const updatedHistory = [...newHistory, result];
            setHistory(updatedHistory);
            setCurrentHistoryIndex(updatedHistory.length - 1);
        } catch (err) {
            setError('Failed to edit image. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUndo = () => {
        if (currentHistoryIndex >= 0) {
            setCurrentHistoryIndex(currentHistoryIndex - 1);
        }
    };

    const handleRedo = () => {
        if (currentHistoryIndex < history.length - 1) {
            setCurrentHistoryIndex(currentHistoryIndex + 1);
        }
    };

    const handleReset = () => {
        setPrompt('');
        setOriginalImage(null);
        setHistory([]);
        setCurrentHistoryIndex(-1);
        setImageFile(null);
        setError(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg border border-indigo-500/20 mb-8 ring-1 ring-inset ring-indigo-500/10">
                 <h1 className="text-3xl font-bold text-center mb-4 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">AI Image Editor</h1>
                <p className="text-center text-slate-400 mb-6 max-w-2xl mx-auto">Upload an image and tell the AI how you want to transform it. From simple tweaks to complete reimaginations.</p>
                
                <div className="space-y-4">
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., Change the background to a futuristic city, add a retro filter..."
                        className="w-full bg-slate-700 text-slate-200 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none shadow-inner"
                        rows={3}
                        disabled={isLoading || !originalImage}
                    />
                    <div className="flex justify-center flex-wrap gap-4">
                        <button
                            onClick={handleUndo}
                            disabled={isLoading || currentHistoryIndex < 0}
                            className="flex items-center justify-center bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Undo last edit"
                        >
                           <RotateCcw size={20} className="mr-2"/>
                            <span>Undo</span>
                        </button>
                        <button
                            onClick={handleRedo}
                            disabled={isLoading || currentHistoryIndex >= history.length - 1}
                            className="flex items-center justify-center bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Redo last edit"
                        >
                           <RotateCw size={20} className="mr-2"/>
                            <span>Redo</span>
                        </button>
                        <button
                            onClick={handleEdit}
                            disabled={isLoading || !imageFile || !prompt}
                            className="flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
                        >
                            {isLoading ? <Spinner /> : <Wand2 size={20} className="mr-2"/>}
                            <span>{isLoading ? 'Editing...' : 'Apply Edit'}</span>
                        </button>
                         <button
                            onClick={handleReset}
                            disabled={isLoading}
                            className="flex items-center justify-center bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-md transition-colors"
                        >
                           <RefreshCw size={20} className="mr-2"/>
                            <span>Reset</span>
                        </button>
                    </div>
                </div>
                 {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="text-center">
                    <h2 className="text-xl font-semibold mb-2">Original</h2>
                    <div className="aspect-square bg-slate-800 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600 p-2">
                         <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" />
                        {originalImage ? (
                            <img src={originalImage} alt="Original" className="max-h-full max-w-full object-contain rounded-md" />
                        ) : (
                            <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center text-slate-400 hover:text-indigo-400 transition-colors w-full h-full">
                                <Upload size={48} />
                                <span className="mt-2 font-semibold">Click to upload an image</span>
                            </button>
                        )}
                    </div>
                </div>
                <div className="text-center">
                    <h2 className="text-xl font-semibold mb-2">Edited</h2>
                    <div className="aspect-square bg-slate-800 rounded-lg flex items-center justify-center border-2 border-slate-700 p-2">
                        {isLoading ? (
                            <Spinner className="h-10 w-10"/>
                        ) : history[currentHistoryIndex] ? (
                            <img src={history[currentHistoryIndex]} alt="Edited" className="max-h-full max-w-full object-contain rounded-md" />
                        ) : (
                            <p className="text-slate-500">Awaiting edit...</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageEditor;

import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import Spinner from './common/Spinner';
import { Sparkles, Download } from 'lucide-react';

const ImageGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [images, setImages] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setImages([]);

        try {
            const generatedImages = await generateImage(prompt);
            setImages(generatedImages);
        } catch (err) {
            setError('Failed to generate images. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = (imgSrc: string) => {
        const link = document.createElement('a');
        link.href = imgSrc;
        link.download = `generated-image-${Date.now()}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div className="max-w-5xl mx-auto">
            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg border border-indigo-500/20 ring-1 ring-inset ring-indigo-500/10">
                <h1 className="text-3xl font-bold text-center mb-4 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">Image Generator</h1>
                <p className="text-center text-slate-400 mb-6 max-w-2xl mx-auto">Unleash your creativity. Describe the image you want to create, and let the AI bring it to life.</p>
                <div className="flex flex-col sm:flex-row gap-4">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A majestic lion wearing a crown, cinematic lighting, hyperrealistic"
                        className="flex-grow bg-slate-700 text-slate-200 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none shadow-inner"
                        rows={3}
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
                    >
                        {isLoading ? <Spinner /> : <Sparkles size={20} className="mr-2"/>}
                        <span>{isLoading ? 'Generating...' : 'Generate'}</span>
                    </button>
                </div>
                {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
            </div>

            {(isLoading || images.length > 0) && (
                 <div className="mt-8">
                    {isLoading && (
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="aspect-square bg-slate-800 rounded-lg animate-pulse"></div>
                            <div className="aspect-square bg-slate-800 rounded-lg animate-pulse"></div>
                        </div>
                    )}
                    
                    {images.length > 0 && (
                        <>
                            <h2 className="text-xl font-semibold mb-4 text-center">Your Creations</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {images.map((imgSrc, index) => (
                                    <div key={index} className="group relative bg-slate-800 rounded-lg overflow-hidden shadow-lg transition-transform hover:-translate-y-1 duration-300">
                                        <img src={imgSrc} alt={`Generated image ${index + 1}`} className="w-full h-auto object-cover aspect-square" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                            <button 
                                                onClick={() => handleDownload(imgSrc)}
                                                className="flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-lg hover:bg-white/30 transition-colors"
                                            >
                                                <Download size={20} />
                                                Download
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default ImageGenerator;

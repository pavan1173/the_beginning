
import React, { useState, useRef, useEffect } from 'react';
import { generateVideo, fileToBase64 } from '../services/geminiService';
import { useVeoApiKey } from '../hooks/useVeoApiKey';
import Spinner from './common/Spinner';
import ApiKeySelector from './common/ApiKeySelector';
import type { AspectRatio } from '../types';
import { Film, Upload, Clapperboard, RefreshCw } from 'lucide-react';

const VideoGenerator: React.FC = () => {
    const { isKeySelected, isChecking, selectKey, resetKeySelection } = useVeoApiKey();
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Cleanup object URL when component unmounts or videoUrl changes
        return () => {
            if (videoUrl) {
                URL.revokeObjectURL(videoUrl);
            }
        };
    }, [videoUrl]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerate = async () => {
        if (!prompt.trim() && !imageFile) {
            setError('Please provide a prompt or an image.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setVideoUrl(null);
        setStatus('');
        
        try {
            let imageBase64: string | undefined;
            let mimeType: string | undefined;
            if (imageFile) {
                imageBase64 = await fileToBase64(imageFile);
                mimeType = imageFile.type;
            }
            const url = await generateVideo(prompt, aspectRatio, setStatus, imageBase64, mimeType);
            setVideoUrl(url);
        } catch (err: any) {
             if (err.message === "API_KEY_INVALID") {
                setError("Your API key seems to be invalid or expired. Please select a valid key.");
                resetKeySelection();
            } else {
                setError('Failed to generate video. Please try again.');
            }
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleReset = () => {
        setPrompt('');
        setAspectRatio('16:9');
        setVideoUrl(null);
        setError(null);
        setStatus('');
        setImageFile(null);
        setImagePreview(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    if (isChecking) {
        return <div className="flex justify-center items-center h-64"><Spinner className="h-10 w-10"/></div>;
    }

    if (!isKeySelected) {
        return <ApiKeySelector onSelectKey={selectKey} />;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg border border-indigo-500/20 mb-8 ring-1 ring-inset ring-indigo-500/10">
                 <h1 className="text-3xl font-bold text-center mb-4 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">Veo Video Generator</h1>
                <p className="text-center text-slate-400 mb-6 max-w-2xl mx-auto">Create stunning videos from text prompts or an initial image. Perfect for social media, presentations, or just for fun.</p>
                
                <div className="space-y-4">
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., An astronaut riding a horse on Mars, cinematic 4k"
                        className="w-full bg-slate-700 text-slate-200 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none shadow-inner"
                        rows={3}
                        disabled={isLoading}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Aspect Ratio</label>
                            <div className="flex gap-2 bg-slate-700 p-1 rounded-md">
                                <button onClick={() => setAspectRatio('16:9')} disabled={isLoading} className={`w-full py-2 rounded transition-colors ${aspectRatio === '16:9' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-600'}`}>16:9</button>
                                <button onClick={() => setAspectRatio('9:16')} disabled={isLoading} className={`w-full py-2 rounded transition-colors ${aspectRatio === '9:16' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-600'}`}>9:16</button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-2">Starting Image (Optional)</label>
                             <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" />
                            <button onClick={() => fileInputRef.current?.click()} className="w-full h-[46px] flex items-center justify-center bg-slate-700 text-slate-300 p-2 rounded-md hover:bg-slate-600 transition-colors">
                                <Upload size={20} className="mr-2"/>
                                <span className="truncate max-w-[200px]">{imageFile ? imageFile.name : 'Upload Image'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex justify-center gap-4">
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        className="flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
                    >
                        {isLoading ? <Spinner /> : <Film size={20} className="mr-2"/>}
                        <span>{isLoading ? 'Generating...' : 'Generate Video'}</span>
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
                 {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
            </div>

            <div className="bg-slate-800/50 p-4 rounded-lg min-h-[400px] flex items-center justify-center border border-slate-700">
                {isLoading ? (
                    <div className="text-center">
                        <Spinner className="h-8 w-8 mx-auto mb-4 text-indigo-400" />
                        <p className="text-lg font-semibold text-indigo-400 animate-pulse">{status}</p>
                    </div>
                ) : videoUrl ? (
                    <div className="text-center w-full">
                        <h2 className="text-xl font-semibold mb-4">Your Video is Ready!</h2>
                        <video src={videoUrl} controls autoPlay loop className={`w-full max-w-2xl mx-auto rounded-lg shadow-lg aspect-[${aspectRatio.replace(':', '/')}]`} />
                    </div>
                ) : imagePreview ? (
                     <div className="text-center">
                        <h2 className="text-xl font-semibold mb-4">Image Preview</h2>
                        <img src={imagePreview} alt="Upload preview" className="max-h-64 mx-auto rounded-lg shadow-md" />
                     </div>
                ) : (
                     <div className="text-center text-slate-500">
                        <Clapperboard size={48} className="mx-auto mb-4" />
                        <p>Your generated video will appear here.</p>
                     </div>
                )}
            </div>
        </div>
    );
};

export default VideoGenerator;

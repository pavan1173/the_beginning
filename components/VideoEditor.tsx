import React, { useState, useRef, useEffect } from 'react';
import { generateVideo } from '../services/geminiService';
import { useVeoApiKey } from '../hooks/useVeoApiKey';
import Spinner from './common/Spinner';
import ApiKeySelector from './common/ApiKeySelector';
import type { AspectRatio } from '../types';
import { Film, Upload, Clapperboard, RefreshCw } from 'lucide-react';

const VideoEditor: React.FC = () => {
    const { isKeySelected, isChecking, selectKey, resetKeySelection } = useVeoApiKey();
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string>('');
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
    const [firstFrame, setFirstFrame] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (generatedVideoUrl) URL.revokeObjectURL(generatedVideoUrl);
            if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
        };
    }, [generatedVideoUrl, videoPreviewUrl]);

    const extractFirstFrame = (videoFile: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            const videoUrl = URL.createObjectURL(videoFile);
            video.src = videoUrl;
            video.muted = true;
            video.playsInline = true;

            const cleanup = () => {
                URL.revokeObjectURL(videoUrl);
            };

            video.onloadeddata = () => {
                video.currentTime = 0.1; 
            };

            video.onseeked = () => {
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg'));
                } else {
                    reject(new Error('Could not get canvas context'));
                }
                cleanup();
            };

            video.onerror = () => {
                reject(new Error('Failed to load video for frame extraction.'));
                cleanup();
            };
            
            video.load();
        });
    };

    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleReset();
            setVideoFile(file);
            setVideoPreviewUrl(URL.createObjectURL(file));
            setFirstFrame(null); 
            try {
                const frameDataUrl = await extractFirstFrame(file);
                setFirstFrame(frameDataUrl);
            } catch (err) {
                setError("Could not extract frame from video. Please try a different video file.");
                console.error(err);
            }
        }
    };

    const handleGenerate = async () => {
        if (!firstFrame || !prompt.trim()) {
            setError('Please upload a video and provide an editing prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        if (generatedVideoUrl) URL.revokeObjectURL(generatedVideoUrl);
        setGeneratedVideoUrl(null);
        setStatus('');
        
        try {
            const base64Image = firstFrame.split(',')[1];
            const mimeType = 'image/jpeg';
            const url = await generateVideo(prompt, aspectRatio, setStatus, base64Image, mimeType);
            setGeneratedVideoUrl(url);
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
        if(generatedVideoUrl) URL.revokeObjectURL(generatedVideoUrl);
        setGeneratedVideoUrl(null);
        setError(null);
        setStatus('');
        setVideoFile(null);
        if(videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
        setVideoPreviewUrl(null);
        setFirstFrame(null);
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
        <div className="max-w-6xl mx-auto">
            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg border border-indigo-500/20 mb-8 ring-1 ring-inset ring-indigo-500/10">
                 <h1 className="text-3xl font-bold text-center mb-4 bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">AI Video Editor</h1>
                <p className="text-center text-slate-400 mb-6 max-w-2xl mx-auto">Upload a video to transform it. The AI will use the first frame as a starting point to generate a new creation based on your prompt.</p>
                
                <div className="space-y-4">
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., Turn this into an animated cartoon, add a cinematic epic score..."
                        className="w-full bg-slate-700 text-slate-200 p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none shadow-inner"
                        rows={3}
                        disabled={isLoading || !videoFile}
                    />
                    <div className="flex justify-center items-center flex-wrap gap-4">
                        <div className="flex gap-2 bg-slate-700 p-1 rounded-md">
                            <button onClick={() => setAspectRatio('16:9')} disabled={isLoading} className={`px-4 py-2 rounded transition-colors ${aspectRatio === '16:9' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-600'}`}>16:9</button>
                            <button onClick={() => setAspectRatio('9:16')} disabled={isLoading} className={`px-4 py-2 rounded transition-colors ${aspectRatio === '9:16' ? 'bg-indigo-600 text-white shadow' : 'hover:bg-slate-600'}`}>9:16</button>
                        </div>
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || !firstFrame || !prompt}
                            className="flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
                        >
                            {isLoading ? <Spinner /> : <Film size={20} className="mr-2"/>}
                            <span>{isLoading ? 'Generating...' : 'Generate Edit'}</span>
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
                    <h2 className="text-xl font-semibold mb-2">Original Video</h2>
                    <div className="aspect-video bg-slate-800 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600 p-2">
                         <input type="file" accept="video/*" onChange={handleVideoUpload} ref={fileInputRef} className="hidden" />
                        {videoPreviewUrl ? (
                             <video src={videoPreviewUrl} controls muted loop className="max-h-full max-w-full object-contain rounded-md" />
                        ) : (
                            <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center text-slate-400 hover:text-indigo-400 transition-colors w-full h-full">
                                <Upload size={48} />
                                <span className="mt-2 font-semibold">Click to upload a video</span>
                            </button>
                        )}
                    </div>
                </div>
                <div className="text-center">
                    <h2 className="text-xl font-semibold mb-2">Generated Video</h2>
                    <div className="aspect-video bg-slate-800 rounded-lg flex items-center justify-center border-2 border-slate-700 p-2">
                        {isLoading ? (
                            <div className="text-center">
                                <Spinner className="h-8 w-8 mx-auto mb-4 text-indigo-400" />
                                <p className="text-lg font-semibold text-indigo-400 animate-pulse">{status}</p>
                            </div>
                        ) : generatedVideoUrl ? (
                           <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full object-contain rounded-md" />
                        ) : (
                            <div className="text-center text-slate-500">
                                <Clapperboard size={48} className="mx-auto mb-4" />
                                <p>Your generated video will appear here.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VideoEditor;

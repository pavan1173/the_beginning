import React, { useState } from 'react';
import Header from './components/Header';
import Chatbot from './components/Chatbot';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import VideoGenerator from './components/VideoGenerator';
import VideoEditor from './components/VideoEditor';
import type { AppView } from './types';
import { Bot, ImageIcon, ImageUp, VideoIcon, FileVideo } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('chat');

  const renderView = () => {
    switch (currentView) {
      case 'chat':
        return <Chatbot />;
      case 'image-gen':
        return <ImageGenerator />;
      case 'image-edit':
        return <ImageEditor />;
      case 'video-gen':
        return <VideoGenerator />;
      case 'video-edit':
        return <VideoEditor />;
      default:
        return <Chatbot />;
    }
  };

  const menuItems = [
    { id: 'chat' as AppView, label: 'Chat', icon: Bot },
    { id: 'image-gen' as AppView, label: 'Image Gen', icon: ImageIcon },
    { id: 'image-edit' as AppView, label: 'Image Edit', icon: ImageUp },
    { id: 'video-gen' as AppView, label: 'Video Gen', icon: VideoIcon },
    { id: 'video-edit' as AppView, label: 'Video Edit', icon: FileVideo },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col">
      <Header currentView={currentView} setCurrentView={setCurrentView} menuItems={menuItems} />
      <main className="flex-grow p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto view-fade-in" key={currentView}>
          {renderView()}
        </div>
      </main>
      <footer className="text-center p-4 text-xs text-slate-500 mt-auto">
        <p>Powered by Google Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
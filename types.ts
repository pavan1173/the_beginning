export type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

export type AspectRatio = '16:9' | '9:16';

export type AppView = 'chat' | 'image-gen' | 'image-edit' | 'video-gen' | 'video-edit';
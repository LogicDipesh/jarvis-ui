
export enum MessageSource {
  USER = 'USER',
  SYSTEM = 'SYSTEM',
  JARVIS = 'JARVIS'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  source: MessageSource;
  text: string;
}

export interface Song {
  key: string;
  url: string;
}

export interface NewsArticle {
  id: number;
  title: string;
  url: string;
  image_url: string;
  summary: string;
  published_at: string;
  news_site: string;
}

export enum ConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

// Function Argument Types
export interface PlayMusicArgs {
  songName: string;
}

export interface OpenWebsiteArgs {
  url: string;
}


export enum LoadingState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  REFINING = 'REFINING',
  ANALYZING = 'ANALYZING',
  ERROR = 'ERROR',
}

export interface SelectionRange {
  text: string;
  range: Range | null;
  rect: DOMRect | null;
}

export interface Suggestion {
  id: string;
  originalText: string;
  suggestion: string;
  reason: string;
  type: 'grammar' | 'tone' | 'clarity';
}

export interface FileAttachment {
  name: string;
  type: string;
  data: string; // Base64
}

export interface GenerationConfig {
  prompt: string;
  attachments: FileAttachment[];
}

export interface DocumentVersion {
  id: string;
  name: string;
  content: string; // HTML content
  timestamp: number;
}

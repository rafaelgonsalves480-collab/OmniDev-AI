export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  codeSnippet?: string; // If the AI detects it needs to output code
  isThinking?: boolean;
}

export interface ScreenCaptureState {
  isActive: boolean;
  stream: MediaStream | null;
  error: string | null;
}

export enum AnalysisMode {
  MANUAL = 'MANUAL',
  AUTO = 'AUTO', // Conceptually for "Auto-pilot"
}
import type { Content } from '@google/genai';

export interface Choice {
  // The text displayed on the button
  text: string; 
  // A short description of the action to be sent to the AI
  action: string; 
}

export interface Scene {
  text: string;
  // will be a base64 data URL
  image: string; 
  choices?: Choice[];
  isEnding?: boolean;
}

// For story history
export type { Content };

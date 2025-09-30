import { ReactNode } from 'react';

export interface TaglineData {
  id: string;
  title: string;
  icon: ReactNode;
}

export interface SnippetData {
  id: number;
  content: ReactNode;
  delay: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface Transform {
  x: number;
  y: number;
}

export interface ViewportOffset {
  x: number;
  y: number;
}

export interface AnimationProgress {
  progress: number;
  taglineProgress: number;
}
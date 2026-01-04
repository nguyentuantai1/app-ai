
export interface Scene {
  sceneNumber: number;
  duration: string;
  phase: string;
  visualIdea: string;
  script: string;
  technicalPrompt: string;
}

export interface Storyboard {
  title: string;
  style: string;
  ttsTone: string;
  aspectRatio: string;
  scenes: Scene[];
}

export interface UserPreferences {
  product: string;
  modelDesc: string;
  context: string;
  problem: string;
  goal: string;
  numScenes: number;
  voiceName: string;
  referenceImage?: string; // Base64 string
}

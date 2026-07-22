export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
}

export interface Personality {
  id: string;
  name: string;
  tagline: string;
  description: string;
  systemInstruction: string;
  iconName: "Sparkles" | "Code" | "PenTool" | "Compass" | "GraduationCap";
  quickPrompts: string[];
}

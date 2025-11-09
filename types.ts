
export interface GeneratedContent {
  image: string | null;
  text: string | null;
  yaw: number;
  pitch: number;
  style?: string;
  promptInfluence?: number;
  isUpscaled?: boolean;
}

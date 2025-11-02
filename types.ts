
export interface GroundingSource {
  uri: string;
  title: string;
}

export interface LandmarkInfo {
  name: string;
  history: string;
  sources: GroundingSource[];
  audioBuffer: AudioBuffer | null;
}

export enum LoadingStep {
  IDLE = 'IDLE',
  IDENTIFYING = 'IDENTIFYING',
  FETCHING_HISTORY = 'FETCHING_HISTORY',
  GENERATING_AUDIO = 'GENERATING_AUDIO',
  DONE = 'DONE',
}
   
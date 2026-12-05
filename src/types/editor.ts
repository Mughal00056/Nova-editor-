export type AppTab = 'home' | 'projects' | 'presets' | 'profile';

export type AspectRatioKey = '16:9' | '9:16' | '4:5' | '1:1' | '21:9' | 'custom';

export type ResolutionKey = '480p' | '720p' | '1080p' | '1440p' | '2160p';

export type CanvasBackgroundKey =
  | 'Black'
  | 'Dark gray'
  | 'Light gray'
  | 'White'
  | 'Green'
  | 'Blue'
  | 'Transparent'
  | 'Custom';

export type BlendModeKey =
  | 'normal'
  | 'darken'
  | 'multiply'
  | 'color-burn'
  | 'lighten'
  | 'screen'
  | 'color-dodge'
  | 'overlay'
  | 'soft-light'
  | 'hard-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity';

export type LayerType =
  | 'image'
  | 'video'
  | 'text'
  | 'shape'
  | 'solid'
  | 'audio'
  | 'adjustment'
  | 'light'
  | 'camera'
  | 'null'
  | 'draw'
  | '3d';

export type ShapeKind =
  | 'rect'
  | 'rounded'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'polygon'
  | 'ring'
  | 'line'
  | 'wide-line'
  | 'arrow'
  | 'diamond';

export type EasingKind = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'bounce' | 'custom';

export type PostMotionKind =
  | 'none'
  | 'wiggle'
  | 'oscillate'
  | 'pulse'
  | 'blink'
  | 'exaggerate'
  | 'bounce';

export interface Keyframe {
  id: string;
  time: number; // seconds relative to project start
  property: 'x' | 'y' | 'scale' | 'rotation' | 'opacity' | 'fontSize';
  value: number;
  easing: EasingKind;
  bezier?: [number, number, number, number]; // [x1, y1, x2, y2]
  postMotion?: PostMotionKind;
}

export interface LayerEffect {
  id: string;
  name: string;
  category?: string;
  intensity: number; // 0 to 100
  enabled: boolean;
}

export interface Layer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  locked: boolean;
  startTime: number; // seconds
  duration: number; // seconds
  x: number;
  y: number;
  z?: number;
  width: number;
  height: number;
  scale: number;
  scaleY?: number;
  rotation: number;
  skewX?: number;
  opacity: number;
  blendMode: BlendModeKey;
  speed: number;
  volume: number;
  flipX?: boolean;
  flipY?: boolean;
  clippingMask?: boolean;
  // Media / visual properties
  src?: string;
  color?: string;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  letterSpacing?: number;
  lineSpacing?: number;
  outlineOnly?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  aeTextAnimator?: 'none' | 'typewriter' | 'wave-char' | 'blur-in' | 'tracking-expand' | 'glitch-word';
  shapeKind?: ShapeKind;
  borderWidth?: number;
  borderColor?: string;
  shadowBlur?: number;
  shadowColor?: string;
  animationIn?: 'none' | 'fade' | 'pop' | 'slide-up' | 'spin' | 'shake';
  postMotion?: PostMotionKind;
  effects: LayerEffect[];
  keyframes: Keyframe[];
  drawPaths?: Array<{ points: Array<{ x: number; y: number }>; color: string; size: number }>;
}

export interface Project {
  id: string;
  name: string;
  folderId: string;
  aspectRatio: AspectRatioKey;
  resolution: ResolutionKey;
  width: number;
  height: number;
  fps: number;
  background: CanvasBackgroundKey;
  customBgColor: string;
  duration: number;
  updatedAt: number;
  thumbnail?: string;
  layers: Layer[];
  unsaved?: boolean;
  magneticSnapping?: boolean;
}

export interface Folder {
  id: string;
  name: string;
}

export interface PresetItem {
  id: string;
  name: string;
  category: 'Shakes' | 'Transitions' | 'Effects' | '1 Frames' | 'CCs' | 'Text' | 'Community';
  subtitle: string;
  tags: string;
  effectName: string;
  intensity: number;
  animationIn?: Layer['animationIn'];
  colorAccent: string;
  saved?: boolean;
  featured?: boolean;
}

export interface UserProfile {
  username: string;
  email: string;
  plan: 'FREE' | 'PRO';
  editingMinutes: number;
  credits: number;
  previewQuality: 'Full' | '1/2' | '1/4';
  showRuleOfThirds: boolean;
  hardwareAcceleration: boolean;
  autoSave: boolean;
  themeAccent: 'purple' | 'emerald' | 'cyan';
}

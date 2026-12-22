export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';
export type QualitySetting = QualityLevel | 'auto';

export interface QualityPreset {
  /** Upper bound applied to window.devicePixelRatio. */
  maxPixelRatio: number;
  /** Resolution of the 3D render relative to the canvas. */
  renderScale: number;
  /** Ray step as a fraction of the radius. */
  rayStep: number;
  maxSteps: number;
  bloomLevels: number;
  /** Edge of each sky cube face, in texels. */
  skySize: number;
}

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  low: { maxPixelRatio: 1, renderScale: 0.6, rayStep: 0.2, maxSteps: 72, bloomLevels: 4, skySize: 1024 },
  medium: { maxPixelRatio: 1.25, renderScale: 0.8, rayStep: 0.15, maxSteps: 110, bloomLevels: 5, skySize: 1024 },
  high: { maxPixelRatio: 1.5, renderScale: 1, rayStep: 0.11, maxSteps: 150, bloomLevels: 6, skySize: 1536 },
  ultra: { maxPixelRatio: 2, renderScale: 1, rayStep: 0.08, maxSteps: 220, bloomLevels: 6, skySize: 2048 },
};

/** In automatic mode the preset is fixed and only the render scale follows the measured frame rate. */
export const AUTO_PRESET: QualityLevel = 'high';
export const AUTO_SCALE_RANGE = [0.4, 1] as const;

export const presetFor = (setting: QualitySetting): QualityPreset =>
  QUALITY_PRESETS[setting === 'auto' ? AUTO_PRESET : setting];

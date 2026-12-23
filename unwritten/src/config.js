// Everything tunable about the build, in one serialisable object.

import { DEFAULT_PROPORTIONS } from './character/skeletonDef.js';

export function defaultConfig(mobile = false) {
  return {
    version: 1,
    character: { density: mobile ? 0.75 : 1, thickness: 1, luminosity: 1, energy: 1, shell: 1, proportions: { ...DEFAULT_PROPORTIONS } },
    world: { palette: 'First Stratum', layerDensity: 1, layerThickness: 1, erosion: 1, wobble: 1, laminations: 1, glow: 1 },
    light: { sun: 2.5, ambient: 1.75, azimuth: -60, elevation: 42, fog: 0.0017, cycle: true, shadows: mobile ? 'medium' : 'high' },
    render: { quality: mobile ? 'mobile' : 'high', resolution: 1, adaptive: true, post: 'full' },
    anim: { speed: 1, timeScale: 1 },
    audio: { volume: 0.8, music: 0.6 },
    camera: { sensitivity: 1, invertY: false, fov: 52 },
    combat: { assist: true, rumble: true, harm: 'full' },
    debug: { construction: 0, skeleton: false, reinforced: false },
  };
}

export const cloneConfig = (c) => JSON.parse(JSON.stringify(c));

/** Copies known keys of `src` into `dst` (unknown keys are ignored, so old exports stay loadable). */
export function mergeConfig(dst, src) {
  if (!src || typeof src !== 'object') return dst;
  for (const k of Object.keys(dst)) {
    if (!(k in src)) continue;
    if (dst[k] && typeof dst[k] === 'object') mergeConfig(dst[k], src[k]);
    else if (typeof src[k] === typeof dst[k]) dst[k] = src[k];
  }
  return dst;
}

export const DETAIL = { mobile: 0.62, balanced: 0.8, high: 1 };
export const SHADOW_SIZE = { off: 0, low: 1024, medium: 2048, high: 4096 };

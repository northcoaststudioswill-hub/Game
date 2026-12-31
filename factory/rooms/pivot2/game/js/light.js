// light.js: two numbers everybody who draws must agree on, and the state of the voyage with safe defaults. Owner: abara.
import * as THREE from 'three';
import { G } from './state.js';
export const SUN = new THREE.Vector3(-.62, .55, .42).normalize();   // the moon: high over the ferry's shoulder as you run for it
export const EMBER = new THREE.Vector3(-.60, .02, .79).normalize(); // where the last of the day went
export const SEA = 0;
const IDLE = { phase: 'docked', stop: 0, place: 'fair', left: 99, gap: 0, ramp: 1, night: 0 };
export const trip = () => G.trip || IDLE;

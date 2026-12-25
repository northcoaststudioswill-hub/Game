// Light, sky and palette per level.
export const MOODS = {
  mesas: { // mid-morning: jade sea, peach horizon, rose and apricot sand
    seaY: 90, sun: [.46, .78, .42], sunCol: '#fff0cc', sunI: 3.8, sky: '#a79cf0', ground: '#c97a9c', amb: 1.45,
    hor: '#b9ecd6', horSun: '#ffcf9c', up: '#17907f', down: '#35809a', fog: [.0034, 24, -6, .93],
    deep: '#04515c', sea: '#0f9c8c', bright: '#a8ffd8', whale: '#04414f', cau: 1, bloom: .5, lo: [.030, .0, .055], hi: [1.03, 1, .98], sat: 1.14, env: .9, shafts: '#fff2c4',
  },
  wrecks: { // violet dusk, amber low sun coming in under the ceiling
    seaY: 66, glow: .6, sun: [.74, .56, .38], sunCol: '#ffc890', sunI: 4.3, sky: '#7d9af2', ground: '#c26a86', amb: 1.75,
    hor: '#c9b8ea', horSun: '#ffcb8e', up: '#3f4fae', down: '#1f6f8c', fog: [.0026, 34, -6, .86],
    deep: '#1a1658', sea: '#4548b4', bright: '#ffd0b0', whale: '#15124a', cau: .9, bloom: .5, lo: [.02, .0, .075], hi: [1.03, .98, 1.0], sat: 1.12, env: .85, shafts: '#ffd0a0',
    pal: { cliff: ['#27306e', '#46589c', '#8f93c4', '#b8a8cc'], sand: ['#4f6aa8', '#d3a08f', '#ffd8a8', '#f0b8a0'], rock: ['#3a2a62', '#94526e', '#e59a80', '#f6c39c'], wood: ['#3b234f', '#8e5358', '#dd9a70', '#c79aa8'], wood_dark: ['#231a42', '#54385f', '#8f6478', '#9a86a8'],
      metal_rust: ['#2c1f4d', '#a1483f', '#f0954f', '#3fa8b4'], stone: ['#3f3a7a', '#8580bd', '#d9c4e0', '#74c4c4'] },
  },
  cathedral: { // green-gold: light falls in columns through kelp
    seaY: 120, sun: [.80, .46, .34], sunCol: '#ffe6b0', sunI: 5.0, sky: '#8ea6ee', ground: '#8a72b8', amb: 1.5,
    hor: '#9fe3cb', horSun: '#ffd98a', up: '#0d7a66', down: '#1f6f86', fog: [.0055, 18, -4, .94],
    deep: '#023b3a', sea: '#0a8a78', bright: '#d8ffb0', whale: '#032f33', cau: 1, bloom: .5, lo: [.0, .012, .055], hi: [1.02, 1.01, .97], sat: 1.12, env: .85, shafts: '#fff6b0',
    pal: { sand: ['#2f5f9c', '#6fa9b4', '#f4dcae', '#cfe0b0'], cliff: ['#1e2f66', '#3f6a94', '#86b4ac', '#a0cfae'], rock: ['#2a3470', '#5f74a4', '#d8c4a8', '#7fc48a'], stone: ['#5a4a80', '#b8a4b4', '#f6e2c4', '#86c890'], stone_trim: ['#9a7f9c', '#f0dcbc', '#fff8dc', '#f0ecb8'], kelp: ['#0d4a52', '#2a8f62', '#c4dc6a', '#e2f08a'] },
  },
  deep: { // Lantern Deep: below the sea's light. Your ring is the lamp.
    seaY: 170, dark: 1, mir: .1, skyHaze: 1.4, glow: .25, sun: [.28, .92, -.28], sunCol: '#8fc4ff', sunI: .4, sky: '#4a6ad0', ground: '#4a2f8a', amb: .46,
    hor: '#0f3557', horSun: '#1a5a72', up: '#09224a', down: '#0a1238', fog: [.0065, 14, -40, .95],
    deep: '#04203f', sea: '#0d5080', bright: '#8fe8ff', whale: '#031228', cau: 0, bloom: .85, lo: [.0, .012, .05], hi: [1, 1.02, 1.05], sat: 1.12, env: .5, shafts: '#9fdcff',
    pal: { sand: ['#23346e', '#4f6aa0', '#9ab8cc', '#7fb0c0'], cliff: ['#161c4c', '#2c3f78', '#5a7aa4', '#6f9ab4'], rock: ['#1d2258', '#3f4f94', '#8a9ac8', '#8fc0c8'], coral_a: ['#7a2f4a', '#f08a4a', '#ffd08a', '#ffb45a'], coral_b: ['#0a4a6a', '#1cc4b0', '#8ffff0', '#5affe0'], coral_c: ['#4a2f9a', '#9a7af0', '#e0c8ff', '#b89aff'], stone: ['#2a2c66', '#66709f', '#b8c0dc', '#6fc0b8'] },
  },
  hermit: { // the storm: petrol sea, sulphur horizon, dark plum sand
    seaY: 90, mir: .34, skyHaze: .5, glow: .35, sun: [.62, .62, -.48], sunCol: '#ffd98a', sunI: 3.7, sky: '#7aa0e8', ground: '#b0508a', amb: 1.6,
    hor: '#e58a78', horSun: '#ffc27a', up: '#1f5f86', down: '#5a2a66', fog: [.0030, 46, -8, .9],
    deep: '#04203f', sea: '#0f6f94', bright: '#ffe2a0', whale: '#051c33', cau: 1.1, bloom: .5, lo: [.02, .0, .07], hi: [1.04, .99, .95], sat: 1.12, env: .9, shafts: '#ffdf9a',
    pal: { cliff: ['#1f1a48', '#4a2f66', '#a05a70', '#c07878'], sand: ['#40265f', '#8d4a78', '#ee9a72', '#d9827c'], rock: ['#261c4c', '#6a3568', '#d0705c', '#efa070'], stone: ['#2f2c5e', '#756aa0', '#d8b8c0', '#4f9fa0'] },
  },
};
MOODS.arena = MOODS.mesas;
// the light after the sea has come home
export const HOME = { ...MOODS.mesas, sunCol: '#f4ffe2', sunI: 4.2, sky: '#9fe8ee', ground: '#d8a0b0', amb: 1.9, deep: '#0b6c8c', sea: '#1fc4b4', bright: '#e2ffe6', hor: '#8fe8d8', horSun: '#fff0b8', whale: '#0a5570', mir: .8, skyHaze: 1, glow: 1, lo: [.0, .012, .05], hi: [1.02, 1.02, 1], cau: 1.15 };

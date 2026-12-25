// Light, sky and palette per level.
export const MOODS = {
  mesas: { // mid-morning: jade sea, peach horizon, rose and apricot sand
    seaY: 90, sun: [.46, .78, .42], sunCol: '#fff0cc', sunI: 4.1, sky: '#a79cf0', ground: '#e07a94', amb: 1.45,
    hor: '#b9ecd6', horSun: '#ffcf9c', up: '#17907f', down: '#d9839a', fog: [.0043, 20, -6, .95],
    deep: '#04515c', sea: '#0f9c8c', bright: '#a8ffd8', whale: '#04414f', cau: 1, bloom: .55, lo: [.030, .0, .055], hi: [1.03, 1, .98], sat: 1.14, env: .9, shafts: '#fff2c4',
  },
  wrecks: { // violet dusk, amber low sun coming in under the ceiling
    seaY: 66, sun: [-.72, .52, .46], sunCol: '#ffc58a', sunI: 3.5, sky: '#8f8cf0', ground: '#b0568e', amb: 1.7,
    hor: '#d9a6d8', horSun: '#ffb87a', up: '#3f3f9e', down: '#8a4f9a', fog: [.0070, 14, -6, .96],
    deep: '#1a1658', sea: '#4548b4', bright: '#ffd0b0', whale: '#15124a', cau: .9, bloom: .65, lo: [.03, .0, .075], hi: [1.03, .98, 1.0], sat: 1.12, env: .85, shafts: '#ffd0a0',
    pal: { sand: ['#5c4a9c', '#a583c9', '#f3bfb6', '#e6b0c4'], rock: ['#33265f', '#7a4a90', '#d98a92', '#f0b9a4'], wood: ['#3b234f', '#8e5358', '#dd9a70', '#c79aa8'], wood_dark: ['#231a42', '#54385f', '#8f6478', '#9a86a8'],
      metal_rust: ['#2c1f4d', '#a1483f', '#f0954f', '#3fa8b4'], stone: ['#3f3a7a', '#8580bd', '#d9c4e0', '#74c4c4'] },
  },
  cathedral: { // green-gold: light falls in columns through kelp
    seaY: 120, sun: [.30, .90, -.32], sunCol: '#fff3b0', sunI: 3.4, sky: '#6fe0a8', ground: '#4a6fae', amb: 1.6,
    hor: '#d2eda0', horSun: '#ffe58c', up: '#0d7a66', down: '#1f6f86', fog: [.0085, 12, -4, .96],
    deep: '#023b3a', sea: '#0c8a62', bright: '#e8ff9a', whale: '#032f33', cau: 1, bloom: .7, lo: [.0, .018, .055], hi: [1.02, 1.01, .97], sat: 1.12, env: .85, shafts: '#fff6b0',
    pal: { sand: ['#3b6a94', '#7fb8a0', '#f2e2a0', '#dfe59a'], rock: ['#1f3a6a', '#4f7f94', '#b8cf9a', '#8fcf7a'], stone: ['#4a4a88', '#a99cc0', '#f0dcc8', '#7fcf84'], stone_trim: ['#8a78a8', '#ead8c4', '#fff6d8', '#e8f0b0'] },
  },
  hermit: { // the storm: petrol sea, sulphur horizon, dark plum sand
    seaY: 90, sun: [.62, .62, -.48], sunCol: '#ffd98a', sunI: 3.6, sky: '#5aa8c8', ground: '#a0486a', amb: 1.45,
    hor: '#f2b070', horSun: '#ffd070', up: '#1a4f6e', down: '#6a2f5c', fog: [.0080, 18, -4, .96],
    deep: '#06243e', sea: '#155e7c', bright: '#ffe2a0', whale: '#051c33', cau: 1.1, bloom: .75, lo: [.035, .0, .06], hi: [1.04, .99, .95], sat: 1.12, env: .9, shafts: '#ffdf9a',
    pal: { sand: ['#40265f', '#8d4a78', '#ee9a72', '#d9827c'], rock: ['#261c4c', '#6a3568', '#d0705c', '#efa070'], stone: ['#2f2c5e', '#756aa0', '#d8b8c0', '#4f9fa0'] },
  },
};
MOODS.arena = MOODS.mesas;

// The ringers' line: low bell to the carillon's floor in one flight.
const CZ = -70, R = [[5, 16.4, -74.6], [5.4, 20.4, -70.7], [4.2, 24.6, -74.8], [4.5, 28.6, -65], [-2.8, 31, -66.5], [2.4, 35, -68.6], [6.3, 39.6, -66.2], [5, 46.8, -64.5], [-1.5, 50, -63], [-6.5, 53.2, -68.5], [-2, 56.4, -75], [5, 59.6, -74]];   // numbers from levels/cathedral.js
export default [['go', 6, CZ + 6, { y: 8, cp: 1 }], ['ring', 0, 12.4, CZ], ...R.map(p => ['ring', ...p, { t: 5 }]), ['go', 9.75, -74.4, { y: 60, r: 1.8 }]];

// Taman Hujan: konfigurasi kebun teras — tanaman suka-hujan, cuaca, dan tong air.
export const VIEW = { width: 1280, height: 800 };
export const GRID = { cols: 4, rows: 3, x: 60, y: 178, cell: 146, gap: 12 };
export const WEATHER = {
  cerah: { name: 'Cerah', icon: '☀️', rain: 0, dry: 1, color: '#ffd66b' },
  mendung: { name: 'Mendung', icon: '☁️', rain: 0, dry: 0, color: '#b8c4cc' },
  hujan: { name: 'Hujan', icon: '🌧️', rain: 1, dry: 0, color: '#5aa9e6' },
  badai: { name: 'Badai', icon: '⛈️', rain: 1, dry: 0, color: '#7d6bbf' },
};
export const WEATHER_KEYS = ['cerah', 'mendung', 'hujan', 'badai'];
export const CROPS = {
  padi: { name: 'Padi', seed: 3, sell: 10, days: 4, color: '#f2d06b', leaf: '#7fb069', rainLover: true, icon: '🌾' },
  cabai: { name: 'Cabai', seed: 4, sell: 13, days: 4, color: '#e23b2e', leaf: '#2e7d32', rainLover: false, icon: '🌶️' },
  jagung: { name: 'Jagung', seed: 5, sell: 16, days: 5, color: '#ffd23e', leaf: '#4c9a2a', rainLover: false, icon: '🌽' },
  bunga: { name: 'Bunga Matahari', seed: 4, sell: 12, days: 3, color: '#ffb703', leaf: '#3d8b37', rainLover: false, icon: '🌻' },
};
export const CROP_KEYS = ['padi', 'cabai', 'jagung', 'bunga'];
export const TOOLS = [
  { id: 'plant', name: 'Benih', key: '1', hint: 'klik petak kosong' },
  { id: 'water', name: 'Siram', key: '2', hint: 'klik yg kering' },
  { id: 'harvest', name: 'Panen', key: '3', hint: 'klik yg matang' },
  { id: 'snail', name: 'Usir Siput', key: '4', hint: 'klik siput' },
];
export const START_COINS = 30;
export const START_SEEDS = { padi: 3, cabai: 3, jagung: 2, bunga: 3 };
export const TANK_MAX = 20;
export const YEAR_DAYS = 21;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

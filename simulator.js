// DEMO DATA ONLY. These values are generated, not read from any sensor.
// Replace nextReading() with real ESP32 data (API or MQTT) later.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const DEMO_THRESHOLDS = { h1Min: 40, hMin: 5, hMax: 15 }; // placeholder demo values, not field-calibrated

export function initialReading() {
  return { t: 0, h1: 70, h2: 8 };
}

export function nextReading(prev, actualPos) {
  const h1 = clamp(prev.h1 + (Math.random() - 0.5) * 4 + Math.sin(prev.t / 10) * 0.9, 20, 120);
  const drift = actualPos === 'A' ? 0.9 : -0.7; // field fills in position A, drains in B
  const h2 = clamp(prev.h2 + drift + (Math.random() - 0.5) * 0.5, 0, 30);
  return { t: prev.t + 1, h1: +h1.toFixed(1), h2: +h2.toFixed(1) };
}

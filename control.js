// Pure control logic taken from proposal section 4.2.
// Threshold values are supplied by the user (configurable); none are hard-coded here.

export const RULES = [
  { id: 'K1', label: 'H1 ≥ H1 Min and H2 ≤ HMin', action: 'Position A — irrigate field' },
  { id: 'K2', label: 'H2 ≥ HMax', action: 'Position B — bypass' },
  { id: 'K3', label: 'H1 < H1 Min', action: 'Position B — bypass' },
  { id: 'K4', label: 'HMin < H2 < HMax', action: 'Hold last position (hysteresis)' },
  { id: 'K5', label: 'Invalid sensor or unconfirmed position', action: 'Stop actuator, raise alarm' },
];

export function thresholdsValid(t) {
  return [t.h1Min, t.hMin, t.hMax].every((v) => Number.isFinite(v) && v >= 0) && t.hMin < t.hMax;
}

/**
 * @returns {{ cmd: 'A'|'B', rule: string, reason: string }}
 */
export function decideDiverter({ h1, h2, t, prev, valid }) {
  if (!valid) {
    return { cmd: prev, rule: 'K5', reason: 'Invalid sensor data. Actuator halted and alarm raised.' };
  }
  if (h1 < t.h1Min) {
    return { cmd: 'B', rule: 'K3', reason: 'Inlet supply is below H1 Min. Routing to bypass.' };
  }
  if (h2 >= t.hMax) {
    return { cmd: 'B', rule: 'K2', reason: 'Field has reached HMax. Routing to bypass.' };
  }
  if (h2 <= t.hMin) {
    return { cmd: 'A', rule: 'K1', reason: 'Inlet supply is sufficient and the field is at or below HMin. Irrigating.' };
  }
  return { cmd: prev, rule: 'K4', reason: 'Between HMin and HMax. Holding last position.' };
}

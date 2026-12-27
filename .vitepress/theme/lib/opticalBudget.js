/* Loss of the fibre between the OLT and the ONT, and the loss that each class of optics supports. */

/** Maximum loss of the splitters, in dB. */
export const splitters = { 1: 0, 2: 3.5, 4: 7, 8: 10.5, 16: 14, 32: 17.5, 64: 20.5, 128: 24 }
/** At 1310 nm: at the other wavelengths of the PON the fibre loses less. */
export const lossPerKm = 0.35
export const lossPerConnector = 0.3

/** Minimum and maximum loss of each class, in dB. */
export const classes = {
  GPON: { A: [5, 20], B: [10, 25], 'B+': [13, 28], C: [15, 30], 'C+': [17, 32] },
  'XG-PON and XGS-PON': { N1: [14, 29], N2: [16, 31], E1: [18, 33], E2: [20, 35] },
  EPON: { PX10: [5, 20], PX20: [10, 24] },
  '10G-EPON': { 'PR10, PRX10': [5, 20], 'PR20, PRX20': [10, 24], 'PR30, PRX30': [15, 29] }
}

/** Loss of a line in dB, for each part and in total. */
export function lineLoss({ split1, split2, km, connectors }) {
  const parts = [
    { name: 'Splitters', loss: splitters[split1] + splitters[split2] },
    { name: 'Fibre', loss: km * lossPerKm },
    { name: 'Connectors', loss: connectors * lossPerConnector }
  ]
  return { parts, total: parts.reduce((sum, p) => sum + p.loss, 0) }
}

/** `strong`: too much light; `weak`: too little; `edge`: less than 3 dB before it is too little. */
export function budgetState(total, [min, max]) {
  if (total < min) return 'strong'
  if (total > max) return 'weak'
  return max - total < 3 ? 'edge' : 'good'
}

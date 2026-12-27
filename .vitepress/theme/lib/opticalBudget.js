/* Loss of the fibre between the OLT and the ONT, and classes of the optics with their loss and their power. */

/** Maximum loss of the splitters, in dB. */
export const splitters = { 1: 0, 2: 3.5, 4: 7, 8: 10.5, 16: 14, 32: 17.5, 64: 20.5, 128: 24 }
/** At 1310 nm: at the other wavelengths of the PON the fibre loses less. */
export const lossPerKm = 0.35
export const lossPerConnector = 0.3

/**
 * Classes of the optics. `loss`: minimum and maximum loss of the line in dB; `Tx`: minimum and maximum launched
 * power in dBm; `Rx`: sensitivity and overload in dBm. Only the classes with a source for the power have them.
 * GPON: G.984.2 (08/2019), tables A.1, V.1 and V.2. XG-PON: G.987.2 (02/2023), tables 9-3 and 9-4, variants `a` of
 * N2 and E2. XGS-PON: G.9807.1 (02/2023), tables B.9.3 and B.9.4. PR30: data sheets of an ONT and of an OLT module.
 */
export const classes = {
  GPON: {
    A: { loss: [5, 20] },
    B: { loss: [10, 25] },
    'B+': { loss: [13, 28], oltTx: [1.5, 5], ontRx: [-27, -8], ontTx: [0.5, 5], oltRx: [-28, -8] },
    C: { loss: [15, 30] },
    'C+': { loss: [17, 32], oltTx: [3, 7], ontRx: [-30, -8], ontTx: [0.5, 5], oltRx: [-32, -12] },
    D: { loss: [20, 35], oltTx: [6, 10], ontRx: [-30, -8], ontTx: [0.5, 5], oltRx: [-35, -15] }
  },
  'XG-PON': {
    N1: { loss: [14, 29], oltTx: [2, 6], ontRx: [-28, -8], ontTx: [2, 7], oltRx: [-27.5, -7] },
    N2: { loss: [16, 31], oltTx: [4, 8], ontRx: [-28, -8], ontTx: [2, 7], oltRx: [-29.5, -9] },
    E1: { loss: [18, 33], oltTx: [6, 10], ontRx: [-28, -8], ontTx: [2, 7], oltRx: [-31.5, -11] },
    E2: { loss: [20, 35], oltTx: [8, 12], ontRx: [-28, -8], ontTx: [2, 7], oltRx: [-33.5, -13] }
  },
  'XGS-PON': {
    N1: { loss: [14, 29], oltTx: [2, 5], ontRx: [-28, -9], ontTx: [4, 9], oltRx: [-26, -5] },
    N2: { loss: [16, 31], oltTx: [4, 7], ontRx: [-28, -9], ontTx: [4, 9], oltRx: [-28, -7] },
    E1: { loss: [18, 33], oltTx: [6, 9], ontRx: [-28, -9], ontTx: [4, 9], oltRx: [-30, -9] },
    E2: { loss: [20, 35], oltTx: [8, 11], ontRx: [-28, -9], ontTx: [4, 9], oltRx: [-32, -11] }
  },
  EPON: { PX10: { loss: [5, 20] }, PX20: { loss: [10, 24] } },
  '10G-EPON': {
    'PR10, PRX10': { loss: [5, 20] },
    'PR20, PRX20': { loss: [10, 24] },
    PR30: { loss: [15, 29], oltTx: [2, 5], ontRx: [-28.5, -10], ontTx: [4, 9], oltRx: [-28, -6] },
    PRX30: { loss: [15, 29] }
  }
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

/** The same for a received power in dBm: `high` is less than 1 dB before it is too much. */
export function receiveState(power, [sensitivity, overload]) {
  if (power > overload) return 'strong'
  if (power < sensitivity) return 'weak'
  if (power - sensitivity < 3) return 'edge'
  return overload - power < 1 ? 'high' : 'good'
}

/*
 * Die of a Realtek or Cortina PON chip from its commercial name, for the lists of devices of their pages.
 * The order matters: the -VD versions of the RTL9602C and RTL9603C are another die.
 */
const dies = [
  ['CA8271', /CA8271|NLD0605/i],
  ['CA8289', /CA8289/i],
  ['RTL8277C', /8277C|CA8277|9607D[MQS]|961\d|8198XB/i],
  ['RTL9607F', /9607F/i],
  ['RTL9603CVD', /CVD|C[A-Z]?-VD/i],
  ['RTL9607C', /9607[CE]|9606C|9603C|8198D/i],
  ['RTL9602C', /9601[CD]|9602C/i],
  ['RTL9601B', /9601B/i],
  ['Apollo MP', /960[1-9](?![A-Z0-9])|9602B|9607P/i]
]

/** Die of the chip, or "unknown" when the name does not tell it. */
export function chipDie(model = '') {
  return dies.find(([, pattern]) => pattern.test(model))?.[0] ?? 'unknown'
}

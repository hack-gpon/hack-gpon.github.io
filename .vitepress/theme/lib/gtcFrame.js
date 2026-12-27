/**
 * Structure of the GTC frames of GPON (G.984.3, clause 8). `bytes` is a number, or a text when the size changes.
 * `parts` are the pieces of a box, in order.
 */
const ethernet = {
  id: 'ethernet',
  name: 'Ethernet frame',
  bytes: 'up to 4095',
  text: 'The Ethernet frame without preamble and start delimiter. A frame longer than 4095 bytes, or that does not fit in the space left, is divided into more GEM frames.',
  parts: [
    { id: 'dst', name: 'Destination', bytes: 6, text: 'MAC address of the destination.' },
    { id: 'src', name: 'Source', bytes: 6, text: 'MAC address of the source.' },
    { id: 'type', name: 'Type', bytes: 2, text: 'Type of the content. With a VLAN there are 4 more bytes before it.' },
    { id: 'data', name: 'Data', bytes: '46 - 1500', text: 'Content of the frame, for example an IP packet.' },
    { id: 'fcs', name: 'FCS', bytes: 4, text: 'Check of the Ethernet frame.' }
  ]
}

const gem = {
  id: 'gem',
  name: 'GEM frame',
  bytes: '5 + data',
  text: 'Each GEM frame carries one Ethernet frame, or a piece of it, or an OMCI message.',
  parts: [
    { id: 'pli', name: 'PLI', bytes: '12 bits', text: 'Length of the data. It is used to find the next GEM frame.' },
    { id: 'port', name: 'Port-ID', bytes: '12 bits', text: 'GEM port: it tells which connection the frame belongs to.' },
    { id: 'pti', name: 'PTI', bytes: '3 bits', text: 'Type of the content, and if this is the last piece of the Ethernet frame.' },
    { id: 'hec', name: 'HEC', bytes: '13 bits', text: 'Check and correction of the errors of the header.' },
    ethernet
  ]
}

const burst = (n) => ({
  id: `burst${n}`,
  name: `ONU ${n}`,
  color: n,
  bytes: 'burst',
  text: `What the ONU ${n} sends in its turn. The laser is off in the rest of the time.`,
  parts: [
    { id: 'overhead', name: 'Pause and preamble', bytes: 12, text: 'Pause from the ONU before, then a preamble and a delimiter that prepare the receiver of the OLT.' },
    { id: 'bip', name: 'BIP', bytes: 1, text: 'Parity, to count the errors on the line.' },
    { id: 'onu', name: 'ONU-ID', bytes: 1, text: 'Which ONU is sending.' },
    { id: 'ind', name: 'Ind', bytes: 1, text: 'State of the ONU: PLOAM message waiting, FEC on, errors in the downstream.' },
    { id: 'ploam', name: 'PLOAMu', bytes: '0 or 13', text: 'PLOAM message to the OLT, only when the OLT asks for it.' },
    { id: 'dbru', name: 'DBRu', bytes: '0, 2 or 3', text: 'How much data is waiting in the T-CONT, only when the OLT asks for it. There is one for each T-CONT.' },
    gem
  ]
})

export const gtcFrames = {
  down: {
    bytes: 38880,
    parts: [
      {
        id: 'pcbd',
        name: 'PCBd',
        bytes: '30 + 8 × N',
        text: 'Header for all the ONUs. N is the number of entries of the BWmap.',
        parts: [
          { id: 'psync', name: 'PSync', bytes: 4, text: 'Fixed value 0xB6AB31E0, to find the start of the frame.' },
          { id: 'ident', name: 'Ident', bytes: 4, text: 'Counter of the frames, used also by the encryption, and the bit that tells if the FEC is on.' },
          { id: 'ploam', name: 'PLOAMd', bytes: 13, text: 'PLOAM message to one ONU or to all.' },
          { id: 'bip', name: 'BIP', bytes: 1, text: 'Parity, to count the errors on the line.' },
          { id: 'plend', name: 'Plend × 2', bytes: 8, text: 'Length of the BWmap, sent two times because an error here would lose the frame.' },
          {
            id: 'bwmap',
            name: 'BWmap',
            bytes: '8 × N',
            text: 'Who can send in the upstream, and when. There is one entry of 8 bytes for each T-CONT.',
            parts: [
              { id: 'alloc', name: 'Alloc-ID', bytes: '12 bits', text: 'T-CONT that can send.' },
              { id: 'flags', name: 'Flags', bytes: '12 bits', text: 'Requests to the ONU: PLOAM message, FEC, DBRu.' },
              { id: 'start', name: 'Start', bytes: '16 bits', text: 'First byte of the turn in the upstream frame.' },
              { id: 'stop', name: 'Stop', bytes: '16 bits', text: 'Last byte of the turn.' },
              { id: 'crc', name: 'CRC', bytes: '8 bits', text: 'Check of the entry.' }
            ]
          }
        ]
      },
      { ...gem, id: 'gem1', color: 1, name: 'GEM for ONU 1' },
      { ...gem, id: 'gem2', color: 2, name: 'GEM for ONU 2' },
      { ...gem, id: 'gem3', color: 3, name: 'GEM for ONU 3' },
      { ...gem, id: 'gem4', color: 1, name: 'GEM for ONU 1' }
    ]
  },
  up: { bytes: 19440, parts: [burst(1), burst(2), burst(3)] }
}

/** Rows to show for a list of selected ids: the frame, then the pieces of each selected box. */
export function gtcRows(direction, path) {
  const rows = [gtcFrames[direction].parts]
  for (const id of path) {
    const parts = rows.at(-1).find((part) => part.id === id)?.parts
    if (!parts) break
    rows.push(parts)
  }
  return rows
}
